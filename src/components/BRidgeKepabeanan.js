import React, { useState, useEffect } from 'react';
import { Box, Typography, Paper, Grid, Card, CardContent, Button, TextField, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from '@mui/material';
import {
  Input as InputIcon,
  Output as OutputIcon,
  Build as BuildIcon,
  Inventory as InventoryIcon,
  CheckCircle as CheckCircleIcon,
  Settings as SettingsIcon,
  Cancel as CancelIcon,
  Search as SearchIcon,
  Download as DownloadIcon,
  FileDownload as FileDownloadIcon,
} from '@mui/icons-material';
import { PieChart, Pie, Cell, ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, BarChart, Bar } from 'recharts';
import * as XLSX from 'xlsx';
import BRidgeKepabeananLayout from './BRidgeKepabeananLayout';

// Menu items with icons and colors
const menuItems = [
  {
    icon: InputIcon,
    title: 'Laporan Pemasukan Barang',
    description: 'Lihat detail penerimaan barang ke gudang',
    gradient: 'linear-gradient(135deg, #1976d2 0%, #42a5f5 100%)',
    iconBg: 'rgba(25, 118, 210, 0.1)',
    iconColor: '#1976d2',
  },
  {
    icon: OutputIcon,
    title: 'Laporan Pengeluaran Barang',
    description: 'Pantau pergerakan barang keluar dari gudang',
    gradient: 'linear-gradient(135deg, #f44336 0%, #ef5350 100%)',
    iconBg: 'rgba(244, 67, 54, 0.1)',
    iconColor: '#f44336',
  },
  {
    icon: BuildIcon,
    title: 'Laporan Posisi WIP',
    description: 'Lihat posisi barang dalam proses (Work In Progress)',
    gradient: 'linear-gradient(135deg, #ff9800 0%, #ffb74d 100%)',
    iconBg: 'rgba(255, 152, 0, 0.1)',
    iconColor: '#ff9800',
  },
  {
    icon: InventoryIcon,
    title: 'Laporan Mutasi Bahan Baku',
    description: 'Agregasi lengkap pergerakan bahan baku dengan saldo dan selisih',
    gradient: 'linear-gradient(135deg, #4caf50 0%, #66bb6a 100%)',
    iconBg: 'rgba(76, 175, 80, 0.1)',
    iconColor: '#4caf50',
  },
  {
    icon: CheckCircleIcon,
    title: 'Laporan Mutasi Barang Jadi',
    description: 'Laporan barang produk selesai',
    gradient: 'linear-gradient(135deg, #9c27b0 0%, #ba68c8 100%)',
    iconBg: 'rgba(156, 39, 176, 0.1)',
    iconColor: '#9c27b0',
  },
  {
    icon: SettingsIcon,
    title: 'Laporan Mutasi Mesin & Peralatan',
    description: 'Tracking aset tetap dan peralatan',
    gradient: 'linear-gradient(135deg, #607d8b 0%, #90a4ae 100%)',
    iconBg: 'rgba(96, 125, 139, 0.1)',
    iconColor: '#607d8b',
  },
  {
    icon: CancelIcon,
    title: 'Laporan Barang Reject/Scrap',
    description: 'Catatan barang cacat dan disposition-nya',
    gradient: 'linear-gradient(135deg, #795548 0%, #a1887f 100%)',
    iconBg: 'rgba(121, 85, 72, 0.1)',
    iconColor: '#795548',
  },
];

export default function BRidgeKepabeanan() {
  const [searchTerm, setSearchTerm] = useState('');
  const [dashboardData, setDashboardData] = useState({
    summary: {
      totalIncoming: 0,
      totalOutgoing: 0,
      totalMutations: 0,
      totalSubmissions: 0
    },
    monthlyData: [],
    summaryTable: []
  });

  // Colors for charts
  const COLORS = ['#1976d2', '#f44336', '#4caf50', '#ff9800'];

  // Load dashboard data
  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = () => {
    try {
      // Get data from localStorage (warehouse and inventory)
      const warehouseData = localStorage.getItem('warehouseData');
      const inventoryData = localStorage.getItem('bridgeInventoryData');

      let incomingCount = 0;
      let outgoingCount = 0;
      let mutationCount = 0;
      let totalSubmissions = 0;

      const monthlyStats = {};

      // Process warehouse data
      if (warehouseData) {
        const parsed = JSON.parse(warehouseData);
        const consignments = (parsed.consignments || []);
    
        consignments.forEach(c => {
          // Count total documents
          totalSubmissions++;
    
          // Monthly data
          const month = new Date(c.tanggalDokumen || c.tanggalMasuk).toLocaleDateString('id-ID', { month: 'short', year: 'numeric' });
          if (!monthlyStats[month]) {
            monthlyStats[month] = { month, totalDocuments: 0, inventoryStatus: 0, exitStatus: 0 };
          }
          monthlyStats[month].totalDocuments++;
    
          // Count by status
          if (c.status === 'Inventory/Warehouse') {
            incomingCount++;
            monthlyStats[month].inventoryStatus++;
          } else if (c.status === 'Exit' || c.status === 'Keluar') {
            outgoingCount++;
            monthlyStats[month].exitStatus++;
          }
        });
      }
    
      // Process inventory data for mutations
      if (inventoryData) {
        const inventory = JSON.parse(inventoryData);
        inventory.forEach(item => {
          if (item.status_barang?.toLowerCase() === 'inventory/warehouse') {
            mutationCount++;
            totalSubmissions++;
    
            // Add to monthly data if we have a date
            if (item.tanggal || item.createdAt) {
              const month = new Date(item.tanggal || item.createdAt).toLocaleDateString('id-ID', { month: 'short', year: 'numeric' });
              if (!monthlyStats[month]) {
                monthlyStats[month] = { month, totalDocuments: 0, inventoryStatus: 0, exitStatus: 0 };
              }
              monthlyStats[month].totalDocuments++;
              monthlyStats[month].inventoryStatus++;
            }
          }
        });
      }

      // Create monthly data array
      const monthlyData = Object.values(monthlyStats);

      // Create summary table data
      const summaryTable = [
        {
          category: 'Barang Masuk',
          total: incomingCount,
          description: 'Total dokumen pemasukan barang ke gudang'
        },
        {
          category: 'Barang Keluar',
          total: outgoingCount,
          description: 'Total dokumen pengeluaran barang dari gudang'
        },
        {
          category: 'Mutasi Barang',
          total: mutationCount,
          description: 'Total pergerakan dan mutasi inventori'
        },
        {
          category: 'Total Pengajuan',
          total: totalSubmissions,
          description: 'Total keseluruhan pengajuan dokumen'
        }
      ];

      setDashboardData({
        summary: {
          totalIncoming: incomingCount,
          totalOutgoing: outgoingCount,
          totalMutations: mutationCount,
          totalSubmissions: totalSubmissions
        },
        monthlyData,
        summaryTable
      });
    } catch (error) {
      console.error('Error loading dashboard data:', error);
    }
  };

  // Export to XLS
  const exportToXLS = () => {
    const data = dashboardData.summaryTable.map(item => ({
      'Kategori': item.category,
      'Total': item.total,
      'Keterangan': item.description
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Dashboard Summary');
    XLSX.writeFile(wb, `kepabeanan-dashboard-${new Date().toISOString().slice(0, 10)}.xlsx`);
  };

  // Export to CSV
  const exportToCSV = () => {
    const data = dashboardData.summaryTable.map(item => ({
      'Kategori': item.category,
      'Total': item.total,
      'Keterangan': item.description
    }));

    const csv = [
      Object.keys(data[0]).join(','),
      ...data.map(row => Object.values(row).join(','))
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kepabeanan-dashboard-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Donut chart data
  const donutData = [
    { name: 'Barang Masuk', value: dashboardData.summary.totalIncoming, color: '#1976d2' },
    { name: 'Barang Keluar', value: dashboardData.summary.totalOutgoing, color: '#f44336' },
    { name: 'Mutasi', value: dashboardData.summary.totalMutations, color: '#4caf50' }
  ];

  return (
    <BRidgeKepabeananLayout
      title="Dashboard Kepabeanan"
      subtitle="Ringkasan Data Barang Masuk, Keluar dan Mutasi"
      breadcrumbs={['Portal Kepabeanan', 'Dashboard']}
      actions={
        <Box sx={{ display: 'flex', gap: 1.5 }}>
          <Button
            variant="outlined"
            startIcon={<DownloadIcon />}
            onClick={exportToXLS}
            sx={{
              borderColor: 'rgba(255, 255, 255, 0.4)',
              color: 'white',
              '&:hover': {
                borderColor: 'white',
                backgroundColor: 'rgba(255, 255, 255, 0.1)',
              },
            }}
          >
            Export XLS
          </Button>
          <Button
            variant="contained"
            startIcon={<FileDownloadIcon />}
            onClick={exportToCSV}
            sx={{
              backgroundColor: 'white',
              color: '#1976d2',
              '&:hover': {
                backgroundColor: '#f5f5f5',
              },
            }}
          >
            Export CSV
          </Button>
        </Box>
      }
    >
      {/* Header Section with Search */}
      <Card sx={{
        mb: 3,
        borderRadius: 3,
        background: 'linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)',
        boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
        border: '1px solid rgba(0,0,0,0.04)',
      }}>
        <CardContent sx={{ p: 3 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
            <SearchIcon sx={{ color: '#1976d2', fontSize: 28 }} />
            <Typography variant="h6" sx={{ fontWeight: 600, color: '#1e293b' }}>
              Pencarian Dashboard
            </Typography>
          </Box>
          <TextField
            fullWidth
            placeholder="Cari berdasarkan kategori atau deskripsi..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            variant="outlined"
            size="small"
            sx={{
              '& .MuiOutlinedInput-root': {
                background: 'white',
                '&:hover': {
                  '& .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#1976d2',
                  },
                },
                '&.Mui-focused': {
                  '& .MuiOutlinedInput-notchedOutline': {
                    borderColor: '#1976d2',
                    borderWidth: 2,
                  },
                },
              },
            }}
          />
        </CardContent>
      </Card>

      {/* Graphics Section */}
      <Grid container spacing={3} sx={{ mb: 3 }}>
        {/* Donut Chart */}
        <Grid item xs={12} md={4}>
          <Card sx={{
            borderRadius: 3,
            background: 'white',
            boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
            border: '1px solid rgba(0,0,0,0.04)',
            height: '100%',
          }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 600, color: '#1e293b', mb: 2 }}>
                Ringkasan Aktivitas
              </Typography>
              <Box sx={{ height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={donutData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={100}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {donutData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Line Chart */}
        <Grid item xs={12} md={8}>
          <Card sx={{
            borderRadius: 3,
            background: 'white',
            boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
            border: '1px solid rgba(0,0,0,0.04)',
            height: '100%',
          }}>
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ fontWeight: 600, color: '#1e293b', mb: 2 }}>
                Statistik Dokumen Bulanan: Total, Inventory, dan Exit
              </Typography>
              <Box sx={{ height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={dashboardData.monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="totalDocuments"
                      stroke="#1976d2"
                      strokeWidth={3}
                      name="Total Dokumen"
                    />
                    <Line
                      type="monotone"
                      dataKey="inventoryStatus"
                      stroke="#4caf50"
                      strokeWidth={3}
                      name="Status Inventory"
                    />
                    <Line
                      type="monotone"
                      dataKey="exitStatus"
                      stroke="#f44336"
                      strokeWidth={3}
                      name="Status Exit"
                    />
                  </LineChart>
                </ResponsiveContainer>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Summary Table */}
      <Card sx={{
        borderRadius: 3,
        background: 'white',
        boxShadow: '0 4px 20px rgba(0,0,0,0.06)',
        border: '1px solid rgba(0,0,0,0.04)',
      }}>
        <CardContent sx={{ p: 3 }}>
          <Typography variant="h6" sx={{ fontWeight: 600, color: '#1e293b', mb: 3 }}>
            Tabel Ringkasan Data
          </Typography>
          <TableContainer>
            <Table>
              <TableHead>
                <TableRow sx={{ backgroundColor: '#f8fafc' }}>
                  <TableCell sx={{ fontWeight: 600, color: '#1e293b', borderBottom: '2px solid #e2e8f0' }}>
                    Kategori
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#1e293b', borderBottom: '2px solid #e2e8f0', textAlign: 'center' }}>
                    Total
                  </TableCell>
                  <TableCell sx={{ fontWeight: 600, color: '#1e293b', borderBottom: '2px solid #e2e8f0' }}>
                    Keterangan
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {dashboardData.summaryTable
                  .filter(item =>
                    searchTerm === '' ||
                    item.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
                    item.description.toLowerCase().includes(searchTerm.toLowerCase())
                  )
                  .map((row, index) => (
                    <TableRow key={index} sx={{
                      '&:hover': { backgroundColor: '#f8fafc' },
                      '&:nth-of-type(even)': { backgroundColor: '#fafbfc' }
                    }}>
                      <TableCell sx={{ fontWeight: 500, color: '#1e293b' }}>
                        {row.category}
                      </TableCell>
                      <TableCell sx={{ fontWeight: 600, color: '#1976d2', textAlign: 'center' }}>
                        {row.total.toLocaleString()}
                      </TableCell>
                      <TableCell sx={{ color: 'text.secondary' }}>
                        {row.description}
                      </TableCell>
                    </TableRow>
                  ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>
    </BRidgeKepabeananLayout>
  );
}
