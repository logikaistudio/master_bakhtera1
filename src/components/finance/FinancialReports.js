/**
 * Financial Reports - P&L, Balance Sheet, Trial Balance, Cash Flow
 */
import React, { useState, useEffect } from 'react';
import {
    Box,
    Card,
    CardContent,
    Typography,
    Tabs,
    Tab,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Grid,
    Divider,
} from '@mui/material';
import financeService from '../../services/financeService';

const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(amount || 0);
};

// Trial Balance Component
const TrialBalance = () => {
    const [trialBalance, setTrialBalance] = useState({ accounts: [], totalDebit: 0, totalCredit: 0 });

    useEffect(() => {
        setTrialBalance(financeService.getTrialBalance());
    }, []);

    return (
        <Card sx={{ borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
            <CardContent>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                    Neraca Saldo (Trial Balance)
                </Typography>

                <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid #e5e7eb', borderRadius: 2 }}>
                    <Table size="small">
                        <TableHead>
                            <TableRow sx={{ bgcolor: '#f9fafb' }}>
                                <TableCell sx={{ fontWeight: 600 }}>Kode</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Nama Akun</TableCell>
                                <TableCell sx={{ fontWeight: 600 }}>Tipe</TableCell>
                                <TableCell align="right" sx={{ fontWeight: 600 }}>Debit</TableCell>
                                <TableCell align="right" sx={{ fontWeight: 600 }}>Credit</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {trialBalance.accounts.map((acc) => (
                                <TableRow key={acc.code} hover>
                                    <TableCell sx={{ fontFamily: 'monospace' }}>{acc.code}</TableCell>
                                    <TableCell>{acc.name}</TableCell>
                                    <TableCell>{acc.type}</TableCell>
                                    <TableCell align="right">{acc.debit > 0 ? formatCurrency(acc.debit) : '-'}</TableCell>
                                    <TableCell align="right">{acc.credit > 0 ? formatCurrency(acc.credit) : '-'}</TableCell>
                                </TableRow>
                            ))}
                            <TableRow sx={{ bgcolor: '#f0f9ff' }}>
                                <TableCell colSpan={3} sx={{ fontWeight: 700 }}>TOTAL</TableCell>
                                <TableCell align="right" sx={{ fontWeight: 700 }}>{formatCurrency(trialBalance.totalDebit)}</TableCell>
                                <TableCell align="right" sx={{ fontWeight: 700 }}>{formatCurrency(trialBalance.totalCredit)}</TableCell>
                            </TableRow>
                        </TableBody>
                    </Table>
                </TableContainer>
            </CardContent>
        </Card>
    );
};

// Profit & Loss Component
const ProfitLoss = () => {
    const [pl, setPL] = useState({ revenue: 0, expenses: 0, netProfit: 0, revenueAccounts: [], expenseAccounts: [] });

    useEffect(() => {
        setPL(financeService.getProfitLoss());
    }, []);

    return (
        <Card sx={{ borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
            <CardContent>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                    Laporan Laba Rugi
                </Typography>

                {/* Revenue Section */}
                <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1, color: 'success.main' }}>
                    PENDAPATAN
                </Typography>
                <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid #e5e7eb', borderRadius: 2, mb: 2 }}>
                    <Table size="small">
                        <TableBody>
                            {pl.revenueAccounts.map((acc) => (
                                <TableRow key={acc.code}>
                                    <TableCell>{acc.code} - {acc.name}</TableCell>
                                    <TableCell align="right">{formatCurrency(Math.abs(acc.balance))}</TableCell>
                                </TableRow>
                            ))}
                            <TableRow sx={{ bgcolor: '#f0fdf4' }}>
                                <TableCell sx={{ fontWeight: 700 }}>Total Pendapatan</TableCell>
                                <TableCell align="right" sx={{ fontWeight: 700 }}>{formatCurrency(pl.revenue)}</TableCell>
                            </TableRow>
                        </TableBody>
                    </Table>
                </TableContainer>

                {/* Expense Section */}
                <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1, color: 'error.main' }}>
                    BIAYA-BIAYA
                </Typography>
                <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid #e5e7eb', borderRadius: 2, mb: 2 }}>
                    <Table size="small">
                        <TableBody>
                            {pl.expenseAccounts.map((acc) => (
                                <TableRow key={acc.code}>
                                    <TableCell>{acc.code} - {acc.name}</TableCell>
                                    <TableCell align="right">{formatCurrency(Math.abs(acc.balance))}</TableCell>
                                </TableRow>
                            ))}
                            <TableRow sx={{ bgcolor: '#fef2f2' }}>
                                <TableCell sx={{ fontWeight: 700 }}>Total Biaya</TableCell>
                                <TableCell align="right" sx={{ fontWeight: 700 }}>{formatCurrency(pl.expenses)}</TableCell>
                            </TableRow>
                        </TableBody>
                    </Table>
                </TableContainer>

                {/* Net Profit */}
                <Box sx={{
                    p: 2,
                    bgcolor: pl.netProfit >= 0 ? '#10b981' : '#ef4444',
                    color: 'white',
                    borderRadius: 2,
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                }}>
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                        {pl.netProfit >= 0 ? 'LABA BERSIH' : 'RUGI BERSIH'}
                    </Typography>
                    <Typography variant="h5" sx={{ fontWeight: 700 }}>
                        {formatCurrency(Math.abs(pl.netProfit))}
                    </Typography>
                </Box>
            </CardContent>
        </Card>
    );
};

