import React, { useState, useEffect } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TextField,
  Grid,
  Typography,
  MenuItem,
  Select,
  FormControl,
  InputLabel,
  Tabs,
  Tab,
  Card,
  CardContent,
  IconButton,
  Tooltip,
  Chip,
  Stepper,
  Step,
  StepLabel,
  Fade,
  Zoom
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  CheckCircle as ConfirmIcon,
  Cancel as CancelIcon,
  Receipt
} from '@mui/icons-material';
import BridgeHeader from './BridgeHeader';
import dataSyncService from '../services/dataSync';
import CargoDetailsForm from './shared/CargoDetailsForm';
import CurrencyInput from './shared/CurrencyInput';
import { BRIDGE_STYLES, BRIDGE_TYPOGRAPHY, BRIDGE_COLORS, formatPrice } from '../styles/bridgeStyles';

// Compact styling for inputs
const COMPACT_INPUT_SX = {
  '& .MuiOutlinedInput-root': {
    borderRadius: 1.5,
    bgcolor: 'rgba(0,0,0,0.02)',
    '& fieldset': { borderColor: 'transparent' },
    '&:hover fieldset': { borderColor: 'rgba(25, 118, 210, 0.3)' },
    '&.Mui-focused': {
      bgcolor: 'white',
      boxShadow: '0 0 0 2px rgba(25, 118, 210, 0.15)',
      '& fieldset': { borderColor: '#1976d2' }
    }
  },
  '& .MuiInputLabel-root': { fontSize: '0.75rem' },
  '& .MuiOutlinedInput-input': { fontSize: '0.8rem' }
};

const API_BASE = process.env.REACT_APP_LOCAL_STORAGE_SERVER_URL || '';

const BC_TYPES = [
  { value: 'BC23', label: 'BC 2.3' },
  { value: 'BC25', label: 'BC 2.5' },
  { value: 'BC27', label: 'BC 2.7' },
  { value: 'BC30', label: 'BC 3.0' },
];

const emptyItem = () => ({
  id: `I-${Date.now()}`,
  itemName: '',
  sku: '',
  description: '',
  commodityType: '',
  hsCode: '',
  countryOfOrigin: '',
  quantity: 0,
  unitOfMeasure: 'pcs',
  grossWeight: 0,
  netWeight: 0,
  dimensions: '',
  cbm: 0,
  unitPrice: 0,
  total: 0,
});

