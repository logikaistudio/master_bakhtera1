/**
 * AR Summary - Accounts Receivable with Aging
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
    LinearProgress,
} from '@mui/material';
import financeService from '../../services/financeService';

const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(amount || 0);
};

const ARSummary = () => {
    const [arData, setArData] = useState({ items: [], total: 0, aging: {}, count: 0 });

    useEffect(() => {
        setArData(financeService.getARSummary());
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
                background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                color: 'white',
                mb: 3,
            }}>
                <CardContent sx={{ p: 3 }}>
                    <Grid container spacing={3} alignItems="center">
                        <Grid item xs={12} md={4}>
                            <Typography variant="body2" sx={{ opacity: 0.8 }}>Total Piutang</Typography>
                            <Typography variant="h3" sx={{ fontWeight: 700 }}>
                                {formatCurrency(arData.total)}
                            </Typography>
                            <Typography variant="body2" sx={{ opacity: 0.8, mt: 1 }}>
                                {arData.count} invoice outstanding
                            </Typography>
                        </Grid>
                        <Grid item xs={12} md={8}>
                            <Typography variant="body2" sx={{ opacity: 0.8, mb: 1 }}>Aging Breakdown</Typography>
                            <Grid container spacing={1}>
                                {Object.entries(arData.aging).map(([key, value]) => {
                                    const label = key === 'current' ? 'Current' : key === '>90' ? '>90 Hari' : `${key} Hari`;
                                    const colorKey = key === 'current' ? 'Current' : key === '>90' ? '>90 Days' : `${key} Days`;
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

            {/* AR Details Table */}
            <Card sx={{ borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
                <CardContent>
                    <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                        Detail Piutang
                    </Typography>

                    <TableContainer component={Paper} elevation={0} sx={{ border: '1px solid #e5e7eb', borderRadius: 2 }}>
                        <Table size="small">
                            <TableHead>
                                <TableRow sx={{ bgcolor: '#f9fafb' }}>
                                    <TableCell sx={{ fontWeight: 600 }}>Invoice</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>Customer</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>Aging</TableCell>
                                    <TableCell sx={{ fontWeight: 600 }}>Overdue</TableCell>
                                    <TableCell align="right" sx={{ fontWeight: 600 }}>Jumlah</TableCell>
                                </TableRow>
                            </TableHead>
                            <TableBody>
                                {arData.items.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={6} align="center" sx={{ py: 4 }}>
                                            <Typography color="text.secondary">Tidak ada piutang outstanding</Typography>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    arData.items.map((item) => (
                                        <TableRow key={item.id} hover>
                                            <TableCell>
                                                <Typography variant="body2" sx={{ fontFamily: 'monospace', fontWeight: 600 }}>
                                                    {item.invoiceNumber || item.id}
                                                </Typography>
                                            </TableCell>
                                            <TableCell>{item.customerName || '-'}</TableCell>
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

export default ARSummary;
