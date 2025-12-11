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
  Card,
  CardContent,
  IconButton,
  Tooltip,
  Chip,
  Alert,
  Tabs,
  Tab,
  Fade,
  Zoom
} from '@mui/material';
import { BRIDGE_STYLES, BRIDGE_TYPOGRAPHY, BRIDGE_COLORS } from '../styles/bridgeStyles';
import CurrencyInput from './shared/CurrencyInput';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as ViewIcon,
  CheckCircle as SendIcon,
  Payment as PayIcon,
  Receipt as ReceiptIcon,
} from '@mui/icons-material';
import { useDataSync } from '../hooks/useDataSync';
import dataSyncService from '../services/dataSync';
import BridgeHeader from './BridgeHeader';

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

const BRidgeInvoiceManagement = ({ onNotification }) => {
  const [invoices, setInvoices] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [tabValue, setTabValue] = useState(0);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  // Use data sync hook
  const {
    data: invoiceData,
    loading,
    error,
    createItem,
    updateItem,
    deleteItem,
    loadData
  } = useDataSync('invoices');

  useEffect(() => {
    if (invoiceData) {
      setInvoices(invoiceData);
    }
  }, [invoiceData]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreateNew = () => {
    setEditingId(null);
    setSelectedInvoice({
      invoiceNumber: `INV-${Date.now()}`,
      invoiceDate: new Date().toISOString().split('T')[0],
      dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
      customer: { name: '', email: '', phone: '', address: '' },
      items: [
        {
          id: `I-${Date.now()}`,
          description: '',
          quantity: 1,
          unitPrice: 0,
          total: 0,
        }
      ],
      subtotal: 0,
      taxPercent: 11,
      taxAmount: 0,
      total: 0,
      notes: '',
      status: 'draft'
    });
    setOpenDialog(true);
  };

  const handleEdit = (invoice) => {
    setEditingId(invoice.id);
    setSelectedInvoice({ ...invoice });
    setOpenDialog(true);
  };

  const handleView = (invoice) => {
    setSelectedInvoice(invoice);
    setEditingId(invoice.id);
    setOpenDialog(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this invoice?')) return;

    try {
      await deleteItem(id);
      setSuccessMessage('Invoice deleted successfully');
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error) {
      setErrorMessage('Failed to delete invoice');
      setTimeout(() => setErrorMessage(''), 3000);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      const invoice = invoices.find(inv => inv.id === id);
      if (invoice) {
        const updatedInvoice = await dataSyncService.changeInvoiceStatus(id, newStatus);
        setInvoices(prev => prev.map(inv => inv.id === id ? updatedInvoice : inv));
        setSuccessMessage(`Invoice status changed to ${newStatus}`);
        setTimeout(() => setSuccessMessage(''), 3000);
      }
    } catch (error) {
      setErrorMessage('Failed to update invoice status');
      setTimeout(() => setErrorMessage(''), 3000);
    }
  };

  const updateItemField = (index, field, value) => {
    const items = [...selectedInvoice.items];
    items[index] = { ...items[index], [field]: value };

    if (field === 'quantity' || field === 'unitPrice') {
      items[index].total = (Number(items[index].quantity) || 0) * (Number(items[index].unitPrice) || 0);
    }

    setSelectedInvoice({ ...selectedInvoice, items });
    calculateTotals({ ...selectedInvoice, items });
  };

  const addNewItem = () => {
    const newItem = {
      id: `I-${Date.now()}`,
      description: '',
      quantity: 1,
      unitPrice: 0,
      total: 0,
    };
    setSelectedInvoice({
      ...selectedInvoice,
      items: [...selectedInvoice.items, newItem]
    });
  };

  const removeItem = (index) => {
    const items = selectedInvoice.items.filter((_, i) => i !== index);
    setSelectedInvoice({ ...selectedInvoice, items });
    calculateTotals({ ...selectedInvoice, items });
  };

  const calculateTotals = (form) => {
    const subtotal = form.items.reduce((sum, item) => sum + (Number(item.total) || 0), 0);
    const taxAmount = Math.round(subtotal * (Number(form.taxPercent) || 0) / 100);
    const total = subtotal + taxAmount;

    return { subtotal, taxAmount, total };
  };

  const handleSave = async () => {
    try {
      const totals = calculateTotals(selectedInvoice);
      const invoiceData = {
        ...selectedInvoice,
        ...totals,
      };

      if (editingId) {
        await updateItem(editingId, invoiceData);
        setSuccessMessage('Invoice updated successfully');
      } else {
        await createItem(invoiceData);
        setSuccessMessage('Invoice created successfully');
      }

      setOpenDialog(false);
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error) {
      setErrorMessage('Failed to save invoice');
      setTimeout(() => setErrorMessage(''), 3000);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      draft: 'default',
      sent: 'warning',
      paid: 'success',
      overdue: 'error',
    };
    return colors[status] || 'default';
  };

  const getStatusLabel = (status) => {
    const labels = {
      draft: 'Draft',
      sent: 'Sent',
      paid: 'Paid',
      overdue: 'Overdue',
    };
    return labels[status] || status;
  };

  // Simplified filter: 0=All, 1=Unpaid (draft/sent/overdue)
  const filteredInvoices = tabValue === 0 ? invoices : invoices.filter(invoice =>
    invoice.status !== 'paid'
  );

  return (
    <Box sx={{ p: 3 }}>
      {/* Page Header */}
      <Box sx={BRIDGE_STYLES.PAGE_HEADER}>
        <Box>
          <Typography sx={BRIDGE_STYLES.PAGE_HEADER_TITLE}>Invoice Management</Typography>
          <Typography sx={BRIDGE_STYLES.PAGE_HEADER_SUBTITLE}>Create, track, and manage invoices</Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleCreateNew}
          sx={BRIDGE_STYLES.PAGE_HEADER_BUTTON}
        >
          New Invoice
        </Button>
      </Box>

      <Box sx={{ mt: 4 }}>
        {successMessage && <Alert severity="success" sx={{ mb: 2 }}>{successMessage}</Alert>}
        {errorMessage && <Alert severity="error" sx={{ mb: 2 }}>{errorMessage}</Alert>}

        {/* Status Tabs - Simplified */}
        <Tabs
          value={tabValue}
          onChange={(e, v) => setTabValue(v)}
          sx={{ mb: 3, borderBottom: '1px solid #eee' }}
        >
          <Tab label="All Invoices" />
          <Tab label="Unpaid" />
        </Tabs>

        {/* Invoices Table */}
        <TableContainer component={Paper} sx={BRIDGE_STYLES.TABLE_PAPER}>
          <Table sx={{ tableLayout: 'fixed' }}>
            <TableHead sx={BRIDGE_STYLES.TABLE_HEAD_ROW}>
              <TableRow>
                <TableCell sx={{ ...BRIDGE_STYLES.TABLE_CELL_HEADER, width: '15%' }}>Invoice #</TableCell>
                <TableCell sx={{ ...BRIDGE_STYLES.TABLE_CELL_HEADER, width: '25%' }}>Customer</TableCell>
                <TableCell sx={{ ...BRIDGE_STYLES.TABLE_CELL_HEADER, width: '12%' }}>Invoice Date</TableCell>
                <TableCell sx={{ ...BRIDGE_STYLES.TABLE_CELL_HEADER, width: '12%' }}>Due Date</TableCell>
                <TableCell sx={{ ...BRIDGE_STYLES.TABLE_CELL_HEADER, width: '15%' }} align="right">Total</TableCell>
                <TableCell sx={{ ...BRIDGE_STYLES.TABLE_CELL_HEADER, width: '10%' }}>Status</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredInvoices.map((invoice) => (
                <TableRow
                  key={invoice.id}
                  hover
                  sx={{
                    ...BRIDGE_STYLES.TABLE_ROW_DENSE,
                    cursor: 'pointer',
                    '&:hover': { backgroundColor: 'rgba(25, 118, 210, 0.08)' }
                  }}
                  onClick={() => handleEdit(invoice)}
                >
                  <TableCell>
                    <Box display="flex" alignItems="center" gap={1}>
                      <Typography variant="body2" fontWeight="bold" color="primary">{invoice.invoiceNumber}</Typography>
                      <Tooltip title="Delete">
                        <IconButton
                          size="small"
                          color="error"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleDelete(invoice.id);
                          }}
                          sx={{ opacity: 0, transition: '0.2s', '.MuiTableRow-hover:hover &': { opacity: 1 } }}
                        >
                          <DeleteIcon fontSize="small" />
                        </IconButton>
                      </Tooltip>
                    </Box>
                  </TableCell>
                  <TableCell><Typography variant="body2">{invoice.customer?.name || '-'}</Typography></TableCell>
                  <TableCell><Typography variant="caption">{invoice.invoiceDate}</Typography></TableCell>
                  <TableCell><Typography variant="caption">{invoice.dueDate}</Typography></TableCell>
                  <TableCell align="right"><Typography variant="body2" fontWeight="bold">Rp {invoice.total?.toLocaleString('id-ID') || 0}</Typography></TableCell>
                  <TableCell>
                    <Chip
                      label={getStatusLabel(invoice.status)}
                      color={getStatusColor(invoice.status)}
                      size="small"
                      sx={BRIDGE_STYLES.CHIP}
                    />
                  </TableCell>
                </TableRow>
              ))}
              {filteredInvoices.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} align="center">
                    <Typography color="textSecondary" sx={{ py: 6 }}>
                      {invoices.length === 0
                        ? 'No invoices found. Click "New Invoice" to create one.'
                        : 'No invoices match the selected status.'}
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Invoice Dialog */}
        <Dialog
          open={openDialog}
          onClose={() => setOpenDialog(false)}
          maxWidth="lg"
          fullWidth
          TransitionComponent={Zoom}
          PaperProps={{ sx: { borderRadius: '16px' } }}
        >
          <DialogTitle sx={{
            background: 'linear-gradient(135deg, #0288d1 0%, #26c6da 100%)',
            color: 'white',
            p: 2.5
          }}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Box sx={BRIDGE_STYLES.FORM_CARD_ICON}>
                <ReceiptIcon sx={{ color: 'white', fontSize: 24 }} />
              </Box>
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  {editingId ? (selectedInvoice?.status === 'view' ? 'View Invoice' : 'Edit Invoice') : 'New Invoice'}
                </Typography>
                <Typography variant="caption" sx={{ opacity: 0.8 }}>
                  {editingId ? 'Detail invoice pembayaran' : 'Buat invoice baru'}
                </Typography>
              </Box>
            </Box>
          </DialogTitle>
          <DialogContent sx={{ p: 3, pt: 3.5, bgcolor: '#fafbfc' }}>
            {selectedInvoice && (
              <Box>
                <Grid container spacing={2.5}>
                  {/* Customer Information */}
                  <Grid item xs={12} md={6}>
                    <Box sx={{ mb: 2 }}>
                      <Typography sx={{
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        color: '#0288d1',
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                        mb: 1.5
                      }}>
                        👤 Customer Information
                      </Typography>
                      <Grid container spacing={1.5}>
                        <Grid item xs={12}>
                          <TextField
                            fullWidth
                            size="small"
                            label="Customer Name"
                            value={selectedInvoice.customer?.name || ''}
                            onChange={(e) => setSelectedInvoice({
                              ...selectedInvoice,
                              customer: { ...selectedInvoice.customer, name: e.target.value }
                            })}
                            disabled={selectedInvoice.status === 'view'}
                            sx={COMPACT_INPUT_SX}
                          />
                        </Grid>
                        <Grid item xs={12}>
                          <TextField
                            fullWidth
                            size="small"
                            label="Email"
                            value={selectedInvoice.customer?.email || ''}
                            onChange={(e) => setSelectedInvoice({
                              ...selectedInvoice,
                              customer: { ...selectedInvoice.customer, email: e.target.value }
                            })}
                            disabled={selectedInvoice.status === 'view'}
                            sx={COMPACT_INPUT_SX}
                          />
                        </Grid>
                        <Grid item xs={12}>
                          <TextField
                            fullWidth
                            size="small"
                            label="Phone"
                            value={selectedInvoice.customer?.phone || ''}
                            onChange={(e) => setSelectedInvoice({
                              ...selectedInvoice,
                              customer: { ...selectedInvoice.customer, phone: e.target.value }
                            })}
                            disabled={selectedInvoice.status === 'view'}
                            sx={COMPACT_INPUT_SX}
                          />
                        </Grid>
                      </Grid>
                    </Box>
                  </Grid>

                  {/* Invoice Details */}
                  <Grid item xs={12} md={6}>
                    <Box sx={{ mb: 2 }}>
                      <Typography sx={{
                        fontSize: '0.75rem',
                        fontWeight: 600,
                        color: '#7b1fa2',
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                        mb: 1.5
                      }}>
                        📄 Invoice Details
                      </Typography>
                      <Grid container spacing={1.5}>
                        <Grid item xs={12}>
                          <TextField
                            fullWidth
                            size="small"
                            label="Invoice Number"
                            value={selectedInvoice.invoiceNumber}
                            disabled
                            sx={COMPACT_INPUT_SX}
                          />
                        </Grid>
                        <Grid item xs={6}>
                          <TextField
                            fullWidth
                            size="small"
                            type="date"
                            label="Invoice Date"
                            InputLabelProps={{ shrink: true }}
                            value={selectedInvoice.invoiceDate}
                            onChange={(e) => setSelectedInvoice({ ...selectedInvoice, invoiceDate: e.target.value })}
                            disabled={selectedInvoice.status === 'view'}
                            sx={COMPACT_INPUT_SX}
                          />
                        </Grid>
                        <Grid item xs={6}>
                          <TextField
                            fullWidth
                            size="small"
                            type="date"
                            label="Due Date"
                            InputLabelProps={{ shrink: true }}
                            value={selectedInvoice.dueDate}
                            onChange={(e) => setSelectedInvoice({ ...selectedInvoice, dueDate: e.target.value })}
                            disabled={selectedInvoice.status === 'view'}
                            sx={COMPACT_INPUT_SX}
                          />
                        </Grid>
                      </Grid>
                    </Box>
                  </Grid>

                  {/* Line Items */}
                  <Grid item xs={12}>
                    <Box sx={{ p: 2, border: '1px solid rgba(0,0,0,0.05)', borderRadius: 2, bgcolor: 'white' }}>
                      <Typography variant="subtitle2" gutterBottom fontWeight="bold" sx={{ mb: 2 }}>📦 Line Items</Typography>
                      {selectedInvoice.items.map((item, index) => (
                        <Box key={item.id} sx={{ mb: 1.5, p: 1.5, border: '1px solid rgba(0,0,0,0.04)', borderRadius: '8px', background: '#fafbfc' }}>
                          <Grid container spacing={1.5} alignItems="center">
                            <Grid item xs={12} md={4}>
                              <TextField
                                fullWidth
                                size="small"
                                label="Description"
                                value={item.description}
                                onChange={(e) => updateItemField(index, 'description', e.target.value)}
                                disabled={selectedInvoice.status === 'view'}
                                sx={COMPACT_INPUT_SX}
                              />
                            </Grid>
                            <Grid item xs={4} md={2}>
                              <TextField
                                fullWidth
                                size="small"
                                type="number"
                                label="Quantity"
                                value={item.quantity}
                                onChange={(e) => updateItemField(index, 'quantity', Number(e.target.value))}
                                disabled={selectedInvoice.status === 'view'}
                                sx={COMPACT_INPUT_SX}
                              />
                            </Grid>
                            <Grid item xs={4} md={2}>
                              <CurrencyInput
                                label="Unit Price"
                                size="small"
                                value={item.unitPrice}
                                onChange={(val) => updateItemField(index, 'unitPrice', val)}
                                disabled={selectedInvoice.status === 'view'}
                                sx={COMPACT_INPUT_SX}
                              />
                            </Grid>
                            <Grid item xs={4} md={2}>
                              <TextField
                                fullWidth
                                size="small"
                                label="Total"
                                value={item.total}
                                disabled
                                sx={COMPACT_INPUT_SX}
                              />
                            </Grid>
                            {selectedInvoice.status !== 'view' && (
                              <Grid item xs={12} md={2}>
                                <IconButton size="small" color="error" onClick={() => removeItem(index)}>
                                  <DeleteIcon fontSize="small" />
                                </IconButton>
                              </Grid>
                            )}
                          </Grid>
                        </Box>
                      ))}
                      {selectedInvoice.status !== 'view' && (
                        <Button variant="outlined" size="small" startIcon={<AddIcon />} onClick={addNewItem} sx={{ mt: 1 }}>
                          Add Item
                        </Button>
                      )}
                    </Box>
                  </Grid>

                  {/* Totals */}
                  <Grid item xs={12} md={6}>
                    <Box sx={{ p: 2, border: '1px solid rgba(0,0,0,0.05)', borderRadius: 2, height: '100%', bgcolor: 'white' }}>
                      <Typography variant="subtitle2" gutterBottom fontWeight="bold" sx={{ mb: 2 }}>Tax Information</Typography>
                      <Grid container spacing={1.5}>
                        <Grid item xs={6}>
                          <TextField
                            fullWidth
                            size="small"
                            type="number"
                            label="Tax %"
                            value={selectedInvoice.taxPercent}
                            onChange={(e) => {
                              const taxPercent = Number(e.target.value);
                              setSelectedInvoice({ ...selectedInvoice, taxPercent });
                              calculateTotals({ ...selectedInvoice, taxPercent });
                            }}
                            disabled={selectedInvoice.status === 'view'}
                            sx={COMPACT_INPUT_SX}
                          />
                        </Grid>
                        <Grid item xs={6}>
                          <TextField
                            fullWidth
                            size="small"
                            label="Tax Amount"
                            value={calculateTotals(selectedInvoice).taxAmount}
                            disabled
                            sx={COMPACT_INPUT_SX}
                          />
                        </Grid>
                      </Grid>
                    </Box>
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <Box sx={{ p: 2, border: '1px solid rgba(0,0,0,0.05)', borderRadius: 2, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center', bgcolor: '#f0f4ff' }}>
                      <Typography variant="subtitle2" gutterBottom fontWeight="bold" align="center">Total Due</Typography>
                      <Typography variant="h4" align="center" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                        Rp {calculateTotals(selectedInvoice).total.toLocaleString('id-ID')}
                      </Typography>
                    </Box>
                  </Grid>

                  {/* Notes */}
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      size="small"
                      multiline
                      rows={2}
                      label="Notes"
                      value={selectedInvoice.notes}
                      onChange={(e) => setSelectedInvoice({ ...selectedInvoice, notes: e.target.value })}
                      disabled={selectedInvoice.status === 'view'}
                      sx={COMPACT_INPUT_SX}
                    />
                  </Grid>
                </Grid>
              </Box>
            )}
          </DialogContent>
          <DialogActions sx={{ p: 3, borderTop: '1px solid #eee', bgcolor: '#fafbfc' }}>
            <Button onClick={() => setOpenDialog(false)}>
              {selectedInvoice?.status === 'view' ? 'Close' : 'Cancel'}
            </Button>
            {selectedInvoice?.status !== 'view' && (
              <Button onClick={handleSave} variant="contained" sx={BRIDGE_STYLES.BUTTON_PRIMARY}>
                {editingId ? 'Update Invoice' : 'Create Invoice'}
              </Button>
            )}
          </DialogActions>
        </Dialog>
      </Box>
    </Box>
  );
};

export default BRidgeInvoiceManagement;