export default function BRidgeQuotationEvent() {
  const [quotations, setQuotations] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [activeStep, setActiveStep] = useState(0);

  const [form, setForm] = useState({
    quotationNumber: '',
    quotationDate: new Date().toISOString().split('T')[0],
    validUntil: '',
    customer: { id: '', name: '', company: '', taxId: '', address: '', phone: '', email: '', pic: { name: '', phone: '', email: '' } || {} },
    event: { name: '', type: 'exhibition', startDate: '', endDate: '', venue: '', city: '', country: '', internationalStatus: 'domestic' },
    shipment: { referenceNumber: '', importExportStatus: 'domestic', awb: '', bl: '', customsDocType: 'BC23', hsCode: '', countryOfOrigin: '', estimatedArrival: '', transportMode: 'land', carrier: '', incoterms: 'FOB' },
    warehouse: { storageStartDate: '', storageEndDate: '', totalStorageDays: 0, storageType: 'normal', areaNeeded: 0, specialRequirements: [] },
    items: [emptyItem()],
    services: [],
    costs: { goodsSubtotal: 0, servicesSubtotal: 0, subtotalBeforeTax: 0, discountPercent: 0, discountAmount: 0, taxPercent: 11, taxAmount: 0, total: 0 },
    terms: { paymentTerms: 'Net 30', depositPercent: 50, deliveryTerms: '' },
    notes: '',
    status: 'draft',
    createdAt: null,
    createdBy: 'sales_bridge'
  });

  useEffect(() => {
    fetchList();
    loadCustomers();
  }, []);

  const loadCustomers = async () => {
    try {
      const customerData = dataSyncService.getCustomerData();
      setCustomers(customerData || []);
    } catch (error) {
      console.error('Error loading customers:', error);
    }
  };

  function createSampleQuotations() {
    return [
      {
        id: 'QT-001',
        quotationNumber: 'QT-BRIDGE-2024001',
        quotationDate: new Date().toISOString().split('T')[0],
        validUntil: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        customer: { id: 'C-001', name: 'PT. Indonesia Expo 2024', company: 'PT. Indonesia Expo', taxId: '123456789', address: 'Jakarta Convention Center', phone: '021-1234567', email: 'contact@exindo.com', pic: { name: 'Budi Santoso', phone: '081-98765432', email: 'budi@exindo.com' } },
        event: { name: 'Tech Expo 2024', type: 'exhibition', startDate: '2024-06-15', endDate: '2024-06-17', venue: 'Jakarta Convention Center', city: 'Jakarta', country: 'Indonesia', internationalStatus: 'domestic' },
        shipment: { referenceNumber: 'PO-2024-001', importExportStatus: 'domestic', awb: 'GA-1234567', bl: 'BL-001', customsDocType: 'BC23', hsCode: '8704.10.00', countryOfOrigin: 'Indonesia', estimatedArrival: '2024-06-01', transportMode: 'land', carrier: 'PT. Mitra Logistik', incoterms: 'FOB' },
        warehouse: { storageStartDate: '2024-05-01', storageEndDate: '2024-06-30', totalStorageDays: 60, storageType: 'climate-control', areaNeeded: 500, specialRequirements: ['Climate Control', 'Security'] },
        items: [{ id: 'I-1', itemName: 'Exhibition Equipment', sku: 'EQ-001', description: 'Tech booth equipment', commodityType: 'machinery', hsCode: '8704.10.00', countryOfOrigin: 'Singapore', quantity: 50, unitOfMeasure: 'pcs', grossWeight: 5000, netWeight: 4500, dimensions: '100x100x100cm', cbm: 100, unitPrice: 5000000, total: 250000000 }],
        services: [{ id: 'S-1', serviceName: 'Storage Service', quantity: 60, unitOfMeasure: 'days', unitPrice: 100000, total: 6000000 }],
        costs: { goodsSubtotal: 250000000, servicesSubtotal: 6000000, subtotalBeforeTax: 256000000, taxPercent: 11, taxAmount: 28160000, total: 284160000 },
        terms: { paymentTerms: 'Net 30', depositPercent: 50, deliveryTerms: 'FOB Jakarta' },
        notes: 'Tech Expo 2024 - Climate controlled warehouse with 24/7 security',
        status: 'approved',
        quotationType: 'event_warehouse',
        createdAt: new Date().toISOString(),
        createdBy: 'sales_bridge'
      },
      {
        id: 'QT-002',
        quotationNumber: 'QT-BRIDGE-2024002',
        quotationDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        validUntil: new Date(Date.now() + 25 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        customer: { id: 'C-002', name: 'PT. Fashion Week Indonesia', company: 'PT. FWI', taxId: '987654321', address: 'ICE Jakarta', phone: '021-5555555', email: 'info@fashionweek.id', pic: { name: 'Siti Nurhaliza', phone: '089-12345678', email: 'siti@fashionweek.id' } },
        event: { name: 'Fashion Week 2024', type: 'exhibition', startDate: '2024-07-10', endDate: '2024-07-15', venue: 'ICE Jakarta', city: 'Jakarta', country: 'Indonesia', internationalStatus: 'international' },
        shipment: { referenceNumber: 'PO-2024-002', importExportStatus: 'import', awb: 'GA-7654321', bl: 'BL-002', customsDocType: 'BC25', hsCode: '6204.62.00', countryOfOrigin: 'Vietnam', estimatedArrival: '2024-06-25', transportMode: 'air', carrier: 'Garuda Indonesia', incoterms: 'CIF' },
        warehouse: { storageStartDate: '2024-06-01', storageEndDate: '2024-07-31', totalStorageDays: 60, storageType: 'normal', areaNeeded: 300, specialRequirements: ['Humidity Control'] },
        items: [{ id: 'I-2', itemName: 'Fashion Collections', sku: 'FC-001', description: 'Imported fashion items', commodityType: 'clothing', hsCode: '6204.62.00', countryOfOrigin: 'Vietnam', quantity: 200, unitOfMeasure: 'box', grossWeight: 2000, netWeight: 1800, dimensions: '50x40x60cm', cbm: 48, unitPrice: 3000000, total: 600000000 }],
        services: [{ id: 'S-2', serviceName: 'Warehouse & Handling', quantity: 60, unitOfMeasure: 'days', unitPrice: 150000, total: 9000000 }],
        costs: { goodsSubtotal: 600000000, servicesSubtotal: 9000000, subtotalBeforeTax: 609000000, taxPercent: 11, taxAmount: 66990000, total: 675990000 },
        terms: { paymentTerms: 'Net 45', depositPercent: 30, deliveryTerms: 'CIF Jakarta' },
        notes: 'International fashion exhibition - requires humidity control',
        status: 'draft',
        quotationType: 'event_warehouse',
        createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
        createdBy: 'sales_bridge'
      },
    ];
  }

  async function fetchList() {
    // Load from localStorage first
    const storedKey = 'bridge_quotations';
    let quotations = [];

    try {
      const stored = localStorage.getItem(storedKey);
      if (stored) {
        quotations = JSON.parse(stored);
        console.info('[BRidgeQuotationEvent] Loaded quotations from localStorage:', quotations.length);
      }
    } catch (e) {
      console.warn('Error parsing stored quotations:', e);
    }

    // If we have data in localStorage, use it
    if (quotations.length > 0) {
      setQuotations(quotations);
      return;
    }

    // Check if sample data is disabled - if so, just show empty list
    const disableSampleData = localStorage.getItem('bridge_disable_sample_data') === 'true';
    if (disableSampleData) {
      console.info('[BRidgeQuotationEvent] Sample data disabled - showing empty list');
      setQuotations([]);
      return;
    }

    // Try API as last resort (for legacy support)
    try {
      const res = await fetch(`${API_BASE}/api/quotations`);
      if (res.ok) {
        const data = await res.json();
        const filtered = data.filter(q => !q.quotationType || q.quotationType === 'event_warehouse');
        setQuotations(filtered);
        return;
      }
    } catch (e) {
      console.warn('API fetch failed:', e);
    }

    setQuotations([]);
  }

  function openNew() {
    setEditingId(null);
    setForm(prev => ({ ...prev, quotationNumber: `QT-BRIDGE-${Date.now()}`, createdAt: new Date().toISOString() }));
    setActiveStep(0);
    setOpenDialog(true);
  }

  function handleEdit(q) {
    setEditingId(q.id);
    setForm({ ...q });
    setActiveStep(0);
    setOpenDialog(true);
  }

  async function handleDelete(id) {
    if (!window.confirm('Hapus quotation ini?')) return;
    try {
      const storedKey = 'bridge_quotations';
      const quotations = JSON.parse(localStorage.getItem(storedKey) || '[]');
      const filtered = quotations.filter(q => q.id !== id);
      localStorage.setItem(storedKey, JSON.stringify(filtered));
      fetchList();
    } catch (error) {
      console.error('Delete failed:', error);
    }
  }

  const handleApprove = async (quotation) => {
    if (!window.confirm('Approve this quotation? This will automatically create a sales order and make it available for confirmation.')) return;

    try {
      const approvedQuotation = {
        ...quotation,
        status: 'approved',
        approvedAt: new Date().toISOString()
      };

      // Update quotation status
      const storedKey = 'bridge_quotations';
      const quotations = JSON.parse(localStorage.getItem(storedKey) || '[]');
      const index = quotations.findIndex(q => q.id === quotation.id);
      if (index !== -1) {
        quotations[index] = approvedQuotation;
        localStorage.setItem(storedKey, JSON.stringify(quotations));
      }

      // Automatically create sales order
      const salesOrderData = {
        id: `SO-${Date.now()}`,
        quotationId: quotation.id,
        quotationNumber: quotation.quotationNumber,
        customerName: quotation.customer?.name || '',
        customerEmail: quotation.customer?.email || '',
        customerPhone: quotation.customer?.phone || '',
        customer: quotation.customer,
        items: quotation.items?.map(item => ({
          sku: item.sku || item.itemName,
          description: item.description || item.itemName,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          total: item.total,
        })) || [],
        subtotal: quotation.costs?.subtotalBeforeTax || 0,
        tax: quotation.costs?.taxAmount || 0,
        total: quotation.costs?.total || 0,
        deliveryDate: quotation.event?.startDate || new Date().toISOString().split('T')[0],
        status: 'pending_confirmation',
        createdAt: new Date().toISOString(),
      };

      // Store sales order
      const salesOrdersKey = 'bridge_sales_orders';
      const salesOrders = JSON.parse(localStorage.getItem(salesOrdersKey) || '[]');
      salesOrders.push(salesOrderData);
      localStorage.setItem(salesOrdersKey, JSON.stringify(salesOrders));

      fetchList();

      // Show success message
      if (typeof onNotification === 'function') {
        onNotification(`Quotation Approved! Sales Order ${salesOrderData.id} created.`, 'success');
      }
    } catch (error) {
      console.error('Error approving quotation:', error);
      if (typeof onNotification === 'function') {
        onNotification('Error approving quotation', 'error');
      }
    }
  };

  const handleReject = async (quotation) => {
    if (!window.confirm('Reject this quotation?')) return;

    try {
      const rejectedQuotation = { ...quotation, status: 'rejected', rejectedAt: new Date().toISOString() };

      // Store in localStorage
      const storedKey = 'bridge_quotations';
      const quotations = JSON.parse(localStorage.getItem(storedKey) || '[]');
      const index = quotations.findIndex(q => q.id === quotation.id);
      if (index !== -1) {
        quotations[index] = rejectedQuotation;
        localStorage.setItem(storedKey, JSON.stringify(quotations));
        fetchList();
      }
    } catch (error) {
      console.error('Error rejecting quotation:', error);
    }
  };

  function updateItem(idx, field, value) {
    const items = [...form.items];
    items[idx] = { ...items[idx], [field]: value };
    if (field === 'quantity' || field === 'unitPrice') {
      items[idx].total = (items[idx].quantity || 0) * (items[idx].unitPrice || 0);
    }
    setForm({ ...form, items });
  }

  function addItem() { setForm({ ...form, items: [...form.items, emptyItem()] }); }
  function removeItem(idx) { setForm({ ...form, items: form.items.filter((_, i) => i !== idx) }); }

  function recalcCosts(f) {
    const goodsSubtotal = (f.items || []).reduce((s, it) => s + (Number(it.total) || 0), 0);
    const servicesSubtotal = (f.services || []).reduce((s, srv) => s + (Number(srv.total) || 0), 0);
    const subtotalBeforeTax = goodsSubtotal + servicesSubtotal;

    // Calculate discount
    const discountPercent = Number(f.costs?.discountPercent) || 0;
    const discountFromPercent = Math.round((subtotalBeforeTax * discountPercent) / 100);
    const discountAmount = Number(f.costs?.discountAmount) || 0;
    const totalDiscount = discountFromPercent + discountAmount;

    const afterDiscount = subtotalBeforeTax - totalDiscount;
    const taxAmount = Math.round((afterDiscount * (f.costs?.taxPercent || 11)) / 100);
    const total = afterDiscount + taxAmount;

    return { goodsSubtotal, servicesSubtotal, subtotalBeforeTax, discountPercent, discountAmount, totalDiscount, afterDiscount, taxAmount, total };
  }

  async function handleSave() {
    try {
      const costs = recalcCosts(form);
      const quotationData = {
        ...form,
        quotationType: 'event_warehouse',
        costs: { ...form.costs, ...costs },
        id: editingId || `QT-${Date.now()}`,
        quotationNumber: form.quotationNumber || `QT-BRIDGE-${Date.now()}`,
        createdAt: editingId ? form.createdAt : new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      // Get existing quotations
      const storedKey = 'bridge_quotations';
      const quotations = JSON.parse(localStorage.getItem(storedKey) || '[]');

      if (editingId) {
        // Update existing quotation
        const index = quotations.findIndex(q => q.id === editingId);
        if (index !== -1) {
          quotations[index] = quotationData;
        }
      } else {
        // Add new quotation
        quotations.push(quotationData);
      }

      // Save to localStorage
      localStorage.setItem(storedKey, JSON.stringify(quotations));

      setOpenDialog(false);
      fetchList();

      // Show success message
      if (typeof onNotification === 'function') {
        onNotification(editingId ? 'Quotation updated successfully' : 'Quotation created successfully', 'success');
      }
    } catch (error) {
      console.error('Save failed', error);
      if (typeof onNotification === 'function') {
        onNotification('Failed to save quotation', 'error');
      }
    }
  }

  return (
    <Box sx={{ p: 3 }}>
      {/* Page Header */}
      <Box sx={BRIDGE_STYLES.PAGE_HEADER}>
        <Box>
          <Typography sx={BRIDGE_STYLES.PAGE_HEADER_TITLE}>Quotation Management</Typography>
          <Typography sx={BRIDGE_STYLES.PAGE_HEADER_SUBTITLE}>Create and manage quotations for event & warehouse services</Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={openNew}
          sx={BRIDGE_STYLES.PAGE_HEADER_BUTTON}
        >
          New Quotation
        </Button>
      </Box>

      <Box sx={{ mt: 4 }}>
        <TableContainer component={Paper} sx={{ ...BRIDGE_STYLES.TABLE_PAPER, overflowX: 'auto' }}>
          <Table size="medium" sx={{ tableLayout: 'fixed', minWidth: 1000 }}>
            <TableHead sx={BRIDGE_STYLES.TABLE_HEAD_ROW}>
              <TableRow>
                <TableCell sx={{ ...BRIDGE_STYLES.TABLE_CELL_HEADER, width: '20%' }}>QT #</TableCell>
                <TableCell sx={{ ...BRIDGE_STYLES.TABLE_CELL_HEADER, width: '20%' }}>Customer</TableCell>
                <TableCell sx={{ ...BRIDGE_STYLES.TABLE_CELL_HEADER, width: '15%' }}>Event</TableCell>
                <TableCell sx={{ ...BRIDGE_STYLES.TABLE_CELL_HEADER, width: '10%' }}>Items</TableCell>
                <TableCell sx={{ ...BRIDGE_STYLES.TABLE_CELL_HEADER, width: '15%' }} align="right">Total</TableCell>
                <TableCell sx={{ ...BRIDGE_STYLES.TABLE_CELL_HEADER, width: '10%' }}>Status</TableCell>
                <TableCell sx={{ ...BRIDGE_STYLES.TABLE_CELL_HEADER, width: '10%' }}>Date</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {quotations.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} align="center" sx={{ py: 6 }}>
                    <Typography variant="body1" color="textSecondary" sx={{ mb: 2 }}>
                      No quotations found.
                    </Typography>
                    <Button variant="outlined" onClick={openNew}>Create your first Quotation</Button>
                  </TableCell>
                </TableRow>
              ) : (
                quotations.map(q => (
                  <TableRow
                    key={q.id}
                    hover
                    onClick={() => { setForm(q); setOpenDialog(true); setEditingId(q.id); }}
                    sx={{
                      cursor: 'pointer',
                      '&:hover': { backgroundColor: '#f5f5f5' },
                      '& .MuiTableCell-root': { py: 1.5, fontSize: '0.85rem' }
                    }}
                  >
                    <TableCell>
                      <Box display="flex" alignItems="center" gap={1}>
                        <Typography variant="body2" fontWeight="bold" sx={{ color: BRIDGE_COLORS.PRIMARY }}>{q.quotationNumber}</Typography>
                        <Tooltip title="Delete">
                          <IconButton
                            size="small"
                            className="delete-btn"
                            sx={{
                              opacity: 0,
                              transition: 'opacity 0.2s',
                              p: 0.5,
                              ml: 1,
                              color: 'error.main'
                            }}
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDelete(q.id);
                            }}
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Tooltip>
                      </Box>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{q.customer?.name || 'N/A'}</Typography>
                    </TableCell>
                    <TableCell>
                      <Typography variant="body2">{q.event?.name || 'N/A'}</Typography>
                    </TableCell>
                    <TableCell>
                      <Chip size="small" label={`${q.items?.length || 0}`} variant="outlined" />
                    </TableCell>
                    <TableCell align="right">
                      <Typography variant="body2" fontWeight="bold" color="success.main">Rp {formatPrice(q.costs?.total || 0)}</Typography>
                    </TableCell>
                    <TableCell>
                      <Chip
                        label={q.status?.toUpperCase() || 'DRAFT'}
                        color={
                          q.status === 'approved' ? 'success' :
                            q.status === 'rejected' ? 'error' :
                              'default'
                        }
                        size="small"
                      />
                    </TableCell>
                    <TableCell>
                      <Typography variant="caption">{q.quotationDate}</Typography>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </TableContainer>
      </Box>

      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        maxWidth="md"
        fullWidth
        TransitionComponent={Zoom}
        PaperProps={{ sx: { ...BRIDGE_STYLES.MODERN_CARD, borderRadius: '16px' } }}
      >
        <DialogTitle sx={{
          background: 'linear-gradient(135deg, #1976d2 0%, #0d47a1 100%)',
          color: 'white',
          p: 2.5
        }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <Box sx={BRIDGE_STYLES.FORM_CARD_ICON}>
              <Receipt sx={{ color: 'white', fontSize: 24 }} />
            </Box>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                {editingId ? 'Edit Quotation' : 'New Quotation'}
              </Typography>
              <Typography variant="caption" sx={{ opacity: 0.8 }}>
                {editingId ? 'Perbarui data penawaran' : 'Buat penawaran baru untuk pelanggan'}
              </Typography>
            </Box>
          </Box>
        </DialogTitle>
        <DialogContent sx={BRIDGE_STYLES.DIALOG_CONTENT}>
          <Stepper activeStep={activeStep} alternativeLabel sx={{ mb: 4, bgcolor: 'white', p: 2, borderRadius: 2 }}>
            {['Customer', 'Event / Warehouse', 'Shipment', 'Items', 'Costs'].map(label => (
              <Step key={label}><StepLabel>{label}</StepLabel></Step>
            ))}
          </Stepper>

          {activeStep === 0 && (
            <Zoom in={true} style={{ transitionDelay: '100ms' }}>
              <Box>
                <Grid container spacing={1.5}>
                  <Grid item xs={12}>
                    <FormControl fullWidth size="small">
                      <InputLabel sx={{ fontSize: '0.75rem' }}>Select Customer from Database</InputLabel>
                      <Select
                        value={form.customer.id || ''}
                        onChange={(e) => {
                          const selectedCustomer = customers.find(c => c.id === e.target.value);
                          if (selectedCustomer) {
                            setForm({
                              ...form,
                              customer: {
                                id: selectedCustomer.id,
                                name: selectedCustomer.companyName,
                                company: selectedCustomer.companyName,
                                email: selectedCustomer.email,
                                phone: selectedCustomer.phone,
                                mobile: selectedCustomer.mobile,
                                address: selectedCustomer.businessAddress,
                                taxId: selectedCustomer.taxId,
                                pic: {
                                  name: selectedCustomer.contactPerson,
                                  phone: selectedCustomer.mobile || selectedCustomer.phone,
                                  email: selectedCustomer.email
                                }
                              }
                            });
                          }
                        }}
                        label="Select Customer from Database"
                        sx={COMPACT_INPUT_SX['& .MuiOutlinedInput-root']}
                      >
                        <MenuItem value=""><em>-- Manual Entry --</em></MenuItem>
                        {customers.map(customer => (
                          <MenuItem key={customer.id} value={customer.id} sx={{ fontSize: '0.8rem' }}>
                            {customer.companyName} ({customer.customerId})
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>

                  <Grid item xs={12} sm={6}><TextField fullWidth size="small" label="Customer Name" value={form.customer.name} onChange={e => setForm({ ...form, customer: { ...form.customer, name: e.target.value } })} sx={COMPACT_INPUT_SX} /></Grid>
                  <Grid item xs={12} sm={6}><TextField fullWidth size="small" label="Company" value={form.customer.company} onChange={e => setForm({ ...form, customer: { ...form.customer, company: e.target.value } })} sx={COMPACT_INPUT_SX} /></Grid>
                  <Grid item xs={12} sm={6}><TextField fullWidth size="small" label="Email" value={form.customer.email} onChange={e => setForm({ ...form, customer: { ...form.customer, email: e.target.value } })} sx={COMPACT_INPUT_SX} /></Grid>
                  <Grid item xs={12} sm={6}><TextField fullWidth size="small" label="Phone" value={form.customer.phone} onChange={e => setForm({ ...form, customer: { ...form.customer, phone: e.target.value } })} sx={COMPACT_INPUT_SX} /></Grid>
                  <Grid item xs={12}><TextField fullWidth size="small" label="Address" value={form.customer.address} onChange={e => setForm({ ...form, customer: { ...form.customer, address: e.target.value } })} sx={COMPACT_INPUT_SX} /></Grid>
                </Grid>
              </Box>
            </Zoom>
          )}

          {activeStep === 1 && (
            <Zoom in={true} style={{ transitionDelay: '100ms' }}>
              <Box>
                <Grid container spacing={1.5}>
                  <Grid item xs={12} sm={6}><TextField fullWidth size="small" label="Event Name" value={form.event.name} onChange={e => setForm({ ...form, event: { ...form.event, name: e.target.value } })} sx={COMPACT_INPUT_SX} /></Grid>
                  <Grid item xs={12} sm={6}><TextField fullWidth size="small" label="Venue" value={form.event.venue} onChange={e => setForm({ ...form, event: { ...form.event, venue: e.target.value } })} sx={COMPACT_INPUT_SX} /></Grid>
                  <Grid item xs={12} sm={4}><TextField fullWidth size="small" type="date" label="Start Date" InputLabelProps={{ shrink: true }} value={form.event.startDate} onChange={e => setForm({ ...form, event: { ...form.event, startDate: e.target.value } })} sx={COMPACT_INPUT_SX} /></Grid>
                  <Grid item xs={12} sm={4}><TextField fullWidth size="small" type="date" label="End Date" InputLabelProps={{ shrink: true }} value={form.event.endDate} onChange={e => setForm({ ...form, event: { ...form.event, endDate: e.target.value } })} sx={COMPACT_INPUT_SX} /></Grid>
                  <Grid item xs={12} sm={4}><TextField fullWidth size="small" label="Area Needed (m²)" type="number" value={form.warehouse.areaNeeded} onChange={e => setForm({ ...form, warehouse: { ...form.warehouse, areaNeeded: Number(e.target.value) } })} sx={COMPACT_INPUT_SX} /></Grid>
                </Grid>
              </Box>
            </Zoom>
          )}

          {activeStep === 2 && (
            <Zoom in={true} style={{ transitionDelay: '100ms' }}>
              <Box>
                <Grid container spacing={1.5}>
                  <Grid item xs={12} sm={6}><TextField fullWidth size="small" label="Reference / PO" value={form.shipment.referenceNumber} onChange={e => setForm({ ...form, shipment: { ...form.shipment, referenceNumber: e.target.value } })} sx={COMPACT_INPUT_SX} /></Grid>
                  <Grid item xs={12} sm={6}>
                    <FormControl fullWidth size="small">
                      <InputLabel sx={{ fontSize: '0.75rem' }}>BC Type</InputLabel>
                      <Select
                        value={form.shipment.customsDocType}
                        label="BC Type"
                        onChange={e => setForm({ ...form, shipment: { ...form.shipment, customsDocType: e.target.value } })}
                        sx={COMPACT_INPUT_SX['& .MuiOutlinedInput-root']}
                      >
                        {BC_TYPES.map(b => <MenuItem key={b.value} value={b.value} sx={{ fontSize: '0.8rem' }}>{b.label}</MenuItem>)}
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12} sm={6}><TextField fullWidth size="small" label="AWB" value={form.shipment.awb} onChange={e => setForm({ ...form, shipment: { ...form.shipment, awb: e.target.value } })} sx={COMPACT_INPUT_SX} /></Grid>
                  <Grid item xs={12} sm={6}><TextField fullWidth size="small" label="BL" value={form.shipment.bl} onChange={e => setForm({ ...form, shipment: { ...form.shipment, bl: e.target.value } })} sx={COMPACT_INPUT_SX} /></Grid>
                  <Grid item xs={12} sm={6}><TextField fullWidth size="small" label="Country of Origin" value={form.shipment.countryOfOrigin} onChange={e => setForm({ ...form, shipment: { ...form.shipment, countryOfOrigin: e.target.value } })} sx={COMPACT_INPUT_SX} /></Grid>
                  <Grid item xs={12} sm={6}><TextField fullWidth size="small" type="date" label="Estimated Arrival" InputLabelProps={{ shrink: true }} value={form.shipment.estimatedArrival} onChange={e => setForm({ ...form, shipment: { ...form.shipment, estimatedArrival: e.target.value } })} sx={COMPACT_INPUT_SX} /></Grid>
                </Grid>
              </Box>
            </Zoom>
          )}

          {activeStep === 3 && (
            <Zoom in={true} style={{ transitionDelay: '100ms' }}>
              <Box>
                <CargoDetailsForm
                  cargoItems={form.items || []}
                  documents={form.documents || []}
                  customsWorkflow={form.customsWorkflow || { currentStep: 'preparation', steps: [] }}
                  onCargoItemsChange={(items) => setForm(prev => ({ ...prev, items }))}
                  onDocumentsChange={(docs) => setForm(prev => ({ ...prev, documents: docs }))}
                  onCustomsWorkflowChange={(workflow) => setForm(prev => ({ ...prev, customsWorkflow: workflow }))}
                  showCustomsWorkflow={true}
                  showDocuments={true}
                />
              </Box>
            </Zoom>
          )}

          {activeStep === 4 && (
            <Zoom in={true} style={{ transitionDelay: '100ms' }}>
              <Box>
                <Typography variant="subtitle1" sx={{ mb: 3, color: BRIDGE_COLORS.PRIMARY, fontWeight: 'bold' }}>
                  💰 Costs, Discount & Terms
                </Typography>

                {/* Cost Items Section */}
                <Paper sx={{ p: 3, mb: 3, background: 'linear-gradient(135deg, #f8f9fa 0%, #e9ecef 100%)', borderRadius: '12px', border: '1px solid rgba(0,0,0,0.05)' }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Typography variant="subtitle2" fontWeight="bold">📦 Cost Breakdown</Typography>
                  </Box>

                  {/* Items Subtotal */}
                  <TextField
                    fullWidth
                    size="small"
                    label="Items Subtotal (from Cargo)"
                    value={`Rp ${formatPrice(recalcCosts(form).goodsSubtotal)}`}
                    disabled
                    sx={{ mb: 3, ...COMPACT_INPUT_SX }}
                    InputProps={{ sx: { fontWeight: 'bold', fontSize: '1.1rem', background: 'white' } }}
                  />

                  {/* Additional Service Costs */}
                  <Typography variant="caption" fontWeight="bold" sx={{ mb: 1, display: 'block' }}>Additional Service Costs:</Typography>
                  {(form.services || []).map((srv, idx) => (
                    <Box key={idx} sx={{ display: 'flex', gap: 1, mb: 1, alignItems: 'center' }}>
                      <TextField
                        size="small"
                        label="Item Name"
                        value={srv.name || ''}
                        onChange={e => {
                          const services = [...(form.services || [])];
                          services[idx] = { ...services[idx], name: e.target.value };
                          setForm({ ...form, services });
                        }}
                        sx={{ flex: 2, ...COMPACT_INPUT_SX }}
                      />
                      <TextField
                        size="small"
                        label="Description"
                        value={srv.description || ''}
                        onChange={e => {
                          const services = [...(form.services || [])];
                          services[idx] = { ...services[idx], description: e.target.value };
                          setForm({ ...form, services });
                        }}
                        sx={{ flex: 3, ...COMPACT_INPUT_SX }}
                      />
                      <CurrencyInput
                        size="small"
                        label="Amount"
                        value={srv.total || 0}
                        onChange={(val) => {
                          const services = [...(form.services || [])];
                          services[idx] = { ...services[idx], total: val };
                          setForm({ ...form, services });
                        }}
                        sx={{ flex: 1.5, ...COMPACT_INPUT_SX }}
                      />
                      <IconButton
                        size="small"
                        color="error"
                        onClick={() => {
                          const services = (form.services || []).filter((_, i) => i !== idx);
                          setForm({ ...form, services });
                        }}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Box>
                  ))}
                  <Button
                    size="small"
                    startIcon={<AddIcon />}
                    onClick={() => setForm({ ...form, services: [...(form.services || []), { name: '', description: '', total: 0 }] })}
                    sx={{ mt: 1 }}
                  >
                    Add Cost Item
                  </Button>

                  {/* Services Subtotal Display */}
                  {(form.services || []).length > 0 && (
                    <Typography variant="body2" sx={{ mt: 2, textAlign: 'right', fontWeight: 'bold' }}>
                      Services Subtotal: Rp {formatPrice((form.services || []).reduce((s, srv) => s + (Number(srv.total) || 0), 0))}
                    </Typography>
                  )}
                </Paper>

                {/* Discount Section */}
                <Paper sx={{ p: 3, mb: 3, background: 'linear-gradient(135deg, #fff3e0 0%, #ffe0b2 100%)', borderRadius: '12px', border: '1px solid #ffcc80' }}>
                  <Typography variant="subtitle2" fontWeight="bold" sx={{ mb: 2, color: '#e65100' }}>🏷️ Discount</Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        size="small"
                        label="Discount %"
                        type="number"
                        value={form.costs.discountPercent || ''}
                        onChange={e => setForm({ ...form, costs: { ...form.costs, discountPercent: Number(e.target.value) } })}
                        placeholder="0"
                        InputProps={{ inputProps: { min: 0, max: 100 } }}
                        sx={COMPACT_INPUT_SX}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <CurrencyInput
                        label="Additional Discount"
                        size="small"
                        value={form.costs.discountAmount || 0}
                        onChange={(val) => setForm({ ...form, costs: { ...form.costs, discountAmount: val } })}
                        sx={COMPACT_INPUT_SX}
                      />
                    </Grid>
                  </Grid>
                </Paper>

                {/* Tax Section */}
                <Paper sx={{ p: 3, mb: 3, background: 'linear-gradient(135deg, #e3f2fd 0%, #bbdefb 100%)', borderRadius: '12px', border: '1px solid #90caf9' }}>
                  <Typography variant="subtitle2" fontWeight="bold" sx={{ mb: 2, color: '#1565c0' }}>📋 Tax & Notes</Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={4}>
                      <TextField
                        fullWidth
                        size="small"
                        label="Tax %"
                        type="number"
                        value={form.costs.taxPercent}
                        onChange={e => setForm({ ...form, costs: { ...form.costs, taxPercent: Number(e.target.value) } })}
                        sx={COMPACT_INPUT_SX}
                      />
                    </Grid>
                    <Grid item xs={12} sm={8}>
                      <TextField
                        fullWidth
                        size="small"
                        label="Notes / Terms"
                        value={form.notes}
                        onChange={e => setForm({ ...form, notes: e.target.value })}
                        multiline
                        rows={2}
                        sx={COMPACT_INPUT_SX}
                      />
                    </Grid>
                  </Grid>
                </Paper>

                {/* Total Summary */}
                <Paper sx={{ p: 3, background: BRIDGE_COLORS.GRADIENT_PRIMARY, borderRadius: '12px' }}>
                  <Grid container spacing={1}>
                    <Grid item xs={6}><Typography color="white" variant="body2">Subtotal:</Typography></Grid>
                    <Grid item xs={6}><Typography color="white" variant="body2" align="right">Rp {formatPrice(recalcCosts(form).subtotalBeforeTax)}</Typography></Grid>

                    {recalcCosts(form).totalDiscount > 0 && (
                      <>
                        <Grid item xs={6}><Typography color="#ffcc80" variant="body2">Discount:</Typography></Grid>
                        <Grid item xs={6}><Typography color="#ffcc80" variant="body2" align="right">- Rp {formatPrice(recalcCosts(form).totalDiscount)}</Typography></Grid>
                      </>
                    )}

                    <Grid item xs={6}><Typography color="white" variant="body2">Tax ({form.costs.taxPercent}%):</Typography></Grid>
                    <Grid item xs={6}><Typography color="white" variant="body2" align="right">Rp {formatPrice(recalcCosts(form).taxAmount)}</Typography></Grid>

                    <Grid item xs={12}><Box sx={{ borderTop: '1px solid rgba(255,255,255,0.3)', my: 1 }} /></Grid>

                    <Grid item xs={6}><Typography color="white" variant="h6" fontWeight="bold">TOTAL:</Typography></Grid>
                    <Grid item xs={6}><Typography color="white" variant="h6" fontWeight="bold" align="right">Rp {formatPrice(recalcCosts(form).total)}</Typography></Grid>
                  </Grid>
                </Paper>
              </Box>
            </Zoom>
          )}

        </DialogContent>
        <DialogActions sx={{ p: 3, borderTop: '1px solid #eee', display: 'flex', justifyContent: 'space-between' }}>
          <Box>
            {editingId && form.status === 'draft' && (
              <>
                <Button
                  variant="contained"
                  color="success"
                  onClick={() => { handleApprove(form); setOpenDialog(false); }}
                  sx={{ mr: 1 }}
                >
                  ✓ Approve & Create SO
                </Button>
                <Button
                  variant="outlined"
                  color="error"
                  onClick={() => { handleReject(form); setOpenDialog(false); }}
                >
                  ✗ Reject
                </Button>
              </>
            )}
          </Box>
          <Box>
            <Button onClick={() => setOpenDialog(false)} sx={{ mr: 1 }}>Cancel</Button>
            <Button disabled={activeStep === 0} onClick={() => setActiveStep(s => s - 1)} sx={{ mr: 1 }}>Back</Button>
            {activeStep < 4 ? (
              <Button onClick={() => setActiveStep(s => s + 1)} variant="contained" sx={BRIDGE_STYLES.BUTTON_PRIMARY}>Next</Button>
            ) : (
              <Button onClick={handleSave} variant="contained" sx={BRIDGE_STYLES.BUTTON_SUCCESS} startIcon={<ConfirmIcon />}>Save Quotation</Button>
            )}
          </Box>
        </DialogActions>
      </Dialog>

    </Box >
  );
}
