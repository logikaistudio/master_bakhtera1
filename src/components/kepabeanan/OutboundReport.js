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
  Search as SearchIcon,
  FilterList as FilterIcon,
  Output as OutputIcon,
  Description as DocIcon,
  TrendingDown as TrendingDownIcon,
  PictureAsPdf as PdfIcon,
  Sync as SyncIcon,
} from '@mui/icons-material';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import BRidgeKepabeananLayout, { kepabeananModernStyles } from '../BRidgeKepabeananLayout';
import { fetchOutbound } from '../../services/kepabeananService';

export default function OutboundReport() {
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
    recipient: '',
    item: '',
    unit: '',
    currency: ''
  });
  
  // Set default dates
  useEffect(() => {
    const now = new Date();
    const prior = new Date(now);
    prior.setDate(prior.getDate() - 30);
    setFilters(f => ({ ...f, startDate: prior.toISOString().slice(0, 10), endDate: now.toISOString().slice(0, 10) }));
  }, []);
  
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState('');
  const [dataSource, setDataSource] = useState('bridge'); // 'api' or 'bridge'

  // Load data from warehouse and inventory with exit statuses
  const loadBridgeData = useCallback(() => {
    try {
      // Get warehouse data with status "Exit"
      const warehouseData = localStorage.getItem('warehouseData');
      const inventoryData = localStorage.getItem('bridgeInventoryData');

      let combinedRows = [];

      // Process warehouse data
      if (warehouseData) {
        const parsed = JSON.parse(warehouseData);
        const consignments = (parsed.consignments || []).filter(c =>
          c.status === 'Exit'
        );

        consignments.forEach((c, index) => {
          // Apply filters
          const matchesDateRange = (!filters.startDate || c.tanggalKeluar >= filters.startDate) &&
                                  (!filters.endDate || c.tanggalKeluar <= filters.endDate);
          const matchesDocType = !filters.docType || c.jenisDokumenPabean?.toLowerCase().includes(filters.docType.toLowerCase());
          const matchesDocNumber = !filters.docNumber || c.noDokumen?.toLowerCase().includes(filters.docNumber.toLowerCase());
          const matchesReceiptNumber = !filters.receiptNumber || c.noPabean?.toLowerCase().includes(filters.receiptNumber.toLowerCase());
          const matchesRecipient = !filters.recipient || c.penerima?.toLowerCase().includes(filters.recipient.toLowerCase()) ||
                                  c.shipper?.toLowerCase().includes(filters.recipient.toLowerCase());
          const matchesItem = !filters.item ||
                            c.kodeBarang?.toLowerCase().includes(filters.item.toLowerCase()) ||
                            c.namaBarang?.toLowerCase().includes(filters.item.toLowerCase());
          const matchesUnit = !filters.unit || c.satuan?.toLowerCase().includes(filters.unit.toLowerCase());
          const matchesCurrency = !filters.currency || c.kurs?.toLowerCase().includes(filters.currency.toLowerCase());

          if (matchesDateRange && matchesDocType && matchesDocNumber && matchesReceiptNumber &&
              matchesRecipient && matchesItem && matchesUnit && matchesCurrency) {
            combinedRows.push({
              no: combinedRows.length + 1,
              doc_type: c.jenisDokumenPabean || '-',
              doc_number: c.noDokumen || c.id,
              doc_date: c.tanggalDokumen || c.tanggalMasuk,
              receipt_number: c.noPabean || '-',
              receipt_date: c.tanggalKeluar || '-',
              recipient_name: c.penerima || c.shipper || '-',
              item_code: c.kodeBarang || '-',
              item_name: c.namaBarang || '-',
              qty: c.quantity?.keluar || c.quantity || 0,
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
          // Filter by exit-related status_barang
          const statusLower = item.status_barang?.toLowerCase();
          const isExitStatus = statusLower === 'exit' || statusLower === 're export' ||
                              statusLower === 'penjualan dalam negeri' || statusLower === 'penjualan_dn';
          if (isExitStatus) {
            // Apply filters
            const matchesDateRange = (!filters.startDate || item.tanggal_status >= filters.startDate) &&
                                    (!filters.endDate || item.tanggal_status <= filters.endDate);
            const matchesDocType = !filters.docType || item.jenisDokumenPabean?.toLowerCase().includes(filters.docType.toLowerCase());
            const matchesDocNumber = !filters.docNumber || item.no_dokumen?.toLowerCase().includes(filters.docNumber.toLowerCase());
            const matchesReceiptNumber = !filters.receiptNumber || item.noPabean?.toLowerCase().includes(filters.receiptNumber.toLowerCase());
            const matchesRecipient = !filters.recipient || item.penerima?.toLowerCase().includes(filters.recipient.toLowerCase()) ||
                                    item.shipper?.toLowerCase().includes(filters.recipient.toLowerCase());
            const matchesItem = !filters.item ||
                              item.kode_barang?.toLowerCase().includes(filters.item.toLowerCase()) ||
                              item.nama_barang?.toLowerCase().includes(filters.item.toLowerCase());
            const matchesUnit = !filters.unit || item.unit?.toLowerCase().includes(filters.unit.toLowerCase());
            const matchesCurrency = !filters.currency || item.kurs?.toLowerCase().includes(filters.currency.toLowerCase());

            if (matchesDateRange && matchesDocType && matchesDocNumber && matchesReceiptNumber &&
                matchesRecipient && matchesItem && matchesUnit && matchesCurrency) {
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
                  recipient_name: item.penerima || item.shipper || '-',
                  item_code: item.kode_barang || '-',
                  item_name: item.nama_barang || '-',
                  qty: item.jumlah_keluar || item.quantity || 0,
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
      const totalQtyOut = combinedRows.reduce((sum, row) =>
        sum + (parseInt(row.qty) || 0), 0
      );

      return {
        rows: combinedRows,
        summary: {
          totalRows: combinedRows.length,
          totalValue: totalValue,
          totalValueIDR: totalValue,
          totalQtyOut: totalQtyOut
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
      const resp = await fetchOutbound(filters);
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
          setError('Data tidak ditemukan dari API maupun Bridge.');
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

  function exportPDF() {
    if (!rows || rows.length === 0) return;
    const doc = new jsPDF('landscape');
    
    // Title
    doc.setFontSize(16);
    doc.setTextColor(25, 118, 210);
    doc.text('Laporan Pengeluaran Barang', 14, 16);
    
    doc.setFontSize(10);
    doc.setTextColor(100);
    doc.text(`Periode: ${filters.startDate} s/d ${filters.endDate}`, 14, 24);
    doc.text(`Generated: ${new Date().toLocaleString()}`, 14, 30);

    const head = [['No', 'Jenis Dok', 'Nomor', 'Tanggal', 'Bukti Keluar', 'Tgl Keluar', 'Penerima', 'Kode', 'Nama Barang', 'Jumlah', 'Satuan', 'Nilai', 'Currency']];
    const body = rows.map((r, idx) => [
      idx + 1,
      r.doc_type || '-',
      r.doc_number || '-',
      formatDate(r.doc_date),
      r.receipt_number || '-',
      formatDate(r.receipt_date),
      r.recipient_name || '-',
      r.item_code || '-',
      r.item_name || '-',
      (r.qty || 0).toLocaleString(),
      r.unit || '-',
      formatCurrency(r.value_amount, r.value_currency),
      r.value_currency || '-'
    ]);

    doc.autoTable({
      head,
      body,
      startY: 36,
      theme: 'grid',
      headStyles: {
        fillColor: [25, 118, 210],
        textColor: 255,
        fontStyle: 'bold',
        fontSize: 8,
      },
      bodyStyles: {
        fontSize: 8,
      },
      alternateRowStyles: {
        fillColor: [248, 250, 252],
      },
    });

    // Summary footer
    if (summary) {
      const finalY = doc.lastAutoTable.finalY + 10;
      doc.setFontSize(10);
      doc.setTextColor(33, 33, 33);
      doc.text(`Total Dokumen: ${summary.totalRows || 0}`, 14, finalY);
      doc.text(`Total Qty Keluar: ${(summary.totalQtyOut || 0).toLocaleString()}`, 14, finalY + 6);
      doc.text(`Total Nilai (IDR): ${formatCurrency(summary.totalValueIDR || summary.totalValue || 0, 'IDR')}`, 14, finalY + 12);
    }

    doc.save(`kepabeanan-outbound-${new Date().toISOString().slice(0, 19)}.pdf`);
  }

  function exportCSV() {
    if (!rows || rows.length === 0) return;
    const header = ['No', 'Jenis Dok', 'Nomor', 'Tanggal', 'Bukti Keluar', 'Tgl Keluar', 'Penerima', 'Kode Barang', 'Nama Barang', 'Jumlah', 'Satuan', 'Nilai', 'Currency'];
    const lines = rows.map((r, idx) => [
      idx + 1,
      r.doc_type,
      r.doc_number,
      formatDate(r.doc_date),
      r.receipt_number,
      formatDate(r.receipt_date),
      r.recipient_name,
      r.item_code,
      r.item_name,
      r.qty,
      r.unit,
      formatCurrency(r.value_amount, r.value_currency),
      r.value_currency
    ].map(v => csvSafe(String(v || ''))).join(','));
    const csv = [header.join(','), ...lines].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kepabeanan-outbound-${new Date().toISOString().slice(0, 19)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function csvSafe(v) {
    if (v.includes(',') || v.includes('"') || v.includes('\n')) {
      return `"${v.replace(/\"/g, '""')}"`;
    }
    return v;
  }

  return (
    <BRidgeKepabeananLayout
      title="Laporan Pengeluaran Barang"
      subtitle="Laporan Pengeluaran Barang Dari Gudang (DO/Invoice)"
      breadcrumbs={['Portal Kepabeanan', 'Pengeluaran']}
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
            startIcon={<PdfIcon />}
            onClick={exportPDF}
            disabled={!rows.length}
            sx={kepabeananModernStyles.exportButtonContained}
          >
            Export PDF
          </Button>
        </Box>
      }
    >
      {/* Modern Filter Card */}
      <Card sx={kepabeananModernStyles.filterCard}>
        <Box sx={kepabeananModernStyles.filterCardHeader}>
          <Box sx={{
            ...kepabeananModernStyles.filterIconBox,
            background: 'linear-gradient(135deg, #f44336 0%, #ef5350 100%)',
          }}>
            <FilterIcon sx={{ color: 'white', fontSize: 22 }} />
          </Box>
          <Box>
            <Typography variant="h6" sx={kepabeananModernStyles.filterTitle}>
              Filter Data
            </Typography>
            <Typography variant="body2" sx={{ color: 'text.secondary' }}>
              Tentukan periode dan kriteria pencarian pengeluaran
            </Typography>
          </Box>
        </Box>
        <Grid container spacing={2.5}>
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              fullWidth
              label="Tanggal Mulai"
              type="date"
              value={filters.startDate}
              onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
              InputLabelProps={{ shrink: true }}
              size="small"
              sx={kepabeananModernStyles.textField}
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
              sx={kepabeananModernStyles.textField}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <TextField
              fullWidth
              label="Kode/Nama Barang"
              value={filters.item}
              onChange={(e) => setFilters({ ...filters, item: e.target.value })}
              placeholder="Cari..."
              size="small"
              sx={kepabeananModernStyles.textField}
            />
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
                background: 'linear-gradient(135deg, #f44336 0%, #ef5350 100%)',
                '&:hover': {
                  background: 'linear-gradient(135deg, #d32f2f 0%, #f44336 100%)',
                },
              }}
            >
              {loading ? 'Mencari...' : 'Cari Data'}
            </Button>
          </Grid>
        </Grid>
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

          {/* Quantity Out */}
          <Grid item xs={12} sm={6} md={4}>
            <Card sx={kepabeananModernStyles.summaryCard(kepabeananModernStyles.gradients.green)}>
              <CardContent sx={{ ...kepabeananModernStyles.summaryCardContent, p: 2 }}>
                <Box sx={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
                  <Box>
                    <Typography sx={{ ...kepabeananModernStyles.summaryCardLabel, fontSize: '0.75rem', fontWeight: 500 }}>
                      Total Jumlah Keluar
                    </Typography>
                    <Typography sx={{ ...kepabeananModernStyles.summaryCardValue, fontSize: '1.5rem', fontWeight: 700 }}>
                      {(summary.totalQtyOut || 0).toLocaleString()}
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
                    <TrendingDownIcon sx={{ fontSize: 20 }} />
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
                    <TrendingDownIcon sx={{ fontSize: 20 }} />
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
            <TableRow sx={{
              background: 'linear-gradient(135deg, #f44336 0%, #ef5350 100%)',
            }}>
              <TableCell sx={{ ...kepabeananModernStyles.tableHeaderCell, width: 45, textAlign: 'center', fontSize: '0.7rem', py: 1.5, whiteSpace: 'nowrap' }}>No</TableCell>
              <TableCell sx={{ ...kepabeananModernStyles.tableHeaderCell, width: 85, fontSize: '0.7rem', py: 1.5, whiteSpace: 'nowrap' }}>Jenis Dok</TableCell>
              <TableCell sx={{ ...kepabeananModernStyles.tableHeaderCell, width: 110, fontSize: '0.7rem', py: 1.5, whiteSpace: 'nowrap' }}>No. Dokumen</TableCell>
              <TableCell sx={{ ...kepabeananModernStyles.tableHeaderCell, width: 85, fontSize: '0.7rem', py: 1.5, whiteSpace: 'nowrap' }}>Tgl Dok</TableCell>
              <TableCell sx={{ ...kepabeananModernStyles.tableHeaderCell, width: 110, fontSize: '0.7rem', py: 1.5, whiteSpace: 'nowrap' }}>Bukti Keluar</TableCell>
              <TableCell sx={{ ...kepabeananModernStyles.tableHeaderCell, width: 85, fontSize: '0.7rem', py: 1.5, whiteSpace: 'nowrap' }}>Tgl Keluar</TableCell>
              <TableCell sx={{ ...kepabeananModernStyles.tableHeaderCell, width: 115, fontSize: '0.7rem', py: 1.5, whiteSpace: 'nowrap' }}>Penerima</TableCell>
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
                    <OutputIcon sx={{ fontSize: 48, color: 'text.disabled' }} />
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
                  <TableCell sx={{ ...kepabeananModernStyles.tableCellBold, textAlign: 'center', color: '#f44336', fontSize: '0.7rem', py: 1.2, whiteSpace: 'nowrap' }}>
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
                        bgcolor: 'rgba(244, 67, 54, 0.08)',
                        color: '#f44336',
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
                    {row.recipient_name || '-'}
                  </TableCell>
                  <TableCell sx={{ ...kepabeananModernStyles.tableCellBold, fontSize: '0.7rem', py: 1.2, whiteSpace: 'nowrap' }}>
                    {row.item_code || '-'}
                  </TableCell>
                  <TableCell sx={{ ...kepabeananModernStyles.tableCell, fontSize: '0.7rem', py: 1.2, whiteSpace: 'nowrap' }}>
                    {row.item_name || '-'}
                  </TableCell>
                  <TableCell sx={{ ...kepabeananModernStyles.tableCellBold, textAlign: 'right', color: '#f44336', fontSize: '0.7rem', py: 1.2, whiteSpace: 'nowrap' }}>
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
