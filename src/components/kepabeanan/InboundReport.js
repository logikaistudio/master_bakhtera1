import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Paper,
  Button,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Grid,
  Card,
  CardContent,
  Alert,
  CircularProgress,
  Chip,
} from '@mui/material';
import {
  Download as DownloadIcon,
  Print as PrintIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  Input as InputIcon,
  Description as DocIcon,
  TrendingUp as TrendingIcon,
  AttachMoney as MoneyIcon,
  Sync as SyncIcon,
} from '@mui/icons-material';
import BRidgeKepabeananLayout, { kepabeananModernStyles } from '../BRidgeKepabeananLayout';
import { fetchInbound } from '../../services/kepabeananService';

export default function InboundReport() {
  // Currency formatting utility
  const formatCurrency = (amount, currency = 'IDR') => {
    if (!amount || amount === 0) return '-';
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  // Date formatting utility (dd mth yy)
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

  const [filters, setFilters] = useState({
    startDate: '',
    endDate: '',
    docType: '',
    docNumber: '',
    receiptNumber: '',
    sender: '',
    item: '',
    unit: '',
    currency: ''
  });
  
  const [rows, setRows] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [dataSource, setDataSource] = useState('bridge'); // 'api' or 'bridge'

  // Load data from warehouse and inventory with status "Inventory/Warehouse"
  const loadBridgeData = useCallback(() => {
    try {
      // Get warehouse data with status "Inventory/Warehouse"
      const warehouseData = localStorage.getItem('warehouseData');
      const inventoryData = localStorage.getItem('bridgeInventoryData');
      
      let combinedRows = [];
      
      // Process warehouse data
      if (warehouseData) {
        const parsed = JSON.parse(warehouseData);
        const consignments = (parsed.consignments || []).filter(c =>
          c.status === 'Inventory/Warehouse'
        );
        
        consignments.forEach((c, index) => {
          // Apply filters
          const matchesDateRange = (!filters.startDate || c.tanggalDokumen >= filters.startDate) &&
                                   (!filters.endDate || c.tanggalDokumen <= filters.endDate);
          const matchesDocType = !filters.docType || c.jenisDokumenPabean?.toLowerCase().includes(filters.docType.toLowerCase());
          const matchesDocNumber = !filters.docNumber || c.noDokumen?.toLowerCase().includes(filters.docNumber.toLowerCase());
          const matchesReceiptNumber = !filters.receiptNumber || c.noPabean?.toLowerCase().includes(filters.receiptNumber.toLowerCase());
          const matchesSender = !filters.sender || c.shipper?.toLowerCase().includes(filters.sender.toLowerCase());
          const matchesItem = !filters.item ||
                            c.kodeBarang?.toLowerCase().includes(filters.item.toLowerCase()) ||
                            c.namaBarang?.toLowerCase().includes(filters.item.toLowerCase());
          const matchesUnit = !filters.unit || c.satuan?.toLowerCase().includes(filters.unit.toLowerCase());
          const matchesCurrency = !filters.currency || c.kurs?.toLowerCase().includes(filters.currency.toLowerCase());

          if (matchesDateRange && matchesDocType && matchesDocNumber && matchesReceiptNumber &&
              matchesSender && matchesItem && matchesUnit && matchesCurrency) {
            combinedRows.push({
              no: combinedRows.length + 1,
              doc_type: c.jenisDokumenPabean || '-',
              doc_number: c.noDokumen || c.id,
              doc_date: c.tanggalDokumen || c.tanggalMasuk,
              receipt_number: c.noPabean || '-',
              receipt_date: c.tanggalMasuk || '-',
              sender_name: c.shipper || '-',
              item_code: c.kodeBarang || '-',
              item_name: c.namaBarang || '-',
              qty: c.quantity?.masuk || c.quantity || 0,
              unit: c.satuan || '-',
              value_amount: c.nilai || 0,
              value_currency: c.kurs || 'IDR',
              source: 'warehouse'
            });
          }
        });
      }
      
      // Process inventory data
      if (inventoryData) {
        const inventory = JSON.parse(inventoryData);
        inventory.forEach((item, index) => {
          // Filter by status_barang - only accept 'inventory/warehouse' (case-insensitive)
          const statusLower = item.status_barang?.toLowerCase();
          const isValidStatus = statusLower === 'inventory/warehouse';
          if (isValidStatus) {
            // Apply filters
            const matchesDateRange = (!filters.startDate || item.tanggal_status >= filters.startDate) &&
                                     (!filters.endDate || item.tanggal_status <= filters.endDate);
            const matchesDocType = !filters.docType || item.jenisDokumenPabean?.toLowerCase().includes(filters.docType.toLowerCase());
            const matchesDocNumber = !filters.docNumber || item.no_dokumen?.toLowerCase().includes(filters.docNumber.toLowerCase());
            const matchesReceiptNumber = !filters.receiptNumber || item.noPabean?.toLowerCase().includes(filters.receiptNumber.toLowerCase());
            const matchesSender = !filters.sender || item.shipper?.toLowerCase().includes(filters.sender.toLowerCase());
            const matchesItem = !filters.item ||
                               item.kode_barang?.toLowerCase().includes(filters.item.toLowerCase()) ||
                               item.nama_barang?.toLowerCase().includes(filters.item.toLowerCase());
            const matchesUnit = !filters.unit || item.unit?.toLowerCase().includes(filters.unit.toLowerCase());
            const matchesCurrency = !filters.currency || item.kurs?.toLowerCase().includes(filters.currency.toLowerCase());

            if (matchesDateRange && matchesDocType && matchesDocNumber && matchesReceiptNumber &&
                matchesSender && matchesItem && matchesUnit && matchesCurrency) {
              // Check if this item is not already added from warehouse
              const existingRow = combinedRows.find(r =>
                r.receipt_number === item.noPabean && item.noPabean
              );

              if (!existingRow) {
                combinedRows.push({
                  no: combinedRows.length + 1,
                  doc_type: item.jenisDokumenPabean || '-',
                  doc_number: item.no_dokumen || item.id,
                  doc_date: item.tanggal_status || '-',
                  receipt_number: item.noPabean || '-',
                  receipt_date: item.tanggal_status || '-',
                  sender_name: item.shipper || '-',
                  item_code: item.kode_barang || '-',
                  item_name: item.nama_barang || '-',
                  qty: item.jumlah_masuk || item.quantity || 0,
                  unit: item.unit || '-',
                  value_amount: item.nilai || 0,
                  value_currency: item.kurs || 'IDR',
                  source: 'inventory'
                });
              }
            }
          }
        });
      }
      
      // Re-number rows
      combinedRows.forEach((row, idx) => row.no = idx + 1);
      
      // Calculate summary
      const totalValue = combinedRows.reduce((sum, row) =>
        sum + (parseFloat(row.value_amount) || 0), 0
      );
      const totalQtyIn = combinedRows.reduce((sum, row) =>
        sum + (parseInt(row.qty) || 0), 0
      );
      
      return {
        rows: combinedRows,
        summary: {
          totalRows: combinedRows.length,
          totalValue: totalValue,
          totalValueIDR: totalValue,
          totalQtyIn: totalQtyIn
        }
      };
    } catch (error) {
      console.error('Error loading bridge data:', error);
      return {
        rows: [],
        summary: null
      };
    }
  }, [filters]);

  // Handle search
  const handleSearch = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      // Try API first
      const resp = await fetchInbound(filters);
      if (resp.rows && resp.rows.length > 0) {
        setRows(resp.rows);
        setSummary(resp.summary || null);
        setDataSource('api');
      } else {
        // Fallback to Bridge data (warehouse + inventory)
        const bridgeData = loadBridgeData();
        if (bridgeData.rows.length > 0) {
          setRows(bridgeData.rows);
          setSummary(bridgeData.summary);
          setDataSource('bridge');
        } else {
          setError('Data tidak ditemukan.');
          setRows([]);
          setSummary(null);
        }
      }
    } catch (e) {
      // API failed, use Bridge data
      console.warn('API failed, using Bridge data:', e.message);
      const bridgeData = loadBridgeData();
      if (bridgeData.rows.length > 0) {
        setRows(bridgeData.rows);
        setSummary(bridgeData.summary);
        setDataSource('bridge');
      } else {
        setError('Data tidak ditemukan dari API maupun Bridge.');
        setRows([]);
        setSummary(null);
      }
    } finally {
      setLoading(false);
    }
  }, [filters, loadBridgeData]);


  // Load data when filters change or on mount
  useEffect(() => {
    if (filters.startDate && filters.endDate) {
      handleSearch();
    }
  }, [filters]);
  
  // Initial load
  useEffect(() => {
    handleSearch();
  }, []);
  
  // Set default dates
  useEffect(() => {
    const now = new Date();
    const prior = new Date(now);
    prior.setDate(prior.getDate() - 30);
    setFilters(f => ({ ...f, startDate: prior.toISOString().slice(0, 10), endDate: now.toISOString().slice(0, 10) }));
  }, []);


  function csvColumns() {
    return [
      { key: 'no', label: 'No' },
      { key: 'doc_type', label: 'Jenis Dokumen Pabean' },
      { key: 'doc_number', label: 'Nomor Dokumen' },
      { key: 'doc_date', label: 'Tanggal Dokumen' },
      { key: 'receipt_number', label: 'Nomor Bukti Penerimaan' },
      { key: 'receipt_date', label: 'Tanggal Penerimaan' },
      { key: 'sender_name', label: 'Pengirim Barang' },
      { key: 'item_code', label: 'Kode Barang' },
      { key: 'item_name', label: 'Nama Barang' },
      { key: 'qty', label: 'Jumlah' },
      { key: 'unit', label: 'Satuan' },
      { key: 'value_amount', label: 'Nilai' },
      { key: 'value_currency', label: 'Mata Uang' },
    ];
  }

  function exportCSV() {
    if (!rows || rows.length === 0) return;
    const cols = csvColumns();
    const header = cols.map((c) => c.label).join(',');
    const lines = rows.map((r) => cols.map((c) => csvSafe(String(r[c.key] ?? ''))).join(','));
    const csv = [header, ...lines].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kepabeanan-inbound-${new Date().toISOString().slice(0, 19)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function csvSafe(v) {
    if (v.includes(',') || v.includes('"') || v.includes('\n')) {
      return `"${v.replace(/\"/g, '""')}"`;
    }
    return v;
  }

  function printTable() {
    const cols = csvColumns();
    const htmlRows = rows
      .map((r) => `<tr>${cols.map((c) => `<td style="padding:8px 12px;border:1px solid #e2e8f0;font-size:12px">${escapeHtml(r[c.key] ?? '')}</td>`).join('')}</tr>`)
      .join('');
    const headerRow = `<tr>${cols.map((c) => `<th style="padding:10px 12px;border:1px solid #e2e8f0;background:linear-gradient(135deg, #1976d2 0%, #42a5f5 100%);color:white;font-weight:600;font-size:12px">${escapeHtml(c.label)}</th>`).join('')}</tr>`;
    const title = `Laporan Pemasukan Barang - ${filters.startDate || ''} s/d ${filters.endDate || ''}`;
    const win = window.open('', '_blank', 'width=1200,height=800');
    win.document.write(`
      <html>
        <head>
          <title>${escapeHtml(title)}</title>
          <style>
            body { font-family: 'Segoe UI', Arial, sans-serif; padding: 20px; color: #1e293b; }
            h3 { color: #1976d2; margin-bottom: 20px; }
            table { border-collapse: collapse; width: 100%; box-shadow: 0 4px 12px rgba(0,0,0,0.1); border-radius: 8px; overflow: hidden; }
            .summary { display: flex; gap: 20px; margin-bottom: 20px; }
            .summary-card { background: linear-gradient(135deg, #1976d2 0%, #42a5f5 100%); color: white; padding: 15px 20px; border-radius: 8px; }
            .summary-label { font-size: 12px; opacity: 0.9; }
            .summary-value { font-size: 24px; font-weight: bold; }
          </style>
        </head>
        <body>
          <h3>📋 ${escapeHtml(title)}</h3>
          ${summary ? `
            <div class="summary">
              <div class="summary-card"><div class="summary-label">Total Dokumen</div><div class="summary-value">${summary.totalRows || 0}</div></div>
              <div class="summary-card" style="background:linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)"><div class="summary-label">Total Qty Masuk</div><div class="summary-value">${(summary.totalQtyIn || 0).toLocaleString()}</div></div>
              <div class="summary-card" style="background:linear-gradient(135deg, #f093fb 0%, #f5576c 100%)"><div class="summary-label">Total Nilai (IDR)</div><div class="summary-value">${formatCurrency(summary.totalValueIDR || summary.totalValue || 0, 'IDR')}</div></div>
            </div>
          ` : ''}
          <table>${headerRow}${htmlRows}</table>
          <p style="margin-top:20px;font-size:12px;color:#64748b">Generated: ${new Date().toLocaleString()}</p>
        </body>
      </html>
    `);
    win.document.close();
    win.focus();
    setTimeout(() => win.print(), 500);
  }

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  return (
    <BRidgeKepabeananLayout
      title="Laporan Pemasukan Barang"
      subtitle="Laporan Penerimaan dan Pemasukan Barang ke Gudang (PIB)"
      breadcrumbs={['Portal Kepabeanan', 'Pemasukan']}
      actions={
        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <Button
            variant="outlined"
            startIcon={<DownloadIcon />}
            onClick={exportCSV}
            disabled={!rows.length}
            sx={kepabeananModernStyles.exportButton}
          >
            Export CSV
          </Button>
          <Button
            variant="contained"
            startIcon={<PrintIcon />}
            onClick={printTable}
            disabled={!rows.length}
            sx={kepabeananModernStyles.exportButtonContained}
          >
            Print
          </Button>
        </Box>
      }
    >
      {/* Advanced Filter Panel */}
      <Card sx={{
        ...kepabeananModernStyles.filterCard,
        background: 'linear-gradient(145deg, #ffffff 0%, #f8fafc 50%, #f1f5f9 100%)',
        border: '1px solid rgba(25, 118, 210, 0.1)',
        boxShadow: '0 8px 32px rgba(25, 118, 210, 0.12)',
        position: 'relative',
        overflow: 'hidden',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: 0,
          left: 0,
          right: 0,
          height: '4px',
          background: 'linear-gradient(90deg, #1976d2, #42a5f5, #64b5f6, #90caf9)',
        }
      }}>
        <Box sx={{
          ...kepabeananModernStyles.filterCardHeader,
          background: 'linear-gradient(135deg, rgba(25, 118, 210, 0.05) 0%, rgba(66, 165, 245, 0.05) 100%)',
          borderBottom: '1px solid rgba(25, 118, 210, 0.08)',
        }}>
          <Box sx={{
            ...kepabeananModernStyles.filterIconBox,
            background: 'linear-gradient(135deg, #1976d2 0%, #42a5f5 100%)',
            boxShadow: '0 4px 20px rgba(25, 118, 210, 0.3)',
            animation: 'pulse 2s infinite',
          }}>
            <FilterIcon sx={{ color: 'white', fontSize: 24 }} />
          </Box>
          <Box>
            <Typography variant="h6" sx={{
              ...kepabeananModernStyles.filterTitle,
              background: 'linear-gradient(135deg, #1976d2 0%, #42a5f5 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}>
              🔍 Advanced Search & Filter
            </Typography>
            <Typography variant="body2" sx={{
              color: 'text.secondary',
              fontSize: '0.85rem',
              fontWeight: 400,
            }}>
              Filter data berdasarkan semua kolom tabel untuk pencarian yang lebih presisi
            </Typography>
          </Box>
        </Box>

        {/* Primary Filters Row */}
        <Box sx={{ p: 3, pb: 2 }}>
          <Typography variant="subtitle2" sx={{
            color: '#1976d2',
            fontWeight: 600,
            mb: 2,
            fontSize: '0.85rem',
            textTransform: 'uppercase',
            letterSpacing: '0.5px'
          }}>
            📅 Periode & Dokumen
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                fullWidth
                label="Tanggal Mulai"
                type="date"
                value={filters.startDate}
                onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                InputLabelProps={{ shrink: true }}
                size="small"
                sx={{
                  ...kepabeananModernStyles.textField,
                  '& .MuiOutlinedInput-root': {
                    background: 'white',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      boxShadow: '0 0 0 2px rgba(25, 118, 210, 0.1)',
                      transform: 'translateY(-1px)',
                    },
                    '&.Mui-focused': {
                      boxShadow: '0 0 0 3px rgba(25, 118, 210, 0.15)',
                      transform: 'translateY(-1px)',
                    },
                  },
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                fullWidth
                label="Tanggal Akhir"
                type="date"
                value={filters.endDate}
                onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
                InputLabelProps={{ shrink: true }}
                size="small"
                sx={{
                  ...kepabeananModernStyles.textField,
                  '& .MuiOutlinedInput-root': {
                    background: 'white',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      boxShadow: '0 0 0 2px rgba(25, 118, 210, 0.1)',
                      transform: 'translateY(-1px)',
                    },
                    '&.Mui-focused': {
                      boxShadow: '0 0 0 3px rgba(25, 118, 210, 0.15)',
                      transform: 'translateY(-1px)',
                    },
                  },
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                fullWidth
                label="Jenis Dokumen"
                value={filters.docType}
                onChange={(e) => setFilters({ ...filters, docType: e.target.value })}
                placeholder="PIB, BC 2.3, dll"
                size="small"
                sx={{
                  ...kepabeananModernStyles.textField,
                  '& .MuiOutlinedInput-root': {
                    background: 'white',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      boxShadow: '0 0 0 2px rgba(25, 118, 210, 0.1)',
                      transform: 'translateY(-1px)',
                    },
                    '&.Mui-focused': {
                      boxShadow: '0 0 0 3px rgba(25, 118, 210, 0.15)',
                      transform: 'translateY(-1px)',
                    },
                  },
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                fullWidth
                label="No. Dokumen"
                value={filters.docNumber}
                onChange={(e) => setFilters({ ...filters, docNumber: e.target.value })}
                placeholder="DOC-2024-001"
                size="small"
                sx={{
                  ...kepabeananModernStyles.textField,
                  '& .MuiOutlinedInput-root': {
                    background: 'white',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      boxShadow: '0 0 0 2px rgba(25, 118, 210, 0.1)',
                      transform: 'translateY(-1px)',
                    },
                    '&.Mui-focused': {
                      boxShadow: '0 0 0 3px rgba(25, 118, 210, 0.15)',
                      transform: 'translateY(-1px)',
                    },
                  },
                }}
              />
            </Grid>
          </Grid>
        </Box>

        {/* Secondary Filters Row */}
        <Box sx={{ px: 3, pb: 2 }}>
          <Typography variant="subtitle2" sx={{
            color: '#1976d2',
            fontWeight: 600,
            mb: 2,
            fontSize: '0.85rem',
            textTransform: 'uppercase',
            letterSpacing: '0.5px'
          }}>
            📦 Barang & Pengirim
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                fullWidth
                label="No. Bukti Penerimaan"
                value={filters.receiptNumber}
                onChange={(e) => setFilters({ ...filters, receiptNumber: e.target.value })}
                placeholder="PIB-2024-00001"
                size="small"
                sx={{
                  ...kepabeananModernStyles.textField,
                  '& .MuiOutlinedInput-root': {
                    background: 'white',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      boxShadow: '0 0 0 2px rgba(25, 118, 210, 0.1)',
                      transform: 'translateY(-1px)',
                    },
                    '&.Mui-focused': {
                      boxShadow: '0 0 0 3px rgba(25, 118, 210, 0.15)',
                      transform: 'translateY(-1px)',
                    },
                  },
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                fullWidth
                label="Pengirim Barang"
                value={filters.sender}
                onChange={(e) => setFilters({ ...filters, sender: e.target.value })}
                placeholder="PT. Company Name"
                size="small"
                sx={{
                  ...kepabeananModernStyles.textField,
                  '& .MuiOutlinedInput-root': {
                    background: 'white',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      boxShadow: '0 0 0 2px rgba(25, 118, 210, 0.1)',
                      transform: 'translateY(-1px)',
                    },
                    '&.Mui-focused': {
                      boxShadow: '0 0 0 3px rgba(25, 118, 210, 0.15)',
                      transform: 'translateY(-1px)',
                    },
                  },
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                fullWidth
                label="Kode/Nama Barang"
                value={filters.item}
                onChange={(e) => setFilters({ ...filters, item: e.target.value })}
                placeholder="ELEC-001 atau Electronic"
                size="small"
                sx={{
                  ...kepabeananModernStyles.textField,
                  '& .MuiOutlinedInput-root': {
                    background: 'white',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      boxShadow: '0 0 0 2px rgba(25, 118, 210, 0.1)',
                      transform: 'translateY(-1px)',
                    },
                    '&.Mui-focused': {
                      boxShadow: '0 0 0 3px rgba(25, 118, 210, 0.15)',
                      transform: 'translateY(-1px)',
                    },
                  },
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                fullWidth
                label="Satuan"
                value={filters.unit}
                onChange={(e) => setFilters({ ...filters, unit: e.target.value })}
                placeholder="PCS, KG, MTR"
                size="small"
                sx={{
                  ...kepabeananModernStyles.textField,
                  '& .MuiOutlinedInput-root': {
                    background: 'white',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      boxShadow: '0 0 0 2px rgba(25, 118, 210, 0.1)',
                      transform: 'translateY(-1px)',
                    },
                    '&.Mui-focused': {
                      boxShadow: '0 0 0 3px rgba(25, 118, 210, 0.15)',
                      transform: 'translateY(-1px)',
                    },
                  },
                }}
              />
            </Grid>
          </Grid>
        </Box>

        {/* Action Row */}
        <Box sx={{
          px: 3,
          pb: 3,
          borderTop: '1px solid rgba(25, 118, 210, 0.08)',
          background: 'linear-gradient(135deg, rgba(25, 118, 210, 0.02) 0%, rgba(66, 165, 245, 0.02) 100%)',
        }}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={6} md={3}>
              <TextField
                fullWidth
                label="Mata Uang"
                value={filters.currency}
                onChange={(e) => setFilters({ ...filters, currency: e.target.value })}
                placeholder="IDR, USD, EUR"
                size="small"
                sx={{
                  ...kepabeananModernStyles.textField,
                  '& .MuiOutlinedInput-root': {
                    background: 'white',
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      boxShadow: '0 0 0 2px rgba(25, 118, 210, 0.1)',
                      transform: 'translateY(-1px)',
                    },
                    '&.Mui-focused': {
                      boxShadow: '0 0 0 3px rgba(25, 118, 210, 0.15)',
                      transform: 'translateY(-1px)',
                    },
                  },
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={6}>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button
                  variant="outlined"
                  onClick={() => setFilters({
                    startDate: '',
                    endDate: '',
                    docType: '',
                    docNumber: '',
                    receiptNumber: '',
                    sender: '',
                    item: '',
                    unit: '',
                    currency: ''
                  })}
                  sx={{
                    borderColor: 'rgba(25, 118, 210, 0.3)',
                    color: '#1976d2',
                    '&:hover': {
                      borderColor: '#1976d2',
                      backgroundColor: 'rgba(25, 118, 210, 0.04)',
                    },
                  }}
                  size="small"
                >
                  🔄 Reset Filter
                </Button>
              </Box>
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Button
                fullWidth
                variant="contained"
                onClick={handleSearch}
                disabled={loading}
                startIcon={loading ? <CircularProgress size={18} color="inherit" /> : <SearchIcon />}
                sx={{
                  ...kepabeananModernStyles.searchButton,
                  background: 'linear-gradient(135deg, #1976d2 0%, #42a5f5 100%)',
                  boxShadow: '0 4px 20px rgba(25, 118, 210, 0.3)',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #1565c0 0%, #1976d2 100%)',
                    boxShadow: '0 6px 25px rgba(25, 118, 210, 0.4)',
                    transform: 'translateY(-2px)',
                  },
                  '&:active': {
                    transform: 'translateY(0px)',
                  },
                }}
              >
                {loading ? '🔍 Mencari...' : '🚀 Cari Data'}
              </Button>
            </Grid>
          </Grid>
        </Box>

        {/* CSS Animation */}
        <style jsx>{`
          @keyframes pulse {
            0% { transform: scale(1); }
            50% { transform: scale(1.05); }
            100% { transform: scale(1); }
          }
        `}</style>
      </Card>

      {/* Error Alert */}
      {error && (
        <Alert 
          severity="error" 
          sx={{ 
            mb: 3, 
            borderRadius: 2,
            boxShadow: '0 4px 12px rgba(244, 67, 54, 0.15)',
          }}
        >
          {error}
        </Alert>
      )}

      {/* Modern Summary Cards */}
      {summary && (
        <Grid container spacing={2.5} sx={{ mb: 3 }}>
          {/* Document Count */}
          <Grid item xs={12} sm={6} md={4}>
            <Card sx={kepabeananModernStyles.summaryCard(kepabeananModernStyles.gradients.blue)}>
              <CardContent sx={{ ...kepabeananModernStyles.summaryCardContent, p: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography sx={{ ...kepabeananModernStyles.summaryCardLabel, fontSize: '0.75rem', fontWeight: 500 }}>
                      Total Dokumen
                    </Typography>
                    <Typography sx={{ ...kepabeananModernStyles.summaryCardValue, fontSize: '1.5rem', fontWeight: 700 }}>
                      {summary.totalRows || 0}
                    </Typography>
                  </Box>
                  <Box sx={{
                    width: 36,
                    height: 36,
                    borderRadius: 2,
                    bgcolor: 'rgba(255,255,255,0.2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                    <DocIcon sx={{ fontSize: 20 }} />
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Quantity In */}
          <Grid item xs={12} sm={6} md={4}>
            <Card sx={kepabeananModernStyles.summaryCard(kepabeananModernStyles.gradients.green)}>
              <CardContent sx={{ ...kepabeananModernStyles.summaryCardContent, p: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography sx={{ ...kepabeananModernStyles.summaryCardLabel, fontSize: '0.75rem', fontWeight: 500 }}>
                      Total Jumlah Masuk
                    </Typography>
                    <Typography sx={{ ...kepabeananModernStyles.summaryCardValue, fontSize: '1.5rem', fontWeight: 700 }}>
                      {(summary.totalQtyIn || 0).toLocaleString()}
                    </Typography>
                  </Box>
                  <Box sx={{
                    width: 36,
                    height: 36,
                    borderRadius: 2,
                    bgcolor: 'rgba(255,255,255,0.2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                    <TrendingIcon sx={{ fontSize: 20 }} />
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Value */}
          <Grid item xs={12} sm={6} md={4}>
            <Card sx={kepabeananModernStyles.summaryCard(kepabeananModernStyles.gradients.pink)}>
              <CardContent sx={{ ...kepabeananModernStyles.summaryCardContent, p: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography sx={{ ...kepabeananModernStyles.summaryCardLabel, fontSize: '0.75rem', fontWeight: 500 }}>
                      Total Nilai (IDR)
                    </Typography>
                    <Typography sx={{ ...kepabeananModernStyles.summaryCardValue, fontSize: '1.5rem', fontWeight: 700 }}>
                      {formatCurrency(summary.totalValueIDR || summary.totalValue || 0, 'IDR')}
                    </Typography>
                  </Box>
                  <Box sx={{
                    width: 36,
                    height: 36,
                    borderRadius: 2,
                    bgcolor: 'rgba(255,255,255,0.2)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                    <MoneyIcon sx={{ fontSize: 20 }} />
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      )}


      {/* Modern Table */}
      <TableContainer component={Paper} sx={{
        ...kepabeananModernStyles.tableContainer,
        overflowX: 'auto',
        '& .MuiTable-root': {
          tableLayout: 'auto',
        }
      }}>
        <Table sx={{ minWidth: 1150 }}>
          <TableHead>
            <TableRow sx={kepabeananModernStyles.tableHeader}>
              <TableCell sx={{ ...kepabeananModernStyles.tableHeaderCell, width: 45, textAlign: 'center', fontSize: '0.7rem', py: 1.5, whiteSpace: 'nowrap' }}>No</TableCell>
              <TableCell sx={{ ...kepabeananModernStyles.tableHeaderCell, width: 85, fontSize: '0.7rem', py: 1.5, whiteSpace: 'nowrap' }}>Jenis Dok</TableCell>
              <TableCell sx={{ ...kepabeananModernStyles.tableHeaderCell, width: 110, fontSize: '0.7rem', py: 1.5, whiteSpace: 'nowrap' }}>No. Dokumen</TableCell>
              <TableCell sx={{ ...kepabeananModernStyles.tableHeaderCell, width: 85, fontSize: '0.7rem', py: 1.5, whiteSpace: 'nowrap' }}>Tgl Dok</TableCell>
              <TableCell sx={{ ...kepabeananModernStyles.tableHeaderCell, width: 110, fontSize: '0.7rem', py: 1.5, whiteSpace: 'nowrap' }}>No. Bukti</TableCell>
              <TableCell sx={{ ...kepabeananModernStyles.tableHeaderCell, width: 85, fontSize: '0.7rem', py: 1.5, whiteSpace: 'nowrap' }}>Tgl Terima</TableCell>
              <TableCell sx={{ ...kepabeananModernStyles.tableHeaderCell, width: 115, fontSize: '0.7rem', py: 1.5, whiteSpace: 'nowrap' }}>Pengirim</TableCell>
              <TableCell sx={{ ...kepabeananModernStyles.tableHeaderCell, width: 75, fontSize: '0.7rem', py: 1.5, whiteSpace: 'nowrap' }}>Kode</TableCell>
              <TableCell sx={{ ...kepabeananModernStyles.tableHeaderCell, width: 135, fontSize: '0.7rem', py: 1.5, whiteSpace: 'nowrap' }}>Nama Barang</TableCell>
              <TableCell sx={{ ...kepabeananModernStyles.tableHeaderCell, width: 60, textAlign: 'right', fontSize: '0.7rem', py: 1.5, whiteSpace: 'nowrap' }}>Qty</TableCell>
              <TableCell sx={{ ...kepabeananModernStyles.tableHeaderCell, width: 50, fontSize: '0.7rem', py: 1.5, whiteSpace: 'nowrap' }}>Sat</TableCell>
              <TableCell sx={{ ...kepabeananModernStyles.tableHeaderCell, width: 100, textAlign: 'right', fontSize: '0.7rem', py: 1.5, whiteSpace: 'nowrap' }}>Nilai</TableCell>
              <TableCell sx={{ ...kepabeananModernStyles.tableHeaderCell, width: 55, fontSize: '0.7rem', py: 1.5, whiteSpace: 'nowrap' }}>Curr</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.length === 0 && !loading ? (
              <TableRow>
                <TableCell colSpan={13} sx={kepabeananModernStyles.tableNoData}>
                  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                    <InputIcon sx={{ fontSize: 48, color: 'text.disabled' }} />
                    <Typography variant="body1" color="textSecondary">
                      Tidak ada data ditemukan
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      Coba ubah filter pencarian Anda
                    </Typography>
                  </Box>
                </TableCell>
              </TableRow>
            ) : (
              rows.map((row, idx) => (
                <TableRow key={idx} sx={kepabeananModernStyles.tableRow}>
                  <TableCell sx={{ ...kepabeananModernStyles.tableCellBold, textAlign: 'center', color: '#1976d2', fontSize: '0.7rem', py: 1.2, whiteSpace: 'nowrap' }}>
                    {idx + 1}
                  </TableCell>
                  <TableCell sx={{ ...kepabeananModernStyles.tableCell, fontSize: '0.7rem', py: 1.2, whiteSpace: 'nowrap' }}>
                    <Chip
                      label={row.doc_type || '-'}
                      size="small"
                      sx={{
                        fontWeight: 500,
                        fontSize: '0.6rem',
                        height: '20px',
                        bgcolor: 'rgba(25, 118, 210, 0.08)',
                        color: '#1976d2',
                      }}
                    />
                  </TableCell>
                  <TableCell sx={{ ...kepabeananModernStyles.tableCellMono, fontSize: '0.7rem', py: 1.2, whiteSpace: 'nowrap' }}>
                    {row.doc_number || '-'}
                  </TableCell>
                  <TableCell sx={{ ...kepabeananModernStyles.tableCell, fontSize: '0.7rem', py: 1.2, whiteSpace: 'nowrap' }}>
                    {formatDate(row.doc_date)}
                  </TableCell>
                  <TableCell sx={{ ...kepabeananModernStyles.tableCellMono, fontSize: '0.7rem', py: 1.2, whiteSpace: 'nowrap' }}>
                    {row.receipt_number || '-'}
                  </TableCell>
                  <TableCell sx={{ ...kepabeananModernStyles.tableCell, fontSize: '0.7rem', py: 1.2, whiteSpace: 'nowrap' }}>
                    {formatDate(row.receipt_date)}
                  </TableCell>
                  <TableCell sx={{ ...kepabeananModernStyles.tableCell, fontSize: '0.7rem', py: 1.2, whiteSpace: 'nowrap' }}>
                    {row.sender_name || '-'}
                  </TableCell>
                  <TableCell sx={{ ...kepabeananModernStyles.tableCellBold, fontSize: '0.7rem', py: 1.2, whiteSpace: 'nowrap' }}>
                    {row.item_code || '-'}
                  </TableCell>
                  <TableCell sx={{ ...kepabeananModernStyles.tableCell, fontSize: '0.7rem', py: 1.2, whiteSpace: 'nowrap' }}>
                    {row.item_name || '-'}
                  </TableCell>
                  <TableCell sx={{ ...kepabeananModernStyles.tableCellBold, textAlign: 'right', color: '#4caf50', fontSize: '0.7rem', py: 1.2, whiteSpace: 'nowrap' }}>
                    {(row.qty || 0).toLocaleString()}
                  </TableCell>
                  <TableCell sx={{ ...kepabeananModernStyles.tableCell, fontSize: '0.7rem', py: 1.2, whiteSpace: 'nowrap' }}>
                    {row.unit || '-'}
                  </TableCell>
                  <TableCell sx={{ ...kepabeananModernStyles.tableCell, textAlign: 'right', fontSize: '0.7rem', py: 1.2, whiteSpace: 'nowrap' }}>
                    {formatCurrency(row.value_amount, row.value_currency)}
                  </TableCell>
                  <TableCell sx={{ ...kepabeananModernStyles.tableCell, fontSize: '0.7rem', py: 1.2, whiteSpace: 'nowrap' }}>
                    {row.value_currency || '-'}
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </BRidgeKepabeananLayout>
  );
}