// Balance Sheet Component
const BalanceSheetReport = () => {
    const [bs, setBS] = useState({ assets: [], liabilities: [], equity: [], totalAssets: 0, totalLiabilities: 0, totalEquity: 0, netProfit: 0 });

    useEffect(() => {
        setBS(financeService.getBalanceSheet());
    }, []);

    return (
        <Card sx={{ borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
            <CardContent>
                <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                    Neraca (Balance Sheet)
                </Typography>

                <Grid container spacing={3}>
                    {/* Assets */}
                    <Grid item xs={12} md={6}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1, color: 'primary.main' }}>
                            ASET
                        </Typography>
                        <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid #e5e7eb', borderRadius: 2 }}>
                            <Table size="small">
                                <TableBody>
                                    {bs.assets.map((acc) => (
                                        <TableRow key={acc.code}>
                                            <TableCell>{acc.code} - {acc.name}</TableCell>
                                            <TableCell align="right">{formatCurrency(acc.balance)}</TableCell>
                                        </TableRow>
                                    ))}
                                    <TableRow sx={{ bgcolor: '#f0f9ff' }}>
                                        <TableCell sx={{ fontWeight: 700 }}>Total Aset</TableCell>
                                        <TableCell align="right" sx={{ fontWeight: 700 }}>{formatCurrency(bs.totalAssets)}</TableCell>
                                    </TableRow>
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Grid>

                    {/* Liabilities & Equity */}
                    <Grid item xs={12} md={6}>
                        <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1, color: 'warning.main' }}>
                            KEWAJIBAN
                        </Typography>
                        <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid #e5e7eb', borderRadius: 2, mb: 2 }}>
                            <Table size="small">
                                <TableBody>
                                    {bs.liabilities.map((acc) => (
                                        <TableRow key={acc.code}>
                                            <TableCell>{acc.code} - {acc.name}</TableCell>
                                            <TableCell align="right">{formatCurrency(Math.abs(acc.balance))}</TableCell>
                                        </TableRow>
                                    ))}
                                    <TableRow sx={{ bgcolor: '#fffbeb' }}>
                                        <TableCell sx={{ fontWeight: 700 }}>Total Kewajiban</TableCell>
                                        <TableCell align="right" sx={{ fontWeight: 700 }}>{formatCurrency(bs.totalLiabilities)}</TableCell>
                                    </TableRow>
                                </TableBody>
                            </Table>
                        </TableContainer>

                        <Typography variant="subtitle2" sx={{ fontWeight: 600, mb: 1, color: 'secondary.main' }}>
                            EKUITAS
                        </Typography>
                        <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid #e5e7eb', borderRadius: 2 }}>
                            <Table size="small">
                                <TableBody>
                                    {bs.equity.map((acc) => (
                                        <TableRow key={acc.code}>
                                            <TableCell>{acc.code} - {acc.name}</TableCell>
                                            <TableCell align="right">{formatCurrency(Math.abs(acc.balance))}</TableCell>
                                        </TableRow>
                                    ))}
                                    <TableRow>
                                        <TableCell>Laba Periode Berjalan</TableCell>
                                        <TableCell align="right">{formatCurrency(bs.netProfit)}</TableCell>
                                    </TableRow>
                                    <TableRow sx={{ bgcolor: '#faf5ff' }}>
                                        <TableCell sx={{ fontWeight: 700 }}>Total Ekuitas</TableCell>
                                        <TableCell align="right" sx={{ fontWeight: 700 }}>{formatCurrency(bs.totalEquity)}</TableCell>
                                    </TableRow>
                                </TableBody>
                            </Table>
                        </TableContainer>
                    </Grid>
                </Grid>
            </CardContent>
        </Card>
    );
};

// Main Financial Reports Component
const FinancialReports = () => {
    const [activeTab, setActiveTab] = useState(0);

    return (
        <Box>
            <Card sx={{ borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.08)', mb: 3 }}>
                <Tabs
                    value={activeTab}
                    onChange={(e, v) => setActiveTab(v)}
                    sx={{
                        borderBottom: 1,
                        borderColor: 'divider',
                        '& .MuiTab-root': { textTransform: 'none', fontWeight: 500 },
                    }}
                >
                    <Tab label="Laba Rugi" />
                    <Tab label="Neraca" />
                    <Tab label="Neraca Saldo" />
                </Tabs>
            </Card>

            {activeTab === 0 && <ProfitLoss />}
            {activeTab === 1 && <BalanceSheetReport />}
            {activeTab === 2 && <TrialBalance />}
        </Box>
    );
};

export default FinancialReports;
