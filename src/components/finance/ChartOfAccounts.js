/**
 * Chart of Accounts (COA) Management with Add/Edit/Delete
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
    Add as AddIcon,
    Edit as EditIcon,
    Delete as DeleteIcon,
} from '@mui/icons-material';
import financeService from '../../services/financeService';

const ChartOfAccounts = () => {
    const [coa, setCoa] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [dialogOpen, setDialogOpen] = useState(false);
    const [editMode, setEditMode] = useState(false);
    const [selectedAccount, setSelectedAccount] = useState(null);
    const [error, setError] = useState(null);
    const [formData, setFormData] = useState({
        code: '',
        name: '',
        type: 'Asset',
        normalBalance: 'Debit',
    });

    useEffect(() => {
        loadCOA();
    }, []);

    const loadCOA = () => {
        setCoa(financeService.getCOA());
    };

    const filteredCOA = coa.filter(acc =>
        acc.code.includes(searchTerm) ||
        acc.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        acc.type.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const getTypeColor = (type) => {
        switch (type) {
            case 'Asset': return 'primary';
            case 'Liability': return 'warning';
            case 'Equity': return 'secondary';
            case 'Revenue': return 'success';
            case 'Expense': return 'error';
            default: return 'default';
        }
    };

    const handleOpenDialog = (account = null) => {
        setError(null);
        if (account) {
            setEditMode(true);
            setSelectedAccount(account);
            setFormData({
                code: account.code,
                name: account.name,
                type: account.type,
                normalBalance: account.normalBalance,
            });
        } else {
            setEditMode(false);
            setSelectedAccount(null);
            setFormData({
                code: '',
                name: '',
                type: 'Asset',
                normalBalance: 'Debit',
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
            if (!formData.code || !formData.name) {
                setError('Kode dan Nama akun harus diisi');
                return;
            }

            if (editMode) {
                financeService.updateAccount(selectedAccount.code, formData);
            } else {
                financeService.addAccount(formData);
            }
            loadCOA();
            handleCloseDialog();
        } catch (err) {
            setError(err.message);
        }
    };

    const handleDelete = (code) => {
        if (!window.confirm('Apakah Anda yakin ingin menghapus akun ini?')) return;
        try {
            financeService.deleteAccount(code);
            loadCOA();
        } catch (err) {
            alert(err.message);
        }
    };

    // Auto-set normal balance based on type
    const handleTypeChange = (type) => {
        const normalBalance = ['Asset', 'Expense'].includes(type) ? 'Debit' : 'Credit';
        setFormData({ ...formData, type, normalBalance });
    };

    return (
        <Box>
            <Card sx={{ borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
                <CardContent>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                        <Typography variant="h6" sx={{ fontWeight: 600 }}>
                            Chart of Accounts
                        </Typography>
                        <Box sx={{ display: 'flex', gap: 2 }}>
                            <TextField
                                size="small"
                                placeholder="Cari akun..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <SearchIcon sx={{ color: 'text.secondary' }} />
                                        </InputAdornment>
                                    ),
                                }}
                                sx={{ width: 250 }}
                            />
                            <Button
                                variant="contained"
                                startIcon={<AddIcon />}
                                onClick={() => handleOpenDialog()}
                                sx={{
                                    background: 'linear-gradient(135deg, #1e3a5f 0%, #2d5a87 100%)',
                                    borderRadius: 2,
                                }}
                            >
                                Tambah Akun
                            </Button>
                        </Box>
                    </Box>

                    <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid #e5e7eb', borderRadius: 2 }}>
                        <Table>
                            <TableHead>
                                <TableRow sx={{ bgcolor: '#f9fafb' }}>
                                    <TableCell sx={{ fontWeight: 600 }}>Kode Akun</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>Nama Akun</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>Tipe</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>Normal Balance</TableCell>
                                    <TableCell align="right" sx={{ fontWeight: 600 }}>Aksi</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {filteredCOA.map((acc) => (
                                    <TableRow key={acc.code} hover>
                                        <TableCell>
                                            <Typography variant="body2" sx={{ fontFamily: 'monospace', fontWeight: 600 }}>
                                                {acc.code}
                                            </Typography>
                                        </TableCell>
                                        <TableCell>{acc.name}</TableCell>
                                        <TableCell>
                                            <Chip
                                                label={acc.type}
                                                size="small"
                                                color={getTypeColor(acc.type)}
                                                variant="outlined"
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <Chip
                                                label={acc.normalBalance}
                                                size="small"
                                                color={acc.normalBalance === 'Debit' ? 'info' : 'secondary'}
                                                sx={{ fontSize: '0.7rem' }}
                                            />
                                        </TableCell>
                                        <TableCell align="right">
                                            <IconButton size="small" color="primary" onClick={() => handleOpenDialog(acc)}>
                                                <EditIcon fontSize="small" />
                                            </IconButton>
                                            <IconButton size="small" color="error" onClick={() => handleDelete(acc.code)}>
                                                <DeleteIcon fontSize="small" />
                                            </IconButton>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </TableContainer>

                    <Typography variant="caption" color="text.secondary" sx={{ mt: 2, display: 'block' }}>
                        Total: {filteredCOA.length} akun
                    </Typography>
                </CardContent>
            </Card>

            {/* Add/Edit Dialog */}
            <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
                <DialogTitle sx={{ bgcolor: '#1e3a5f', color: 'white' }}>
                    {editMode ? 'Edit Akun' : 'Tambah Akun Baru'}
                </DialogTitle>
                <DialogContent sx={{ pt: 3 }}>
                    {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
                    <Grid container spacing={2} sx={{ mt: 1 }}>
                        <Grid item xs={12} sm={4}>
                            <TextField
                                fullWidth
                                label="Kode Akun"
                                value={formData.code}
                                onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                                disabled={editMode}
                                placeholder="1000"
                            />
                        </Grid>
                        <Grid item xs={12} sm={8}>
                            <TextField
                                fullWidth
                                label="Nama Akun"
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                placeholder="Kas"
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <FormControl fullWidth>
                                <InputLabel>Tipe Akun</InputLabel>
                                <Select
                                    value={formData.type}
                                    label="Tipe Akun"
                                    onChange={(e) => handleTypeChange(e.target.value)}
                                >
                                    <MenuItem value="Asset">Asset</MenuItem>
                                    <MenuItem value="Liability">Liability</MenuItem>
                                    <MenuItem value="Equity">Equity</MenuItem>
                                    <MenuItem value="Revenue">Revenue</MenuItem>
                                    <MenuItem value="Expense">Expense</MenuItem>
                                </Select>
                            </FormControl>
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <FormControl fullWidth>
                                <InputLabel>Normal Balance</InputLabel>
                                <Select
                                    value={formData.normalBalance}
                                    label="Normal Balance"
                                    onChange={(e) => setFormData({ ...formData, normalBalance: e.target.value })}
                                >
                                    <MenuItem value="Debit">Debit</MenuItem>
                                    <MenuItem value="Credit">Credit</MenuItem>
                                </Select>
                            </FormControl>
                        </Grid>
                    </Grid>
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={handleCloseDialog}>Batal</Button>
                    <Button variant="contained" onClick={handleSave}>
                        {editMode ? 'Simpan Perubahan' : 'Tambah Akun'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default ChartOfAccounts;
