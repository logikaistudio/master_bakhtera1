/**
 * Journal List - Auto-generated and Manual journals
 */
import React, { useState, useEffect } from 'react';
import {
    Box,
    Card,
    CardContent,
    Typography,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Chip,
    TextField,
    InputAdornment,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    IconButton,
    Alert,
    Grid,
} from '@mui/material';
import {
    Search as SearchIcon,
    Sync as SyncIcon,
    Add as AddIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
} from '@mui/icons-material';
import financeService from '../../services/financeService';

const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(amount || 0);
};

const formatDate = (dateStr) => {
    if (!dateStr) return '-';
    return new Date(dateStr).toLocaleDateString('id-ID', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
};

const JournalList = ({ onRefresh }) => {
    const [journals, setJournals] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [coa, setCoa] = useState([]);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [selectedJournal, setSelectedJournal] = useState(null);
    const [error, setError] = useState(null);
    const [formData, setFormData] = useState({
        date: new Date().toISOString().split('T')[0],
        reference: '',
        description: '',
        debitAccount: '',
        creditAccount: '',
        amount: '',
        notes: '',
    });

    useEffect(() => {
        loadData();
    }, []);

    const loadData = () => {
        setJournals(financeService.getJournals());
        setCoa(financeService.getCOA());
    };

    const getAccountName = (code) => {
        const acc = coa.find(a => a.code === code);
        return acc ? acc.name : code;
    };

    const getTypeColor = (type) => {
        switch (type) {
            case 'invoice': return 'primary';
            case 'payment_received': return 'success';
            case 'expense': return 'error';
            case 'payment_made': return 'warning';
            case 'manual': return 'info';
            default: return 'default';
        }
    };

    const getTypeLabel = (type) => {
        switch (type) {
            case 'invoice': return 'Invoice';
            case 'payment_received': return 'Penerimaan';
            case 'expense': return 'Biaya';
            case 'payment_made': return 'Pembayaran';
            case 'manual': return 'Manual';
            default: return type;
        }
    };

    const handleSync = () => {
        financeService.generateJournalsFromBridge();
        loadData();
        if (onRefresh) onRefresh();
    };

    const handleOpenDialog = (journal = null) => {
        setError(null);
        if (journal && journal.type === 'manual') {
            setEditMode(true);
            setSelectedJournal(journal);
            setFormData({
                date: journal.date ? journal.date.split('T')[0] : new Date().toISOString().split('T')[0],
                reference: journal.reference || '',
                description: journal.description || '',
                debitAccount: journal.debitAccount || '',
                creditAccount: journal.creditAccount || '',
                amount: journal.amount?.toString() || '',
                notes: journal.notes || '',
            });
        } else {
            setEditMode(false);
            setSelectedJournal(null);
            setFormData({
                date: new Date().toISOString().split('T')[0],
                reference: '',
                description: '',
                debitAccount: '',
                creditAccount: '',
                amount: '',
                notes: '',
            });
        }
        setDialogOpen(true);
    };

    const handleCloseDialog = () => {
        setDialogOpen(false);
        setError(null);
    };

    const handleSave = () => {
        try {
            if (!formData.description || !formData.debitAccount || !formData.creditAccount || !formData.amount) {
                setError('Keterangan, Akun Debit, Akun Credit, dan Jumlah harus diisi');
                return;
            }

            if (formData.debitAccount === formData.creditAccount) {
                setError('Akun Debit dan Credit tidak boleh sama');
                return;
            }

            if (editMode) {
                financeService.updateJournal(selectedJournal.id, formData);
            } else {
                financeService.createManualJournal(formData);
            }
            loadData();
            handleCloseDialog();
        } catch (err) {
            setError(err.message);
        }
    };

    const handleDelete = (id) => {
        if (!window.confirm('Apakah Anda yakin ingin menghapus jurnal ini?')) return;
        try {
            financeService.deleteJournal(id);
            loadData();
        } catch (err) {
            alert(err.message);
        }
    };

    const filteredJournals = journals.filter(j =>
        j.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        j.reference?.toLowerCase().includes(searchTerm.toLowerCase())
    ).sort((a, b) => new Date(b.date) - new Date(a.date));

    const totalDebit = filteredJournals.reduce((sum, j) => sum + (j.amount || 0), 0);
    const totalCredit = totalDebit;

    return (
        <Box>
            <Card sx={{ borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
                <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3, flexWrap: 'wrap', gap: 2 }}>
                        <Typography variant="h6" sx={{ fontWeight: 600 }}>
                            Jurnal Umum
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
                            <TextField
                                size="small"
                                placeholder="Cari jurnal..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <SearchIcon sx={{ color: 'text.secondary' }} />
                                        </InputAdornment>
                                    ),
                                }}
                                sx={{ width: 200 }}
                            />
                            <Button variant="outlined" startIcon={<SyncIcon />} onClick={handleSync}>
                                Sync
                            </Button>
                            <Button
                                variant="contained"
                                startIcon={<AddIcon />}
                                onClick={() => handleOpenDialog()}
                                sx={{
                                    background: 'linear-gradient(135deg, #1e3a5f 0%, #2d5a87 100%)',
                                    borderRadius: 2,
                                }}
                            >
                                Jurnal Manual
                            </Button>
                        </Box>
                    </Box>

                    <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid #e5e7eb', borderRadius: 2 }}>
                        <Table size="small">
                            <TableHead>
                                <TableRow sx={{ bgcolor: '#f9fafb' }}>
                                    <TableCell sx={{ fontWeight: 600 }}>Tanggal</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>Referensi</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>Keterangan</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>Tipe</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>Debit</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>Credit</TableCell>
                                    <TableCell align="right" sx={{ fontWeight: 600 }}>Jumlah</TableCell>
                                    <TableCell align="center" sx={{ fontWeight: 600 }}>Aksi</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {filteredJournals.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={8} align="center" sx={{ py: 4 }}>
                                            <Typography color="text.secondary">
                                                Belum ada jurnal. Klik "Sync" untuk generate dari data Bridge atau "Jurnal Manual" untuk input manual.
                                            </Typography>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    filteredJournals.map((j) => (
                                        <TableRow key={j.id} hover>
                                            <TableCell>
                                                <Typography variant="body2">{formatDate(j.date)}</Typography>
                                            </TableCell>
                                            <TableCell>
                                                <Typography variant="body2" sx={{ fontFamily: 'monospace', fontSize: '0.75rem' }}>
                                                    {j.reference}
                                                </Typography>
                                            </TableCell>
                                            <TableCell>
                                                <Typography variant="body2" sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                    {j.description}
                                                </Typography>
                                            </TableCell>
                                            <TableCell>
                                                <Chip
                                                    label={getTypeLabel(j.type)}
                                                    size="small"
                                                    color={getTypeColor(j.type)}
                                                    sx={{ fontSize: '0.7rem' }}
                                                />
                                            </TableCell>
                                            <TableCell>
                                                <Typography variant="body2" sx={{ fontSize: '0.75rem' }}>
                                                    {getAccountName(j.debitAccount)}
                                                </Typography>
                                            </TableCell>
                                            <TableCell>
                                                <Typography variant="body2" sx={{ fontSize: '0.75rem' }}>
                                                    {getAccountName(j.creditAccount)}
                                                </Typography>
                                            </TableCell>
                                            <TableCell align="right">
                                                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                                    {formatCurrency(j.amount)}
                                                </Typography>
                                            </TableCell>
                                            <TableCell align="center">
                                                {j.type === 'manual' ? (
                                                    <>
                                                        <IconButton size="small" color="primary" onClick={() => handleOpenDialog(j)}>
                                                            <EditIcon fontSize="small" />
                                                        </IconButton>
                                                        <IconButton size="small" color="error" onClick={() => handleDelete(j.id)}>
                                                            <DeleteIcon fontSize="small" />
                                                        </IconButton>
                                                    </>
                                                ) : (
                                                    <Typography variant="caption" color="text.secondary">Auto</Typography>
                                                )}
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>

                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 2 }}>
                        <Typography variant="caption" color="text.secondary">
                            Total: {filteredJournals.length} jurnal
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 3 }}>
                            <Typography variant="body2">
                                <strong>Total Debit:</strong> {formatCurrency(totalDebit)}
                            </Typography>
                            <Typography variant="body2">
                                <strong>Total Credit:</strong> {formatCurrency(totalCredit)}
                            </Typography>
                        </Box>
                    </Box>
                </CardContent>
            </Card>

            {/* Add/Edit Manual Journal Dialog */}
            <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="md" fullWidth>
                <DialogTitle sx={{ bgcolor: '#1e3a5f', color: 'white' }}>
                    {editMode ? 'Edit Jurnal Manual' : 'Tambah Jurnal Manual'}
                </DialogTitle>
                <DialogContent sx={{ pt: 3 }}>
                    {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
                    <Grid container spacing={2} sx={{ mt: 1 }}>
                        <Grid item xs={12} sm={4}>
                            <TextField
                                fullWidth
                                type="date"
                                label="Tanggal"
                                value={formData.date}
                                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                InputLabelProps={{ shrink: true }}
                            />
                        </Grid>
                        <Grid item xs={12} sm={4}>
                            <TextField
                                fullWidth
                                label="Referensi"
                                value={formData.reference}
                                onChange={(e) => setFormData({ ...formData, reference: e.target.value })}
                                placeholder="MAN-001"
                            />
                        </Grid>
                        <Grid item xs={12} sm={4}>
                            <TextField
                                fullWidth
                                type="number"
                                label="Jumlah"
                                value={formData.amount}
                                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                                placeholder="0"
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                label="Keterangan"
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                placeholder="Deskripsi jurnal"
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <FormControl fullWidth>
                                <InputLabel>Akun Debit</InputLabel>
                                <Select
                                    value={formData.debitAccount}
                                    label="Akun Debit"
                                    onChange={(e) => setFormData({ ...formData, debitAccount: e.target.value })}
                                >
                                    {coa.map((acc) => (
                                        <MenuItem key={acc.code} value={acc.code}>
                                            {acc.code} - {acc.name}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <FormControl fullWidth>
                                <InputLabel>Akun Credit</InputLabel>
                                <Select
                                    value={formData.creditAccount}
                                    label="Akun Credit"
                                    onChange={(e) => setFormData({ ...formData, creditAccount: e.target.value })}
                                >
                                    {coa.map((acc) => (
                                        <MenuItem key={acc.code} value={acc.code}>
                                            {acc.code} - {acc.name}
                                        </MenuItem>
                                    ))}
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                multiline
                                rows={2}
                                label="Catatan"
                                value={formData.notes}
                                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                                placeholder="Catatan tambahan (opsional)"
                            />
                        </Grid>
                    </Grid>
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={handleCloseDialog}>Batal</Button>
                    <Button variant="contained" onClick={handleSave}>
                        {editMode ? 'Simpan Perubahan' : 'Tambah Jurnal'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default JournalList;
