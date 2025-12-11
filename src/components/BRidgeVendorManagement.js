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
  TableChart as ExcelIcon,
  Star as StarIcon
} from '@mui/icons-material';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';
import dataSyncService from '../services/dataSync';
import notificationService from '../services/notificationService';
import vendorService from '../services/vendorService';
import BridgeStatCard from './BridgeStatCard';
import EntityBasicInfoForm from './shared/EntityBasicInfoForm';
import { BRIDGE_COLORS, BRIDGE_STYLES, BRIDGE_TYPOGRAPHY } from '../styles/bridgeStyles';

const BRidgeVendorManagement = ({ onNotification }) => {
  const [vendors, setVendors] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [serviceFilter, setServiceFilter] = useState('all');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [confirmDeleteOpen, setConfirmDeleteOpen] = useState(false);
  const [vendorToDelete, setVendorToDelete] = useState(null);
  const [selectedVendor, setSelectedVendor] = useState(null);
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

    // Address & Location
    businessAddress: '',
    billingAddress: '',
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
    licenseNumber: '',
    yearEstablished: '',
    employeeCount: '',
    annualRevenue: '',

    // Financial & Payment
    paymentMethod: '',
    currencyPreference: 'IDR',
    outstandingBalance: 0,
    paymentHistory: 'Good',
    bankName: '',
    bankAccountNumber: '',

    // Service Provider Specific
    serviceType: '',
    serviceAreas: [],
    equipment: [],
    capacity: '',
    volumeInfo: '',
    customsBrokerPreference: '',
    insuranceRequirements: '',
    temperatureRequirements: '',
    certifications: [],

    // Performance & Rating
    rating: 3,
    performanceMetrics: '',
    reliabilityScore: '',
    qualityScore: '',

    // Documentation & Compliance
    requiredDocuments: [],
    customsDocumentation: '',
    complianceRequirements: '',
    importExportLicenses: '',

    // Status
    status: 'Active',
    notes: ''
  });

  useEffect(() => {
    loadVendors();
  }, []);

  const loadVendors = async () => {
    setLoading(true);
    try {
      // Try to fetch from API first
      try {
        const apiVendors = await vendorService.fetchVendors();
        if (apiVendors && apiVendors.length > 0) {
          console.info('✓ BRIDGE Vendor: Loaded %d vendors from API', apiVendors.length);
          setVendors(apiVendors);
          dataSyncService.setVendorData(apiVendors);
          setLoading(false);
          return;
        }
      } catch (apiError) {
        console.warn('⚠️  API not available, falling back to localStorage:', apiError.message);
      }

      // Fallback to localStorage
      const data = dataSyncService.getVendorData();
      if (data && data.length > 0) {
        console.info('✓ BRIDGE Vendor: Loaded %d vendors from localStorage', data.length);
        setVendors(data);
      } else {
        // No data found - start with empty list (sample data generation disabled)
        setVendors([]);
        console.info('✓ BRIDGE Vendor: No existing data, starting fresh');
      }
    } catch (error) {
      console.error('Error loading vendors:', error);
      onNotification?.('Error loading vendors', 'error');
    } finally {
      setLoading(false);
    }
  };

  const generateVendorId = () => {
    const currentYear = new Date().getFullYear().toString().slice(-2);
    const sequenceNumber = (vendors.length + 1).toString().padStart(6, '0');
    return `BRIV${currentYear}${sequenceNumber}`;
  };

  const handleSave = async () => {
    try {
      const isEditing = !!selectedVendor;
      const vendorData = {
        ...formData,
        id: isEditing ? selectedVendor.id : `VEND-${String(vendors.length + 1).padStart(3, '0')}`,
        vendorId: isEditing ? selectedVendor.vendorId : generateVendorId(),
        createdAt: isEditing ? selectedVendor.createdAt : new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      if (isEditing) {
        const updatedVendors = vendors.map(v => v.id === selectedVendor.id ? vendorData : v);
        setVendors(updatedVendors);
        dataSyncService.setVendorData(updatedVendors);
        onNotification?.('Vendor updated successfully', 'success');
      } else {
        const newVendors = [...vendors, vendorData];
        setVendors(newVendors);
        dataSyncService.setVendorData(newVendors);
        onNotification?.('Vendor created successfully', 'success');
      }

      handleCloseDialog();
    } catch (error) {
      console.error('Error saving vendor:', error);
      onNotification?.('Error saving vendor', 'error');
    }
  };

  const handleEdit = (vendor) => {
    setSelectedVendor(vendor);
    setFormData({
      companyName: vendor.companyName || '',
      legalName: vendor.legalName || '',
      contactPerson: vendor.contactPerson || '',
      secondaryContact: vendor.secondaryContact || '',
      email: vendor.email || '',
      secondaryEmail: vendor.secondaryEmail || '',
      phone: vendor.phone || '',
      mobile: vendor.mobile || '',
      fax: vendor.fax || '',
      website: vendor.website || '',

      businessAddress: vendor.businessAddress || '',
      billingAddress: vendor.billingAddress || '',
      warehouseAddress: vendor.warehouseAddress || '',
      city: vendor.city || '',
      state: vendor.state || '',
      country: vendor.country || 'Indonesia',
      postalCode: vendor.postalCode || '',
      timeZone: vendor.timeZone || 'Asia/Jakarta',

      industry: vendor.industry || '',
      businessType: vendor.businessType || '',
      taxId: vendor.taxId || '',
      businessRegistration: vendor.businessRegistration || '',
      licenseNumber: vendor.licenseNumber || '',
      yearEstablished: vendor.yearEstablished || '',
      employeeCount: vendor.employeeCount || '',
      annualRevenue: vendor.annualRevenue || '',

      bankName: vendor.bankName || '',
      paymentMethod: vendor.paymentMethod || '',
      currencyPreference: vendor.currencyPreference || 'IDR',
      outstandingBalance: vendor.outstandingBalance || 0,
      paymentHistory: vendor.paymentHistory || 'Good',
      bankAccountNumber: vendor.bankAccountNumber || '',

      serviceType: vendor.serviceType || '',
      serviceAreas: vendor.serviceAreas || [],
      equipment: vendor.equipment || [],
      capacity: vendor.capacity || '',
      volumeInfo: vendor.volumeInfo || '',
      customsBrokerPreference: vendor.customsBrokerPreference || '',
      insuranceRequirements: vendor.insuranceRequirements || '',
      temperatureRequirements: vendor.temperatureRequirements || '',
      certifications: vendor.certifications || [],

      rating: vendor.rating || 3,
      performanceMetrics: vendor.performanceMetrics || '',
      reliabilityScore: vendor.reliabilityScore || '',
      qualityScore: vendor.qualityScore || '',

      requiredDocuments: vendor.requiredDocuments || [],
      customsDocumentation: vendor.customsDocumentation || '',
      complianceRequirements: vendor.complianceRequirements || '',
      importExportLicenses: vendor.importExportLicenses || '',

      status: vendor.status || 'Active',
      notes: vendor.notes || ''
    });
    setDialogOpen(true);
  };

  const handleDelete = (vendor) => {
    setVendorToDelete(vendor);
    setConfirmDeleteOpen(true);
  };

  const confirmDelete = async () => {
    if (!vendorToDelete) return;

    try {
      const updatedVendors = vendors.filter(v => v.id !== vendorToDelete.id);
      setVendors(updatedVendors);
      dataSyncService.setVendorData(updatedVendors);
      onNotification?.('Vendor deleted successfully', 'success');
    } catch (error) {
      console.error('Error deleting vendor:', error);
      onNotification?.('Error deleting vendor', 'error');
    } finally {
      setConfirmDeleteOpen(false);
      setVendorToDelete(null);
    }
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setSelectedVendor(null);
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
      billingAddress: '',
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
      licenseNumber: '',
      yearEstablished: '',
      employeeCount: '',
      annualRevenue: '',

      bankName: '',
      paymentMethod: '',
      currencyPreference: 'IDR',
      outstandingBalance: 0,
      paymentHistory: 'Good',
      bankAccountNumber: '',

      serviceType: '',
      serviceAreas: [],
      equipment: [],
      capacity: '',
      volumeInfo: '',
      customsBrokerPreference: '',
      insuranceRequirements: '',
      temperatureRequirements: '',
      certifications: [],

      rating: 3,
      performanceMetrics: '',
      reliabilityScore: '',
      qualityScore: '',

      requiredDocuments: [],
      customsDocumentation: '',
      complianceRequirements: '',
      importExportLicenses: '',

      status: 'Active',
      notes: ''
    });
  };

  const filteredVendors = vendors.filter(vendor => {
    const matchesSearch = vendor.companyName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vendor.contactPerson?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vendor.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      vendor.vendorId?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || vendor.status === statusFilter;
    const matchesService = serviceFilter === 'all' || vendor.serviceType === serviceFilter;
    return matchesSearch && matchesStatus && matchesService;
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

  const getRatingColor = (rating) => {
    if (rating >= 4.5) return 'success';
    if (rating >= 3.5) return 'warning';
    return 'error';
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const getUniqueServiceTypes = () => {
    const services = [...new Set(vendors.map(v => v.serviceType).filter(Boolean))];
    return services;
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
      doc.text('Vendor/Shipper Report', 105, 35, { align: 'center' });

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
      doc.text(`Total Vendors: ${vendors.length}`, 20, yPos);
      yPos += 6;
      doc.text(`Active Vendors: ${vendors.filter(v => v.status === 'Active').length}`, 20, yPos);
      yPos += 15;

      // Vendor Table
      doc.setFontSize(14);
      doc.text('Vendor List', 20, yPos);
      yPos += 10;

      const tableData = filteredVendors.map(vendor => [
        vendor.vendorId,
        vendor.companyName,
        vendor.contactPerson,
        vendor.email,
        vendor.serviceType,
        vendor.status,
        vendor.rating?.toString() || 'N/A'
      ]);

      doc.autoTable({
        head: [['ID', 'Company', 'Contact', 'Email', 'Service', 'Status', 'Rating']],
        body: tableData,
        startY: yPos,
        styles: { fontSize: 8 },
        headStyles: { fillColor: [25, 118, 210] }
      });

      doc.save(`Vendor_Management_Report_${new Date().toISOString().split('T')[0]}.pdf`);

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
        ['Vendor/Shipper Report'],
        [`Generated: ${new Date().toLocaleDateString('id-ID')}`],
        [''],
        ['Summary Statistics'],
        ['Total Vendors', vendors.length],
        ['Active Vendors', vendors.filter(v => v.status === 'Active').length],
        [''],
        ['Vendor List']
      ];

      const summarySheet = XLSX.utils.aoa_to_sheet(summaryData);
      XLSX.utils.book_append_sheet(workbook, summarySheet, 'Summary');

      // Detailed data
      const vendorData = filteredVendors.map(vendor => ({
        'Vendor ID': vendor.vendorId,
        'Company Name': vendor.companyName,
        'Legal Name': vendor.legalName,
        'Contact Person': vendor.contactPerson,
        'Email': vendor.email,
        'Phone': vendor.phone,
        'City': vendor.city,
        'Country': vendor.country,
        'Industry': vendor.industry,
        'Business Type': vendor.businessType,
        'Tax ID': vendor.taxId,
        'Nama Bank': vendor.bankName,
        'Currency': vendor.currencyPreference,
        'No Rekening Perusahaan': vendor.bankAccountNumber,
        'Service Type': vendor.serviceType,
        'Rating': vendor.rating,
        'Status': vendor.status,
        'Notes': vendor.notes
      }));

      const worksheet = XLSX.utils.json_to_sheet(vendorData);

      // Auto-size columns
      const colWidths = Object.keys(vendorData[0] || {}).map(key => ({
        wch: Math.max(key.length, 15)
      }));
      worksheet['!cols'] = colWidths;

      XLSX.utils.book_append_sheet(workbook, worksheet, 'Vendors');

      XLSX.writeFile(workbook, `Vendor_Management_${new Date().toISOString().split('T')[0]}.xlsx`);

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
          <Typography sx={BRIDGE_STYLES.PAGE_HEADER_TITLE}>Vendor/Shipper Management</Typography>
          <Typography sx={BRIDGE_STYLES.PAGE_HEADER_SUBTITLE}>Vendor Database</Typography>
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
              if (window.confirm('Apakah Anda yakin ingin menghapus SEMUA data vendor/shipper? Tindakan ini tidak dapat dibatalkan.')) {
                setVendors([]);
                dataSyncService.setVendorData([]);
                localStorage.removeItem('bridgeVendorData');
                onNotification?.('Semua data vendor berhasil dihapus!', 'success');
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
            Add Vendor/Shipper
          </Button>
        </Box>
      </Box>

      <Box sx={{ p: 3 }}>

        {/* Filters Section */}
        <Box sx={{ mb: 6 }}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={4}>
              <TextField
                fullWidth
                label="Search vendors..."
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
                <InputLabel>Filter by Service Type</InputLabel>
                <Select
                  value={serviceFilter}
                  onChange={(e) => setServiceFilter(e.target.value)}
                  label="Filter by Service Type"
                >
                  <MenuItem value="all">All Services</MenuItem>
                  {getUniqueServiceTypes().map(service => (
                    <MenuItem key={service} value={service}>{service}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          </Grid>
        </Box>

        {/* Vendor Table */}
        <Paper sx={{ mb: 3, boxShadow: '0 1px 3px rgba(0,0,0,0.08)' }}>
          <TableContainer>
            <Table size="small">
              <TableHead>
                <TableRow sx={{ backgroundColor: '#1976d2' }}>
                  <TableCell sx={{ color: 'white', fontWeight: 'bold', fontSize: '0.85rem', fontFamily: 'Roboto, sans-serif' }}>
                    Vendor Info
                  </TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 'bold', fontSize: '0.85rem', fontFamily: 'Roboto, sans-serif' }}>
                    Contact & Location
                  </TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 'bold', fontSize: '0.85rem', fontFamily: 'Roboto, sans-serif' }}>
                    No Rekening
                  </TableCell>
                  <TableCell sx={{ color: 'white', fontWeight: 'bold', fontSize: '0.85rem', fontFamily: 'Roboto, sans-serif' }}>
                    Service & Performance
                  </TableCell>
                </TableRow>
              </TableHead>
              {vendors.length === 0 ? (
                <TableBody>
                  <TableRow>
                    <TableCell colSpan={4} align="center" sx={{ py: 4 }}>
                      <Typography variant="body2" color="textSecondary">
                        No vendors found. Click "Add Vendor" to create one.
                      </Typography>
                    </TableCell>
                  </TableRow>
                </TableBody>
              ) : filteredVendors.length === 0 ? (
                <TableBody>
                  <TableRow>
                    <TableCell colSpan={4} align="center" sx={{ py: 4 }}>
                      <Typography variant="body2" color="textSecondary">
                        No vendors match your filters.
                      </Typography>
                    </TableCell>
                  </TableRow>
                </TableBody>
              ) : (
                <TableBody>
                  {filteredVendors.map((vendor) => (
                    <TableRow
                      key={vendor.id}
                      hover
                      onClick={() => handleEdit(vendor)}
                      sx={{ cursor: 'pointer', '&:hover': { backgroundColor: '#f5f5f5' } }}
                    >
                      <TableCell>
                        <Box>
                          <Typography variant="subtitle2" fontWeight="bold">{vendor.companyName}</Typography>
                          <Typography variant="caption" color="textSecondary">
                            {vendor.vendorId}
                          </Typography>
                          <Typography variant="caption" display="block" color="textSecondary">
                            {vendor.contactPerson}
                          </Typography>
                          <Box display="flex" gap={0.5} mt={0.5}>
                            <Chip
                              label={vendor.serviceType}
                              color="primary"
                              size="small"
                              sx={{ height: 18 }}
                            />
                            <Chip
                              label={vendor.status}
                              color={getStatusColor(vendor.status)}
                              size="small"
                              sx={{ height: 18 }}
                            />
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box display="flex" flexDirection="column" gap={0.25}>
                          <Typography variant="caption">
                            <EmailIcon sx={{ mr: 0.5 }} />
                            {vendor.email}
                          </Typography>
                          <Typography variant="caption">
                            <PhoneIcon sx={{ mr: 0.5 }} />
                            {vendor.phone} / {vendor.mobile}
                          </Typography>
                          <Typography variant="caption">
                            <LocationIcon sx={{ mr: 0.5 }} />
                            {vendor.city}, {vendor.country}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box display="flex" flexDirection="column" gap={0.25}>
                          <Typography variant="body2" fontWeight="medium" sx={{ fontFamily: 'monospace' }}>
                            {vendor.bankAccountNumber || '-'}
                          </Typography>
                          <Typography variant="caption" color="textSecondary">
                            {vendor.paymentMethod || 'N/A'}
                          </Typography>
                        </Box>
                      </TableCell>
                      <TableCell>
                        <Box>
                          <Typography variant="body2">{vendor.industry}</Typography>
                          <Typography variant="caption" color="textSecondary">
                            {vendor.businessType}
                          </Typography>
                          <Box display="flex" alignItems="center" gap={1} mt={0.5}>
                            <StarIcon sx={{ fontSize: 16, color: 'gold' }} />
                            <Typography variant="body2">
                              {vendor.rating}/5
                            </Typography>
                            <Chip
                              label={vendor.reliabilityScore}
                              size="small"
                              color={getRatingColor(vendor.rating)}
                              sx={{ height: 18 }}
                            />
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

        {/* Add/Edit Vendor Dialog - Clean & Compact Design */}
        <Dialog
          open={dialogOpen}
          onClose={handleCloseDialog}
          maxWidth="md"
          fullWidth
          PaperProps={{
            sx: {
              borderRadius: 2,
              overflow: 'hidden',
              maxHeight: '85vh'
            }
          }}
        >
          <DialogTitle sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1.5,
            background: 'linear-gradient(135deg, #1976d2 0%, #42a5f5 100%)',
            color: 'white',
            py: 1.5,
            px: 2.5
          }}>
            <BusinessIcon sx={{ fontSize: 24 }} />
            <Box>
              <Typography variant="subtitle1" sx={{ fontWeight: 600, lineHeight: 1.2 }}>
                {selectedVendor ? 'Edit Vendor' : 'Add New Vendor'}
              </Typography>
              <Typography variant="caption" sx={{ opacity: 0.85 }}>
                {selectedVendor ? 'Update vendor information' : 'Create a new vendor/shipper'}
              </Typography>
            </Box>
          </DialogTitle>
          <DialogContent sx={{
            p: 2.5,
            bgcolor: '#fafbfc'
          }}>
            {/* Basic Information */}
            <EntityBasicInfoForm
              formData={formData}
              onChange={setFormData}
              entityType="Vendor"
              showAdditionalFields={true}
            />

            {/* Service Provider Section */}
            <Box sx={{ mt: 2.5 }}>
              <Typography sx={{
                fontSize: '0.75rem',
                fontWeight: 600,
                color: '#7b1fa2',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                mb: 1.5
              }}>
                🚛 Service Provider
              </Typography>
              <Grid container spacing={1.5}>
                <Grid item xs={6} sm={4}>
                  <Autocomplete
                    fullWidth
                    freeSolo
                    size="small"
                    options={['Sea Freight', 'Air Freight', 'Trucking', 'Warehousing', 'Customs Broker', 'Insurance', 'Other']}
                    value={formData.serviceType}
                    onChange={(event, newValue) => {
                      setFormData({ ...formData, serviceType: newValue || '' });
                    }}
                    onInputChange={(event, inputValue) => {
                      setFormData({ ...formData, serviceType: inputValue });
                    }}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Service Type"
                        placeholder="Select or type"
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 1.5,
                            bgcolor: 'rgba(0,0,0,0.02)',
                            '& fieldset': { borderColor: 'transparent' },
                            '&:hover fieldset': { borderColor: 'rgba(123, 31, 162, 0.3)' },
                            '&.Mui-focused': {
                              bgcolor: 'white',
                              boxShadow: '0 0 0 2px rgba(123, 31, 162, 0.15)',
                              '& fieldset': { borderColor: '#7b1fa2' }
                            }
                          }
                        }}
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={6} sm={2}>
                  <TextField
                    fullWidth
                    label="Rating"
                    type="number"
                    size="small"
                    inputProps={{ min: 1, max: 5, step: 0.1 }}
                    value={formData.rating}
                    onChange={(e) => setFormData({ ...formData, rating: parseFloat(e.target.value) || 3 })}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 1.5,
                        bgcolor: 'rgba(0,0,0,0.02)',
                        '& fieldset': { borderColor: 'transparent' },
                        '&:hover fieldset': { borderColor: 'rgba(123, 31, 162, 0.3)' },
                        '&.Mui-focused': {
                          bgcolor: 'white',
                          boxShadow: '0 0 0 2px rgba(123, 31, 162, 0.15)',
                          '& fieldset': { borderColor: '#7b1fa2' }
                        }
                      }
                    }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Service Areas"
                    size="small"
                    value={formData.serviceAreas?.join(', ') || ''}
                    onChange={(e) => setFormData({ ...formData, serviceAreas: e.target.value.split(', ') })}
                    placeholder="Jakarta-Singapore, Surabaya-Hong Kong"
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 1.5,
                        bgcolor: 'rgba(0,0,0,0.02)',
                        '& fieldset': { borderColor: 'transparent' },
                        '&:hover fieldset': { borderColor: 'rgba(123, 31, 162, 0.3)' },
                        '&.Mui-focused': {
                          bgcolor: 'white',
                          boxShadow: '0 0 0 2px rgba(123, 31, 162, 0.15)',
                          '& fieldset': { borderColor: '#7b1fa2' }
                        }
                      }
                    }}
                  />
                </Grid>
              </Grid>
            </Box>

            {/* Financial & Status Section */}
            <Box sx={{ mt: 2.5 }}>
              <Typography sx={{
                fontSize: '0.75rem',
                fontWeight: 600,
                color: '#388e3c',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                mb: 1.5
              }}>
                💰 Banking & Status
              </Typography>
              <Grid container spacing={1.5}>
                <Grid item xs={6} sm={3}>
                  <TextField
                    fullWidth
                    label="Nama Bank"
                    size="small"
                    placeholder="Contoh: Bank Mandiri"
                    value={formData.bankName}
                    onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 1.5,
                        bgcolor: 'rgba(0,0,0,0.02)',
                        '& fieldset': { borderColor: 'transparent' },
                        '&:hover fieldset': { borderColor: 'rgba(56, 142, 60, 0.3)' },
                        '&.Mui-focused': {
                          bgcolor: 'white',
                          boxShadow: '0 0 0 2px rgba(56, 142, 60, 0.15)',
                          '& fieldset': { borderColor: '#388e3c' }
                        }
                      },
                      '& .MuiInputLabel-root': { fontSize: '0.75rem' },
                      '& .MuiOutlinedInput-input': { fontSize: '0.8rem' }
                    }}
                  />
                </Grid>
                <Grid item xs={6} sm={4}>
                  <TextField
                    fullWidth
                    label="No Rekening Perusahaan"
                    size="small"
                    placeholder="1234-5678-9012-3456"
                    value={formData.bankAccountNumber}
                    onChange={(e) => setFormData({ ...formData, bankAccountNumber: e.target.value })}
                    InputProps={{ sx: { fontFamily: 'monospace' } }}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 1.5,
                        bgcolor: 'rgba(0,0,0,0.02)',
                        '& fieldset': { borderColor: 'transparent' },
                        '&:hover fieldset': { borderColor: 'rgba(56, 142, 60, 0.3)' },
                        '&.Mui-focused': {
                          bgcolor: 'white',
                          boxShadow: '0 0 0 2px rgba(56, 142, 60, 0.15)',
                          '& fieldset': { borderColor: '#388e3c' }
                        }
                      }
                    }}
                  />
                </Grid>
                <Grid item xs={6} sm={2}>
                  <FormControl fullWidth size="small">
                    <InputLabel>Status</InputLabel>
                    <Select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      label="Status"
                      sx={{
                        borderRadius: 1.5,
                        bgcolor: 'rgba(0,0,0,0.02)',
                        '& fieldset': { borderColor: 'transparent' },
                        '&:hover fieldset': { borderColor: 'rgba(56, 142, 60, 0.3)' },
                        '&.Mui-focused': {
                          bgcolor: 'white',
                          '& fieldset': { borderColor: '#388e3c' }
                        }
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
                <Grid item xs={6} sm={3}>
                  <TextField
                    fullWidth
                    label="Notes"
                    size="small"
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="Additional notes..."
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: 1.5,
                        bgcolor: 'rgba(0,0,0,0.02)',
                        '& fieldset': { borderColor: 'transparent' },
                        '&:hover fieldset': { borderColor: 'rgba(56, 142, 60, 0.3)' },
                        '&.Mui-focused': {
                          bgcolor: 'white',
                          boxShadow: '0 0 0 2px rgba(56, 142, 60, 0.15)',
                          '& fieldset': { borderColor: '#388e3c' }
                        }
                      }
                    }}
                  />
                </Grid>
              </Grid>
            </Box>
          </DialogContent>
          <DialogActions sx={{
            px: 2.5,
            py: 1.5,
            bgcolor: '#f5f5f5'
          }}>
            <Button
              onClick={handleCloseDialog}
              size="small"
              sx={{ borderRadius: 1.5 }}
            >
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
                boxShadow: '0 2px 8px rgba(25, 118, 210, 0.25)',
                '&:hover': {
                  boxShadow: '0 4px 12px rgba(25, 118, 210, 0.35)'
                }
              }}
            >
              {selectedVendor ? 'Update' : 'Create'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Confirm Delete Dialog */}
        <Dialog open={confirmDeleteOpen} onClose={() => setConfirmDeleteOpen(false)}>
          <DialogTitle>Confirm Delete</DialogTitle>
          <DialogContent>
            <Typography>
              Are you sure you want to delete vendor "{vendorToDelete?.companyName}"?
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

export default BRidgeVendorManagement;