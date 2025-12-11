import React from 'react';
import {
  Grid,
  TextField,
  Button,
  Card,
  CardContent,
  Typography,
  IconButton,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Box,
  LinearProgress,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Checkbox,
  Divider,
} from '@mui/material';
import CurrencyInput from './CurrencyInput';
import {
  Add as AddIcon,
  Delete as DeleteIcon,
  CheckCircle as CheckCircleIcon,
  RadioButtonUnchecked as UncheckedIcon,
  Description as DocumentIcon,
  Gavel as CustomsIcon,
} from '@mui/icons-material';

/**
 * Shared Cargo Details Form Component
 * Used by Quotation, SalesOrderManagement, and BRidgeQuotationEvent components
 */
const CargoDetailsForm = ({
  cargoItems = [],
  documents = [],
  customsWorkflow = { currentStep: 'preparation', steps: [] },
  onCargoItemsChange,
  onDocumentsChange,
  onCustomsWorkflowChange,
  showCustomsWorkflow = true,
  showDocuments = true
}) => {
  // Cargo Items Management
  const addCargoItem = () => {
    const newItem = {
      id: `cargo_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      description: '',
      hsCode: '',
      quantity: 1,
      unit: 'PCS',
      weight: 0,
      weightUnit: 'KG',
      dimensions: {
        length: 0,
        width: 0,
        height: 0,
        unit: 'CM'
      },
      volume: 0,
      volumeUnit: 'M3',
      packingType: '',
      containerType: '',
      containerNumber: '',
      sealNumber: '',
      value: 0,
      currency: 'IDR'
    };

    onCargoItemsChange([...cargoItems, newItem]);
  };

  const updateCargoItem = (itemId, field, value) => {
    const updatedItems = cargoItems.map(item =>
      item.id === itemId ? { ...item, [field]: value } : item
    );
    onCargoItemsChange(updatedItems);
  };

  const removeCargoItem = (itemId) => {
    const filteredItems = cargoItems.filter(item => item.id !== itemId);
    onCargoItemsChange(filteredItems);
  };

  // Documents Management
  const addDocument = () => {
    const newDocument = {
      id: `doc_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      name: '',
      type: '',
      status: 'pending',
      uploadDate: null,
      expiryDate: null,
      required: true,
      uploadedBy: '',
      notes: ''
    };

    onDocumentsChange([...documents, newDocument]);
  };

  const updateDocument = (docId, field, value) => {
    const updatedDocs = documents.map(doc =>
      doc.id === docId ? { ...doc, [field]: value } : doc
    );
    onDocumentsChange(updatedDocs);
  };

  const removeDocument = (docId) => {
    const filteredDocs = documents.filter(doc => doc.id !== docId);
    onDocumentsChange(filteredDocs);
  };

  // Customs Workflow Management
  const updateCustomsStep = (stepId, completed) => {
    const updatedWorkflow = {
      ...customsWorkflow,
      steps: customsWorkflow.steps.map(step =>
        step.id === stepId ? { ...step, completed, date: completed ? new Date().toISOString() : null } : step
      )
    };
    onCustomsWorkflowChange(updatedWorkflow);
  };

  const getCustomsWorkflowProgress = () => {
    if (!customsWorkflow.steps || customsWorkflow.steps.length === 0) return 0;
    const completedSteps = customsWorkflow.steps.filter(step => step.completed).length;
    return (completedSteps / customsWorkflow.steps.length) * 100;
  };

  const documentTypes = [
    'Invoice',
    'Packing List',
    'Bill of Lading (B/L)',
    'Airway Bill (AWB)',
    'Certificate of Origin',
    'Commercial Invoice',
    'Proforma Invoice',
    'Import Declaration (BC)',
    'Export Declaration (BC)',
    'Insurance Certificate',
    'Inspection Certificate',
    'Phytosanitary Certificate',
    'Health Certificate',
    'Customs Declaration',
    'Import Permit',
    'Export Permit',
    'Other'
  ];

  const containerTypes = [
    '20ft Standard',
    '40ft Standard',
    '40ft High Cube',
    '45ft High Cube',
    'LCL (Less than Container Load)',
    'FCL (Full Container Load)',
    'Open Top',
    'Flat Rack'
  ];

  const units = ['PCS', 'KG', 'TON', 'BOX', 'CTN', 'BAG', 'LTR', 'M3'];
  const weightUnits = ['KG', 'TON', 'LB'];
  const volumeUnits = ['M3', 'CBM', 'FT3'];
  const currencies = ['IDR', 'USD', 'SGD', 'EUR', 'JPY'];

  return (
    <>
      {/* Cargo Items Section */}
      <Grid item xs={12}>
        <Typography variant="h6" gutterBottom sx={{ color: 'primary.main' }}>
          📦 Cargo Items
        </Typography>
      </Grid>

      {cargoItems.map((item, index) => (
        <Grid item xs={12} key={item.id}>
          <Card sx={{ mb: 2 }}>
            <CardContent>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                <Typography variant="subtitle1">
                  Cargo Item {index + 1}
                </Typography>
                <IconButton
                  color="error"
                  onClick={() => removeCargoItem(item.id)}
                  size="small"
                >
                  <DeleteIcon />
                </IconButton>
              </Box>

              <Grid container spacing={2}>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Description"
                    value={item.description || ''}
                    onChange={(e) => updateCargoItem(item.id, 'description', e.target.value)}
                    required
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="HS Code"
                    value={item.hsCode || ''}
                    onChange={(e) => updateCargoItem(item.id, 'hsCode', e.target.value)}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    label="Quantity"
                    type="number"
                    value={item.quantity || 1}
                    onChange={(e) => updateCargoItem(item.id, 'quantity', parseFloat(e.target.value) || 1)}
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <FormControl fullWidth>
                    <InputLabel>Unit</InputLabel>
                    <Select
                      value={item.unit || 'PCS'}
                      onChange={(e) => updateCargoItem(item.id, 'unit', e.target.value)}
                      label="Unit"
                    >
                      {units.map(unit => (
                        <MenuItem key={unit} value={unit}>{unit}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={4}>
                  <Box sx={{ display: 'flex', gap: 1 }}>
                    <FormControl size="small" sx={{ minWidth: 80 }}>
                      <Select
                        value={item.currency || 'IDR'}
                        onChange={(e) => updateCargoItem(item.id, 'currency', e.target.value)}
                      >
                        {currencies.map(curr => (
                          <MenuItem key={curr} value={curr}>{curr}</MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                    <CurrencyInput
                      label="Value"
                      value={item.value || 0}
                      onChange={(val) => updateCargoItem(item.id, 'value', val)}
                      sx={{ flex: 1 }}
                    />
                  </Box>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Weight"
                    type="number"
                    value={item.weight || 0}
                    onChange={(e) => updateCargoItem(item.id, 'weight', parseFloat(e.target.value) || 0)}
                    InputProps={{
                      endAdornment: (
                        <FormControl size="small" sx={{ minWidth: 70 }}>
                          <Select
                            value={item.weightUnit || 'KG'}
                            onChange={(e) => updateCargoItem(item.id, 'weightUnit', e.target.value)}
                          >
                            {weightUnits.map(unit => (
                              <MenuItem key={unit} value={unit}>{unit}</MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                      )
                    }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Volume"
                    type="number"
                    value={item.volume || 0}
                    onChange={(e) => updateCargoItem(item.id, 'volume', parseFloat(e.target.value) || 0)}
                    InputProps={{
                      endAdornment: (
                        <FormControl size="small" sx={{ minWidth: 70 }}>
                          <Select
                            value={item.volumeUnit || 'M3'}
                            onChange={(e) => updateCargoItem(item.id, 'volumeUnit', e.target.value)}
                          >
                            {volumeUnits.map(unit => (
                              <MenuItem key={unit} value={unit}>{unit}</MenuItem>
                            ))}
                          </Select>
                        </FormControl>
                      )
                    }}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Packing Type"
                    value={item.packingType || ''}
                    onChange={(e) => updateCargoItem(item.id, 'packingType', e.target.value)}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth>
                    <InputLabel>Container Type</InputLabel>
                    <Select
                      value={item.containerType || ''}
                      onChange={(e) => updateCargoItem(item.id, 'containerType', e.target.value)}
                      label="Container Type"
                    >
                      <MenuItem value=""><em>None</em></MenuItem>
                      {containerTypes.map(type => (
                        <MenuItem key={type} value={type}>{type}</MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Container Number"
                    value={item.containerNumber || ''}
                    onChange={(e) => updateCargoItem(item.id, 'containerNumber', e.target.value)}
                  />
                </Grid>
                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Seal Number"
                    value={item.sealNumber || ''}
                    onChange={(e) => updateCargoItem(item.id, 'sealNumber', e.target.value)}
                  />
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      ))}

      <Grid item xs={12}>
        <Button
          variant="outlined"
          startIcon={<AddIcon />}
          onClick={addCargoItem}
          fullWidth
        >
          Add Cargo Item
        </Button>
      </Grid>

      {/* Documents Section */}
      {showDocuments && (
        <>
          <Grid item xs={12}>
            <Typography variant="h6" gutterBottom sx={{ color: 'primary.main', mt: 3 }}>
              📄 Documents Management
            </Typography>
          </Grid>

          {documents.map((doc, index) => (
            <Grid item xs={12} key={doc.id}>
              <Card sx={{ mb: 2 }}>
                <CardContent>
                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
                    <Typography variant="subtitle1">
                      Document {index + 1}
                    </Typography>
                    <Box display="flex" gap={1}>
                      <Chip
                        label={doc.status}
                        color={
                          doc.status === 'verified' ? 'success' :
                            doc.status === 'uploaded' ? 'primary' :
                              doc.status === 'rejected' ? 'error' : 'default'
                        }
                        size="small"
                      />
                      <IconButton
                        color="error"
                        onClick={() => removeDocument(doc.id)}
                        size="small"
                      >
                        <DeleteIcon />
                      </IconButton>
                    </Box>
                  </Box>

                  <Grid container spacing={2}>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="Document Name"
                        value={doc.name || ''}
                        onChange={(e) => updateDocument(doc.id, 'name', e.target.value)}
                        required
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <FormControl fullWidth>
                        <InputLabel>Document Type</InputLabel>
                        <Select
                          value={doc.type || ''}
                          onChange={(e) => updateDocument(doc.id, 'type', e.target.value)}
                          label="Document Type"
                        >
                          {documentTypes.map(type => (
                            <MenuItem key={type} value={type}>{type}</MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="Uploaded By"
                        value={doc.uploadedBy || ''}
                        onChange={(e) => updateDocument(doc.id, 'uploadedBy', e.target.value)}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6}>
                      <TextField
                        fullWidth
                        label="Expiry Date"
                        type="date"
                        value={doc.expiryDate ? doc.expiryDate.split('T')[0] : ''}
                        onChange={(e) => updateDocument(doc.id, 'expiryDate', e.target.value ? new Date(e.target.value).toISOString() : null)}
                        InputLabelProps={{ shrink: true }}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <TextField
                        fullWidth
                        label="Notes"
                        multiline
                        rows={2}
                        value={doc.notes || ''}
                        onChange={(e) => updateDocument(doc.id, 'notes', e.target.value)}
                      />
                    </Grid>
                    <Grid item xs={12}>
                      <Box display="flex" alignItems="center" gap={2}>
                        <Checkbox
                          checked={doc.required}
                          onChange={(e) => updateDocument(doc.id, 'required', e.target.checked)}
                        />
                        <Typography variant="body2">Required Document</Typography>
                      </Box>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          ))}

          <Grid item xs={12}>
            <Button
              variant="outlined"
              startIcon={<AddIcon />}
              onClick={addDocument}
              fullWidth
            >
              Add Document
            </Button>
          </Grid>
        </>
      )}

      {/* Customs Workflow Section */}
      {showCustomsWorkflow && customsWorkflow.steps && customsWorkflow.steps.length > 0 && (
        <>
          <Grid item xs={12}>
            <Typography variant="h6" gutterBottom sx={{ color: 'primary.main', mt: 3 }}>
              ⚖️ Customs Workflow
            </Typography>
          </Grid>

          <Grid item xs={12}>
            <Card sx={{ bgcolor: 'primary.main', color: 'white' }}>
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  Workflow Progress: {Math.round(getCustomsWorkflowProgress())}%
                </Typography>
                <LinearProgress
                  variant="determinate"
                  value={getCustomsWorkflowProgress()}
                  sx={{ mb: 2, bgcolor: 'rgba(255,255,255,0.2)' }}
                />
                <Typography variant="body2" sx={{ opacity: 0.8 }}>
                  Current Step: {customsWorkflow.steps.find(step => !step.completed)?.name || 'Completed'}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12}>
            <List>
              {customsWorkflow.steps.map((step, index) => (
                <ListItem key={step.id}>
                  <ListItemIcon>
                    <Checkbox
                      checked={step.completed}
                      onChange={(e) => updateCustomsStep(step.id, e.target.checked)}
                      color="primary"
                    />
                  </ListItemIcon>
                  <ListItemText
                    primary={
                      <Box display="flex" alignItems="center" gap={2}>
                        <Typography variant="subtitle1" sx={{ fontWeight: 'bold' }}>
                          {step.name}
                        </Typography>
                        <Chip
                          label={step.completed ? 'Completed' : 'Pending'}
                          color={step.completed ? 'success' : 'default'}
                          size="small"
                        />
                      </Box>
                    }
                    secondary={
                      step.date && (
                        <Typography variant="caption" color="textSecondary">
                          Completed on: {new Date(step.date).toLocaleDateString()}
                        </Typography>
                      )
                    }
                  />
                </ListItem>
              ))}
            </List>
          </Grid>
        </>
      )}
    </>
  );
};

export default CargoDetailsForm;