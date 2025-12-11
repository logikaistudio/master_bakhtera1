import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Grid,
  Card,
  CardContent,
  IconButton,
  Button,
  TextField,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  Snackbar,
  Tooltip,
  Avatar,
  List,
  ListItem,
  ListItemText,
  ListItemAvatar,
  Divider,
  Autocomplete,
  Checkbox,
  FormControlLabel,
  ConfirmDialog
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Person as PersonIcon,
  Business as BusinessIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  LocationOn as LocationIcon,
  Search as SearchIcon,
  FilterList as FilterIcon,
  GetApp as ExportIcon,
  Visibility as ViewIcon,
  CheckCircle as CheckIcon,
  Warning as WarningIcon,
  LocalShipping as ShippingIcon,
  AccountBalance as TaxIcon,
  Payment as PaymentIcon,
  Timeline as RouteIcon,
  Security as ComplianceIcon,
  PictureAsPdf as PdfIcon,
  TableChart as ExcelIcon
} from '@mui/icons-material';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';
import dataSyncService from '../services/dataSync';
import notificationService from '../services/notificationService';
import customerService from '../services/customerService';
import BridgeStatCard from './BridgeStatCard';
import EntityBasicInfoForm from './shared/EntityBasicInfoForm';
import { BRIDGE_COLORS, BRIDGE_STYLES, BRIDGE_TYPOGRAPHY } from '../styles/bridgeStyles';

