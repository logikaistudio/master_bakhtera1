import React from 'react';
import { Box, Typography, Paper, Button } from '@mui/material';
import { Add as AddIcon } from '@mui/icons-material';
import { BRIDGE_STYLES, BRIDGE_COLORS } from '../../styles/bridgeStyles';
import OrderCard from './OrderCard';

const PipelineColumn = ({ title, items, type, onAction, onView, onDelete, count, onAdd, addLabel }) => {
    return (
        <Paper sx={BRIDGE_STYLES.PIPELINE_COLUMN}>
            <Box sx={BRIDGE_STYLES.PIPELINE_COLUMN_HEADER}>
                <Typography variant="subtitle1" fontWeight="bold" color={BRIDGE_COLORS.PRIMARY}>
                    {title}
                </Typography>
                <Typography
                    variant="caption"
                    sx={{
                        background: 'rgba(0,0,0,0.05)',
                        px: 1.5,
                        py: 0.5,
                        borderRadius: '12px',
                        fontWeight: 'bold'
                    }}
                >
                    {count || items.length}
                </Typography>
            </Box>

            <Box sx={{ flexGrow: 1, overflowY: 'auto', pr: 1 }}>
                {items.map((item) => (
                    <OrderCard
                        key={item.id}
                        item={item}
                        type={type}
                        onAction={onAction}
                        onView={onView}
                        onDelete={onDelete}
                    />
                ))}
                {items.length === 0 && (
                    <Box sx={{ p: 4, textAlign: 'center', opacity: 0.5 }}>
                        <Typography variant="body2">No items</Typography>
                    </Box>
                )}
            </Box>

            {/* Add Button for first column (Quotations) */}
            {onAdd && (
                <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<AddIcon />}
                    onClick={onAdd}
                    sx={{
                        mt: 2,
                        borderStyle: 'dashed',
                        borderRadius: '12px',
                        py: 1.5,
                        color: BRIDGE_COLORS.PRIMARY,
                        borderColor: BRIDGE_COLORS.ACCENT,
                        '&:hover': {
                            borderColor: BRIDGE_COLORS.PRIMARY,
                            background: 'rgba(0,0,0,0.02)'
                        }
                    }}
                >
                    {addLabel || '+ New'}
                </Button>
            )}
        </Paper>
    );
};

export default PipelineColumn;
