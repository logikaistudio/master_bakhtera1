/**
 * BRidge Operational Costs Management
 * Isolated component for tracking operational/working capital costs
 * Links directly to Invoices for profit/loss calculation
 */
import React, { useState, useEffect } from 'react';
import {
    Box,
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    TextField,
    Grid,
    Card,
    CardContent,
    Typography,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Alert,
    IconButton,
    Chip,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Divider,
    Tabs,
    Tab,
    Tooltip,
    Fade
} from '@mui/material';
import {
    Add as AddIcon,
    Delete as DeleteIcon,
    Edit as EditIcon,
    Receipt as InvoiceIcon,
    TrendingUp as ProfitIcon,
    TrendingDown as LossIcon,
    AttachMoney as MoneyIcon,
    LocalShipping as ShippingIcon,
    Business as VendorIcon,
    Assessment as ReportIcon
} from '@mui/icons-material';
import { BRIDGE_STYLES, BRIDGE_TYPOGRAPHY, BRIDGE_COLORS, formatPrice } from '../styles/bridgeStyles';
import CurrencyInput from './shared/CurrencyInput';

const STORAGE_KEY = 'bridge_operational_costs';

const BRidgeOperationalCosts = ({ onNotification }) => {
    const [costs, setCosts] = useState([]);
    const [invoices, setInvoices] = useState([]);
    const [vendors, setVendors] = useState([]);
    const [openDialog, setOpenDialog] = useState(false);
    const [editingId, setEditingId] = useState(null);
    const [successMessage, setSuccessMessage] = useState('');

    const [form, setForm] = useState({
        invoiceId: '',
        invoiceNumber: '',
        customerName: '',
        category: 'freight',
        vendorName: '',
        description: '',
        amount: 0,
        date: new Date().toISOString().split('T')[0],
        status: 'pending',
        notes: ''
    });

    const categories = [
        { value: 'freight', label: 'Biaya Freight', icon: <ShippingIcon /> },
        { value: 'handling', label: 'Biaya Handling', icon: <VendorIcon /> },
        { value: 'customs', label: 'Biaya Bea Cukai', icon: <InvoiceIcon /> },
        { value: 'trucking', label: 'Biaya Trucking', icon: <ShippingIcon /> },
        { value: 'storage', label: 'Biaya Gudang', icon: <VendorIcon /> },
        { value: 'documentation', label: 'Biaya Dokumen', icon: <InvoiceIcon /> },
        { value: 'insurance', label: 'Biaya Asuransi', icon: <MoneyIcon /> },
        { value: 'other', label: 'Biaya Lainnya', icon: <MoneyIcon /> }
    ];

    // Load data
    useEffect(() => {
        loadCosts();
        loadInvoices();
        loadVendors();
    }, []);

    const loadCosts = () => {
        try {
            const stored = localStorage.getItem(STORAGE_KEY);
            if (stored) {
                setCosts(JSON.parse(stored));
            }
        } catch (e) {
            console.error('Error loading costs:', e);
        }
    };

    const loadInvoices = () => {
        try {
            const stored = localStorage.getItem('bridgeInvoices');
            if (stored) {
                setInvoices(JSON.parse(stored));
            }
        } catch (e) {
            console.error('Error loading invoices:', e);
        }
    };

    const loadVendors = () => {
        try {
            const stored = localStorage.getItem('bridge_vendors');
            if (stored) {
                setVendors(JSON.parse(stored));
            }
        } catch (e) {
            console.error('Error loading vendors:', e);
        }
    };

    const saveCosts = (newCosts) => {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(newCosts));
        setCosts(newCosts);
    };

    const handleCreateNew = () => {
        setForm({
            invoiceId: '',
            invoiceNumber: '',
            customerName: '',
            category: 'freight',
            vendorName: '',
            description: '',
            amount: 0,
            date: new Date().toISOString().split('T')[0],
            status: 'pending',
            notes: ''
        });
        setEditingId(null);
        setOpenDialog(true);
    };

    const handleEdit = (cost) => {
        setForm(cost);
        setEditingId(cost.id);
        setOpenDialog(true);
    };

    const handleSave = () => {
        if (editingId) {
            // Update existing
            const updated = costs.map(c => c.id === editingId ? { ...form, id: editingId, updatedAt: new Date().toISOString() } : c);
            saveCosts(updated);
            setSuccessMessage('Biaya operasional berhasil diperbarui');
        } else {
            // Create new
            const newCost = {
                ...form,
                id: `cost_${Date.now()}`,
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };
            saveCosts([...costs, newCost]);
            setSuccessMessage('Biaya operasional berhasil ditambahkan');
        }
        setOpenDialog(false);
        setTimeout(() => setSuccessMessage(''), 3000);
    };

    const handleDelete = (id) => {
        if (!window.confirm('Hapus biaya operasional ini?')) return;
        const filtered = costs.filter(c => c.id !== id);
        saveCosts(filtered);
        setSuccessMessage('Biaya operasional berhasil dihapus');
        setTimeout(() => setSuccessMessage(''), 3000);
    };

    const handleInvoiceSelect = (invoiceId) => {
        const invoice = invoices.find(i => i.id === invoiceId);
        if (invoice) {
            setForm({
                ...form,
                invoiceId: invoice.id,
                invoiceNumber: invoice.invoiceNumber,
                customerName: invoice.customer?.name || ''
            });
        }
    };

    // Calculate totals
    const totalCosts = costs.reduce((sum, c) => sum + (Number(c.amount) || 0), 0);
    const totalRevenue = invoices.reduce((sum, i) => sum + (Number(i.total) || 0), 0);
    const profit = totalRevenue - totalCosts;
    const profitMargin = totalRevenue > 0 ? ((profit / totalRevenue) * 100).toFixed(1) : 0;

    // Filter costs by category
    const getCostsByCategory = (category) => costs.filter(c => c.category === category);
    const getCategoryTotal = (category) => getCostsByCategory(category).reduce((sum, c) => sum + (Number(c.amount) || 0), 0);

    return (
        <Box sx={{ p: 3 }}>
            {/* Page Header */}
            <Box sx={BRIDGE_STYLES.PAGE_HEADER}>
                <Box>
                    <Typography sx={BRIDGE_STYLES.PAGE_HEADER_TITLE}>Operational Costs</Typography>
                    <Typography sx={BRIDGE_STYLES.PAGE_HEADER_SUBTITLE}>Track operational expenses linked to invoices</Typography>
                </Box>
                <Button
                    variant="contained"
                    startIcon={<AddIcon />}
                    onClick={handleCreateNew}
                    sx={BRIDGE_STYLES.PAGE_HEADER_BUTTON}
                >
                    Add Cost
                </Button>
            </Box>

            <Box sx={{ mt: 4 }}>
                {successMessage && <Alert severity="success" sx={{ mb: 2 }}>{successMessage}</Alert>}

                {/* Summary Cards */}
                <Grid container spacing={3} sx={{ mb: 4 }}>
                    <Grid item xs={12} sm={6} md={3}>
                        <Card sx={{ ...BRIDGE_STYLES.MODERN_CARD, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
                            <CardContent sx={{ color: 'white' }}>
                                <Typography variant="caption" sx={{ opacity: 0.8 }}>Total Revenue</Typography>
                                <Typography variant="h5" fontWeight="bold">Rp {formatPrice(totalRevenue)}</Typography>
                            </CardContent>
                        </Card>
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                        <Card sx={{ ...BRIDGE_STYLES.MODERN_CARD, background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' }}>
                            <CardContent sx={{ color: 'white' }}>
                                <Typography variant="caption" sx={{ opacity: 0.8 }}>Total Costs</Typography>
                                <Typography variant="h5" fontWeight="bold">Rp {formatPrice(totalCosts)}</Typography>
                            </CardContent>
                        </Card>
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                        <Card sx={{ ...BRIDGE_STYLES.MODERN_CARD, background: profit >= 0 ? 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)' : 'linear-gradient(135deg, #eb3349 0%, #f45c43 100%)' }}>
                            <CardContent sx={{ color: 'white' }}>
                                <Typography variant="caption" sx={{ opacity: 0.8 }}>{profit >= 0 ? 'Profit' : 'Loss'}</Typography>
                                <Typography variant="h5" fontWeight="bold">Rp {formatPrice(Math.abs(profit))}</Typography>
                            </CardContent>
                        </Card>
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                        <Card sx={{ ...BRIDGE_STYLES.MODERN_CARD, background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' }}>
                            <CardContent sx={{ color: 'white' }}>
                                <Typography variant="caption" sx={{ opacity: 0.8 }}>Profit Margin</Typography>
                                <Typography variant="h5" fontWeight="bold">{profitMargin}%</Typography>
                            </CardContent>
                        </Card>
                    </Grid>
                </Grid>

                {/* Category Breakdown */}
                <Card sx={{ ...BRIDGE_STYLES.MODERN_CARD, mb: 4 }}>
                    <CardContent>
                        <Typography variant="subtitle1" fontWeight="bold" sx={{ mb: 2 }}>Cost Breakdown by Category</Typography>
                        <Grid container spacing={2}>
                            {categories.map(cat => (
                                <Grid item xs={6} sm={4} md={3} key={cat.value}>
                                    <Box sx={{ p: 2, borderRadius: 2, background: '#f5f5f5', textAlign: 'center' }}>
                                        <Typography variant="caption" color="textSecondary">{cat.label}</Typography>
                                        <Typography variant="h6" fontWeight="bold">Rp {formatPrice(getCategoryTotal(cat.value))}</Typography>
                                    </Box>
                                </Grid>
                            ))}
                        </Grid>
                    </CardContent>
                </Card>



                {/* Costs Table */}
                <TableContainer component={Paper} sx={BRIDGE_STYLES.TABLE_PAPER}>
                    <Table>
                        <TableHead sx={BRIDGE_STYLES.TABLE_HEAD_ROW}>
                            <TableRow>
                                <TableCell sx={{ ...BRIDGE_STYLES.TABLE_CELL_HEADER, width: '15%' }}>Date</TableCell>
                                <TableCell sx={{ ...BRIDGE_STYLES.TABLE_CELL_HEADER, width: '15%' }}>Invoice</TableCell>
                                <TableCell sx={{ ...BRIDGE_STYLES.TABLE_CELL_HEADER, width: '12%' }}>Category</TableCell>
                                <TableCell sx={{ ...BRIDGE_STYLES.TABLE_CELL_HEADER, width: '15%' }}>Vendor</TableCell>
                                <TableCell sx={{ ...BRIDGE_STYLES.TABLE_CELL_HEADER, width: '18%' }}>Description</TableCell>
                                <TableCell sx={{ ...BRIDGE_STYLES.TABLE_CELL_HEADER, width: '12%' }} align="right">Amount</TableCell>
                                <TableCell sx={{ ...BRIDGE_STYLES.TABLE_CELL_HEADER, width: '8%' }}>Status</TableCell>
                                <TableCell sx={{ ...BRIDGE_STYLES.TABLE_CELL_HEADER, width: '5%' }} align="center">Action</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {costs.map(cost => (
                                <TableRow
                                    key={cost.id}
                                    hover
                                    sx={{ ...BRIDGE_STYLES.TABLE_ROW_DENSE, cursor: 'pointer' }}
                                    onClick={() => handleEdit(cost)}
                                >
                                    <TableCell sx={BRIDGE_STYLES.TABLE_CELL_BODY}>{cost.date}</TableCell>
                                    <TableCell sx={BRIDGE_STYLES.TABLE_CELL_BODY}>
                                        <Typography variant="body2" fontWeight="bold" color="primary">{cost.invoiceNumber || '-'}</Typography>
                                    </TableCell>
                                    <TableCell sx={BRIDGE_STYLES.TABLE_CELL_BODY}>
                                        <Chip
                                            label={categories.find(c => c.value === cost.category)?.label || cost.category}
                                            size="small"
                                            variant="outlined"
                                        />
                                    </TableCell>
                                    <TableCell sx={BRIDGE_STYLES.TABLE_CELL_BODY}>{cost.vendorName || '-'}</TableCell>
                                    <TableCell sx={BRIDGE_STYLES.TABLE_CELL_BODY}>{cost.description}</TableCell>
                                    <TableCell sx={BRIDGE_STYLES.TABLE_CELL_BODY} align="right">
                                        <Typography fontWeight="bold">Rp {formatPrice(cost.amount)}</Typography>
                                    </TableCell>
                                    <TableCell sx={BRIDGE_STYLES.TABLE_CELL_BODY}>
                                        <Chip
                                            label={cost.status === 'paid' ? 'Paid' : 'Pending'}
                                            color={cost.status === 'paid' ? 'success' : 'warning'}
                                            size="small"
                                        />
                                    </TableCell>
                                    <TableCell align="center" onClick={(e) => e.stopPropagation()}>
                                        <Tooltip title="Delete">
                                            <IconButton size="small" color="error" onClick={() => handleDelete(cost.id)}>
                                                <DeleteIcon fontSize="small" />
                                            </IconButton>
                                        </Tooltip>
                                    </TableCell>
                                </TableRow>
                            ))}
                            {costs.length === 0 && (
                                <TableRow>
                                    <TableCell colSpan={8} align="center">
                                        <Typography color="textSecondary" sx={{ py: 6 }}>
                                            No operational costs found. Click "Add Cost" to create one.
                                        </Typography>
                                    </TableCell>
                                </TableRow>
                            )}
                        </TableBody>
                    </Table>
                </TableContainer>

                {/* Add/Edit Dialog - Modern Style */}
                <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="md" fullWidth>
                    <DialogTitle sx={BRIDGE_STYLES.DIALOG_TITLE}>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                            <Box sx={BRIDGE_STYLES.FORM_CARD_ICON}>
                                <MoneyIcon sx={{ color: 'white', fontSize: 24 }} />
                            </Box>
                            <Box>
                                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                                    {editingId ? 'Edit Operational Cost' : 'Add Operational Cost'}
                                </Typography>
                                <Typography variant="caption" sx={{ opacity: 0.8 }}>
                                    {editingId ? 'Perbarui data biaya operasional' : 'Tambah biaya operasional baru'}
                                </Typography>
                            </Box>
                        </Box>
                    </DialogTitle>
                    <DialogContent sx={BRIDGE_STYLES.DIALOG_CONTENT}>
                        <Card sx={BRIDGE_STYLES.FORM_CARD}>
                            <CardContent sx={BRIDGE_STYLES.FORM_CARD_CONTENT}>
                                {/* Invoice & Category Section */}
                                <Box sx={BRIDGE_STYLES.FORM_SECTION_BLUE}>
                                    <Typography variant="subtitle2" sx={{ ...BRIDGE_STYLES.FORM_SECTION_LABEL, color: '#1976d2' }}>
                                        📄 Link Invoice & Kategori
                                    </Typography>
                                    <Grid container spacing={2}>
                                        <Grid item xs={12} sm={6}>
                                            <FormControl fullWidth size="small" sx={BRIDGE_STYLES.INPUT_MODERN}>
                                                <InputLabel>Link to Invoice</InputLabel>
                                                <Select
                                                    value={form.invoiceId}
                                                    onChange={(e) => handleInvoiceSelect(e.target.value)}
                                                    label="Link to Invoice"
                                                >
                                                    <MenuItem value="">-- No Invoice --</MenuItem>
                                                    {invoices.map(inv => (
                                                        <MenuItem key={inv.id} value={inv.id}>
                                                            {inv.invoiceNumber} - {inv.customer?.name || 'Unknown'}
                                                        </MenuItem>
                                                    ))}
                                                </Select>
                                            </FormControl>
                                        </Grid>
                                        <Grid item xs={12} sm={6}>
                                            <FormControl fullWidth size="small" sx={BRIDGE_STYLES.INPUT_MODERN}>
                                                <InputLabel>Category</InputLabel>
                                                <Select
                                                    value={form.category}
                                                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                                                    label="Category"
                                                >
                                                    {categories.map(cat => (
                                                        <MenuItem key={cat.value} value={cat.value}>{cat.label}</MenuItem>
                                                    ))}
                                                </Select>
                                            </FormControl>
                                        </Grid>
                                    </Grid>
                                </Box>

                                {/* Vendor & Date Section */}
                                <Box sx={BRIDGE_STYLES.FORM_SECTION_PURPLE}>
                                    <Typography variant="subtitle2" sx={{ ...BRIDGE_STYLES.FORM_SECTION_LABEL, color: '#9c27b0' }}>
                                        🏢 Vendor & Tanggal
                                    </Typography>
                                    <Grid container spacing={2}>
                                        <Grid item xs={12} sm={6}>
                                            <FormControl fullWidth size="small" sx={BRIDGE_STYLES.INPUT_MODERN}>
                                                <InputLabel>Vendor</InputLabel>
                                                <Select
                                                    value={form.vendorName}
                                                    onChange={(e) => setForm({ ...form, vendorName: e.target.value })}
                                                    label="Vendor"
                                                >
                                                    <MenuItem value="">-- Select Vendor --</MenuItem>
                                                    {vendors.map(v => (
                                                        <MenuItem key={v.id} value={v.companyName || v.name}>
                                                            {v.companyName || v.name}
                                                        </MenuItem>
                                                    ))}
                                                </Select>
                                            </FormControl>
                                        </Grid>
                                        <Grid item xs={12} sm={6}>
                                            <TextField
                                                fullWidth
                                                size="small"
                                                label="Date"
                                                type="date"
                                                value={form.date}
                                                onChange={(e) => setForm({ ...form, date: e.target.value })}
                                                InputLabelProps={{ shrink: true }}
                                                sx={BRIDGE_STYLES.INPUT_MODERN}
                                            />
                                        </Grid>
                                    </Grid>
                                </Box>

                                {/* Description Section */}
                                <Box sx={BRIDGE_STYLES.FORM_SECTION_GREEN}>
                                    <Typography variant="subtitle2" sx={{ ...BRIDGE_STYLES.FORM_SECTION_LABEL, color: '#4caf50' }}>
                                        📝 Deskripsi
                                    </Typography>
                                    <TextField
                                        fullWidth
                                        size="small"
                                        label="Description"
                                        value={form.description}
                                        onChange={(e) => setForm({ ...form, description: e.target.value })}
                                        multiline
                                        rows={2}
                                        sx={BRIDGE_STYLES.INPUT_MODERN}
                                    />
                                </Box>

                                {/* Amount & Status Section */}
                                <Box sx={BRIDGE_STYLES.FORM_SECTION_ORANGE}>
                                    <Typography variant="subtitle2" sx={{ ...BRIDGE_STYLES.FORM_SECTION_LABEL, color: '#ff9800' }}>
                                        💰 Jumlah & Status
                                    </Typography>
                                    <Grid container spacing={2}>
                                        <Grid item xs={12} sm={6}>
                                            <CurrencyInput
                                                label="Amount"
                                                value={form.amount}
                                                onChange={(val) => setForm({ ...form, amount: val })}
                                                size="small"
                                            />
                                        </Grid>
                                        <Grid item xs={12} sm={6}>
                                            <FormControl fullWidth size="small" sx={BRIDGE_STYLES.INPUT_MODERN}>
                                                <InputLabel>Status</InputLabel>
                                                <Select
                                                    value={form.status}
                                                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                                                    label="Status"
                                                >
                                                    <MenuItem value="pending">Pending</MenuItem>
                                                    <MenuItem value="paid">Paid</MenuItem>
                                                </Select>
                                            </FormControl>
                                        </Grid>
                                    </Grid>
                                </Box>

                                {/* Notes Section */}
                                <Box sx={BRIDGE_STYLES.FORM_SECTION_TEAL}>
                                    <Typography variant="subtitle2" sx={{ ...BRIDGE_STYLES.FORM_SECTION_LABEL, color: '#009688' }}>
                                        📋 Catatan Tambahan
                                    </Typography>
                                    <TextField
                                        fullWidth
                                        size="small"
                                        label="Notes"
                                        value={form.notes}
                                        onChange={(e) => setForm({ ...form, notes: e.target.value })}
                                        multiline
                                        rows={2}
                                        sx={BRIDGE_STYLES.INPUT_MODERN}
                                    />
                                </Box>
                            </CardContent>
                        </Card>
                    </DialogContent>
                    <DialogActions sx={BRIDGE_STYLES.DIALOG_ACTIONS}>
                        <Button onClick={() => setOpenDialog(false)} variant="outlined" sx={{ borderRadius: 2 }}>
                            Cancel
                        </Button>
                        <Button onClick={handleSave} variant="contained" sx={BRIDGE_STYLES.BUTTON_PRIMARY}>
                            {editingId ? 'Update' : 'Save'}
                        </Button>
                    </DialogActions>
                </Dialog>
            </Box>
        </Box>
    );
};

export default BRidgeOperationalCosts;