const BRidgeCustomerManagement = ({ onNotification }) => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [industryFilter, setIndustryFilter] = useState('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [customerToDelete, setCustomerToDelete] = useState(null);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [formData, setFormData] = useState({
    // Basic Information
    companyName: '',
    legalName: '',
    contactPerson: '',
    secondaryContact: '',
    email: '',
    secondaryEmail: '',
    phone: '',
    mobile: '',
    fax: '',
    website: '',
    preferredCustomer: false,

    // Address & Location
    businessAddress: '',
    shippingAddress: '',
    warehouseAddress: '',
    city: '',
    state: '',
    country: 'Indonesia',
    postalCode: '',
    timeZone: 'Asia/Jakarta',

    // Business Details
    industry: '',
    businessType: '',
    taxId: '',
    businessRegistration: '',
    yearEstablished: '',
    employeeCount: '',
    annualRevenue: '',

    // Business Details
    industry: '',
    businessType: '',
    taxId: '',
    businessRegistration: '',
    yearEstablished: '',
    employeeCount: '',
    annualRevenue: '',

    // Status & Notes
    status: 'Active',
    preferredCustomer: false,
    notes: ''
  });

  useEffect(() => {
    loadCustomers();
  }, []);

  const loadCustomers = async () => {
    setLoading(true);
    try {
      // Try to fetch from API first
      try {
        const apiCustomers = await customerService.fetchCustomers();
        if (apiCustomers && apiCustomers.length > 0) {
          console.info('✓ BRIDGE Customer: Loaded %d customers from API', apiCustomers.length);
          setCustomers(apiCustomers);
          dataSyncService.setCustomerData(apiCustomers);
          setLoading(false);
          return;
        }
      } catch (apiError) {
        console.warn('⚠️  API not available, falling back to localStorage:', apiError.message);
      }

      // Fallback to localStorage
      const data = dataSyncService.getCustomerData();
      if (data && data.length > 0) {
        console.info('✓ BRIDGE Customer: Loaded %d customers from localStorage', data.length);
        setCustomers(data);
      } else {
        // No data found - start with empty list (sample data generation disabled)
        setCustomers([]);
        console.info('✓ BRIDGE Customer: No existing data, starting fresh');
      }
    } catch (error) {
      console.error('Error loading customers:', error);
      onNotification?.('Error loading customers', 'error');
    } finally {
      setLoading(false);
    }
  };

  const generateCustomerId = () => {
    const currentYear = new Date().getFullYear().toString().slice(-2);
    const sequenceNumber = (customers.length + 1).toString().padStart(6, '0');
    return `BRIC${currentYear}${sequenceNumber}`;
  };

  const handleSave = async () => {
    try {
      setLoading(true);
      const isEditing = !!selectedCustomer;
      const customerData = {
        ...formData,
        id: isEditing ? selectedCustomer.id : `CUST-${String(customers.length + 1).padStart(3, '0')}`,
        customerId: isEditing ? selectedCustomer.customerId : generateCustomerId(),
        createdAt: isEditing ? selectedCustomer.createdAt : new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      // Save to localStorage and state regardless of API success
      try {
        if (isEditing) {
          // Try to update via API
          try {
            await customerService.updateCustomer(selectedCustomer.id, customerData);
            console.log('✅ Customer updated via API');
          } catch (apiError) {
            console.warn('⚠️  API update failed, using localStorage fallback:', apiError.message);
          }

          const updatedCustomers = customers.map(c => c.id === selectedCustomer.id ? customerData : c);
          setCustomers(updatedCustomers);
          dataSyncService.setCustomerData(updatedCustomers);
          localStorage.setItem('bridgeCustomers', JSON.stringify(updatedCustomers));
          onNotification?.('Customer updated successfully', 'success');
        } else {
          // Try to create via API
          try {
            const createdCustomer = await customerService.createCustomer(customerData);
            console.log('✅ Customer created via API');
            // Use the API response if it has an ID
            if (createdCustomer && createdCustomer.id) {
              customerData.id = createdCustomer.id;
            }
          } catch (apiError) {
            console.warn('⚠️  API creation failed, using localStorage fallback:', apiError.message);
          }

          const newCustomers = [...customers, customerData];
          setCustomers(newCustomers);
          dataSyncService.setCustomerData(newCustomers);
          localStorage.setItem('bridgeCustomers', JSON.stringify(newCustomers));
          onNotification?.('Customer created successfully', 'success');
        }
      } catch (localError) {
        console.error('Error saving to localStorage:', localError);
        onNotification?.('Error saving customer', 'error');
      }

      handleCloseDialog();
    } catch (error) {
      console.error('Error saving customer:', error);
      onNotification?.('Error saving customer', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (customer) => {
    setSelectedCustomer(customer);
    setFormData({
      companyName: customer.companyName || '',
      legalName: customer.legalName || '',
      contactPerson: customer.contactPerson || '',
      secondaryContact: customer.secondaryContact || '',
      email: customer.email || '',
      secondaryEmail: customer.secondaryEmail || '',
      phone: customer.phone || '',
      mobile: customer.mobile || '',
      fax: customer.fax || '',
      website: customer.website || '',

      businessAddress: customer.businessAddress || '',
      shippingAddress: customer.shippingAddress || '',
      warehouseAddress: customer.warehouseAddress || '',
      city: customer.city || '',
      state: customer.state || '',
      country: customer.country || 'Indonesia',
      postalCode: customer.postalCode || '',
      timeZone: customer.timeZone || 'Asia/Jakarta',

      industry: customer.industry || '',
      businessType: customer.businessType || '',
      taxId: customer.taxId || '',
      businessRegistration: customer.businessRegistration || '',
      yearEstablished: customer.yearEstablished || '',
      employeeCount: customer.employeeCount || '',
      annualRevenue: customer.annualRevenue || '',

      employeeCount: customer.employeeCount || '',
      annualRevenue: customer.annualRevenue || '',

      status: customer.status || 'Active',
      preferredCustomer: customer.preferredCustomer || false,
      notes: customer.notes || ''
    });
    setDialogOpen(true);
  };

  const handleDelete = (customer) => {
    setCustomerToDelete(customer);
    setConfirmDeleteOpen(true);
  };

  const confirmDelete = async () => {
    if (!customerToDelete) return;

    try {
      setLoading(true);

      // Try to delete via API
      try {
        await customerService.deleteCustomer(customerToDelete.id);
        console.log('✅ Customer deleted via API');
      } catch (apiError) {
        console.warn('⚠️  API delete failed, falling back to localStorage:', apiError.message);
      }

      const updatedCustomers = customers.filter(c => c.id !== customerToDelete.id);
      setCustomers(updatedCustomers);
      dataSyncService.setCustomerData(updatedCustomers);
      onNotification?.('Customer deleted successfully', 'success');
    } catch (error) {
      console.error('Error deleting customer:', error);
      onNotification?.('Error deleting customer', 'error');
    } finally {
      setLoading(false);
      setConfirmDeleteOpen(false);
      setCustomerToDelete(null);
    }
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setSelectedCustomer(null);
    setFormData({
      companyName: '',
      legalName: '',
      contactPerson: '',
      secondaryContact: '',
      email: '',
      secondaryEmail: '',
      phone: '',
      mobile: '',
      fax: '',
      website: '',

      businessAddress: '',
      shippingAddress: '',
      warehouseAddress: '',
      city: '',
      state: '',
      country: 'Indonesia',
      postalCode: '',
      timeZone: 'Asia/Jakarta',

      industry: '',
      businessType: '',
      taxId: '',
      businessRegistration: '',
      yearEstablished: '',
      employeeCount: '',
      annualRevenue: '',

      employeeCount: '',
      annualRevenue: '',

      status: 'Active',
      preferredCustomer: false,
      notes: ''
    });
  };

  const filteredCustomers = customers.filter(customer => {
    const matchesSearch = customer.companyName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.contactPerson?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      customer.customerId?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || customer.status === statusFilter;
    const matchesIndustry = industryFilter === 'all' || customer.industry === industryFilter;
    return matchesSearch && matchesStatus && matchesIndustry;
  });

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'active': return 'success';
      case 'inactive': return 'default';
      case 'suspended': return 'warning';
      case 'pending': return 'info';
      case 'vip': return 'primary';
      default: return 'default';
    }
  };

  const getCreditRatingColor = (rating) => {
    switch (rating?.toLowerCase()) {
      case 'a+': return 'success';
      case 'a': return 'success';
      case 'b+': return 'warning';
      case 'b': return 'warning';
      case 'c': return 'error';
      default: return 'default';
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const getUniqueIndustries = () => {
    const industries = [...new Set(customers.map(c => c.industry).filter(Boolean))];
    return industries;
  };

  // Export to PDF
  const exportToPDF = () => {
    try {
      const doc = new jsPDF();

      // Header
      doc.setFontSize(20);
      doc.setFont('helvetica', 'bold');
      doc.text('PT. BAKHTERA 6 MGN', 105, 20, { align: 'center' });
      doc.setFontSize(16);
      doc.text('Customer Report', 105, 35, { align: 'center' });

      // Date
      doc.setFontSize(10);
      doc.setFont('helvetica', 'normal');
      doc.text(`Generated: ${new Date().toLocaleDateString('id-ID')}`, 20, 50);

      let yPos = 70;

      // Summary Statistics
      doc.setFontSize(14);
      doc.text('Summary Statistics', 20, yPos);
      yPos += 10;

      doc.setFontSize(10);
      doc.text(`Total Customers: ${customers.length}`, 20, yPos);
      yPos += 6;
      doc.text(`Active Customers: ${customers.filter(c => c.status === 'Active').length}`, 20, yPos);
      yPos += 6;
      doc.text(`Outstanding Balance: ${formatCurrency(customers.reduce((sum, c) => sum + (c.outstandingBalance || 0), 0))}`, 20, yPos);
      yPos += 15;

      // Customer Table
      doc.setFontSize(14);
      doc.text('Customer List', 20, yPos);
      yPos += 10;

      const tableData = filteredCustomers.map(customer => [
        customer.customerId,
        customer.companyName,
        customer.contactPerson,
        customer.email,
        customer.industry,
        customer.status,
        formatCurrency(customer.outstandingBalance || 0)
      ]);

      doc.autoTable({
        head: [['ID', 'Company', 'Contact', 'Email', 'Industry', 'Status', 'Balance']],
        body: tableData,
        startY: yPos,
        styles: { fontSize: 8 },
        headStyles: { fillColor: [25, 118, 210] }
      });

      doc.save(`Customer_Management_Report_${new Date().toISOString().split('T')[0]}.pdf`);

      notificationService.showSuccess('PDF exported successfully!');
    } catch (error) {
      console.error('PDF export error:', error);
      notificationService.showError('Failed to export PDF');
    }
  };

  // Export to Excel
  const exportToExcel = () => {
    try {
      const workbook = XLSX.utils.book_new();

      // Summary data
      const summaryData = [
        ['PT. BAKHTERA 6 MGN'],
        ['Customer Report'],
        [`Generated: ${new Date().toLocaleDateString('id-ID')}`],
        [''],
        ['Summary Statistics'],
        ['Total Customers', customers.length],
        ['Active Customers', customers.filter(c => c.status === 'Active').length],
        ['Outstanding Balance', formatCurrency(customers.reduce((sum, c) => sum + (c.outstandingBalance || 0), 0))],
        [''],
        ['Customer List']
      ];

      const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
      XLSX.utils.book_append_sheet(workbook, summarySheet, 'Summary');

      // Detailed data
      const customerData = filteredCustomers.map(customer => ({
        'Customer ID': customer.customerId,
        'Company Name': customer.companyName,
        'Legal Name': customer.legalName,
        'Contact Person': customer.contactPerson,
        'Email': customer.email,
        'Phone': customer.phone,
        'City': customer.city,
        'Country': customer.country,
        'Industry': customer.industry,
        'Business Type': customer.businessType,
        'Tax ID': customer.taxId,
        'Payment Terms': customer.paymentTerms,
        'Currency': customer.currencyPreference,
        'Credit Rating': customer.creditRating,
        'Outstanding Balance': customer.outstandingBalance,
        'Preferred Services': customer.preferredServices?.join(', '),
        'Status': customer.status,
        'Notes': customer.notes
      }));

      const worksheet = XLSX.utils.json_to_sheet(customerData);

      // Auto-size columns
      const colWidths = Object.keys(customerData[0] || {}).map(key => ({
        wch: Math.max(key.length, 15)
      }));
      worksheet['!cols'] = colWidths;

      XLSX.utils.book_append_sheet(workbook, worksheet, 'Customers');

      XLSX.writeFile(workbook, `Customer_Management_${new Date().toISOString().split('T')[0]}.xlsx`);

      notificationService.showSuccess('Excel exported successfully!');
    } catch (error) {
      console.error('Excel export error:', error);
      notificationService.showError('Failed to export Excel');
    }
  };

  return (
    <Box>
      {/* Page Header */}
      <Box sx={BRIDGE_STYLES.PAGE_HEADER}>
        <Box>
          <Typography sx={BRIDGE_STYLES.PAGE_HEADER_TITLE}>Customer Management</Typography>
          <Typography sx={BRIDGE_STYLES.PAGE_HEADER_SUBTITLE}>Customer Database</Typography>
        </Box>
        <Box display="flex" gap={1}>
          <Button variant="outlined" startIcon={<PdfIcon />} onClick={exportToPDF} size="small">
            Export PDF
          </Button>
          <Button variant="outlined" startIcon={<ExcelIcon />} onClick={exportToExcel} size="small">
            Export Excel
          </Button>
          <Button
            variant="outlined"
            color="error"
            startIcon={<DeleteIcon />}
            onClick={() => {
              if (window.confirm('Apakah Anda yakin ingin menghapus SEMUA data customer? Tindakan ini tidak dapat dibatalkan.')) {
                setCustomers([]);
                dataSyncService.setCustomerData([]);
                localStorage.removeItem('bridgeCustomerData');
                localStorage.removeItem('bridgeCustomers');
                onNotification?.('Semua data customer berhasil dihapus!', 'success');
              }
            }}
            size="small"
          >
            Clear All Data
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => setDialogOpen(true)}
            sx={BRIDGE_STYLES.PAGE_HEADER_BUTTON}
          >
            Add Customer
          </Button>
        </Box>
      </Box>

      <Box sx={{ p: 3 }}>


        {/* Filters */}
        <Grid container spacing={2} sx={{ mb: 3 }}>
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              label="Search customers..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />,
              }}
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <FormControl fullWidth>
              <InputLabel>Filter by Status</InputLabel>
              <Select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                label="Filter by Status"
              >
                <MenuItem value="all">All Status</MenuItem>
                <MenuItem value="Active">Active</MenuItem>
                <MenuItem value="Inactive">Inactive</MenuItem>
                <MenuItem value="Suspended">Suspended</MenuItem>
                <MenuItem value="Pending">Pending</MenuItem>
                <MenuItem value="VIP">VIP</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={4}>
            <FormControl fullWidth>
              <InputLabel>Filter by Industry</InputLabel>
              <Select
                value={industryFilter}
                onChange={(e) => setIndustryFilter(e.target.value)}
                label="Filter by Industry"
              >
                <MenuItem value="all">All Industries</MenuItem>
                {getUniqueIndustries().map(industry => (
                  <MenuItem key={industry} value={industry}>{industry}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
        </Grid>

        <Grid container spacing={3} sx={{ mb: 3 }}>
          <Grid item xs={12} md={4}>
            <BridgeStatCard title="Total Customers" value={customers.length} gradient="linear-gradient(135deg, #1976d2 0%, #42a5f5 100%)" />
          </Grid>
          <Grid item xs={12} md={4}>
            <BridgeStatCard title="Active Customers" value={customers.filter(c => c.status === 'Active').length} gradient="linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)" />
          </Grid>
          <Grid item xs={12} md={4}>
            <BridgeStatCard title="Industries" value={getUniqueIndustries().length} gradient="linear-gradient(135deg, #f093fb 0%, #f5576c 100%)" />
          </Grid>
        </Grid>

        {/* Customer Table */}
        <Paper sx={{ mb: 3, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow sx={{ backgroundColor: '#1976d2' }}>
                  <TableCell sx={{ color: 'white', fontWeight: 'bold', fontSize: '0.85rem', fontFamily: 'Roboto, sans-serif' }}>
                    Customer Info
                  </TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 'bold', fontSize: '0.85rem', fontFamily: 'Roboto, sans-serif' }}>
                    Contact & Location
                  </TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 'bold', fontSize: '0.85rem', fontFamily: 'Roboto, sans-serif' }}>
                    Business & Services
                  </TableCell>
                </TableRow>
              </TableHead>
              {customers.length === 0 ? (
                <TableBody>
                  <TableRow>
                    <TableCell colSpan={3} align="center" sx={{ py: 4 }}>
                      <Typography variant="body2" color="textSecondary" sx={{ fontFamily: 'Roboto, sans-serif' }}>
                        No customers found. Click "Add Customer" to create one.
                      </Typography>
                    </TableCell>
                  </TableRow>
                </TableBody>
              ) : filteredCustomers.length === 0 ? (
                <TableBody>
                  <TableRow>
                    <TableCell colSpan={3} align="center" sx={{ py: 4 }}>
                      <Typography variant="body2" color="textSecondary" sx={{ fontFamily: 'Roboto, sans-serif' }}>
                        No customers match your filters.
                      </Typography>
                    </TableCell>
                  </TableRow>
                </TableBody>
              ) : (
                <TableBody>
                  {filteredCustomers.map((customer) => (
                    <TableRow
                      key={customer.id}
                      hover
                      onClick={() => handleEdit(customer)}
                      sx={{
                        cursor: 'pointer',
                        '&:hover': {
                          bgcolor: 'rgba(25, 118, 210, 0.08)',
                          '& .delete-btn': { opacity: 1 }
                        }
                      }}
                    >
                      <TableCell sx={{ py: 1 }}>
                        <Box>
                          <Typography variant="body2" fontWeight="bold" sx={{ fontFamily: 'Roboto, sans-serif' }}>{customer.companyName}</Typography>
                          <Typography variant="caption" color="textSecondary" sx={{ fontFamily: 'Roboto, sans-serif' }}>
                            {customer.customerId}
                          </Typography>
                          <Typography variant="caption" display="block" color="textSecondary" sx={{ fontFamily: 'Roboto, sans-serif' }}>
                            {customer.contactPerson}
                          </Typography>
                          <Box display="flex" gap={0.5} mt={0.5}>
                            {customer.preferredCustomer && (
                              <Chip
                                label="Preferred"
                                color="primary"
                                size="small"
                                sx={{ height: 18, fontSize: '0.70rem' }}
                              />
                            )}
                            <Chip
                              label={customer.status}
                              color={getStatusColor(customer.status)}
                              size="small"
                              sx={{ height: 18, fontSize: '0.70rem' }}
                            />
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell sx={{ py: 1 }}>
                        <Box display="flex" flexDirection="column" gap={0.25}>
                          <Typography variant="caption" sx={{ fontFamily: 'Roboto, sans-serif' }}>
                            <EmailIcon sx={{ mr: 0.5, width: 14, height: 14 }} />
                            {customer.email}
                          </Typography>
                          <Typography variant="caption" sx={{ fontFamily: 'Roboto, sans-serif' }}>
                            <PhoneIcon sx={{ mr: 0.5, width: 14, height: 14 }} />
                            {customer.phone} / {customer.mobile}
                          </Typography>
                          <Typography variant="caption" sx={{ fontFamily: 'Roboto, sans-serif' }}>
                            <LocationIcon sx={{ mr: 0.5, width: 14, height: 14 }} />
                            {customer.city}, {customer.country}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell sx={{ py: 1 }}>
                        <Box>
                          <Typography variant="body2" sx={{ fontFamily: 'Roboto, sans-serif', fontWeight: '500' }}>{customer.industry}</Typography>
                          <Typography variant="caption" color="textSecondary" sx={{ fontFamily: 'Roboto, sans-serif' }}>
                            {customer.businessType}
                          </Typography>
                          <Box display="flex" flexWrap="wrap" gap={0.25} mt={0.5}>
                            {customer.preferredServices?.slice(0, 3).map((service, index) => (
                              <Chip key={index} label={service} size="small" sx={{ height: 20, fontSize: '0.65rem' }} />
                            ))}
                            {customer.preferredServices?.length > 3 && (
                              <Typography variant="caption" color="textSecondary" sx={{ fontFamily: 'Roboto, sans-serif' }}>
                                +{customer.preferredServices.length - 3}
                              </Typography>
                            )}
                          </Box>
                        </Box>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              )}
            </Table>
          </TableContainer>
        </Paper>

        {/* Add/Edit Customer Dialog - Clean & Compact Design */}
        <Dialog
          open={dialogOpen}
          onClose={handleCloseDialog}
          maxWidth="md"
          fullWidth
          PaperProps={{ sx: { borderRadius: 2, maxHeight: '90vh' } }}
        >
          <DialogTitle sx={{
            py: 1.5,
            px: 2.5,
            background: 'linear-gradient(135deg, #1976d2 0%, #42a5f5 100%)',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            gap: 1
          }}>
            <PersonIcon sx={{ fontSize: 20 }} />
            <Box>
              <Typography variant="subtitle1" sx={{ fontWeight: 600, lineHeight: 1.2 }}>
                {selectedCustomer ? 'Edit Customer' : 'Add New Customer'}
              </Typography>
              <Typography variant="caption" sx={{ opacity: 0.85 }}>
                {selectedCustomer ? 'Update customer information' : 'Create a new customer record'}
              </Typography>
            </Box>
          </DialogTitle>
          <DialogContent sx={{ p: 2.5, bgcolor: '#fafbfc' }}>
            {/* Basic Information - using EntityBasicInfoForm */}
            <EntityBasicInfoForm
              formData={formData}
              onChange={setFormData}
              entityType="Customer"
              showAdditionalFields={true}
            />

            {/* Status & Options Section */}
            <Box sx={{ mt: 2.5 }}>
              <Typography sx={{
                fontSize: '0.75rem',
                fontWeight: 600,
                color: '#1976d2',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                mb: 1.5
              }}>
                ⚙️ Status & Settings
              </Typography>
              <Grid container spacing={1.5}>
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth size="small">
                    <InputLabel sx={{ fontSize: '0.75rem' }}>Account Status</InputLabel>
                    <Select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      label="Account Status"
                      sx={{
                        borderRadius: 1.5,
                        bgcolor: 'rgba(0,0,0,0.02)',
                        fontSize: '0.8rem',
                        '& fieldset': { borderColor: 'transparent' },
                        '&:hover fieldset': { borderColor: 'rgba(25, 118, 210, 0.3)' }
                      }}
                    >
                      <MenuItem value="Active">Active</MenuItem>
                      <MenuItem value="Inactive">Inactive</MenuItem>
                      <MenuItem value="Suspended">Suspended</MenuItem>
                      <MenuItem value="Pending">Pending</MenuItem>
                      <MenuItem value="VIP">VIP</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FormControlLabel
                    control={
                      <Checkbox
                        checked={formData.preferredCustomer}
                        onChange={(e) => setFormData({ ...formData, preferredCustomer: e.target.checked })}
                        size="small"
                      />
                    }
                    label={<Typography sx={{ fontSize: '0.8rem' }}>Preferred / VIP Customer</Typography>}
                    sx={{ mt: 0.5 }}
                  />
                </Grid>
              </Grid>
            </Box>

            {/* Notes Section */}
            <Box sx={{ mt: 2.5 }}>
              <Typography sx={{
                fontSize: '0.75rem',
                fontWeight: 600,
                color: '#666',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                mb: 1.5
              }}>
                📝 Additional Notes
              </Typography>
              <TextField
                fullWidth
                size="small"
                multiline
                rows={3}
                value={formData.notes}
                onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                placeholder="Additional notes about this customer..."
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 1.5,
                    bgcolor: 'rgba(0,0,0,0.02)',
                    '& fieldset': { borderColor: 'transparent' },
                    '&:hover fieldset': { borderColor: 'rgba(25, 118, 210, 0.3)' },
                    '&.Mui-focused': {
                      bgcolor: 'white',
                      '& fieldset': { borderColor: '#1976d2' }
                    }
                  },
                  '& .MuiOutlinedInput-input': { fontSize: '0.8rem' }
                }}
              />
            </Box>
          </DialogContent>
          <DialogActions sx={{ px: 2.5, py: 1.5, bgcolor: '#f5f5f5' }}>
            <Button onClick={handleCloseDialog} size="small" sx={{ borderRadius: 1.5 }}>
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              variant="contained"
              size="small"
              sx={{
                borderRadius: 1.5,
                px: 3,
                background: 'linear-gradient(135deg, #1976d2 0%, #42a5f5 100%)',
                boxShadow: '0 2px 8px rgba(25, 118, 210, 0.25)'
              }}
            >
              {selectedCustomer ? 'Update' : 'Create'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Confirm Delete Dialog */}
        <Dialog open={confirmDeleteOpen} onClose={() => setConfirmDeleteOpen(false)}>
          <DialogTitle>Confirm Delete</DialogTitle>
          <DialogContent>
            <Typography>
              Are you sure you want to delete customer "{customerToDelete?.companyName}"?
              This action cannot be undone.
            </Typography>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setConfirmDeleteOpen(false)}>Cancel</Button>
            <Button onClick={confirmDelete} variant="contained" color="error">
              Delete
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Box>
  );
};

export default BRidgeCustomerManagement;