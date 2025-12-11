import React from 'react';
import {
  Grid,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Autocomplete,
  Typography,
  Box,
} from '@mui/material';

// Modern input styling - clean without harsh borders
const inputSx = {
  '& .MuiOutlinedInput-root': {
    borderRadius: 1.5,
    bgcolor: 'rgba(0,0,0,0.02)',
    transition: 'all 0.2s ease',
    '& fieldset': {
      borderColor: 'transparent',
    },
    '&:hover': {
      bgcolor: 'rgba(0,0,0,0.04)',
      '& fieldset': {
        borderColor: 'rgba(25, 118, 210, 0.3)',
      }
    },
    '&.Mui-focused': {
      bgcolor: 'white',
      boxShadow: '0 0 0 2px rgba(25, 118, 210, 0.15)',
      '& fieldset': {
        borderColor: '#1976d2',
        borderWidth: 1,
      }
    }
  },
  '& .MuiInputLabel-root': {
    fontSize: '0.75rem',
  },
  '& .MuiOutlinedInput-input': {
    fontSize: '0.8rem',
    py: 0.75,
  }
};

// Section header styling
const sectionHeaderSx = {
  display: 'flex',
  alignItems: 'center',
  gap: 1,
  mb: 1.5,
  mt: 2,
  '&:first-of-type': { mt: 0 }
};

const sectionTitleSx = {
  fontSize: '0.75rem',
  fontWeight: 600,
  color: '#1976d2',
  textTransform: 'uppercase',
  letterSpacing: '0.5px'
};

/**
 * Shared Entity Basic Info Form Component
 * Used by Customer and Vendor management components
 */
