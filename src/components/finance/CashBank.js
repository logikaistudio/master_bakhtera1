/**
 * Cash & Bank Summary - Cash In/Out and Balance
 */
import React, { useState, useEffect } from 'react';
import {
    Box,
    Card,
    CardContent,
    Typography,
    Grid,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Chip,
} from '@mui/material';
import {
    TrendingUp as CashInIcon,
    TrendingDown as CashOutIcon,
    AccountBalance as BalanceIcon,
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

const CashBank = () => {
    const [summary, setSummary] = useState({ cashIn: 0, cashOut: 0, balance: 0 });
    const [transactions, setTransactions] = useState([]);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = () => {
        const cashBankSummary = financeService.calculateCashBankSummary();
        setSummary(cashBankSummary);

        // Get cash-related journals
        const journals = financeService.getJournals();
        const cashTransactions = journals.filter(
            j => j.debitAccount === '1000' || j.debitAccount === '1100' ||
                j.creditAccount === '1000' || j.creditAccount === '1100'
        ).sort((a, b) => new Date(b.date) - new Date(a.date));
        setTransactions(cashTransactions);
    };

    return (
        <Box>
            {/* Summary Cards */}
            <Grid container spacing={3} sx={{ mb: 3 }}>
                <Grid item xs={12} md={4}>
                    <Card sx={{
                        borderRadius: 3,
                        background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                        color: 'white',
                    }}>
                        <CardContent sx={{ p: 3 }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Box>
                                    <Typography variant="body2" sx={{ opacity: 0.8 }}>Cash In</Typography>
                                    <Typography variant="h4" sx={{ fontWeight: 700 }}>
                                        {formatCurrency(summary.cashIn)}
                                    </Typography>
                                </Box>
                                <CashInIcon sx={{ fontSize: 40, opacity: 0.3 }} />
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid item xs={12} md={4}>
                    <Card sx={{
                        borderRadius: 3,
                        background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                        color: 'white',
                    }}>
                        <CardContent sx={{ p: 3 }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Box>
                                    <Typography variant="body2" sx={{ opacity: 0.8 }}>Cash Out</Typography>
                                    <Typography variant="h4" sx={{ fontWeight: 700 }}>
                                        {formatCurrency(summary.cashOut)}
                                    </Typography>
                                </Box>
                                <CashOutIcon sx={{ fontSize: 40, opacity: 0.3 }} />
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>
                <Grid item xs={12} md={4}>
                    <Card sx={{
                        borderRadius: 3,
                        background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                        color: 'white',
                    }}>
                        <CardContent sx={{ p: 3 }}>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                <Box>
                                    <Typography variant="body2" sx={{ opacity: 0.8 }}>Saldo Akhir</Typography>
                                    <Typography variant="h4" sx={{ fontWeight: 700 }}>
                                        {formatCurrency(summary.balance)}
                                    </Typography>
                                </Box>
                                <BalanceIcon sx={{ fontSize: 40, opacity: 0.3 }} />
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            {/* Transactions Table */}
            <Card sx={{ borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
                <CardContent>
                    <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                        Transaksi Kas & Bank
                    </Typography>

                    <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid #e5e7eb', borderRadius: 2 }}>
                        <Table size="small">
                            <TableHead>
                                <TableRow sx={{ bgcolor: '#f9fafb' }}>
                                    <TableCell sx={{ fontWeight: 600 }}>Tanggal</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>Referensi</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>Keterangan</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>Tipe</TableCell>
                                    <TableCell align="right" sx={{ fontWeight: 600 }}>Masuk</TableCell>
                                    <TableCell align="right" sx={{ fontWeight: 600 }}>Keluar</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {transactions.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                                            <Typography color="text.secondary">Belum ada transaksi kas/bank</Typography>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    transactions.map((t) => {
                                        const isCashIn = t.debitAccount === '1000' || t.debitAccount === '1100';
                                        return (
                                            <TableRow key={t.id} hover>
                                                <TableCell>{formatDate(t.date)}</TableCell>
                                                <TableCell>
                                                    <Typography variant="body2" sx={{ fontFamily: 'monospace', fontSize: '0.75rem' }}>
                                                        {t.reference}
                                                    </Typography>
                                                </TableCell>
                                                <TableCell>{t.description}</TableCell>
                                                <TableCell>
                                                    <Chip
                                                        label={isCashIn ? 'Masuk' : 'Keluar'}
                                                        size="small"
                                                        color={isCashIn ? 'success' : 'error'}
                                                        sx={{ fontSize: '0.7rem' }}
                                                    />
                                                </TableCell>
                                                <TableCell align="right">
                                                    <Typography variant="body2" sx={{ color: 'success.main', fontWeight: 600 }}>
                                                        {isCashIn ? formatCurrency(t.amount) : '-'}
                                                    </Typography>
                                                </TableCell>
                                                <TableCell align="right">
                                                    <Typography variant="body2" sx={{ color: 'error.main', fontWeight: 600 }}>
                                                        {!isCashIn ? formatCurrency(t.amount) : '-'}
                                                    </Typography>
                                                </TableCell>
                                            </TableRow>
                                        );
                                    })
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </CardContent>
            </Card>
        </Box>
    );
};

export default CashBank;
