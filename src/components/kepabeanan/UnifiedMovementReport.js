import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Paper,
  Typography,
  Grid,
  Card,
  CardContent,
  Alert,
  Divider,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Button,
} from '@mui/material';
import {
  Input as InputIcon,
  TrendingUp as TrendingUpIcon,
  TrendingDown as TrendingDownIcon,
  CompareArrows as CompareIcon,
  Assessment as AssessmentIcon,
  Download as DownloadIcon,
  Print as PrintIcon,
  Storage as StorageIcon,
  Build as BuildIcon,
  Factory as FactoryIcon,
} from '@mui/icons-material';
import BRidgeKepabeananLayout, { kepabeananModernStyles } from '../BRidgeKepabeananLayout';

export default function UnifiedMovementReport() {
  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
  });

  // Set default dates
  useEffect(() => {
    const now = new Date();
    const prior = new Date(now);
    prior.setDate(prior.getDate() - 30);
    setFilters(f => ({ ...f, startDate: prior.toISOString().slice(0, 10), endDate: now.toISOString().slice(0, 10) }));
  }, []);

  // Mock data for demonstration - in real implementation, this would come from APIs
  const mockData = {
    inbound: {
      totalItems: 1250,
      totalValue: 250000000,
      items: [
        { id: 'IN-001', doc_number: 'DOC-001', item_name: 'Electronic Components', qty: 100, value: 50000000, date: '2025-01-15' },
        { id: 'IN-002', doc_number: 'DOC-002', item_name: 'Textile Materials', qty: 200, value: 75000000, date: '2025-01-16' },
      ]
    },
    outbound: {
      totalItems: 1180,
      totalValue: 235000000,
      items: [
        { id: 'OUT-001', doc_number: 'INV-001', item_name: 'Finished Products', qty: 80, value: 45000000, date: '2025-01-17' },
        { id: 'OUT-002', doc_number: 'INV-002', item_name: 'Export Goods', qty: 150, value: 85000000, date: '2025-01-18' },
      ]
    },
    mutations: {
      wip: { totalItems: 45, totalValue: 125000000 },
      materials: { totalItems: 32, totalValue: 95000000 },
      products: { totalItems: 28, totalValue: 180000000 },
      assets: { totalItems: 12, totalValue: 450000000 },
    }
  };

  const formatCurrency = (amount, currency = 'IDR') => {
    if (!amount || amount === 0) return '-';
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateString) => {
    if (!dateString || dateString === '-') return '-';
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return dateString;

      const day = date.getDate().toString().padStart(2, '0');
      const monthNames = ['jan', 'feb', 'mar', 'apr', 'may', 'jun',
                         'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
      const month = monthNames[date.getMonth()];
      const year = date.getFullYear().toString().slice(-2);

      return `${day} ${month} ${year}`;
    } catch (error) {
      return dateString;
    }
  };

  const totalInboundValue = mockData.inbound.totalValue;
  const totalOutboundValue = mockData.outbound.totalValue;
  const netMovement = mockData.inbound.totalItems - mockData.outbound.totalItems;
  const netValue = totalInboundValue - totalOutboundValue;

  return (
    <BRidgeKepabeananLayout
      title="Dashboard Pergerakan Barang"
      subtitle="Status Perbandingan Barang Masuk, Keluar & Mutasi - Portal Kepabeanan"
      breadcrumbs={['Portal Kepabeanan', 'Dashboard Pergerakan']}
      actions={
        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <Button
            variant="outlined"
            startIcon={<DownloadIcon />}
            size="small"
            sx={kepabeananModernStyles.exportButton}
          >
            Export All
          </Button>
          <Button
            variant="contained"
            startIcon={<PrintIcon />}
            size="small"
            sx={kepabeananModernStyles.exportButtonContained}
          >
            Print Dashboard
          </Button>
        </Box>
      }
    >
      {/* Overall Summary Cards */}
      <Grid container spacing={2.5} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={kepabeananModernStyles.summaryCard(kepabeananModernStyles.gradients.blue)}>
            <CardContent sx={kepabeananModernStyles.summaryCardContent}>
              <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                <Box>
                  <Typography sx={kepabeananModernStyles.summaryCardLabel}>
                    Total Barang Masuk
                  </Typography>
                  <Typography sx={kepabeananModernStyles.summaryCardValue}>
                    {mockData.inbound.totalItems.toLocaleString()}
                  </Typography>
                  <Typography sx={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.8)', mt: 0.5 }}>
                    {formatCurrency(totalInboundValue)}
                  </Typography>
                </Box>
                <Box sx={{
                  width: 44,
                  height: 44,
                  borderRadius: 2,
                  bgcolor: 'rgba(255,255,255,0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                  <TrendingUpIcon sx={{ fontSize: 24 }} />
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={kepabeananModernStyles.summaryCard(kepabeananModernStyles.gradients.red)}>
            <CardContent sx={kepabeananModernStyles.summaryCardContent}>
              <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                <Box>
                  <Typography sx={kepabeananModernStyles.summaryCardLabel}>
                    Total Barang Keluar
                  </Typography>
                  <Typography sx={kepabeananModernStyles.summaryCardValue}>
                    {mockData.outbound.totalItems.toLocaleString()}
                  </Typography>
                  <Typography sx={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.8)', mt: 0.5 }}>
                    {formatCurrency(totalOutboundValue)}
                  </Typography>
                </Box>
                <Box sx={{
                  width: 44,
                  height: 44,
                  borderRadius: 2,
                  bgcolor: 'rgba(255,255,255,0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                  <TrendingDownIcon sx={{ fontSize: 24 }} />
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={kepabeananModernStyles.summaryCard(
            netMovement >= 0 ? kepabeananModernStyles.gradients.green : kepabeananModernStyles.gradients.orange
          )}>
            <CardContent sx={kepabeananModernStyles.summaryCardContent}>
              <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                <Box>
                  <Typography sx={kepabeananModernStyles.summaryCardLabel}>
                    Net Movement
                  </Typography>
                  <Typography sx={kepabeananModernStyles.summaryCardValue}>
                    {netMovement >= 0 ? '+' : ''}{netMovement.toLocaleString()}
                  </Typography>
                  <Typography sx={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.8)', mt: 0.5 }}>
                    {formatCurrency(netValue)}
                  </Typography>
                </Box>
                <Box sx={{
                  width: 44,
                  height: 44,
                  borderRadius: 2,
                  bgcolor: 'rgba(255,255,255,0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                  <CompareIcon sx={{ fontSize: 24 }} />
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card sx={kepabeananModernStyles.summaryCard(kepabeananModernStyles.gradients.purple)}>
            <CardContent sx={kepabeananModernStyles.summaryCardContent}>
              <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                <Box>
                  <Typography sx={kepabeananModernStyles.summaryCardLabel}>
                    Total Mutasi
                  </Typography>
                  <Typography sx={kepabeananModernStyles.summaryCardValue}>
                    {(mockData.mutations.wip.totalItems + mockData.mutations.materials.totalItems +
                      mockData.mutations.products.totalItems + mockData.mutations.assets.totalItems).toLocaleString()}
                  </Typography>
                  <Typography sx={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.8)', mt: 0.5 }}>
                    {formatCurrency(mockData.mutations.wip.totalValue + mockData.mutations.materials.totalValue +
                      mockData.mutations.products.totalValue + mockData.mutations.assets.totalValue)}
                  </Typography>
                </Box>
                <Box sx={{
                  width: 44,
                  height: 44,
                  borderRadius: 2,
                  bgcolor: 'rgba(255,255,255,0.2)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}>
                  <AssessmentIcon sx={{ fontSize: 24 }} />
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Inbound Section */}
      <Paper sx={{ p: 3, mb: 4, borderRadius: 3, background: 'linear-gradient(135deg, #e3f2fd 0%, #f3e5f5 100%)' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <TrendingUpIcon sx={{ color: '#1976d2', mr: 2, fontSize: 28 }} />
          <Typography variant="h5" sx={{ fontWeight: 700, color: '#1976d2' }}>
            📥 Barang Masuk (Inbound)
          </Typography>
        </Box>

        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderRadius: 2, boxShadow: '0 4px 12px rgba(25, 118, 210, 0.15)' }}>
              <CardContent sx={{ p: 2 }}>
                <Typography variant="h6" sx={{ color: '#1976d2', fontWeight: 600 }}>
                  {mockData.inbound.totalItems.toLocaleString()}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  Total Item
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderRadius: 2, boxShadow: '0 4px 12px rgba(25, 118, 210, 0.15)' }}>
              <CardContent sx={{ p: 2 }}>
                <Typography variant="h6" sx={{ color: '#1976d2', fontWeight: 600 }}>
                  {formatCurrency(mockData.inbound.totalValue)}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  Total Nilai
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        <TableContainer component={Paper} sx={{ borderRadius: 2, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
          <Table sx={{ minWidth: 800 }}>
            <TableHead sx={{ background: 'linear-gradient(135deg, #1976d2 0%, #42a5f5 100%)' }}>
              <TableRow>
                <TableCell sx={{ color: 'white', fontWeight: 600, fontSize: '0.8rem' }}>No</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 600, fontSize: '0.8rem' }}>Dokumen</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 600, fontSize: '0.8rem' }}>Nama Barang</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 600, fontSize: '0.8rem' }}>Qty</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 600, fontSize: '0.8rem' }}>Nilai</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 600, fontSize: '0.8rem' }}>Tanggal</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {mockData.inbound.items.map((item, idx) => (
                <TableRow key={item.id} sx={{ '&:nth-of-type(odd)': { backgroundColor: 'rgba(25, 118, 210, 0.04)' } }}>
                  <TableCell sx={{ fontSize: '0.8rem' }}>{idx + 1}</TableCell>
                  <TableCell sx={{ fontSize: '0.8rem', fontWeight: 500 }}>{item.doc_number}</TableCell>
                  <TableCell sx={{ fontSize: '0.8rem' }}>{item.item_name}</TableCell>
                  <TableCell sx={{ fontSize: '0.8rem', textAlign: 'right' }}>{item.qty.toLocaleString()}</TableCell>
                  <TableCell sx={{ fontSize: '0.8rem', textAlign: 'right' }}>{formatCurrency(item.value)}</TableCell>
                  <TableCell sx={{ fontSize: '0.8rem' }}>{formatDate(item.date)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Outbound Section */}
      <Paper sx={{ p: 3, mb: 4, borderRadius: 3, background: 'linear-gradient(135deg, #ffebee 0%, #fce4ec 100%)' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <TrendingDownIcon sx={{ color: '#f44336', mr: 2, fontSize: 28 }} />
          <Typography variant="h5" sx={{ fontWeight: 700, color: '#f44336' }}>
            📤 Barang Keluar (Outbound)
          </Typography>
        </Box>

        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderRadius: 2, boxShadow: '0 4px 12px rgba(244, 67, 54, 0.15)' }}>
              <CardContent sx={{ p: 2 }}>
                <Typography variant="h6" sx={{ color: '#f44336', fontWeight: 600 }}>
                  {mockData.outbound.totalItems.toLocaleString()}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  Total Item
                </Typography>
              </CardContent>
            </Card>
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderRadius: 2, boxShadow: '0 4px 12px rgba(244, 67, 54, 0.15)' }}>
              <CardContent sx={{ p: 2 }}>
                <Typography variant="h6" sx={{ color: '#f44336', fontWeight: 600 }}>
                  {formatCurrency(mockData.outbound.totalValue)}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  Total Nilai
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        <TableContainer component={Paper} sx={{ borderRadius: 2, boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
          <Table sx={{ minWidth: 800 }}>
            <TableHead sx={{ background: 'linear-gradient(135deg, #f44336 0%, #ef5350 100%)' }}>
              <TableRow>
                <TableCell sx={{ color: 'white', fontWeight: 600, fontSize: '0.8rem' }}>No</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 600, fontSize: '0.8rem' }}>Dokumen</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 600, fontSize: '0.8rem' }}>Nama Barang</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 600, fontSize: '0.8rem' }}>Qty</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 600, fontSize: '0.8rem' }}>Nilai</TableCell>
                <TableCell sx={{ color: 'white', fontWeight: 600, fontSize: '0.8rem' }}>Tanggal</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {mockData.outbound.items.map((item, idx) => (
                <TableRow key={item.id} sx={{ '&:nth-of-type(odd)': { backgroundColor: 'rgba(244, 67, 54, 0.04)' } }}>
                  <TableCell sx={{ fontSize: '0.8rem' }}>{idx + 1}</TableCell>
                  <TableCell sx={{ fontSize: '0.8rem', fontWeight: 500 }}>{item.doc_number}</TableCell>
                  <TableCell sx={{ fontSize: '0.8rem' }}>{item.item_name}</TableCell>
                  <TableCell sx={{ fontSize: '0.8rem', textAlign: 'right' }}>{item.qty.toLocaleString()}</TableCell>
                  <TableCell sx={{ fontSize: '0.8rem', textAlign: 'right' }}>{formatCurrency(item.value)}</TableCell>
                  <TableCell sx={{ fontSize: '0.8rem' }}>{formatDate(item.date)}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      {/* Mutations Section */}
      <Paper sx={{ p: 3, mb: 4, borderRadius: 3, background: 'linear-gradient(135deg, #f3e5f5 0%, #e8eaf6 100%)' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <BuildIcon sx={{ color: '#9c27b0', mr: 2, fontSize: 28 }} />
          <Typography variant="h5" sx={{ fontWeight: 700, color: '#9c27b0' }}>
            🔄 Mutasi & Perubahan Status
          </Typography>
        </Box>

        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderRadius: 2, boxShadow: '0 4px 12px rgba(156, 39, 176, 0.15)' }}>
              <CardContent sx={{ p: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <StorageIcon sx={{ color: '#ff9800', mr: 1, fontSize: 20 }} />
                  <Typography variant="subtitle2" sx={{ color: '#ff9800', fontWeight: 600 }}>
                    WIP Position
                  </Typography>
                </Box>
                <Typography variant="h6" sx={{ color: '#9c27b0', fontWeight: 600 }}>
                  {mockData.mutations.wip.totalItems.toLocaleString()}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  {formatCurrency(mockData.mutations.wip.totalValue)}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderRadius: 2, boxShadow: '0 4px 12px rgba(156, 39, 176, 0.15)' }}>
              <CardContent sx={{ p: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <FactoryIcon sx={{ color: '#4caf50', mr: 1, fontSize: 20 }} />
                  <Typography variant="subtitle2" sx={{ color: '#4caf50', fontWeight: 600 }}>
                    Bahan Baku
                  </Typography>
                </Box>
                <Typography variant="h6" sx={{ color: '#9c27b0', fontWeight: 600 }}>
                  {mockData.mutations.materials.totalItems.toLocaleString()}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  {formatCurrency(mockData.mutations.materials.totalValue)}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderRadius: 2, boxShadow: '0 4px 12px rgba(156, 39, 176, 0.15)' }}>
              <CardContent sx={{ p: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <BuildIcon sx={{ color: '#2196f3', mr: 1, fontSize: 20 }} />
                  <Typography variant="subtitle2" sx={{ color: '#2196f3', fontWeight: 600 }}>
                    Barang Jadi
                  </Typography>
                </Box>
                <Typography variant="h6" sx={{ color: '#9c27b0', fontWeight: 600 }}>
                  {mockData.mutations.products.totalItems.toLocaleString()}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  {formatCurrency(mockData.mutations.products.totalValue)}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <Card sx={{ borderRadius: 2, boxShadow: '0 4px 12px rgba(156, 39, 176, 0.15)' }}>
              <CardContent sx={{ p: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <AssessmentIcon sx={{ color: '#ff5722', mr: 1, fontSize: 20 }} />
                  <Typography variant="subtitle2" sx={{ color: '#ff5722', fontWeight: 600 }}>
                    Aset/Mesin
                  </Typography>
                </Box>
                <Typography variant="h6" sx={{ color: '#9c27b0', fontWeight: 600 }}>
                  {mockData.mutations.assets.totalItems.toLocaleString()}
                </Typography>
                <Typography variant="body2" color="textSecondary">
                  {formatCurrency(mockData.mutations.assets.totalValue)}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        </Grid>

        <Alert severity="info" sx={{ borderRadius: 2 }}>
          📊 Detail mutasi dapat diakses melalui menu terpisah: WIP Position, Mutasi Bahan Baku, Mutasi Barang Jadi, dan Mutasi Aset.
        </Alert>
      </Paper>
    </BRidgeKepabeananLayout>
  );
}