const EntityBasicInfoForm = ({
  formData,
  onChange,
  entityType = 'Entity', // 'Customer' or 'Vendor'
  showAdditionalFields = true
}) => {
  const handleFieldChange = (field) => (event) => {
    const value = event.target.value;
    onChange({ ...formData, [field]: value });
  };

  const handleAutocompleteChange = (field) => (event, newValue) => {
    onChange({ ...formData, [field]: newValue || '' });
  };

  const industryOptions = [
    'Import/Export',
    'Consumer Goods',
    'Food & Beverage',
    'Technology',
    'Fashion & Apparel',
    'Manufacturing',
    'Retail',
    'Automotive',
    'Pharmaceutical',
    'Warehousing',
    'Shipping & Logistics',
    'Aviation & Cargo',
    'Transportation',
    'Customs & Trade',
    'Other'
  ];

  const businessTypeOptions = [
    'Trading Company',
    'Retail Chain',
    'Food Distributor',
    'Technology Solutions',
    'Fashion Retailer',
    'Manufacturing Company',
    'Wholesaler',
    'E-commerce',
    'Shipping Company',
    'Air Cargo',
    'Trucking Company',
    'Warehousing & Distribution',
    'Customs Broker',
    'Other'
  ];

  return (
    <Box sx={{ width: '100%' }}>
      {/* Basic Information Section */}
      <Box sx={sectionHeaderSx}>
        <Typography sx={sectionTitleSx}>📋 Basic Information</Typography>
      </Box>
      <Grid container spacing={1.5}>
        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            size="small"
            label="Company Name"
            value={formData.companyName || ''}
            onChange={handleFieldChange('companyName')}
            required
            sx={inputSx}
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            size="small"
            label="Legal Name"
            value={formData.legalName || ''}
            onChange={handleFieldChange('legalName')}
            sx={inputSx}
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            size="small"
            label="Primary Contact Person"
            value={formData.contactPerson || ''}
            onChange={handleFieldChange('contactPerson')}
            required
            sx={inputSx}
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <TextField
            fullWidth
            size="small"
            label="Secondary Contact"
            value={formData.secondaryContact || ''}
            onChange={handleFieldChange('secondaryContact')}
            sx={inputSx}
          />
        </Grid>
        <Grid item xs={6} sm={4}>
          <TextField
            fullWidth
            size="small"
            label="Email"
            type="email"
            value={formData.email || ''}
            onChange={handleFieldChange('email')}
            required
            sx={inputSx}
          />
        </Grid>
        <Grid item xs={6} sm={2}>
          <TextField
            fullWidth
            size="small"
            label="Phone"
            value={formData.phone || ''}
            onChange={handleFieldChange('phone')}
            sx={inputSx}
          />
        </Grid>
        <Grid item xs={6} sm={2}>
          <TextField
            fullWidth
            size="small"
            label="Mobile"
            value={formData.mobile || ''}
            onChange={handleFieldChange('mobile')}
            sx={inputSx}
          />
        </Grid>
        <Grid item xs={6} sm={4}>
          <TextField
            fullWidth
            size="small"
            label="Website"
            value={formData.website || ''}
            onChange={handleFieldChange('website')}
            sx={inputSx}
          />
        </Grid>
      </Grid>

      {/* Address & Location Section */}
      <Box sx={sectionHeaderSx}>
        <Typography sx={sectionTitleSx}>📍 Address & Location</Typography>
      </Box>
      <Grid container spacing={1.5}>
        <Grid item xs={12}>
          <TextField
            fullWidth
            size="small"
            label="Business Address"
            value={formData.businessAddress || ''}
            onChange={handleFieldChange('businessAddress')}
            sx={inputSx}
          />
        </Grid>
        <Grid item xs={4}>
          <TextField
            fullWidth
            size="small"
            label="City"
            value={formData.city || ''}
            onChange={handleFieldChange('city')}
            sx={inputSx}
          />
        </Grid>
        <Grid item xs={4}>
          <TextField
            fullWidth
            size="small"
            label="State/Province"
            value={formData.state || ''}
            onChange={handleFieldChange('state')}
            sx={inputSx}
          />
        </Grid>
        <Grid item xs={4}>
          <TextField
            fullWidth
            size="small"
            label="Postal Code"
            value={formData.postalCode || ''}
            onChange={handleFieldChange('postalCode')}
            sx={inputSx}
          />
        </Grid>
      </Grid>

      {/* Business Details Section */}
      <Box sx={sectionHeaderSx}>
        <Typography sx={sectionTitleSx}>🏢 Business Details</Typography>
      </Box>
      <Grid container spacing={1.5}>
        <Grid item xs={12} sm={6}>
          <Autocomplete
            fullWidth
            freeSolo
            size="small"
            options={industryOptions}
            value={formData.industry || ''}
            onChange={(event, newValue) => {
              onChange({ ...formData, industry: newValue || '' });
            }}
            onInputChange={(event, inputValue) => {
              onChange({ ...formData, industry: inputValue });
            }}
            renderInput={(params) => (
              <TextField
                {...params}
                label="Industry"
                placeholder="Select or type"
                sx={inputSx}
              />
            )}
            noOptionsText="Type to add new"
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <Autocomplete
            fullWidth
            freeSolo
            size="small"
            options={businessTypeOptions}
            value={formData.businessType || ''}
            onChange={(event, newValue) => {
              onChange({ ...formData, businessType: newValue || '' });
            }}
            onInputChange={(event, inputValue) => {
              onChange({ ...formData, businessType: inputValue });
            }}
            renderInput={(params) => (
              <TextField
                {...params}
                label="Business Type"
                placeholder="Select or type"
                sx={inputSx}
              />
            )}
            noOptionsText="Type to add new"
          />
        </Grid>
        <Grid item xs={6} sm={3}>
          <TextField
            fullWidth
            size="small"
            label="Tax ID (NPWP)"
            value={formData.taxId || ''}
            onChange={handleFieldChange('taxId')}
            sx={inputSx}
          />
        </Grid>
        <Grid item xs={6} sm={3}>
          <TextField
            fullWidth
            size="small"
            label="Business Registration"
            value={formData.businessRegistration || ''}
            onChange={handleFieldChange('businessRegistration')}
            sx={inputSx}
          />
        </Grid>

        {/* Additional fields specific to entity type */}
        {showAdditionalFields && entityType === 'Customer' && (
          <>
            <Grid item xs={6} sm={3}>
              <TextField
                fullWidth
                size="small"
                label="Year Established"
                value={formData.yearEstablished || ''}
                onChange={handleFieldChange('yearEstablished')}
                sx={inputSx}
              />
            </Grid>
            <Grid item xs={6} sm={3}>
              <TextField
                fullWidth
                size="small"
                label="Employee Count"
                value={formData.employeeCount || ''}
                onChange={handleFieldChange('employeeCount')}
                sx={inputSx}
              />
            </Grid>
          </>
        )}

        {showAdditionalFields && entityType === 'Vendor' && (
          <>
            <Grid item xs={6} sm={3}>
              <TextField
                fullWidth
                size="small"
                label="License Number"
                value={formData.licenseNumber || ''}
                onChange={handleFieldChange('licenseNumber')}
                sx={inputSx}
              />
            </Grid>
            <Grid item xs={6} sm={3}>
              <TextField
                fullWidth
                size="small"
                label="Year Established"
                value={formData.yearEstablished || ''}
                onChange={handleFieldChange('yearEstablished')}
                sx={inputSx}
              />
            </Grid>
          </>
        )}
      </Grid>
    </Box>
  );
};

export default EntityBasicInfoForm;