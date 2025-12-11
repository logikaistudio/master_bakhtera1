import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Tabs,
  Tab,
  Typography,
  Grid,
  Card,
  CardContent,
  Container,
  Fade,
  Button
} from '@mui/material';
import {
  Receipt as QuotationIcon,
  Assignment as SalesOrderIcon,
  Assessment as InvoiceIcon,
  MonetizationOn as CostsIcon,
  TrendingUp,
  CheckCircle,
  PendingActions,
  DeleteSweep as ClearIcon
} from '@mui/icons-material';
import BRidgeQuotationEvent from './BRidgeQuotationEvent';
import SalesOrderManagementApproval from './SalesOrderManagement-Approval';
import BRidgeInvoiceManagement from './BRidgeInvoiceManagement';
import BRidgeOperationalCosts from './BRidgeOperationalCosts';
import { BRIDGE_STYLES, BRIDGE_TYPOGRAPHY, BRIDGE_COLORS } from '../styles/bridgeStyles';

const StatCard = ({ title, value, icon, color }) => (
  <Card sx={{ ...BRIDGE_STYLES.MODERN_CARD, background: 'white' }}>
    <CardContent sx={{ display: 'flex', alignItems: 'center', p: 3, '&:last-child': { pb: 3 } }}>
      <Box sx={{
        p: 1.5,
        borderRadius: '12px',
        background: color || 'rgba(0,0,0,0.05)',
        mr: 2,
        display: 'flex'
      }}>
        {icon}
      </Box>
      <Box>
        <Typography variant="body2" color="text.secondary" fontWeight="600">
          {title}
        </Typography>
        <Typography variant="h5" fontWeight="800" sx={{ color: BRIDGE_COLORS.TEXT_PRIMARY }}>
          {value}
        </Typography>
      </Box>
    </CardContent>
  </Card>
);

