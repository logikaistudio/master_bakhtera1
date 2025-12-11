import React, { useState, useEffect } from 'react';
import { TextField, InputAdornment } from '@mui/material';

/**
 * CurrencyInput - A TextField that formats numbers as Indonesian currency while typing
 * Displays: Rp 1.234.567
 * Returns: numeric value (1234567)
 */
const CurrencyInput = ({
    value,
    onChange,
    label,
    fullWidth = true,
    disabled = false,
    required = false,
    size = 'medium',
    sx = {},
    ...props
}) => {
    // Format number to Indonesian format (1.234.567)
    const formatToDisplay = (num) => {
        if (num === '' || num === null || num === undefined) return '';
        const numValue = typeof num === 'string' ? num.replace(/\D/g, '') : String(num);
        if (!numValue) return '';
        return Number(numValue).toLocaleString('id-ID');
    };

    // Parse display string back to number
    const parseToNumber = (displayStr) => {
        if (!displayStr) return 0;
        return Number(displayStr.replace(/\./g, '')) || 0;
    };

    const [displayValue, setDisplayValue] = useState(formatToDisplay(value));

    // Sync with external value changes
    useEffect(() => {
        setDisplayValue(formatToDisplay(value));
    }, [value]);

    const handleChange = (e) => {
        const inputValue = e.target.value;

        // Remove all non-digit characters except dots
        const digitsOnly = inputValue.replace(/\D/g, '');

        // Format with dots
        const formatted = digitsOnly ? Number(digitsOnly).toLocaleString('id-ID') : '';
        setDisplayValue(formatted);

        // Call onChange with the numeric value
        if (onChange) {
            onChange(parseToNumber(digitsOnly));
        }
    };

    return (
        <TextField
            label={label}
            value={displayValue}
            onChange={handleChange}
            fullWidth={fullWidth}
            disabled={disabled}
            required={required}
            size={size}
            sx={sx}
            InputProps={{
                startAdornment: <InputAdornment position="start">Rp</InputAdornment>,
            }}
            {...props}
        />
    );
};

export default CurrencyInput;
