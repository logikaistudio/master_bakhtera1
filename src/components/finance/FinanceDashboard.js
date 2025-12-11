/**
 * Finance Dashboard - Overview of financial status
 */
import React, { useState, useEffect } from 'react';
import {
    Box,
    Grid,
    Card,
    CardContent,
    Typography,
    LinearProgress,
} from '@mui/material';
import {
    AccountBalance as CashIcon,
    TrendingUp as ARIcon,
    TrendingDown as APIcon,
    AttachMoney as ProfitIcon,
    Receipt as InvoiceIcon,
    Assessment as ChartIcon,
} from '@mui/icons-material';
import financeService from '../../services/financeService';

const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0,
    }).format(amount || 0);
};

const StatCard = ({ title, value, subtitle, icon, color, trend }) => (
    <Card
        sx={{
            height: '100%',
            background: `linear-gradient(135deg, ${color} 0%, ${color}dd 100%)`,
            color: 'white',
            borderRadius: 3,
            boxShadow: `0 8px 24px ${color}40`,
            transition: 'transform 0.2s',
            '&:hover': { transform: 'translateY(-4px)' },
        }}
    >
        <CardContent sx={{ p: 3 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <Box>
                    <Typography variant="body2" sx={{ opacity: 0.8, mb: 1, fontWeight: 500 }}>
                        {title}
                    </Typography>
                    <Typography variant="h4" sx={{ fontWeight: 700, mb: 0.5 }}>
                        {typeof value === 'number' ? formatCurrency(value) : value}
                    </Typography>
                    {subtitle && (
                        <Typography variant="caption" sx={{ opacity: 0.9 }}>
                            {subtitle}
                        </Typography>
                    )}
                </Box>
                <Box
                    sx={{
                        p: 1.5,
                        borderRadius: 2,
                        bgcolor: 'rgba(255,255,255,0.2)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                    }}
                >
                    {icon}
                </Box>
            </Box>
        </CardContent>
    </Card>
);

const FinanceDashboard = ({ onRefresh }) => {
    const [stats, setStats] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        loadDashboardData();
    }, []);

    const loadDashboardData = () => {
        setLoading(true);
        try {
            const dashboardStats = financeService.getDashboardStats();
            setStats(dashboardStats);
        } catch (error) {
            console.error('Error loading dashboard:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <LinearProgress />;
    }

    const arAging = financeService.getARSummary().aging;
    const apAging = financeService.getAPSummary().aging;

    return (
        <Box>
            {/* Main KPI Cards */}
            <Grid container spacing={3} sx={{ mb: 4 }}>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard
                        title="Total Kas & Bank"
                        value={stats?.totalCash || 0}
                        subtitle={`In: ${formatCurrency(stats?.cashIn)} | Out: ${formatCurrency(stats?.cashOut)}`}
                        icon={<CashIcon sx={{ fontSize: 28 }} />}
                        color="#10b981"
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard
                        title="Total Piutang (AR)"
                        value={stats?.totalAR || 0}
                        subtitle={`${stats?.arCount || 0} invoice outstanding`}
                        icon={<ARIcon sx={{ fontSize: 28 }} />}
                        color="#3b82f6"
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard
                        title="Total Hutang (AP)"
                        value={stats?.totalAP || 0}
                        subtitle={`${stats?.apCount || 0} tagihan belum bayar`}
                        icon={<APIcon sx={{ fontSize: 28 }} />}
                        color="#f59e0b"
                    />
                </Grid>
                <Grid item xs={12} sm={6} md={3}>
                    <StatCard
                        title="Net Profit"
                        value={stats?.netProfit || 0}
                        subtitle={`Revenue: ${formatCurrency(stats?.revenue)}`}
                        icon={<ProfitIcon sx={{ fontSize: 28 }} />}
                        color={stats?.netProfit >= 0 ? '#8b5cf6' : '#ef4444'}
                    />
                </Grid>
            </Grid>

            {/* AR & AP Aging Summary */}
            <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                    <Card sx={{ borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
                        <CardContent>
                            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, color: '#3b82f6' }}>
                                Aging Piutang (AR)
                            </Typography>
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                                {[
                                    { label: 'Current', value: arAging?.current || 0, color: '#10b981' },
                                    { label: '1-30 Hari', value: arAging?.['1-30'] || 0, color: '#3b82f6' },
                                    { label: '31-60 Hari', value: arAging?.['31-60'] || 0, color: '#f59e0b' },
                                    { label: '61-90 Hari', value: arAging?.['61-90'] || 0, color: '#f97316' },
                                    { label: '>90 Hari', value: arAging?.['>90'] || 0, color: '#ef4444' },
                                ].map((item) => (
                                    <Box key={item.label} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                            <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: item.color }} />
                                            <Typography variant="body2">{item.label}</Typography>
                                        </Box>
                                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                            {formatCurrency(item.value)}
                                        </Typography>
                                    </Box>
                                ))}
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>

                <Grid item xs={12} md={6}>
                    <Card sx={{ borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
                        <CardContent>
                            <Typography variant="h6" sx={{ fontWeight: 600, mb: 2, color: '#f59e0b' }}>
                                Aging Hutang (AP)
                            </Typography>
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1.5 }}>
                                {[
                                    { label: 'Current', value: apAging?.current || 0, color: '#10b981' },
                                    { label: '1-30 Hari', value: apAging?.['1-30'] || 0, color: '#3b82f6' },
                                    { label: '31-60 Hari', value: apAging?.['31-60'] || 0, color: '#f59e0b' },
                                    { label: '61-90 Hari', value: apAging?.['61-90'] || 0, color: '#f97316' },
                                    { label: '>90 Hari', value: apAging?.['>90'] || 0, color: '#ef4444' },
                                ].map((item) => (
                                    <Box key={item.label} sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                                            <Box sx={{ width: 12, height: 12, borderRadius: '50%', bgcolor: item.color }} />
                                            <Typography variant="body2">{item.label}</Typography>
                                        </Box>
                                        <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                            {formatCurrency(item.value)}
                                        </Typography>
                                    </Box>
                                ))}
                            </Box>
                        </CardContent>
                    </Card>
                </Grid>
            </Grid>

            {/* Quick Summary */}
            <Card sx={{ mt: 3, borderRadius: 3, boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}>
                <CardContent>
                    <Typography variant="h6" sx={{ fontWeight: 600, mb: 2 }}>
                        Ringkasan Keuangan
                    </Typography>
                    <Grid container spacing={2}>
                        <Grid item xs={6} md={3}>
                            <Box sx={{ textAlign: 'center', p: 2, bgcolor: '#f0fdf4', borderRadius: 2 }}>
                                <Typography variant="h5" sx={{ fontWeight: 700, color: '#10b981' }}>
                                    {formatCurrency(stats?.revenue || 0)}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">Total Pendapatan</Typography>
                            </Box>
                        </Grid>
                        <Grid item xs={6} md={3}>
                            <Box sx={{ textAlign: 'center', p: 2, bgcolor: '#fef2f2', borderRadius: 2 }}>
                                <Typography variant="h5" sx={{ fontWeight: 700, color: '#ef4444' }}>
                                    {formatCurrency(stats?.expenses || 0)}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">Total Biaya</Typography>
                            </Box>
                        </Grid>
                        <Grid item xs={6} md={3}>
                            <Box sx={{ textAlign: 'center', p: 2, bgcolor: '#eff6ff', borderRadius: 2 }}>
                                <Typography variant="h5" sx={{ fontWeight: 700, color: '#3b82f6' }}>
                                    {formatCurrency(stats?.cashIn || 0)}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">Cash In</Typography>
                            </Box>
                        </Grid>
                        <Grid item xs={6} md={3}>
                            <Box sx={{ textAlign: 'center', p: 2, bgcolor: '#fefce8', borderRadius: 2 }}>
                                <Typography variant="h5" sx={{ fontWeight: 700, color: '#f59e0b' }}>
                                    {formatCurrency(stats?.cashOut || 0)}
                                </Typography>
                                <Typography variant="caption" color="text.secondary">Cash Out</Typography>
                            </Box>
                        </Grid>
                    </Grid>
                </CardContent>
            </Card>
        </Box>
    );
};

export default FinanceDashboard;