const BRidgeOrderManagement = ({ onNotification }) => {
  const [activeTab, setActiveTab] = useState(0);
  const [stats, setStats] = useState({
    activeQuotations: 0,
    confirmedOrders: 0,
    pendingInvoices: 0
  });

  const updateStats = () => {
    try {
      const quotations = JSON.parse(localStorage.getItem('bridge_quotations') || '[]');
      const salesOrders = JSON.parse(localStorage.getItem('bridge_sales_orders') || '[]');
      const invoices = JSON.parse(localStorage.getItem('bridgeInvoices') || '[]');

      setStats({
        activeQuotations: quotations.filter(q => q.status === 'draft' || !q.status).length,
        confirmedOrders: salesOrders.filter(so => so.status === 'confirmed').length,
        pendingInvoices: invoices.filter(i => i.status !== 'paid').length
      });
    } catch (e) {
      console.error('Error updating stats:', e);
    }
  };

  useEffect(() => {
    updateStats();
    const interval = setInterval(updateStats, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const handleClearAllData = () => {
    if (!window.confirm('Apakah Anda yakin ingin menghapus SEMUA data Quotation, Sales Order, dan Invoice?')) return;
    // Set flag to prevent sample data from being regenerated
    localStorage.setItem('bridge_disable_sample_data', 'true');
    localStorage.removeItem('bridge_quotations');
    localStorage.removeItem('bridge_sales_orders');
    localStorage.removeItem('bridgeInvoices');
    updateStats();
    window.location.reload();
  };

  const steps = [
    { label: 'Quotation', icon: <QuotationIcon />, desc: 'Create & Approve' },
    { label: 'Sales Order', icon: <SalesOrderIcon />, desc: 'Confirm & Fulfill' },
    { label: 'Invoice', icon: <InvoiceIcon />, desc: 'Bill & Collect' },
    { label: 'Operational Costs', icon: <CostsIcon />, desc: 'Track Expenses' },
  ];

  return (
    <Container maxWidth="xl" sx={{ py: 0 }}>
      {/* Page Header */}
      <Box sx={{ ...BRIDGE_STYLES.PAGE_HEADER, mx: 0, width: '100%' }}>
        <Box>
          <Typography sx={BRIDGE_STYLES.PAGE_HEADER_TITLE}>Order Management</Typography>
          <Typography sx={BRIDGE_STYLES.PAGE_HEADER_SUBTITLE}>Sales & Invoicing</Typography>
        </Box>
        <Button
          variant="outlined"
          color="error"
          startIcon={<ClearIcon />}
          onClick={handleClearAllData}
          size="small"
        >
          Clear All Data
        </Button>
      </Box>

      <Box sx={{ py: 4 }}>
        {/* Stats Dashboard */}
        <Grid container spacing={3} sx={{ mb: 4 }}>
          <Grid item xs={12} md={4}>
            <StatCard
              title="Active Quotations"
              value={stats.activeQuotations}
              icon={<PendingActions sx={{ color: '#00c6ff' }} />}
              color="linear-gradient(135deg, rgba(0,198,255,0.1) 0%, rgba(0,114,255,0.1) 100%)"
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <StatCard
              title="Confirmed Orders"
              value={stats.confirmedOrders}
              icon={<CheckCircle sx={{ color: '#00b09b' }} />}
              color="linear-gradient(135deg, rgba(17,153,142,0.1) 0%, rgba(56,239,125,0.1) 100%)"
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <StatCard
              title="Pending Invoices"
              value={stats.pendingInvoices}
              icon={<TrendingUp sx={{ color: '#f7b733' }} />}
              color="linear-gradient(135deg, rgba(247,183,51,0.1) 0%, rgba(252,74,26,0.1) 100%)"
            />
          </Grid>
        </Grid>

        {/* Main Navigation Tabs */}
        <Paper sx={{ ...BRIDGE_STYLES.MODERN_CARD, mb: 4, borderRadius: '16px 16px 0 0' }}>
          <Tabs
            value={activeTab}
            onChange={handleTabChange}
            variant="fullWidth"
            sx={{
              '& .MuiTabs-indicator': {
                height: 4,
                borderRadius: '4px 4px 0 0',
                background: BRIDGE_COLORS.GRADIENT_PRIMARY
              },
              '& .MuiTab-root': {
                textTransform: 'none',
                minHeight: 72,
                display: 'flex',
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                gap: 2,
                '&.Mui-selected': {
                  color: BRIDGE_COLORS.PRIMARY,
                  background: 'rgba(0,0,0,0.02)'
                }
              }
            }}
          >
            {steps.map((step, index) => (
              <Tab
                key={index}
                icon={step.icon}
                label={
                  <Box sx={{ textAlign: 'left' }}>
                    <Typography variant="body1" fontWeight="700">{step.label}</Typography>
                    <Typography variant="caption" color="text.secondary">{step.desc}</Typography>
                  </Box>
                }
              />
            ))}
          </Tabs>
        </Paper>

        {/* Content Area with Transitions */}
        <Box sx={{ minHeight: '600px' }}>
          {activeTab === 0 && (
            <Fade in={activeTab === 0}>
              <Box><BRidgeQuotationEvent onNotification={onNotification} /></Box>
            </Fade>
          )}
          {activeTab === 1 && (
            <Fade in={activeTab === 1}>
              <Box><SalesOrderManagementApproval onNotification={onNotification} /></Box>
            </Fade>
          )}
          {activeTab === 2 && (
            <Fade in={activeTab === 2}>
              <Box><BRidgeInvoiceManagement onNotification={onNotification} /></Box>
            </Fade>
          )}
          {activeTab === 3 && (
            <Fade in={activeTab === 3}>
              <Box><BRidgeOperationalCosts onNotification={onNotification} /></Box>
            </Fade>
          )}
        </Box>
      </Box>
    </Container>
  );
};

export default BRidgeOrderManagement;