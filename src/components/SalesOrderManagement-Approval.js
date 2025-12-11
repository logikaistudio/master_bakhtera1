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
  Card,
  CardContent,
  Chip,
  Grid,
  Typography,
  Alert,
  Divider,
  IconButton,
  Tooltip,
  Tabs,
  Tab,
  Fade,
  Zoom
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  CheckCircle as ConfirmIcon,
  Visibility as ViewIcon,
  GetApp as ConvertIcon,
  Receipt as InvoiceIcon,
  Assignment as AssignmentIcon
} from '@mui/icons-material';
import { BRIDGE_STYLES, BRIDGE_TYPOGRAPHY, BRIDGE_COLORS, formatPrice } from '../styles/bridgeStyles';

const API_BASE = process.env.REACT_APP_LOCAL_STORAGE_SERVER_URL || '';

const SalesOrderManagementApproval = () => {
  const [salesOrders, setSalesOrders] = useState([]);
  const [approvedQuotations, setApprovedQuotations] = useState([]);
  const [showDetailView, setShowDetailView] = useState(false);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [tabValue, setTabValue] = useState(0);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);
  const [editMode, setEditMode] = useState(false);

  // Fetch sales orders and approved quotations
  useEffect(() => {
    fetchSalesOrders();
    fetchApprovedQuotations();
  }, []);

  const fetchSalesOrders = async () => {
    try {
      // Primary: Load from localStorage
      const storedOrders = JSON.parse(localStorage.getItem('bridge_sales_orders') || '[]');
      setSalesOrders(storedOrders);
      console.info('[SalesOrderManagement] Loaded sales orders from localStorage:', storedOrders.length);
    } catch (error) {
      console.error('Error fetching sales orders:', error);
      setSalesOrders([]);
    }
  };

  const fetchApprovedQuotations = async () => {
    try {
      const response = await fetch(`${API_BASE}/api/quotations`);
      if (response.ok) {
        const data = await response.json();
        const approved = Array.isArray(data) ? data.filter(q => q.status === 'approved') : [];
        setApprovedQuotations(approved);
      }
    } catch (error) {
      console.error('Error fetching approved quotations:', error);
    }
  };

  const handleDetailView = (order) => {
    setSelectedOrder(order);
    setShowDetailView(true);
  };

  const handleConfirmClick = (order) => {
    setSelectedOrder(order);
    setShowConfirmDialog(true);
  };

  const handleConfirmOrder = async () => {
    if (!selectedOrder) return;

    setLoading(true);
    try {
      // Update in localStorage
      const storedKey = 'bridge_sales_orders';
      const storedOrders = JSON.parse(localStorage.getItem(storedKey) || '[]');
      const index = storedOrders.findIndex(o => o.id === selectedOrder.id);

      if (index !== -1) {
        storedOrders[index] = {
          ...storedOrders[index],
          status: 'confirmed',
          confirmedAt: new Date().toISOString(),
          confirmedBy: 'customer'
        };
        localStorage.setItem(storedKey, JSON.stringify(storedOrders));

        setSuccessMessage('Sales Order confirmed successfully!');
        setShowConfirmDialog(false);
        fetchSalesOrders();
        setTimeout(() => setSuccessMessage(''), 3000);
      }
    } catch (error) {
      console.error('Error confirming order:', error);
      setErrorMessage('Failed to confirm sales order');
    } finally {
      setLoading(false);
    }
  };

  const handleConvertQuotationToSalesOrder = async (quotation) => {
    if (!quotation) return;

    setLoading(true);
    try {
      // Extract customer information from quotation
      const customerData = {
        id: quotation.customer?.id || `C-${Date.now()}`,
        name: quotation.customer?.name || quotation.customerName,
        company: quotation.customer?.company || '',
        email: quotation.customer?.email || quotation.customerEmail,
        phone: quotation.customer?.phone || quotation.customerPhone,
        address: quotation.customer?.address || '',
      };

      // Extract items from quotation
      const itemsData = quotation.items?.map(item => ({
        sku: item.sku || item.itemName,
        description: item.description || item.itemName,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        total: item.total,
      })) || [];

      const salesOrder = {
        id: `SO-${Date.now()}`,
        quotationId: quotation.id,
        quotationNumber: quotation.quotationNumber,
        customerName: customerData.name,
        customerEmail: customerData.email,
        customerPhone: customerData.phone,
        customer: customerData,
        items: itemsData,
        subtotal: quotation.costs?.subtotalBeforeTax || quotation.subtotal || 0,
        tax: quotation.costs?.taxAmount || quotation.tax || 0,
        total: quotation.costs?.total || quotation.total || 0,
        deliveryDate: quotation.event?.startDate || new Date().toISOString().split('T')[0],
        status: 'pending_confirmation',
        createdAt: new Date().toISOString(),
      };

      // Store in localStorage for now (simulating API)
      const storedOrders = JSON.parse(localStorage.getItem('bridgeSalesOrders') || '[]');
      storedOrders.push(salesOrder);
      localStorage.setItem('bridgeSalesOrders', JSON.stringify(storedOrders));

      setSuccessMessage(`Sales Order ${salesOrder.id} created from quotation`);
      fetchSalesOrders();
      fetchApprovedQuotations();
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error) {
      console.error('Error converting quotation:', error);
      setErrorMessage('Failed to convert quotation to sales order');
    } finally {
      setLoading(false);
    }
  };

  const handleConvertToInvoice = async (salesOrder) => {
    if (!salesOrder) return;

    setLoading(true);
    try {
      const invoiceData = {
        salesOrderId: salesOrder.id,
        quotationId: salesOrder.quotationId,
        invoiceNumber: `INV-${Date.now()}`,
        invoiceDate: new Date().toISOString().split('T')[0],
        dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        customer: salesOrder.customer || {
          name: salesOrder.customerName,
          email: salesOrder.customerEmail,
          phone: salesOrder.customerPhone,
        },
        items: salesOrder.items.map(item => ({
          description: item.description,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          total: item.total,
        })),
        subtotal: salesOrder.subtotal,
        taxPercent: 11,
        taxAmount: Math.round(salesOrder.subtotal * 0.11),
        total: salesOrder.total,
        notes: `Invoice for Sales Order ${salesOrder.id}`,
        status: 'draft'
      };

      // Store invoice in localStorage
      const storedInvoices = JSON.parse(localStorage.getItem('bridgeInvoices') || '[]');
      storedInvoices.push({
        id: `INV-${Date.now()}`,
        ...invoiceData,
        createdAt: new Date().toISOString(),
      });
      localStorage.setItem('bridgeInvoices', JSON.stringify(storedInvoices));

      setSuccessMessage(`Invoice created from sales order ${salesOrder.id}`);
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error) {
      console.error('Error converting to invoice:', error);
      setErrorMessage('Failed to create invoice from sales order');
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending_confirmation: 'warning',
      confirmed: 'success',
      fulfilling: 'info',
      shipped: 'primary',
    };
    return colors[status] || 'default';
  };

  const getStatusLabel = (status) => {
    const labels = {
      pending_confirmation: 'Pending Confirmation',
      confirmed: 'Confirmed',
      fulfilling: 'Fulfilling',
      shipped: 'Shipped',
    };
    return labels[status] || status;
  };

  const handleDeleteClick = (order) => {
    setSelectedOrder(order);
    setShowDeleteDialog(true);
  };

  const handleDeleteOrder = async () => {
    if (!selectedOrder) return;

    setLoading(true);
    try {
      // Remove from localStorage using correct key
      const storedKey = 'bridge_sales_orders';
      const storedOrders = JSON.parse(localStorage.getItem(storedKey) || '[]');
      const updatedOrders = storedOrders.filter(order => order.id !== selectedOrder.id);
      localStorage.setItem(storedKey, JSON.stringify(updatedOrders));

      setSuccessMessage(`Sales Order ${selectedOrder.id} deleted successfully`);
      setShowDeleteDialog(false);
      fetchSalesOrders();
      setTimeout(() => setSuccessMessage(''), 3000);
    } catch (error) {
      console.error('Error deleting order:', error);
      setErrorMessage('Failed to delete sales order');
    } finally {
      setLoading(false);
    }
  };

  const handleRowClick = (order) => {
    setSelectedOrder(order);
    setEditMode(true);
    setShowDetailView(true);
  };

  const filteredOrders = tabValue === 0 ? salesOrders : salesOrders.filter(o => {
    // Tab 1 = Active Orders (Pending + Confirmed + Fulfilling)
    return ['pending_confirmation', 'confirmed', 'fulfilling'].includes(o.status);
  });

  return (
    <Box sx={{ p: 3 }}>
      {/* Page Header */}
      <Box sx={BRIDGE_STYLES.PAGE_HEADER}>
        <Box>
          <Typography sx={BRIDGE_STYLES.PAGE_HEADER_TITLE}>Sales Order Management</Typography>
          <Typography sx={BRIDGE_STYLES.PAGE_HEADER_SUBTITLE}>Manage orders, track fulfillment, and billing</Typography>
        </Box>
      </Box>

      <Box sx={{ mt: 4 }}>
        {successMessage && <Alert severity="success" sx={{ mb: 2 }}>{successMessage}</Alert>}
        {errorMessage && <Alert severity="error" sx={{ mb: 2 }}>{errorMessage}</Alert>}

        {/* Approved Quotations Section */}
        {approvedQuotations.length > 0 && (
          <Card sx={{ ...BRIDGE_STYLES.MODERN_CARD, mb: 4, background: 'linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(240,249,255,0.9) 100%)', border: '1px solid #e1f5fe' }}>
            <CardContent>
              <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 2, color: BRIDGE_COLORS.PRIMARY, display: 'flex', alignItems: 'center', gap: 1 }}>
                <ConfirmIcon color="success" /> Approved Quotations Ready to Convert
              </Typography>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
                {approvedQuotations.map((qt) => (
                  <Paper key={qt.id} sx={{ flex: 1, minWidth: 250, p: 2, borderRadius: '12px', border: '1px solid #eee', transition: 'all 0.2s', '&:hover': { transform: 'translateY(-2px)', boxShadow: BRIDGE_STYLES.BOX_SHADOW_HOVER } }}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                      <Typography variant="subtitle2" fontWeight="bold">{qt.quotationNumber}</Typography>
                      <Chip size="small" label="Approved" color="success" variant="outlined" />
                    </Box>
                    <Typography variant="body2" color="textSecondary" sx={{ mb: 1 }}>{qt.customerName}</Typography>
                    <Divider sx={{ my: 1 }} />
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <Typography variant="h6" color="primary">
                        Rp {qt.total?.toLocaleString('id-ID') || 0}
                      </Typography>
                      <Button
                        variant="contained"
                        size="small"
                        sx={{ ...BRIDGE_STYLES.BUTTON_PRIMARY, borderRadius: '20px' }}
                        onClick={() => handleConvertQuotationToSalesOrder(qt)}
                        disabled={loading}
                        startIcon={<ConvertIcon />}
                      >
                        Convert
                      </Button>
                    </Box>
                  </Paper>
                ))}
              </Box>
            </CardContent>
          </Card>
        )}

        {/* Simplified Status Tabs: All / Active Only */}
        <Tabs
          value={tabValue}
          onChange={(e, v) => setTabValue(v)}
          sx={{ mb: 3, borderBottom: '1px solid #eee' }}
        >
          <Tab label="All Orders" />
          <Tab label="Active (Pending/Confirmed)" />
        </Tabs>

        {/* Sales Orders Table */}
        <TableContainer component={Paper} sx={BRIDGE_STYLES.TABLE_PAPER}>
          <Table sx={{ tableLayout: 'fixed' }}>
            <TableHead sx={BRIDGE_STYLES.TABLE_HEAD_ROW}>
              <TableRow>
                <TableCell sx={{ ...BRIDGE_STYLES.TABLE_CELL_HEADER, width: '18%' }}>Sales Order #</TableCell>
                <TableCell sx={{ ...BRIDGE_STYLES.TABLE_CELL_HEADER, width: '15%' }}>Quotation</TableCell>
                <TableCell sx={{ ...BRIDGE_STYLES.TABLE_CELL_HEADER, width: '22%' }}>Customer</TableCell>
                <TableCell sx={{ ...BRIDGE_STYLES.TABLE_CELL_HEADER, width: '15%' }} align="right">Total</TableCell>
                <TableCell sx={{ ...BRIDGE_STYLES.TABLE_CELL_HEADER, width: '12%' }}>Status</TableCell>
                <TableCell sx={{ ...BRIDGE_STYLES.TABLE_CELL_HEADER, width: '18%' }} align="center">Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredOrders.map((so) => (
                <TableRow key={so.id} hover onClick={() => handleRowClick(so)} sx={{ ...BRIDGE_STYLES.TABLE_ROW_DENSE, cursor: 'pointer' }}>
                  <TableCell><Typography variant="body2" fontWeight="bold">{so.id}</Typography></TableCell>
                  <TableCell><Typography variant="body2">{so.quotationNumber || '-'}</Typography></TableCell>
                  <TableCell><Typography variant="body2">{so.customerName}</Typography></TableCell>
                  <TableCell align="right"><Typography variant="body2" fontWeight="bold">Rp {so.total?.toLocaleString('id-ID') || 0}</Typography></TableCell>
                  <TableCell>
                    <Chip
                      label={getStatusLabel(so.status)}
                      color={getStatusColor(so.status)}
                      size="small"
                      sx={BRIDGE_STYLES.CHIP}
                    />
                  </TableCell>
                  <TableCell align="center">
                    <Tooltip title="View Details">
                      <IconButton size="small" onClick={(e) => { e.stopPropagation(); handleDetailView(so); }}>
                        <ViewIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                    <Tooltip title="Delete Order">
                      <IconButton
                        size="small"
                        color="error"
                        onClick={(e) => { e.stopPropagation(); handleDeleteClick(so); }}
                      >
                        <DeleteIcon fontSize="small" />
                      </IconButton>
                    </Tooltip>
                  </TableCell>
                </TableRow>
              ))}
              {filteredOrders.length === 0 && (
                <TableRow>
                  <TableCell colSpan={6} align="center">
                    <Typography color="textSecondary" sx={{ py: 6 }}>
                      {salesOrders.length === 0
                        ? 'No sales orders found. Convert an approved quotation to create one.'
                        : 'No sales orders match the selected status.'}
                    </Typography>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>

        {/* Detail View Dialog */}
        <Dialog
          open={showDetailView}
          onClose={() => setShowDetailView(false)}
          maxWidth="md"
          fullWidth
          TransitionComponent={Zoom}
          PaperProps={{ sx: { borderRadius: '16px' } }}
        >
          <DialogTitle sx={BRIDGE_STYLES.DIALOG_TITLE}>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
              <Box sx={BRIDGE_STYLES.FORM_CARD_ICON}>
                <AssignmentIcon sx={{ color: 'white', fontSize: 24 }} />
              </Box>
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 700 }}>
                  {editMode ? 'Edit Sales Order' : 'Sales Order Details'}
                </Typography>
                <Typography variant="caption" sx={{ opacity: 0.8 }}>
                  {editMode ? 'Perbarui data pesanan' : 'Lihat detail pesanan penjualan'}
                </Typography>
              </Box>
            </Box>
          </DialogTitle>
          <DialogContent sx={BRIDGE_STYLES.DIALOG_CONTENT}>
            {selectedOrder && (
              <>
                <Grid container spacing={3} sx={{ mb: 4 }}>
                  <Grid item xs={12} sm={6}>
                    <Paper sx={{ p: 2, height: '100%', border: '1px solid #eee' }}>
                      <Typography variant="caption" color="textSecondary" gutterBottom>Sales Order ID</Typography>
                      <Typography variant="body1" fontWeight="bold">{selectedOrder.id}</Typography>
                    </Paper>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Paper sx={{ p: 2, height: '100%', border: '1px solid #eee' }}>
                      <Typography variant="caption" color="textSecondary" gutterBottom>Status</Typography>
                      <Chip label={getStatusLabel(selectedOrder.status)} color={getStatusColor(selectedOrder.status)} size="small" />
                    </Paper>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    {editMode ? (
                      <TextField
                        fullWidth
                        label="Customer Name"
                        value={selectedOrder.customerName || ''}
                        onChange={(e) => setSelectedOrder({ ...selectedOrder, customerName: e.target.value })}
                      />
                    ) : (
                      <Paper sx={{ p: 2, height: '100%', border: '1px solid #eee' }}>
                        <Typography variant="caption" color="textSecondary" gutterBottom>Customer</Typography>
                        <Typography variant="body1" fontWeight="bold">{selectedOrder.customerName}</Typography>
                        <Typography variant="caption">{selectedOrder.customerEmail}</Typography>
                      </Paper>
                    )}
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    {editMode ? (
                      <TextField
                        fullWidth
                        label="Delivery Date"
                        type="date"
                        value={selectedOrder.deliveryDate || ''}
                        onChange={(e) => setSelectedOrder({ ...selectedOrder, deliveryDate: e.target.value })}
                        InputLabelProps={{ shrink: true }}
                      />
                    ) : (
                      <Paper sx={{ p: 2, height: '100%', border: '1px solid #eee' }}>
                        <Typography variant="caption" color="textSecondary" gutterBottom>Total Amount</Typography>
                        <Typography variant="h6" color="primary">Rp {selectedOrder.total?.toLocaleString('id-ID') || 0}</Typography>
                      </Paper>
                    )}
                  </Grid>
                  {editMode && (
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Notes"
                        multiline
                        rows={2}
                        value={selectedOrder.notes || ''}
                        onChange={(e) => setSelectedOrder({ ...selectedOrder, notes: e.target.value })}
                      />
                    </Grid>
                  )}
                </Grid>

                {selectedOrder.quotationId && (
                  <Alert severity="info" sx={{ mb: 3 }}>
                    <strong>From Quotation:</strong> {selectedOrder.quotationNumber}
                  </Alert>
                )}

                <Typography variant="subtitle1" sx={{ fontWeight: 'bold', mb: 2, color: BRIDGE_COLORS.PRIMARY }}>Line Items</Typography>
                <TableContainer component={Paper} elevation={0} sx={{ mb: 3, border: '1px solid #eee' }}>
                  <Table size="small">
                    <TableHead sx={{ background: '#f8f9fa' }}>
                      <TableRow>
                        <TableCell>SKU</TableCell>
                        <TableCell>Description</TableCell>
                        <TableCell align="right">Qty</TableCell>
                        <TableCell align="right">Unit Price</TableCell>
                        <TableCell align="right">Total</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {selectedOrder.items?.map((item, idx) => (
                        <TableRow key={idx}>
                          <TableCell>{item.sku}</TableCell>
                          <TableCell>{item.description}</TableCell>
                          <TableCell align="right">{item.quantity}</TableCell>
                          <TableCell align="right">Rp {item.unitPrice?.toLocaleString('id-ID') || 0}</TableCell>
                          <TableCell align="right">Rp {(item.quantity * item.unitPrice)?.toLocaleString('id-ID') || 0}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </TableContainer>

                <Box sx={{ p: 3, backgroundColor: '#f8f9fa', borderRadius: '12px' }}>
                  <Grid container spacing={1}>
                    <Grid item xs={6}><Typography variant="body2">Subtotal:</Typography></Grid>
                    <Grid item xs={6} align="right"><Typography variant="body2">Rp {selectedOrder.subtotal?.toLocaleString('id-ID') || 0}</Typography></Grid>
                    <Grid item xs={6}><Typography variant="body2">Tax (11%):</Typography></Grid>
                    <Grid item xs={6} align="right"><Typography variant="body2">Rp {selectedOrder.tax?.toLocaleString('id-ID') || 0}</Typography></Grid>
                    <Grid item xs={12}><Divider sx={{ my: 1 }} /></Grid>
                    <Grid item xs={6}><Typography variant="subtitle1" fontWeight="bold">Total:</Typography></Grid>
                    <Grid item xs={6} align="right"><Typography variant="subtitle1" fontWeight="bold" color="primary">Rp {selectedOrder.total?.toLocaleString('id-ID') || 0}</Typography></Grid>
                  </Grid>
                </Box>

                {selectedOrder.deliveryDate && (
                  <Box sx={{ mt: 3 }}>
                    <Typography variant="caption" color="textSecondary">Delivery Date</Typography>
                    <Typography variant="body2">{new Date(selectedOrder.deliveryDate).toLocaleDateString('id-ID')}</Typography>
                  </Box>
                )}

                {selectedOrder.confirmedAt && (
                  <Box sx={{ mt: 3, p: 2, backgroundColor: '#e8f5e9', borderRadius: '8px', border: '1px solid #c8e6c9' }}>
                    <Typography variant="subtitle2" sx={{ fontWeight: 'bold', mb: 1, color: '#2e7d32' }}>Confirmation</Typography>
                    <Typography variant="body2">Confirmed By: {selectedOrder.confirmedBy}</Typography>
                    <Typography variant="caption">At: {new Date(selectedOrder.confirmedAt).toLocaleString('id-ID')}</Typography>
                  </Box>
                )}
              </>
            )}
          </DialogContent>
          <DialogActions sx={{ p: 3, borderTop: '1px solid #eee' }}>
            <Button onClick={() => setShowDetailView(false)}>Close</Button>
            {editMode ? (
              <>
                <Button onClick={() => setEditMode(false)} variant="outlined">Cancel Edit</Button>
                <Button
                  onClick={() => {
                    // Save to localStorage
                    const storedKey = 'bridge_sales_orders';
                    const storedOrders = JSON.parse(localStorage.getItem(storedKey) || '[]');
                    const index = storedOrders.findIndex(o => o.id === selectedOrder.id);
                    if (index !== -1) {
                      storedOrders[index] = { ...storedOrders[index], ...selectedOrder };
                      localStorage.setItem(storedKey, JSON.stringify(storedOrders));
                    }
                    setEditMode(false);
                    fetchSalesOrders();
                    setSuccessMessage('Changes saved successfully');
                    setTimeout(() => setSuccessMessage(''), 3000);
                  }}
                  variant="contained"
                  sx={BRIDGE_STYLES.BUTTON_PRIMARY}
                >
                  Save Changes
                </Button>
              </>
            ) : (
              <>
                <Button onClick={() => setEditMode(true)} variant="outlined" startIcon={<EditIcon />}>Edit Order</Button>
                {selectedOrder?.status === 'pending_confirmation' && (
                  <Button
                    onClick={() => {
                      setShowDetailView(false);
                      handleConfirmClick(selectedOrder);
                    }}
                    variant="contained"
                    sx={BRIDGE_STYLES.BUTTON_SUCCESS}
                    startIcon={<ConfirmIcon />}
                  >
                    Confirm Order
                  </Button>
                )}
                {selectedOrder?.status === 'confirmed' && (
                  <Button
                    onClick={() => {
                      handleConvertToInvoice(selectedOrder);
                      setShowDetailView(false);
                    }}
                    variant="contained"
                    color="primary"
                    startIcon={<InvoiceIcon />}
                  >
                    Create Invoice
                  </Button>
                )}
              </>
            )}
          </DialogActions>
        </Dialog>

        {/* Confirm Dialog */}
        <Dialog open={showConfirmDialog} onClose={() => setShowConfirmDialog(false)} maxWidth="sm" fullWidth>
          <DialogTitle>Confirm Sales Order</DialogTitle>
          <DialogContent sx={{ pt: 3 }}>
            {selectedOrder && (
              <>
                <Alert severity="info" sx={{ mb: 2 }}>
                  You are about to confirm this sales order. This action will trigger inventory allocation
                  and warehouse packing.
                </Alert>
                <Box sx={{ p: 2, backgroundColor: '#f5f5f5', borderRadius: 1 }}>
                  <Typography><strong>Sales Order:</strong> {selectedOrder.id}</Typography>
                  <Typography><strong>Customer:</strong> {selectedOrder.customerName}</Typography>
                  <Typography>
                    <strong>Total Amount:</strong> Rp {selectedOrder.total?.toLocaleString('id-ID') || 0}
                  </Typography>
                  <Typography>
                    <strong>Items:</strong> {selectedOrder.items?.length || 0} line items
                  </Typography>
                </Box>
              </>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setShowConfirmDialog(false)}>Cancel</Button>
            <Button
              onClick={handleConfirmOrder}
              variant="contained"
              color="success"
              disabled={loading}
            >
              {loading ? 'Confirming...' : 'Confirm Order'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Delete Confirmation Dialog */}
        <Dialog open={showDeleteDialog} onClose={() => setShowDeleteDialog(false)} maxWidth="sm" fullWidth>
          <DialogTitle>Delete Sales Order</DialogTitle>
          <DialogContent sx={{ pt: 3 }}>
            {selectedOrder && (
              <>
                <Alert severity="warning" sx={{ mb: 2 }}>
                  Are you sure you want to delete this sales order? This action cannot be undone.
                </Alert>
                <Box sx={{ p: 2, backgroundColor: '#f5f5f5', borderRadius: 1 }}>
                  <Typography><strong>Sales Order:</strong> {selectedOrder.id}</Typography>
                  <Typography><strong>Customer:</strong> {selectedOrder.customerName}</Typography>
                  <Typography>
                    <strong>Total Amount:</strong> Rp {selectedOrder.total?.toLocaleString('id-ID') || 0}
                  </Typography>
                </Box>
              </>
            )}
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setShowDeleteDialog(false)}>Cancel</Button>
            <Button
              onClick={handleDeleteOrder}
              variant="contained"
              color="error"
              disabled={loading}
            >
              {loading ? 'Deleting...' : 'Delete Order'}
            </Button>
          </DialogActions>
        </Dialog>
      </Box>
    </Box>
  );
};

export default SalesOrderManagementApproval;
