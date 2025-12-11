import React, { useState, useEffect } from 'react';
import {
    Box,
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Button,
    TextField,
    Grid
} from '@mui/material';
import { BRIDGE_STYLES, BRIDGE_COLORS } from '../../styles/bridgeStyles';
import PipelineColumn from './PipelineColumn';

const API_BASE = process.env.REACT_APP_LOCAL_STORAGE_SERVER_URL || '';

const PipelineView = ({ onNotification, onActionTriggered }) => {
    const [quotations, setQuotations] = useState([]);
    const [salesOrders, setSalesOrders] = useState([]);
    const [invoices, setInvoices] = useState([]);
    const [triggerRefresh, setTriggerRefresh] = useState(0);

    // Quick Add Quotation Dialog
    const [showAddDialog, setShowAddDialog] = useState(false);
    const [newQuotation, setNewQuotation] = useState({
        customerName: '',
        customerEmail: '',
        itemDescription: '',
        quantity: 1,
        unitPrice: 0
    });

    // Fetch all data
    useEffect(() => {
        const fetchData = () => {
            try {
                const localQuotations = JSON.parse(localStorage.getItem('bridge_quotations') || '[]');
                const localSOs = JSON.parse(localStorage.getItem('bridge_sales_orders') || '[]');
                const localInvoices = JSON.parse(localStorage.getItem('bridgeInvoices') || '[]');

                setQuotations(localQuotations);
                setSalesOrders(localSOs);
                setInvoices(localInvoices);
            } catch (e) {
                console.error("Error loading pipeline data", e);
            }
        };

        fetchData();
        // Refresh interval
        const interval = setInterval(fetchData, 3000);
        return () => clearInterval(interval);
    }, [triggerRefresh]);

    const refreshData = () => setTriggerRefresh(prev => prev + 1);

    // --- ACTIONS ---

    const handleApproveQuotation = (quotation) => {
        if (!window.confirm(`Approve quotation ${quotation.quotationNumber}?`)) return;

        const updatedQuotations = quotations.map(q =>
            q.id === quotation.id ? { ...q, status: 'approved', approvedAt: new Date().toISOString() } : q
        );
        localStorage.setItem('bridge_quotations', JSON.stringify(updatedQuotations));

        // Notify
        if (onNotification) onNotification(`Quotation ${quotation.quotationNumber} approved`, 'success');
        refreshData();
    };

    const handleConvertToSO = (quotation) => {
        if (!window.confirm(`Convert ${quotation.quotationNumber} to Sales Order?`)) return;

        const newSO = {
            id: `SO-${Date.now()}`,
            quotationId: quotation.id,
            quotationNumber: quotation.quotationNumber,
            customer: quotation.customer,
            items: quotation.items,
            total: quotation.total,
            status: 'pending_confirmation',
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        const updatedSOs = [...salesOrders, newSO];
        localStorage.setItem('bridge_sales_orders', JSON.stringify(updatedSOs));

        if (onNotification) onNotification(`Sales Order ${newSO.id} created`, 'success');
        refreshData();
    };

    const handleConfirmSO = (so) => {
        const updatedSOs = salesOrders.map(s =>
            s.id === so.id ? { ...s, status: 'confirmed', confirmedAt: new Date().toISOString() } : s
        );
        localStorage.setItem('bridge_sales_orders', JSON.stringify(updatedSOs));
        if (onNotification) onNotification(`Order ${so.id} confirmed`, 'success');
        refreshData();
    };

    const handleCreateInvoice = (so) => {
        if (!window.confirm(`Create invoice for Order ${so.id}?`)) return;

        const newInvoice = {
            id: `INV-${Date.now()}`,
            invoiceNumber: `INV-${Date.now()}`,
            salesOrderId: so.id,
            salesOrderNumber: so.id, // Using ID as number for simplicity if number missing
            customer: so.customer,
            items: so.items,
            total: so.total,
            status: 'draft',
            invoiceDate: new Date().toISOString().split('T')[0],
            dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
            createdAt: new Date().toISOString()
        };

        const updatedInvoices = [...invoices, newInvoice];
        localStorage.setItem('bridgeInvoices', JSON.stringify(updatedInvoices)); // Check key name match

        if (onNotification) onNotification(`Invoice ${newInvoice.invoiceNumber} created`, 'success');
        refreshData();
    };

    const handleSendInvoice = (invoice) => {
        const updatedInvoices = invoices.map(i =>
            i.id === invoice.id ? { ...i, status: 'sent' } : i
        );
        localStorage.setItem('bridgeInvoices', JSON.stringify(updatedInvoices));
        if (onNotification) onNotification(`Invoice ${invoice.invoiceNumber} sent`, 'success');
        refreshData();
    };

    const handleMarkPaid = (invoice) => {
        const updatedInvoices = invoices.map(i =>
            i.id === invoice.id ? { ...i, status: 'paid', paidAt: new Date().toISOString() } : i
        );
        localStorage.setItem('bridgeInvoices', JSON.stringify(updatedInvoices));
        if (onNotification) onNotification(`Invoice ${invoice.invoiceNumber} marked as Paid`, 'success');
        refreshData();
    };

    // Generic router for actions from Card
    const handleAction = (item, action) => {
        switch (action) {
            case 'approve': return handleApproveQuotation(item);
            case 'convertToSO': return handleConvertToSO(item);
            case 'confirm': return handleConfirmSO(item);
            case 'createInvoice': return handleCreateInvoice(item);
            case 'send': return handleSendInvoice(item);
            case 'markPaid': return handleMarkPaid(item);
            default: console.warn('Unknown action', action);
        }
    };

    // --- QUICK ADD QUOTATION ---
    const handleQuickAddQuotation = () => {
        if (!newQuotation.customerName || !newQuotation.itemDescription) {
            if (onNotification) onNotification('Please fill in customer name and item description', 'error');
            return;
        }

        const total = newQuotation.quantity * newQuotation.unitPrice;
        const newQt = {
            id: `QT-${Date.now()}`,
            quotationNumber: `QT-${Date.now()}`,
            customer: {
                name: newQuotation.customerName,
                email: newQuotation.customerEmail
            },
            items: [{
                id: `ITEM-${Date.now()}`,
                description: newQuotation.itemDescription,
                quantity: newQuotation.quantity,
                unitPrice: newQuotation.unitPrice,
                total: total
            }],
            total: total,
            status: 'draft',
            createdAt: new Date().toISOString()
        };

        const updatedQuotations = [...quotations, newQt];
        localStorage.setItem('bridge_quotations', JSON.stringify(updatedQuotations));

        setShowAddDialog(false);
        setNewQuotation({ customerName: '', customerEmail: '', itemDescription: '', quantity: 1, unitPrice: 0 });
        if (onNotification) onNotification(`Quotation ${newQt.quotationNumber} created`, 'success');
        refreshData();
    };

    // --- FILTERING ---
    const draftQuotations = quotations.filter(q => q.status === 'draft' || !q.status);
    const approvedQuotations = quotations.filter(q => q.status === 'approved');
    const activeOrders = salesOrders.filter(s => ['pending_confirmation', 'confirmed', 'fulfilling'].includes(s.status));
    const activeInvoices = invoices.filter(i => ['draft', 'sent', 'overdue'].includes(i.status));

    return (
        <Box sx={BRIDGE_STYLES.PIPELINE_CONTAINER}>
            <PipelineColumn
                title="Draft Quotations"
                items={draftQuotations}
                type="quotation"
                onAction={handleAction}
                onView={(item) => onActionTriggered('view_quotation', item)}
                onDelete={(item) => onActionTriggered('delete_quotation', item)}
                onAdd={() => setShowAddDialog(true)}
                addLabel="+ New Quotation"
            />

            <PipelineColumn
                title="Ready to Order"
                items={approvedQuotations}
                type="quotation"
                onAction={handleAction}
                onView={(item) => onActionTriggered('view_quotation', item)}
            />

            <PipelineColumn
                title="Active Orders"
                items={activeOrders}
                type="salesOrder"
                onAction={handleAction}
                onView={(item) => onActionTriggered('view_so', item)}
            />

            <PipelineColumn
                title="Invoicing"
                items={activeInvoices}
                type="invoice"
                onAction={handleAction}
                onView={(item) => onActionTriggered('view_invoice', item)}
            />

            {/* Quick Add Quotation Dialog */}
            <Dialog open={showAddDialog} onClose={() => setShowAddDialog(false)} maxWidth="sm" fullWidth>
                <DialogTitle sx={{ background: BRIDGE_COLORS.BACKGROUND, fontWeight: 'bold' }}>
                    Quick Add Quotation
                </DialogTitle>
                <DialogContent sx={{ pt: 3 }}>
                    <Grid container spacing={2} sx={{ mt: 1 }}>
                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                label="Customer Name *"
                                value={newQuotation.customerName}
                                onChange={(e) => setNewQuotation({ ...newQuotation, customerName: e.target.value })}
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                label="Customer Email"
                                value={newQuotation.customerEmail}
                                onChange={(e) => setNewQuotation({ ...newQuotation, customerEmail: e.target.value })}
                            />
                        </Grid>
                        <Grid item xs={12}>
                            <TextField
                                fullWidth
                                label="Item Description *"
                                value={newQuotation.itemDescription}
                                onChange={(e) => setNewQuotation({ ...newQuotation, itemDescription: e.target.value })}
                            />
                        </Grid>
                        <Grid item xs={6}>
                            <TextField
                                fullWidth
                                type="number"
                                label="Quantity"
                                value={newQuotation.quantity}
                                onChange={(e) => setNewQuotation({ ...newQuotation, quantity: parseInt(e.target.value) || 1 })}
                            />
                        </Grid>
                        <Grid item xs={6}>
                            <TextField
                                fullWidth
                                type="number"
                                label="Unit Price (Rp)"
                                value={newQuotation.unitPrice}
                                onChange={(e) => setNewQuotation({ ...newQuotation, unitPrice: parseFloat(e.target.value) || 0 })}
                            />
                        </Grid>
                    </Grid>
                </DialogContent>
                <DialogActions sx={{ p: 2 }}>
                    <Button onClick={() => setShowAddDialog(false)}>Cancel</Button>
                    <Button
                        variant="contained"
                        onClick={handleQuickAddQuotation}
                        sx={BRIDGE_STYLES.BUTTON_PRIMARY}
                    >
                        Create Quotation
                    </Button>
                </DialogActions>
            </Dialog>
        </Box>
    );
};

export default PipelineView;
