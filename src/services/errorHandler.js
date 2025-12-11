// Basic error handling utilities (replacement for deleted complex errorHandler)
import React, { useState } from 'react';

export const FIELD_STATES = {
  IDLE: 'idle',
  VALIDATING: 'validating',
  VALID: 'valid',
  INVALID: 'invalid'
};

export const getFieldStateColor = (state) => {
  switch (state) {
    case FIELD_STATES.VALID: return 'success';
    case FIELD_STATES.INVALID: return 'error';
    case FIELD_STATES.VALIDATING: return 'warning';
    default: return 'primary';
  }
};

export const getFieldStateIcon = (state) => {
  switch (state) {
    case FIELD_STATES.VALID: return '✓';
    case FIELD_STATES.INVALID: return '⚠';
    case FIELD_STATES.VALIDATING: return '⟳';
    default: return '';
  }
};

// Error handling functions
export const handleError = (error, context = '') => {
  console.error(`Error${context ? ` in ${context}` : ''}:`, error);
  return error.message || 'An unexpected error occurred';
};

// Toast notification functions
export const showSuccessToast = (message, duration = 4000) => {
  console.log('✅ Success:', message);
  // In a real app, this would show a success toast notification
  return { type: 'success', message, duration };
};

export const showErrorToast = (message, duration = 4000) => {
  console.error('❌ Error:', message);
  // In a real app, this would show an error toast notification
  return { type: 'error', message, duration };
};

export const extendedValidationPatterns = {
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  indonesianPhone: /^(?:\+?62|0)[8-9][0-9]{7,11}$/,
  indonesianTaxId: /^\d{2}\.\d{3}\.\d{3}\.\d{1}-\d{3}\.\d{3}$/,
  hsCode: /^\d{4,10}(\.\d{1,2})*$/,
  awbNumber: /^[0-9]{3}-[0-9]{8}$/,
  blNumber: /^[A-Z]{3}[0-9]{7}$/,
  postalCode: /^\d{5}$/,
  currency: /^[A-Z]{3}$/,
  percentage: /^(100(\.0{1,2})?|[1-9]?\d(\.\d{1,2})?)%?$/,
  positiveNumber: /^\d*\.?\d+$/,
  alphanumeric: /^[a-zA-Z0-9]+$/
};

export const freightValidationRules = {
  cargoValue: {
    min: 0,
    max: 1000000000,
    message: 'Cargo value must be between 0 and 1,000,000,000'
  },
  weight: {
    min: 0,
    max: 50000,
    message: 'Weight must be between 0 and 50,000 kg'
  },
  volume: {
    min: 0,
    max: 1000,
    message: 'Volume must be between 0 and 1,000 m³'
  },
  quantity: {
    min: 1,
    max: 100000,
    message: 'Quantity must be between 1 and 100,000'
  }
};

export const customerValidationRules = {
  companyName: {
    required: true,
    minLength: 2,
    maxLength: 100,
    message: 'Company name must be between 2 and 100 characters'
  },
  email: {
    required: true,
    pattern: extendedValidationPatterns.email,
    patternMessage: 'Please enter a valid email address'
  },
  phone: {
    required: true,
    pattern: extendedValidationPatterns.indonesianPhone,
    patternMessage: 'Please enter a valid Indonesian phone number'
  },
  taxId: {
    pattern: extendedValidationPatterns.indonesianTaxId,
    patternMessage: 'Please enter a valid Indonesian tax ID (NPWP) format'
  }
};

export const vendorValidationRules = {
  companyName: {
    required: true,
    minLength: 2,
    maxLength: 100,
    message: 'Company name must be between 2 and 100 characters'
  },
  email: {
    required: true,
    pattern: extendedValidationPatterns.email,
    patternMessage: 'Please enter a valid email address'
  },
  phone: {
    required: true,
    pattern: extendedValidationPatterns.indonesianPhone,
    patternMessage: 'Please enter a valid Indonesian phone number'
  },
  licenseNumber: {
    required: true,
    minLength: 5,
    maxLength: 50,
    message: 'License number must be between 5 and 50 characters'
  }
};

// Simple form validation hook
export const useFormValidation = (initialValues, rules) => {
  const [values, setValues] = React.useState(initialValues || {});
  const [errors, setErrors] = React.useState({});
  const [fieldStates, setFieldStates] = React.useState({});
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  const validateField = (name, value) => {
    const rule = rules[name];
    if (!rule) return true;

    if (rule.required && !value) {
      return rule.patternMessage || 'This field is required';
    }

    if (rule.pattern && !rule.pattern.test(value)) {
      return rule.patternMessage || 'Invalid format';
    }

    if (rule.custom) {
      const customResult = rule.custom(value);
      if (customResult !== true) {
        return customResult;
      }
    }

    return true;
  };

  const handleFieldChange = (name, value) => {
    setValues(prev => ({ ...prev, [name]: value }));
    setFieldStates(prev => ({ ...prev, [name]: FIELD_STATES.VALIDATING }));

    const validation = validateField(name, value);
    if (validation === true) {
      setErrors(prev => ({ ...prev, [name]: null }));
      setFieldStates(prev => ({ ...prev, [name]: FIELD_STATES.VALID }));
    } else {
      setErrors(prev => ({ ...prev, [name]: validation }));
      setFieldStates(prev => ({ ...prev, [name]: FIELD_STATES.INVALID }));
    }
  };

  const handleSubmit = async (onSubmit) => {
    setIsSubmitting(true);
    try {
      const formErrors = {};
      Object.keys(rules).forEach(name => {
        const validation = validateField(name, values[name]);
        if (validation !== true) {
          formErrors[name] = validation;
        }
      });

      if (Object.keys(formErrors).length > 0) {
        setErrors(formErrors);
        Object.keys(formErrors).forEach(name => {
          setFieldStates(prev => ({ ...prev, [name]: FIELD_STATES.INVALID }));
        });
        return { success: false, errors: formErrors };
      }

      const result = await onSubmit(values);
      return { success: true, data: result };
    } finally {
      setIsSubmitting(false);
    }
  };

  const reset = () => {
    setValues(initialValues || {});
    setErrors({});
    setFieldStates({});
    setIsSubmitting(false);
  };

  const getFieldProps = (name) => ({
    name,
    value: values[name] || '',
    onChange: (e) => handleFieldChange(name, e.target.value),
    onBlur: () => handleFieldBlur(name),
    error: !!errors[name],
    helperText: errors[name]
  });

  const handleFieldBlur = (name) => {
    // Optional: Add blur handling logic here if needed
    console.log(`Field ${name} blurred`);
  };

  return {
    values,
    errors,
    fieldStates,
    isSubmitting,
    handleFieldChange,
    handleFieldBlur,
    handleSubmit,
    reset,
    setValues,
    getFieldProps
  };
};