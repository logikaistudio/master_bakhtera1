/**
 * Payment Recording - Record payments for AR and AP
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
    Button,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    TextField,
    Alert,
    Grid,
    Tabs,
    Tab,
} from '@mui/material';
import {
    Payment as PaymentIcon,
    TrendingUp as ARIcon,
    TrendingDown as APIcon,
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

const PaymentRecording = ({ onRefresh }) => {
    const [activeTab, setActiveTab] = useState(0);
    const [unpaidInvoices, setUnpaidInvoices] = useState([]);
    const [unpaidCosts, setUnpaidCosts] = useState([]);
    const [dialogOpen, setDialogOpen] = useState(false);
    const [paymentType, setPaymentType] = useState('customer'); // 'customer' or 'vendor'
    const [selectedItem, setSelectedItem] = useState(null);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(null);
    const [formData, setFormData] = useState({
        date: new Date().toISOString().split('T')[0],
        amount: '',
        method: 'bank',
        notes: '',
    });

    useEffect(() => {
        loadData();
    }, []);

    const loadData = () => {
        setUnpaidInvoices(financeService.getUnpaidInvoices());
        setUnpaidCosts(financeService.getUnpaidCosts());
    };

    const handleOpenPaymentDialog = (item, type) => {
        setError(null);
        setPaymentType(type);
        setSelectedItem(item);
        setFormData({
            date: new Date().toISOString().split('T')[0],
            amount: (item.totalAmount || item.amount || 0).toString(),
            method: 'bank',
            notes: '',
        });
        setDialogOpen(true);
    };

    const handleCloseDialog = () => {
        setDialogOpen(false);
        setError(null);
        setSelectedItem(null);
    };

    const handleRecordPayment = () => {
        try {
            if (!formData.amount || parseFloat(formData.amount) <= 0) {
                setError('Jumlah pembayaran harus lebih dari 0');
                return;
            }

            if (paymentType === 'customer') {
                financeService.recordCustomerPayment(selectedItem.id, formData);
                setSuccess(`Pembayaran invoice ${selectedItem.invoiceNumber || selectedItem.id} berhasil dicatat`);
            } else {
                financeService.recordVendorPayment(selectedItem.id, formData);
                setSuccess(`Pembayaran ke ${selectedItem.vendorName || 'Vendor'} berhasil dicatat`);
            }

            loadData();
            handleCloseDialog();
            if (onRefresh) onRefresh();

            setTimeout(() => setSuccess(null), 5000);
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <Box>
            {success && (
                <Alert severity="success" sx={{ mb: 2 }} onClose={() => setSuccess(null)}>
                    {success}
                </Alert>
            )}

            <Card sx={{ borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
                <Tabs
                    value={activeTab}
                    onChange={(e, v) => setActiveTab(v)}
                    sx={{
                        borderBottom: 1,
                        borderColor: 'divider',
                        '& .MuiTab-root': { textTransform: 'none', fontWeight: 500 },
                    }}
                >
                    <Tab icon={<ARIcon />} iconPosition="start" label={`Penerimaan (${unpaidInvoices.length})`} />
                    <Tab icon={<APIcon />} iconPosition="start" label={`Pengeluaran (${unpaidCosts.length})`} />
                </Tabs>

                <CardContent>
                    {activeTab === 0 && (
                        <>
                            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                                Penerimaan Pembayaran dari Customer
                            </Typography>
                            <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid #e5e7eb', borderRadius: 2 }}>
                                <Table size="small">
                                    <TableHead>
                                        <TableRow sx={{ bgcolor: '#f9fafb' }}>
                                            <TableCell sx={{ fontWeight: 600 }}>Invoice</TableCell>
                                            <TableCell sx={{ fontWeight: 600 }}>Customer</TableCell>
                                            <TableCell sx={{ fontWeight: 600 }}>Tanggal</TableCell>
                                            <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                                            <TableCell align="right" sx={{ fontWeight: 600 }}>Jumlah</TableCell>
                                            <TableCell align="center" sx={{ fontWeight: 600 }}>Aksi</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {unpaidInvoices.length === 0 ? (
                                            <TableRow>
                                                <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                                                    <Typography color="text.secondary">Tidak ada invoice yang belum dibayar</Typography>
                                                </TableCell>
                                            </TableRow>
                                        ) : (
                                            unpaidInvoices.map((invoice) => (
                                                <TableRow key={invoice.id} hover>
                                                    <TableCell>
                                                        <Typography variant="body2" sx={{ fontFamily: 'monospace', fontWeight: 600 }}>
                                                            {invoice.invoiceNumber || invoice.id}
                                                        </Typography>
                                                    </TableCell>
                                                    <TableCell>{invoice.customerName || '-'}</TableCell>
                                                    <TableCell>{formatDate(invoice.createdAt || invoice.date)}</TableCell>
                                                    <TableCell>
                                                        <Chip label={invoice.status || 'Unpaid'} size="small" color="warning" sx={{ fontSize: '0.7rem' }} />
                                                    </TableCell>
                                                    <TableCell align="right">
                                                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                                            {formatCurrency(invoice.totalAmount || invoice.amount)}
                                                        </Typography>
                                                    </TableCell>
                                                    <TableCell align="center">
                                                        <Button
                                                            size="small"
                                                            variant="contained"
                                                            color="success"
                                                            startIcon={<PaymentIcon />}
                                                            onClick={() => handleOpenPaymentDialog(invoice, 'customer')}
                                                            sx={{ fontSize: '0.7rem' }}
                                                        >
                                                            Terima
                                                        </Button>
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                        )}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </>
                    )}

                    {activeTab === 1 && (
                        <>
                            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                                Pembayaran ke Vendor
                            </Typography>
                            <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid #e5e7eb', borderRadius: 2 }}>
                                <Table size="small">
                                    <TableHead>
                                        <TableRow sx={{ bgcolor: '#f9fafb' }}>
                                            <TableCell sx={{ fontWeight: 600 }}>Referensi</TableCell>
                                            <TableCell sx={{ fontWeight: 600 }}>Vendor/Keterangan</TableCell>
                                            <TableCell sx={{ fontWeight: 600 }}>Tanggal</TableCell>
                                            <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                                            <TableCell align="right" sx={{ fontWeight: 600 }}>Jumlah</TableCell>
                                            <TableCell align="center" sx={{ fontWeight: 600 }}>Aksi</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {unpaidCosts.length === 0 ? (
                                            <TableRow>
                                                <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                                                    <Typography color="text.secondary">Tidak ada biaya yang belum dibayar</Typography>
                                                </TableCell>
                                            </TableRow>
                                        ) : (
                                            unpaidCosts.map((cost) => (
                                                <TableRow key={cost.id} hover>
                                                    <TableCell>
                                                        <Typography variant="body2" sx={{ fontFamily: 'monospace', fontWeight: 600 }}>
                                                            {cost.id}
                                                        </Typography>
                                                    </TableCell>
                                                    <TableCell>{cost.vendorName || cost.description || '-'}</TableCell>
                                                    <TableCell>{formatDate(cost.date)}</TableCell>
                                                    <TableCell>
                                                        <Chip label={cost.status || 'Unpaid'} size="small" color="warning" sx={{ fontSize: '0.7rem' }} />
                                                    </TableCell>
                                                    <TableCell align="right">
                                                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                                            {formatCurrency(cost.amount || cost.totalAmount)}
                                                        </Typography>
                                                    </TableCell>
                                                    <TableCell align="center">
                                                        <Button
                                                            size="small"
                                                            variant="contained"
                                                            color="error"
                                                            startIcon={<PaymentIcon />}
                                                            onClick={() => handleOpenPaymentDialog(cost, 'vendor')}
                                                            sx={{ fontSize: '0.7rem' }}
                                                        >
                                                            Bayar
                                                        </Button>
                                                    </TableCell>
                                                </TableRow>
                                            ))
                                        )}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </>
                    )}
                </CardContent>
            </Card>

            {/* Payment Dialog */}
            <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
                <DialogTitle sx={{
                    bgcolor: paymentType === 'customer' ? '#10b981' : '#ef4444',
                    color: 'white'
                }}>
                    {paymentType === 'customer' ? 'Terima Pembayaran' : 'Catat Pembayaran'}
                </DialogTitle>
                <DialogContent sx={{ pt: 3 }}>
                    {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

                    {selectedItem && (
                        <Box sx={{ mb: 3, p: 2, bgcolor: '#f9fafb', borderRadius: 2 }}>
                            <Typography variant="body2" color="text.secondary">
                                {paymentType === 'customer' ? 'Invoice' : 'Biaya'}
                            </Typography>
                            <Typography variant="h6" sx={{ fontWeight: 600 }}>
                                {paymentType === 'customer'
                                    ? `${selectedItem.invoiceNumber || selectedItem.id} - ${selectedItem.customerName || 'Customer'}`
                                    : `${selectedItem.vendorName || 'Vendor'} - ${selectedItem.description || selectedItem.id}`}
                            </Typography>
                            <Typography variant="body2" color="text.secondary">
                                Total: {formatCurrency(selectedItem.totalAmount || selectedItem.amount)}
                            </Typography>
                        </Box>
                    )}

                    <Grid container spacing={2}>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                fullWidth
                                type="date"
                                label="Tanggal Pembayaran"
                                value={formData.date}
                                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                                InputLabelProps={{ shrink: true }}
                            />
                        </Grid>
                        <Grid item xs={12} sm={6}>
                            <TextField
                                fullWidth
                                type="number"
                                label="Jumlah"
                                value={formData.amount}
                                onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <FormControl fullWidth>
                                <InputLabel>Metode Pembayaran</InputLabel>
                                <Select
                                    value={formData.method}
                                    label="Metode Pembayaran"
                                    onChange={(e) => setFormData({ ...formData, method: e.target.value })}
                                >
                                    <MenuItem value="bank">Transfer Bank</MenuItem>
                                    <MenuItem value="cash">Tunai (Kas)</MenuItem>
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
                                placeholder="Catatan pembayaran (opsional)"
                            />
                        </Grid>
                    </Grid>
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={handleCloseDialog}>Batal</Button>
                    <Button
                        variant="contained"
                        onClick={handleRecordPayment}
                        color={paymentType === 'customer' ? 'success' : 'error'}
                    >
                        {paymentType === 'customer' ? 'Terima Pembayaran' : 'Catat Pembayaran'}
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default PaymentRecording;
