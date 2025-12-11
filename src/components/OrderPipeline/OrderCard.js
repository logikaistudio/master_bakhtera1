import React from 'react';
import { Card, CardContent, Typography, Box, Button, Chip, IconButton, Tooltip } from '@mui/material';
import {
    ArrowForward as MoveNextIcon,
    Visibility as ViewIcon,
    Edit as EditIcon,
    CheckCircle as ConfirmIcon,
    Receipt as InvoiceIcon,
    AttachMoney as PaidIcon,
    Delete as DeleteIcon
} from '@mui/icons-material';
import { BRIDGE_STYLES, BRIDGE_COLORS } from '../../styles/bridgeStyles';

const OrderCard = ({ item, type, onAction, onView, onDelete }) => {
    const getStatusColor = (status) => {
        switch (status) {
            case 'approved': case 'confirmed': case 'paid': return 'success';
            case 'sent': case 'fulfilling': return 'info';
            case 'overdue': case 'rejected': return 'error';
            default: return 'default';
        }
    };

    const formatCurrency = (amount) => {
        return `Rp ${(amount || 0).toLocaleString('id-ID')}`;
    };

    const getPrimaryAction = () => {
        if (type === 'quotation') {
            if (item.status === 'draft') return { label: 'Approve', icon: <ConfirmIcon />, action: 'approve' };
            if (item.status === 'approved') return { label: 'To SO', icon: <MoveNextIcon />, action: 'convertToSO' };
        }
        if (type === 'salesOrder') {
            if (item.status === 'pending_confirmation') return { label: 'Confirm', icon: <ConfirmIcon />, action: 'confirm' };
            if (item.status === 'confirmed') return { label: 'To Invoice', icon: <InvoiceIcon />, action: 'createInvoice' };
        }
        if (type === 'invoice') {
            if (item.status === 'sent') return { label: 'Mark Paid', icon: <PaidIcon />, action: 'markPaid' };
            if (item.status === 'draft') return { label: 'Send', icon: <MoveNextIcon />, action: 'send' };
        }
        return null;
    };

    const primaryAction = getPrimaryAction();

    return (
        <Card sx={BRIDGE_STYLES.ORDER_CARD}>
            <CardContent sx={{ p: '0 !important' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', mb: 1 }}>
                    <Typography variant="caption" fontWeight="bold" color="primary.main">
                        {item.quotationNumber || item.id || item.invoiceNumber}
                    </Typography>
                    <Box>
                        {onDelete && (
                            <Tooltip title="Delete">
                                <IconButton size="small" color="error" onClick={(e) => { e.stopPropagation(); onDelete(item); }} sx={{ p: 0.5 }}>
                                    <DeleteIcon fontSize="small" />
                                </IconButton>
                            </Tooltip>
                        )}
                        <Tooltip title="View Details">
                            <IconButton size="small" onClick={(e) => { e.stopPropagation(); onView(item); }} sx={{ p: 0.5 }}>
                                <ViewIcon fontSize="small" />
                            </IconButton>
                        </Tooltip>
                    </Box>
                </Box>

                <Typography variant="subtitle2" fontWeight="bold" gutterBottom noWrap>
                    {item.customer?.name || 'Unknown Customer'}
                </Typography>

                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
                    <Typography variant="body2" color="text.secondary">
                        {item.total ? formatCurrency(item.total) : '-'}
                    </Typography>
                    <Chip
                        label={item.status}
                        size="small"
                        color={getStatusColor(item.status)}
                        sx={{ height: 20, fontSize: '0.7rem', textTransform: 'capitalize' }}
                    />
                </Box>

                {primaryAction && (
                    <Button
                        fullWidth
                        variant="contained"
                        size="small"
                        startIcon={primaryAction.icon}
                        onClick={(e) => { e.stopPropagation(); onAction(item, primaryAction.action); }}
                        sx={{
                            ...BRIDGE_STYLES.BUTTON_PRIMARY,
                            fontSize: '0.75rem',
                            py: 0.5,
                            background: primaryAction.action === 'approve' || primaryAction.action === 'confirm' || primaryAction.action === 'markPaid'
                                ? BRIDGE_COLORS.GRADIENT_SUCCESS
                                : BRIDGE_COLORS.GRADIENT_PRIMARY
                        }}
                    >
                        {primaryAction.label}
                    </Button>
                )}
            </CardContent>
        </Card>
    );
};

export default OrderCard;
