/**
 * General Ledger - Account-by-account transactions
 */
import React, { useState, useEffect } from 'react';
import {
    Box,
    Card,
    CardContent,
    Typography,
    FormControl,
    InputLabel,
    Select,
    MenuItem,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Chip,
    Grid,
} from '@mui/material';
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

const GeneralLedger = () => {
    const [ledger, setLedger] = useState([]);
    const [selectedAccount, setSelectedAccount] = useState('all');
    const [coa, setCoa] = useState([]);

    useEffect(() => {
        setCoa(financeService.getCOA());
        setLedger(financeService.getGeneralLedger());
    }, []);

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

    const filteredLedger = selectedAccount === 'all'
        ? ledger.filter(acc => acc.entries.length > 0)
        : ledger.filter(acc => acc.code === selectedAccount);

    return (
        <Box>
            {/* Filter */}
            <Card sx={{ borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.08)', mb: 3 }}>
                <CardContent sx={{ p: 2 }}>
                    <FormControl size="small" sx={{ minWidth: 300 }}>
                        <InputLabel>Pilih Akun</InputLabel>
                        <Select
                            value={selectedAccount}
                            label="Pilih Akun"
                            onChange={(e) => setSelectedAccount(e.target.value)}
                        >
                            <MenuItem value="all">Semua Akun (dengan transaksi)</MenuItem>
                            {coa.map((acc) => (
                                <MenuItem key={acc.code} value={acc.code}>
                                    {acc.code} - {acc.name}
                                </MenuItem>
                            ))}
                        </Select>
                    </FormControl>
                </CardContent>
            </Card>

            {/* Ledger by Account */}
            {filteredLedger.length === 0 ? (
                <Card sx={{ borderRadius: 3, p: 4, textAlign: 'center' }}>
                    <Typography color="text.secondary">
                        {selectedAccount === 'all'
                            ? 'Belum ada transaksi di buku besar'
                            : 'Akun ini belum memiliki transaksi'}
                    </Typography>
                </Card>
            ) : (
                filteredLedger.map((account) => (
                    <Card key={account.code} sx={{ borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.08)', mb: 3 }}>
                        <CardContent>
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                                        {account.code} - {account.name}
                                    </Typography>
                                    <Chip
                                        label={account.type}
                                        size="small"
                                        color={getTypeColor(account.type)}
                                        variant="outlined"
                                    />
                                </Box>
                                <Box sx={{ textAlign: 'right' }}>
                                    <Typography variant="caption" color="text.secondary">Saldo</Typography>
                                    <Typography
                                        variant="h6"
                                        sx={{
                                            fontWeight: 600,
                                            color: account.balance >= 0 ? 'success.main' : 'error.main'
                                        }}
                                    >
                                        {formatCurrency(Math.abs(account.balance))}
                                        <Typography component="span" variant="caption" sx={{ ml: 1 }}>
                                            ({account.balance >= 0 ? 'D' : 'C'})
                                        </Typography>
                                    </Typography>
                                </Box>
                            </Box>

                            <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid #e5e7eb', borderRadius: 2 }}>
                                <Table size="small">
                                    <TableHead>
                                        <TableRow sx={{ bgcolor: '#f9fafb' }}>
                                            <TableCell sx={{ fontWeight: 600 }}>Tanggal</TableCell>
                                            <TableCell sx={{ fontWeight: 600 }}>Referensi</TableCell>
                                            <TableCell sx={{ fontWeight: 600 }}>Keterangan</TableCell>
                                            <TableCell align="right" sx={{ fontWeight: 600 }}>Debit</TableCell>
                                            <TableCell align="right" sx={{ fontWeight: 600 }}>Credit</TableCell>
                                        </TableRow>
                                    </TableHead>
                                    <TableBody>
                                        {account.entries.map((entry, idx) => (
                                            <TableRow key={idx} hover>
                                                <TableCell>{formatDate(entry.date)}</TableCell>
                                                <TableCell>
                                                    <Typography variant="body2" sx={{ fontFamily: 'monospace', fontSize: '0.75rem' }}>
                                                        {entry.reference}
                                                    </Typography>
                                                </TableCell>
                                                <TableCell>{entry.description}</TableCell>
                                                <TableCell align="right">
                                                    {entry.debit > 0 && (
                                                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                                            {formatCurrency(entry.debit)}
                                                        </Typography>
                                                    )}
                                                </TableCell>
                                                <TableCell align="right">
                                                    {entry.credit > 0 && (
                                                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                                            {formatCurrency(entry.credit)}
                                                        </Typography>
                                                    )}
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </TableContainer>
                        </CardContent>
                    </Card>
                ))
            )}
        </Box>
    );
};

export default GeneralLedger;
