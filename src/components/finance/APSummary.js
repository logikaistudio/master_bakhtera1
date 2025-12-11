/**
 * AP Summary - Accounts Payable with Aging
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
import financeService from '../../services/financeService';

const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(amount || 0);
};

const APSummary = () => {
    const [apData, setApData] = useState({ items: [], total: 0, aging: {}, count: 0 });

    useEffect(() => {
        setApData(financeService.getAPSummary());
    }, []);

    const agingColors = {
        'Current': '#10b981',
        '1-30 Days': '#3b82f6',
        '31-60 Days': '#f59e0b',
        '61-90 Days': '#f97316',
        '>90 Days': '#ef4444',
    };

    return (
        <Box>
            {/* Summary Card */}
            <Card sx={{
                borderRadius: 3,
                background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                color: 'white',
                mb: 3,
            }}>
                <CardContent sx={{ p: 3 }}>
                    <Grid container spacing={3} alignItems="center">
                        <Grid item xs={12} md={4}>
                            <Typography variant="body2" sx={{ opacity: 0.8 }}>Total Hutang</Typography>
                            <Typography variant="h3" sx={{ fontWeight: 700 }}>
                                {formatCurrency(apData.total)}
                            </Typography>
                            <Typography variant="body2" sx={{ opacity: 0.8, mt: 1 }}>
                                {apData.count} tagihan belum bayar
                            </Typography>
                        </Grid>
                        <Grid item xs={12} md={8}>
                            <Typography variant="body2" sx={{ opacity: 0.8, mb: 1 }}>Aging Breakdown</Typography>
                            <Grid container spacing={1}>
                                {Object.entries(apData.aging).map(([key, value]) => {
                                    const label = key === 'current' ? 'Current' : key === '>90' ? '>90 Hari' : `${key} Hari`;
                                    return (
                                        <Grid item xs={6} sm={4} md={2.4} key={key}>
                                            <Box sx={{ bgcolor: 'rgba(255,255,255,0.2)', borderRadius: 2, p: 1.5, textAlign: 'center' }}>
                                                <Typography variant="caption" sx={{ opacity: 0.9 }}>{label}</Typography>
                                                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                                    {formatCurrency(value)}
                                                </Typography>
                                            </Box>
                                        </Grid>
                                    );
                                })}
                            </Grid>
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>

            {/* AP Details Table */}
            <Card sx={{ borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
                <CardContent>
                    <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                        Detail Hutang
                    </Typography>

                    <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid #e5e7eb', borderRadius: 2 }}>
                        <Table size="small">
                            <TableHead>
                                <TableRow sx={{ bgcolor: '#f9fafb' }}>
                                    <TableCell sx={{ fontWeight: 600 }}>Referensi</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>Vendor/Keterangan</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>Aging</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>Overdue</TableCell>
                                    <TableCell align="right" sx={{ fontWeight: 600 }}>Jumlah</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {apData.items.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                                            <Typography color="text.secondary">Tidak ada hutang outstanding</Typography>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    apData.items.map((item) => (
                                        <TableRow key={item.id} hover>
                                            <TableCell>
                                                <Typography variant="body2" sx={{ fontFamily: 'monospace', fontWeight: 600 }}>
                                                    {item.id}
                                                </Typography>
                                            </TableCell>
                                            <TableCell>{item.vendorName || item.description || '-'}</TableCell>
                                            <TableCell>
                                                <Chip label={item.status || 'Unpaid'} size="small" color="warning" sx={{ fontSize: '0.7rem' }} />
                                            </TableCell>
                                            <TableCell>
                                                <Chip
                                                    label={item.aging}
                                                    size="small"
                                                    sx={{
                                                        fontSize: '0.7rem',
                                                        bgcolor: agingColors[item.aging] || '#gray',
                                                        color: 'white',
                                                    }}
                                                />
                                            </TableCell>
                                            <TableCell>
                                                <Typography variant="body2" color={item.daysOverdue > 0 ? 'error.main' : 'text.secondary'}>
                                                    {item.daysOverdue > 0 ? `${item.daysOverdue} hari` : '-'}
                                                </Typography>
                                            </TableCell>
                                            <TableCell align="right">
                                                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                                    {formatCurrency(item.amount)}
                                                </Typography>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </TableContainer>
                </CardContent>
            </Card>
        </Box>
    );
};

export default APSummary;
