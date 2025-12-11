import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Grid,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Snackbar,
  Alert,
  Card,
  CardContent,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Fab,
  Tooltip,
  Autocomplete,
  Switch,
  FormControlLabel,
  Checkbox,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Visibility as VisibilityIcon,
  Upload as UploadIcon,
  PictureAsPdf as PdfIcon,
  Image as ImageIcon,
  Description as DocumentIcon,
  Settings as SettingsIcon,
  Sync as SyncIcon,
  Search as SearchIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
import { InputAdornment } from '@mui/material';

import dataSyncService from '../services/dataSync';
import vendorService from '../services/vendorService';
import BridgeStatCard from './BridgeStatCard';
import warehouseInventoryAutoTrigger from '../services/warehouseInventoryAutoTrigger';

// PDF Generation
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';

// BC Categories for Indonesia Customs
const BC_CATEGORIES = [
  { value: 'BC 2.3', label: '🏭 BC 2.3 - Import dari Luar Negeri' },
  { value: 'BC 2.5', label: '💰 BC 2.5 - Penjualan Lokal' },
  { value: 'BC 2.7', label: '🔄 BC 2.7 - Transfer antar TPPh' },
  { value: 'BC 3.0', label: '↩️ BC 3.0 - Re-export' }
];

// Indonesian Cities
const INDONESIAN_CITIES = [
  { value: 'Jakarta', label: 'Jakarta' },
  { value: 'Surabaya', label: 'Surabaya' },
  { value: 'Bandung', label: 'Bandung' },
  { value: 'Medan', label: 'Medan' },
  { value: 'Semarang', label: 'Semarang' },
  { value: 'Makassar', label: 'Makassar' },
  { value: 'Palembang', label: 'Palembang' },
  { value: 'Denpasar', label: 'Denpasar' },
  { value: 'Manado', label: 'Manado' },
  { value: 'Balikpapan', label: 'Balikpapan' },
  { value: 'Pekanbaru', label: 'Pekanbaru' },
  { value: 'Bandar Lampung', label: 'Bandar Lampung' }
];

// Countries
const COUNTRIES = [
  { value: 'Singapore', label: '🇸🇬 Singapore' },
  { value: 'Malaysia', label: '🇲🇾 Malaysia' },
  { value: 'Thailand', label: '🇹🇭 Thailand' },
  { value: 'Vietnam', label: '🇻🇳 Vietnam' },
  { value: 'Philippines', label: '🇵🇭 Philippines' },
  { value: 'China', label: '🇨🇳 China' },
  { value: 'Japan', label: '🇯🇵 Japan' },
  { value: 'South Korea', label: '🇰🇷 South Korea' },
  { value: 'India', label: '🇮🇳 India' },
  { value: 'Australia', label: '🇦🇺 Australia' },
  { value: 'United States', label: '🇺🇸 United States' },
  { value: 'Germany', label: '🇩🇪 Germany' },
  { value: 'Netherlands', label: '🇳🇱 Netherlands' }
];

// Local storage key for user-added locations
const LOCATIONS_KEY = 'warehouseLocations';

// Sync locations with server when available. We still keep localStorage as fallback.
import { fetchLocations, createLocation } from '../services/kepabeananService';

const loadSavedLocations = () => {
  try {
    const raw = localStorage.getItem(LOCATIONS_KEY);
    if (!raw) return { countries: [], cities: [] };
    const parsed = JSON.parse(raw);
    return {
      countries: Array.isArray(parsed.countries) ? parsed.countries : [],
      cities: Array.isArray(parsed.cities) ? parsed.cities : []
    };
  } catch (e) {
    return { countries: [], cities: [] };
  }
};

const saveLocationToStore = (type, option) => {
  // option should be { value, label }
  const data = loadSavedLocations();
  if (type === 'country') {
    if (!data.countries.find(c => c.value === option.value)) {
      data.countries.push(option);
    }
  } else {
    if (!data.cities.find(c => c.value === option.value)) {
      data.cities.push(option);
    }
  }
  // persist locally
  try { localStorage.setItem(LOCATIONS_KEY, JSON.stringify(data)); } catch (e) { /* ignore */ }

  // also persist to server (best-effort)
  (async () => {
    try {
      await createLocation({ type: type === 'country' ? 'country' : 'city', value: option.value, label: option.label });
    } catch (e) {
      console.warn('Failed to persist location to server', e);
    }
  })();
};

// Get location options based on BC type
const getLocationOptions = (bcType, isOrigin = true) => {
  const saved = loadSavedLocations();
  const needCountries = bcType === 'BC 2.3' || bcType === 'BC 3.0';

  if (needCountries) {
    // merge defaults with saved countries (saved items are objects {value,label})
    const merged = [...COUNTRIES];
    saved.countries.forEach((c) => {
      if (!merged.find(m => m.value === c.value)) merged.push(c);
    });
    return merged;
  }

  // Indonesian cities by default
  const mergedCities = [...INDONESIAN_CITIES];
  saved.cities.forEach((c) => {
    if (!mergedCities.find(m => m.value === c.value)) mergedCities.push(c);
  });
  return mergedCities;
};

// Get location label based on BC type
const getLocationLabel = (bcType, isOrigin = true) => {
  const prefix = isOrigin ? 'Lokasi Asal' : 'Lokasi Tujuan';

  switch (bcType) {
    case 'BC 2.3': // Import from abroad
      return `${prefix} (Negara)`;
    case 'BC 2.5': // Local sales
      return `${prefix} (Kota Indonesia)`;
    case 'BC 2.7': // Transfer between TPPA
      return `${prefix} (Kota Indonesia)`;
    case 'BC 3.0': // Re-export
      return `${prefix} (Negara)`;
    default:
      return prefix;
  }
};

// Status options
const STATUS_OPTIONS = [
  { value: 'Proses BC', label: 'Proses BC' },
  { value: 'Inventory/Warehouse', label: 'Inventory/Warehouse' },
  { value: 'Exit', label: 'Exit' }
];

// Satuan options
const SATUAN_OPTIONS = [
  { value: 'set', label: 'Set' },
  { value: 'lot', label: 'Lot' },
  { value: 'pack', label: 'Pack' },
  { value: 'mtr', label: 'Meter' }
];

// Data service
const warehouseService = {
  getAll: () => {
    const data = localStorage.getItem('warehouseData');
    if (data) {
      try {
        const parsed = JSON.parse(data);
        // Ensure consignments array exists
        if (!parsed.consignments) {
          parsed.consignments = [];
        }
        return parsed;
      } catch (e) {
        console.warn('Invalid warehouse data in localStorage, resetting');
        return { consignments: [] };
      }
    } else {
      // Return empty data structure - no sample data
      return { consignments: [] };
    }
  },

  save: (data) => {
    // Ensure data structure is valid
    const validData = {
      consignments: Array.isArray(data.consignments) ? data.consignments : []
    };
    localStorage.setItem('warehouseData', JSON.stringify(validData));
  },

  clear: () => {
    localStorage.removeItem('warehouseData');
    return { consignments: [] };
  },

  create: (consignment) => {
    const data = warehouseService.getAll();

    // Ensure consignments array exists
    if (!data.consignments) {
      data.consignments = [];
    }

    const newConsignment = {
      ...consignment,
      id: `WH-${Date.now()}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      documents: consignment.documents || []
    };

    console.log('Before push - data.consignments length:', data.consignments.length);
    data.consignments.push(newConsignment);
    console.log('After push - data.consignments length:', data.consignments.length);

    warehouseService.save(data);
    console.log('Created consignment:', newConsignment);
    console.log('Saved data:', data);
    return newConsignment;
  },

  update: (id, updates) => {
    const data = warehouseService.getAll();

    // Ensure consignments array exists
    if (!data.consignments) {
      data.consignments = [];
    }

    const index = data.consignments.findIndex(c => c.id === id);
    console.log('Update - Found index:', index, 'for ID:', id);
    console.log('Update - Current consignments:', data.consignments.map(c => c.id));

    if (index !== -1) {
      const updated = {
        ...data.consignments[index],
        ...updates,
        id: data.consignments[index].id, // Preserve ID
        createdAt: data.consignments[index].createdAt, // Preserve creation date
        updatedAt: new Date().toISOString()
      };
      data.consignments[index] = updated;
      warehouseService.save(data);
      console.log('Updated consignment:', updated);
      console.log('Saved data:', data);
      return updated;
    }

    console.warn('Update failed - consignment not found with ID:', id);
    return null;
  },

  delete: (id) => {
    const data = warehouseService.getAll();
    data.consignments = data.consignments.filter(c => c.id !== id);
    warehouseService.save(data);
  }
};

// Confirmation Dialog Component
const ConfirmDialog = ({ open, onClose, onConfirm, title, message, loading = false }) => {
  return (
    <Dialog open={open} onClose={onClose}>
      <DialogTitle>{title}</DialogTitle>
      <DialogContent>
        <Typography>{message}</Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={loading}>Cancel</Button>
        <Button
          onClick={onConfirm}
          variant="contained"
          color="error"
          disabled={loading}
        >
          {loading ? 'Deleting...' : 'Delete'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

// Document Management Component
const DocumentManager = ({ consignment, onDocumentsUpdate }) => {
  const [documents, setDocuments] = useState(consignment?.documents || []);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadWarnings, setUploadWarnings] = useState([]);

  useEffect(() => {
    setDocuments(consignment?.documents || []);
  }, [consignment]);

  const readFileAsDataURL = (file) => new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = (err) => reject(err);
    reader.readAsDataURL(file);
  });

  const handleFileUpload = async (event) => {
    const files = Array.from(event.target.files || []);
    if (!files.length) return;

    const MAX_SIZE = 5 * 1024 * 1024; // 5MB per file
    const now = Date.now();
    const warnings = [];
    setUploadProgress(0);
    setUploadWarnings([]);
    setUploading(true);

    try {
      const validFiles = files.filter(file => {
        if (!['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'].includes(file.type)) {
          warnings.push(`❌ ${file.name}: File type not supported (PDF, JPEG, PNG only)`);
          return false;
        }
        if (file.size > MAX_SIZE) {
          warnings.push(`⚠️ ${file.name}: File exceeds 5MB limit (${formatFileSize(file.size)})`);
          return false;
        }
        return true;
      });

      if (warnings.length > 0) {
        setUploadWarnings(warnings);
      }

      const newDocs = await Promise.all(validFiles.map(async (file, idx) => {
        const dataUrl = await readFileAsDataURL(file);
        setUploadProgress(Math.round(((idx + 1) / validFiles.length) * 100));
        return {
          id: `DOC-${now}-${idx}-${Math.random().toString(36).substr(2, 6)}`,
          name: file.name,
          type: file.type,
          size: file.size,
          uploadDate: new Date().toISOString(),
          url: dataUrl
        };
      }));

      const updated = [...documents, ...newDocs];
      setDocuments(updated);
      if (onDocumentsUpdate) onDocumentsUpdate(updated);
      setUploadProgress(0);
    } catch (err) {
      console.error('Document upload error:', err);
      setUploadWarnings([...uploadWarnings, `❌ Error: ${err.message}`]);
      setUploadProgress(0);
    } finally {
      setUploading(false);
    }
  };

  const handleDeleteDocument = (docId) => {
    const updated = documents.filter(doc => doc.id !== docId);
    setDocuments(updated);
    if (onDocumentsUpdate) onDocumentsUpdate(updated);
  };

  const getFileIcon = (type) => {
    if (type.includes('pdf')) return <PdfIcon color="error" />;
    if (type.includes('image')) return <ImageIcon color="primary" />;
    return <DocumentIcon color="disabled" />;
  };

  const isImageFile = (type) => type.includes('image');

  const formatFileSize = (bytes) => {
    if (!bytes) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h6">📎 Dokumen</Typography>
        <Button
          variant="contained"
          component="label"
          startIcon={<UploadIcon />}
          size="small"
          color="primary"
          disabled={uploading}
        >
          {uploading ? `Uploading ${uploadProgress}%...` : 'Upload Dokumen'}
          <input
            type="file"
            multiple
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={handleFileUpload}
            disabled={uploading}
            style={{ display: 'none' }}
          />
        </Button>
      </Box>

      {uploading && (
        <Box mb={2}>
          <Typography variant="body2" color="textSecondary" gutterBottom>
            Progress: {uploadProgress}%
          </Typography>
          <Box sx={{ width: '100%', height: 6, backgroundColor: '#e0e0e0', borderRadius: 1, overflow: 'hidden' }}>
            <Box sx={{ height: '100%', width: `${uploadProgress}%`, backgroundColor: '#4caf50', transition: 'width 0.3s ease' }} />
          </Box>
        </Box>
      )}

      {uploadWarnings.length > 0 && (
        <Box mb={2}>
          {uploadWarnings.map((warn, idx) => (
            <Alert key={idx} severity="warning" sx={{ mb: 1, fontSize: '0.85rem' }}>
              {warn}
            </Alert>
          ))}
        </Box>
      )}

      {documents.length === 0 ? (
        <Alert severity="info">Belum ada dokumen - Upload file (PDF, JPEG, PNG)</Alert>
      ) : (
        <Box>
          <Grid container spacing={2}>
            {documents.map((doc) => (
              <Grid item xs={12} key={doc.id}>
                <Card variant="outlined" sx={{ display: 'flex', alignItems: 'center', p: 1.5 }}>
                  {isImageFile(doc.type) && (
                    <Box
                      sx={{
                        width: 60,
                        height: 60,
                        borderRadius: 1,
                        marginRight: 2,
                        backgroundImage: `url(${doc.url})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                        border: '1px solid #ddd'
                      }}
                    />
                  )}
                  {!isImageFile(doc.type) && (
                    <Box sx={{ mr: 2, display: 'flex', alignItems: 'center', justifyContent: 'center', width: 60, height: 60, backgroundColor: '#f5f5f5', borderRadius: 1 }}>
                      {getFileIcon(doc.type)}
                    </Box>
                  )}

                  <Box sx={{ flex: 1 }}>
                    <Typography variant="body2" sx={{ fontWeight: 500 }}>
                      {doc.name}
                    </Typography>
                    <Typography variant="caption" color="textSecondary">
                      {formatFileSize(doc.size)} • {new Date(doc.uploadDate).toLocaleDateString('id-ID')}
                    </Typography>
                  </Box>

                  <Box display="flex" gap={1}>
                    <Button
                      size="small"
                      onClick={() => window.open(doc.url, '_blank')}
                    >
                      View
                    </Button>
                    <IconButton
                      size="small"
                      color="error"
                      onClick={() => handleDeleteDocument(doc.id)}
                    >
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Box>
                </Card>
              </Grid>
            ))}
          </Grid>
        </Box>
      )}
    </Box>
  );
};

// Form Dialog Component

const ConsignmentFormDialog = ({ open, onClose, onSave, consignment, loading }) => {
  const [formData, setFormData] = useState(consignment || {
    awbNumber: '',
    blNumber: '',
    shipper: '',
    kodeBarang: '',
    namaBarang: '',
    satuan: '',
    noPabean: '',
    jenisDokumenPabean: '',
    asalBC: 'BC 2.3',
    asalLokasi: '',
    tujuanBC: 'BC 2.3',
    tujuanLokasi: '',
    tanggalMasuk: '',
    tanggalKeluar: '',
    status: 'Baru Masuk',
    lokasi: '',
    keterangan: '',
    nilai: '',
    kurs: '',
    documents: []
  });

  useEffect(() => {
    if (consignment) {
      // When editing, ensure all nested fields are initialized
      setFormData({
        ...consignment,
        noDokumen: consignment.noDokumen || '',
        tanggalDokumen: consignment.tanggalDokumen || '',
        kodeBarang: consignment.kodeBarang || '',
        noPabean: consignment.noPabean || '',
        jenisDokumenPabean: consignment.jenisDokumenPabean || '',
        quantity: consignment.quantity || { masuk: '', keluar: '' },
        dimensi: consignment.dimensi || { masuk: '', keluar: '' },
        berat: consignment.berat || { masuk: '', keluar: '' },
        nilai: consignment.nilai || '',
        kurs: consignment.kurs || 'IDR'
      });
    } else {
      // Reset for new entry
      setFormData({
        noDokumen: '',
        tanggalDokumen: '',
        awbNumber: '',
        blNumber: '',
        shipper: '',
        kodeBarang: '',
        namaBarang: '',
        satuan: '',
        noPabean: '',
        jenisDokumenPabean: '',
        asalBC: 'BC 2.3',
        asalLokasi: '',
        tujuanBC: 'BC 2.3',
        tujuanLokasi: '',
        tanggalMasuk: '',
        jamMasuk: '',
        tanggalKeluar: '',
        jamKeluar: '',
        status: 'Proses BC',
        lokasi: '',
        keterangan: '',
        nilai: '',
        kurs: '',
        quantity: { masuk: '', keluar: '' },
        dimensi: { masuk: '', keluar: '' },
        berat: { masuk: '', keluar: '' },
        documents: []
      });
    }
  }, [consignment, open]);

  // vendors for shipper autocomplete
  const [vendors, setVendors] = useState([]);
  useEffect(() => {
    let mounted = true;
    (async () => {
      try {
        const local = dataSyncService.getVendorData?.() || [];
        if (local && local.length) {
          if (mounted) setVendors(local);
          return;
        }
      } catch (e) {
        // ignore
      }

      try {
        const apiVendors = await vendorService.fetchVendors();
        if (mounted) setVendors(apiVendors || []);
      } catch (e) {
        // ignore
      }
    })();
    return () => { mounted = false; };
  }, []);

  const handleChangeNested = (group, key, value) => {
    setFormData(prev => ({
      ...prev,
      [group]: {
        ...(prev[group] || {}),
        [key]: value
      }
    }));
  };

  // State for add-location dialog
  const [addLocDialog, setAddLocDialog] = useState({ open: false, field: null, isCountry: false });

  const handleOpenAddLocation = (fieldName, isCountry) => {
    setAddLocDialog({ open: true, field: fieldName, isCountry });
  };

  const handleAddLocationSave = (inputValue) => {
    const trimmed = (inputValue || '').trim();
    if (!trimmed) return;
    const option = { value: trimmed, label: trimmed };
    saveLocationToStore(addLocDialog.isCountry ? 'country' : 'city', option);
    // set the value into form
    setFormData(prev => ({ ...prev, [addLocDialog.field]: trimmed }));
    setAddLocDialog({ open: false, field: null, isCountry: false });
  };

  const handleCancelAddLocation = () => {
    setAddLocDialog({ open: false, field: null, isCountry: false });
  };

  const handleChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    // Always just pass formData - parent will check consignment prop to determine if create/update
    console.log('Form handleSave called with formData:', formData);
    console.log('Consignment prop:', consignment);
    await onSave(formData);
  };

  const handleDocumentsUpdate = (documents) => {
    setFormData(prev => ({ ...prev, documents }));
  };

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle>
        {consignment ? 'Edit Data' : 'Entry Data Baru'}
      </DialogTitle>
      <DialogContent>
        <Box sx={{ mt: 2 }}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="No. Dokumen"
                value={formData.noDokumen}
                onChange={(e) => handleChange('noDokumen', e.target.value)}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Tanggal Dokumen"
                type="date"
                value={formData.tanggalDokumen}
                onChange={(e) => handleChange('tanggalDokumen', e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="No. AWB"
                value={formData.awbNumber}
                onChange={(e) => handleChange('awbNumber', e.target.value)}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="No. BL"
                value={formData.blNumber}
                onChange={(e) => handleChange('blNumber', e.target.value)}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="No. Pabean"
                value={formData.noPabean}
                onChange={(e) => handleChange('noPabean', e.target.value)}
                placeholder="e.g., PIB-2024-001234"
                helperText="Nomor dokumen Pabean (PIB/PEB/BC)"
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Jenis Dokumen Pabean</InputLabel>
                <Select
                  value={formData.jenisDokumenPabean || ''}
                  onChange={(e) => handleChange('jenisDokumenPabean', e.target.value)}
                  label="Jenis Dokumen Pabean"
                >
                  <MenuItem value="">-- Pilih Jenis --</MenuItem>
                  <MenuItem value="PIB">PIB (Pemberitahuan Impor Barang)</MenuItem>
                  <MenuItem value="PEB">PEB (Pemberitahuan Ekspor Barang)</MenuItem>
                  <MenuItem value="BC 2.3">BC 2.3 - Pemasukan dari Luar Negeri</MenuItem>
                  <MenuItem value="BC 2.5">BC 2.5 - Pengeluaran Untuk Dijual</MenuItem>
                  <MenuItem value="BC 2.6.1">BC 2.6.1 - Pengeluaran Subkontrak</MenuItem>
                  <MenuItem value="BC 2.6.2">BC 2.6.2 - Re-impor Subkontrak</MenuItem>
                  <MenuItem value="BC 2.7">BC 2.7 - Transfer Antar TPPB</MenuItem>
                  <MenuItem value="BC 3.0">BC 3.0 - Re-ekspor</MenuItem>
                  <MenuItem value="BC 4.0">BC 4.0 - Pemasukan dari TLDDP</MenuItem>
                  <MenuItem value="BC 4.1">BC 4.1 - Pengeluaran ke TLDDP</MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={6}>
              <Autocomplete
                options={vendors || []}
                getOptionLabel={(opt) => opt.companyName || opt.name || opt.company || opt.id || ''}
                value={vendors.find(v => (v.companyName || v.name || v.company || v.id) === formData.shipper) || null}
                onChange={(e, newVal) => {
                  const label = newVal ? (newVal.companyName || newVal.name || newVal.company || newVal.id) : '';
                  handleChange('shipper', label);
                }}
                renderInput={(params) => (
                  <TextField {...params} label="Shipper (dari Vendor)" variant="outlined" fullWidth required />
                )}
                freeSolo
                clearOnEscape
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Kode Barang"
                value={formData.kodeBarang || ''}
                onChange={(e) => handleChange('kodeBarang', e.target.value)}
                placeholder="e.g., ELEC-001, TEXT-001"
                helperText="Kode unik barang"
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Nama Barang"
                value={formData.namaBarang || ''}
                onChange={(e) => handleChange('namaBarang', e.target.value)}
                placeholder="e.g., Electronic Components, Textile Materials"
                helperText="Nama atau jenis barang"
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Satuan</InputLabel>
                <Select
                  value={formData.satuan || ''}
                  onChange={(e) => handleChange('satuan', e.target.value)}
                  label="Satuan"
                >
                  <MenuItem value="">-- Pilih Satuan --</MenuItem>
                  {SATUAN_OPTIONS.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Asal BC</InputLabel>
                <Select
                  value={formData.asalBC}
                  onChange={(e) => {
                    handleChange('asalBC', e.target.value);
                    // Clear origin location when BC type changes
                    handleChange('asalLokasi', '');
                  }}
                  label="Asal BC"
                >
                  {BC_CATEGORIES.map((bc) => (
                    <MenuItem key={bc.value} value={bc.value}>
                      {bc.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>{getLocationLabel(formData.asalBC, true)}</InputLabel>
                <Select
                  value={formData.asalLokasi}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === '__add__') {
                      const isCountry = formData.asalBC === 'BC 2.3' || formData.asalBC === 'BC 3.0';
                      handleOpenAddLocation('asalLokasi', isCountry);
                    } else {
                      handleChange('asalLokasi', val);
                    }
                  }}
                  label={getLocationLabel(formData.asalBC, true)}
                >
                  {getLocationOptions(formData.asalBC, true).map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                  <MenuItem value="__add__"><em>+ Tambah {formData.asalBC === 'BC 2.3' || formData.asalBC === 'BC 3.0' ? 'Negara' : 'Kota'}</em></MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Tujuan BC</InputLabel>
                <Select
                  value={formData.tujuanBC}
                  onChange={(e) => {
                    handleChange('tujuanBC', e.target.value);
                    // Clear destination location when BC type changes
                    handleChange('tujuanLokasi', '');
                  }}
                  label="Tujuan BC"
                >
                  {BC_CATEGORIES.map((bc) => (
                    <MenuItem key={bc.value} value={bc.value}>
                      {bc.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>{getLocationLabel(formData.tujuanBC, false)}</InputLabel>
                <Select
                  value={formData.tujuanLokasi}
                  onChange={(e) => {
                    const val = e.target.value;
                    if (val === '__add__') {
                      const isCountry = formData.tujuanBC === 'BC 2.3' || formData.tujuanBC === 'BC 3.0';
                      handleOpenAddLocation('tujuanLokasi', isCountry);
                    } else {
                      handleChange('tujuanLokasi', val);
                    }
                  }}
                  label={getLocationLabel(formData.tujuanBC, false)}
                >
                  {getLocationOptions(formData.tujuanBC, false).map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                  <MenuItem value="__add__"><em>+ Tambah {formData.tujuanBC === 'BC 2.3' || formData.tujuanBC === 'BC 3.0' ? 'Negara' : 'Kota'}</em></MenuItem>
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={3}>
              <TextField
                fullWidth
                label="Tanggal Masuk"
                type="date"
                value={formData.tanggalMasuk}
                onChange={(e) => handleChange('tanggalMasuk', e.target.value)}
                InputLabelProps={{ shrink: true }}
                required
              />
            </Grid>

            <Grid item xs={12} sm={2}>
              <TextField
                fullWidth
                label="Jam Masuk"
                type="time"
                value={formData.jamMasuk || ''}
                onChange={(e) => handleChange('jamMasuk', e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            <Grid item xs={12} sm={3}>
              <TextField
                fullWidth
                label="Tanggal Keluar"
                type="date"
                value={formData.tanggalKeluar}
                onChange={(e) => handleChange('tanggalKeluar', e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            <Grid item xs={12} sm={2}>
              <TextField
                fullWidth
                label="Jam Keluar"
                type="time"
                value={formData.jamKeluar || ''}
                onChange={(e) => handleChange('jamKeluar', e.target.value)}
                InputLabelProps={{ shrink: true }}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <FormControl fullWidth>
                <InputLabel>Status</InputLabel>
                <Select
                  value={formData.status}
                  onChange={(e) => handleChange('status', e.target.value)}
                  label="Status"
                >
                  {STATUS_OPTIONS.map((status) => (
                    <MenuItem key={status.value} value={status.value}>
                      {status.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Lokasi"
                value={formData.lokasi}
                onChange={(e) => handleChange('lokasi', e.target.value)}
                placeholder="Warehouse location, zone, rack, etc."
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                fullWidth
                label="Keterangan (HS Code - Goods Type)"
                value={formData.keterangan}
                onChange={(e) => handleChange('keterangan', e.target.value)}
                placeholder="e.g., HS: 8517.62.00 - Electronics"
              />
            </Grid>

            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Quantity Masuk"
                type="number"
                value={formData.quantity?.masuk ?? formData.quantity ?? ''}
                onChange={(e) => handleChangeNested('quantity', 'masuk', e.target.value)}
                placeholder="e.g., 100"
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Quantity Keluar"
                type="number"
                value={formData.quantity?.keluar ?? ''}
                onChange={(e) => handleChangeNested('quantity', 'keluar', e.target.value)}
                placeholder="e.g., 50"
              />
            </Grid>

            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Dimensi (P x L x T) Masuk"
                value={formData.dimensi?.masuk ?? ''}
                onChange={(e) => handleChangeNested('dimensi', 'masuk', e.target.value)}
                placeholder="e.g., 120x80x60 cm"
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Dimensi (P x L x T) Keluar"
                value={formData.dimensi?.keluar ?? ''}
                onChange={(e) => handleChangeNested('dimensi', 'keluar', e.target.value)}
                placeholder="e.g., 120x80x60 cm"
              />
            </Grid>

            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Berat Masuk (kg)"
                type="number"
                value={formData.berat?.masuk ?? ''}
                onChange={(e) => handleChangeNested('berat', 'masuk', e.target.value)}
                placeholder="e.g., 150"
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <TextField
                fullWidth
                label="Berat Keluar (kg)"
                type="number"
                value={formData.berat?.keluar ?? ''}
                onChange={(e) => handleChangeNested('berat', 'keluar', e.target.value)}
                placeholder="e.g., 75"
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <TextField
                fullWidth
                label="Nilai (Value) *"
                type="number"
                value={formData.nilai || ''}
                onChange={(e) => handleChange('nilai', e.target.value)}
                placeholder="e.g., 1000000"
                required
                InputProps={{
                  startAdornment: <InputAdornment position="start">Rp</InputAdornment>,
                  inputMode: 'numeric'
                }}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <FormControl fullWidth required>
                <InputLabel>Kurs (Exchange Rate) *</InputLabel>
                <Select
                  value={formData.kurs || ''}
                  onChange={(e) => handleChange('kurs', e.target.value)}
                  label="Kurs (Exchange Rate) *"
                  required
                >
                  <MenuItem value="IDR">IDR (Indonesian Rupiah)</MenuItem>
                  <MenuItem value="USD">USD (US Dollar)</MenuItem>
                  <MenuItem value="EUR">EUR (Euro)</MenuItem>
                  <MenuItem value="SGD">SGD (Singapore Dollar)</MenuItem>
                  <MenuItem value="MYR">MYR (Malaysian Ringgit)</MenuItem>
                </Select>
              </FormControl>
            </Grid>

          </Grid>

          {/* Document Management */}
          {consignment && (
            <Box sx={{ mt: 3 }}>
              <DocumentManager
                consignment={consignment}
                onDocumentsUpdate={handleDocumentsUpdate}
              />
            </Box>
          )}
        </Box>
      </DialogContent>
      {/* Add location dialog (inline) */}
      <Dialog open={addLocDialog.open} onClose={handleCancelAddLocation}>
        <DialogTitle>Tambah {addLocDialog.isCountry ? 'Negara' : 'Kota'}</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label={addLocDialog.isCountry ? 'Nama Negara' : 'Nama Kota'}
            fullWidth
            variant="standard"
            onChange={(e) => {
              setAddLocDialog(prev => ({ ...prev, value: e.target.value }));
            }}
            defaultValue=""
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCancelAddLocation}>Cancel</Button>
          <Button onClick={() => handleAddLocationSave(addLocDialog.value)} variant="contained">Save</Button>
        </DialogActions>
      </Dialog>

      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button
          onClick={handleSave}
          variant="contained"
          disabled={loading}
        >
          {loading ? 'Saving...' : 'Save'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

// Detail View Dialog Component
const DetailViewDialog = ({ open, onClose, consignment, onEdit, onDelete, onDispatch, dispatchLoading }) => {
  if (!consignment) return null;

  const getBCInfo = (bcType) => {
    const bcInfo = {
      'BC 2.3': {
        title: 'Import dari Luar Negeri',
        description: 'Barang masuk dari luar negeri',
        color: 'success'
      },
      'BC 2.5': {
        title: 'Penjualan Lokal',
        description: 'Barang dijual di dalam negeri',
        color: 'warning'
      },
      'BC 2.7': {
        title: 'Transfer antar TPPh',
        description: 'Pindah gudang ke TPPh lain',
        color: 'info'
      },
      'BC 3.0': {
        title: 'Re-export',
        description: 'Barang dikembalikan ke luar negeri',
        color: 'error'
      }
    };
    return bcInfo[bcType] || bcInfo['BC 2.3'];
  };

  const bcInfo = getBCInfo(consignment.asalBC);
  const isDispatched = consignment.dispatchedToInventory === true;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="lg" fullWidth>
      <DialogTitle>
        <Box display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="h6">Detail Data</Typography>
          <Chip
            label={consignment.status}
            color={
              consignment.status === 'Sudah Keluar' ? 'success' :
                consignment.status === 'Siap Keluar' ? 'primary' :
                  consignment.status === 'Selesai BC' ? 'info' : 'warning'
            }
          />
        </Box>
      </DialogTitle>
      <DialogContent>
        <Grid container spacing={3}>
          {/* Basic Information */}
          <Grid item xs={12}>
            <Card variant="outlined">
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  📋 Basic Information
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="textSecondary">AWB Number</Typography>
                    <Typography variant="body1" sx={{ fontFamily: 'monospace' }}>
                      {consignment.awbNumber || 'N/A'}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="textSecondary">BL Number</Typography>
                    <Typography variant="body1" sx={{ fontFamily: 'monospace' }}>
                      {consignment.blNumber || 'N/A'}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="textSecondary">Kode Barang</Typography>
                    <Typography variant="body1" sx={{ fontFamily: 'monospace', fontWeight: 'bold', color: '#1976d2' }}>
                      {consignment.kodeBarang || 'N/A'}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} sm={6}>
                    <Typography variant="body2" color="textSecondary">Shipper</Typography>
                    <Typography variant="body1">
                      {consignment.shipper || consignment.vendor || consignment.consignee || 'N/A'}
                    </Typography>
                  </Grid>
                  <Grid item xs={12}>
                    <Typography variant="body2" color="textSecondary">Tujuan Barang</Typography>
                    <Typography variant="body1">
                      {consignment.tujuanBarang || 'N/A'}
                    </Typography>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>

          {/* BC Information */}
          <Grid item xs={12}>
            <Card variant="outlined">
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  🏛️ BC Category
                </Typography>
                <Box display="flex" alignItems="center" gap={2}>
                  <Chip
                    label={consignment.asalBC}
                    color={bcInfo.color}
                    variant="outlined"
                  />
                  <Box>
                    <Typography variant="body1" sx={{ fontWeight: 'bold' }}>
                      {bcInfo.title}
                    </Typography>
                    <Typography variant="body2" color="textSecondary">
                      {bcInfo.description}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Timeline */}
          <Grid item xs={12} sm={6}>
            <Card variant="outlined">
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  📅 Waktu Masuk
                </Typography>
                <Box display="flex" flexDirection="column" gap={1}>
                  <Box>
                    <Typography variant="body2" color="textSecondary">Tanggal Masuk</Typography>
                    <Typography variant="body1">
                      {consignment.tanggalMasuk ? new Date(consignment.tanggalMasuk).toLocaleDateString('id-ID') : 'N/A'}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="body2" color="textSecondary">Jam Masuk</Typography>
                    <Typography variant="body1" sx={{ fontFamily: 'monospace' }}>
                      {consignment.jamMasuk || 'N/A'}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6}>
            <Card variant="outlined">
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  📅 Waktu Keluar
                </Typography>
                <Box display="flex" flexDirection="column" gap={1}>
                  <Box>
                    <Typography variant="body2" color="textSecondary">Tanggal Keluar</Typography>
                    <Typography variant="body1">
                      {consignment.tanggalKeluar ? new Date(consignment.tanggalKeluar).toLocaleDateString('id-ID') : 'N/A'}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="body2" color="textSecondary">Jam Keluar</Typography>
                    <Typography variant="body1" sx={{ fontFamily: 'monospace' }}>
                      {consignment.jamKeluar || 'N/A'}
                    </Typography>
                  </Box>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} sm={6}>
            <Card variant="outlined">
              <CardContent>
                <Typography variant="h6" gutterBottom>
                  📍 Location
                </Typography>
                <Typography variant="body1">
                  {consignment.lokasi || 'Location not specified'}
                </Typography>
              </CardContent>
            </Card>
          </Grid>

          {/* Notes */}
          {consignment.keterangan && (
            <Grid item xs={12}>
              <Card variant="outlined">
                <CardContent>
                  <Typography variant="h6" gutterBottom>
                    📝 Notes
                  </Typography>
                  <Typography variant="body1">
                    {consignment.keterangan}
                  </Typography>
                </CardContent>
              </Card>
            </Grid>
          )}

          {/* Documents */}
          <Grid item xs={12}>
            <DocumentManager consignment={consignment} />
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Close</Button>
        {consignment.status === 'Sudah Keluar' && !isDispatched && (
          <Button
            variant="contained"
            color="success"
            onClick={() => onDispatch(consignment)}
            disabled={dispatchLoading}
          >
            {dispatchLoading ? 'Dispatching...' : 'Dispatch to Inventory'}
          </Button>
        )}
        {isDispatched && (
          <Chip
            label="✓ Dispatched to Inventory"
            color="success"
            variant="outlined"
            icon={<VisibilityIcon />}
          />
        )}
        <Button
          variant="contained"
          startIcon={<EditIcon />}
          onClick={() => {
            onEdit(consignment);
          }}
        >
          Edit
        </Button>
      </DialogActions>

      {/* Delete Section at Bottom */}
      <Box sx={{
        mt: 2,
        p: 2,
        borderTop: '1px solid #e0e0e0',
        backgroundColor: '#fafafa',
        display: 'flex',
        justifyContent: 'center'
      }}>
        <Button
          variant="outlined"
          color="error"
          startIcon={<DeleteIcon />}
          size="small"
          onClick={() => {
            onDelete(consignment);
          }}
        >
          Delete Entry
        </Button>
      </Box>
    </Dialog>
  );
};

// Main Warehouse Management Component
const WarehouseManagement = () => {
  const LOCAL_API = process.env.REACT_APP_LOCAL_STORAGE_SERVER_URL || '';
  const [consignments, setConsignments] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [detailDialogOpen, setDetailDialogOpen] = useState(false);
  const [selectedConsignment, setSelectedConsignment] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState({ open: false, consignment: null });
  const [loading, setLoading] = useState(false);
  const [dispatchLoading, setDispatchLoading] = useState(false);
  const [notification, setNotification] = useState({ open: false, message: '', severity: 'success' });
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const [configDialogOpen, setConfigDialogOpen] = useState(false);
  const [triggerConfig, setTriggerConfig] = useState(warehouseInventoryAutoTrigger.getConfig());
  const [syncStats, setSyncStats] = useState(warehouseInventoryAutoTrigger.getSyncStats());

  // Load data
  const loadData = useCallback(() => {
    console.log('loadData called');
    const data = warehouseService.getAll();
    console.log('Loaded data from service:', data);
    setConsignments(data.consignments || []);
    console.log('Set consignments state to:', data.consignments || []);
  }, []);

  // Load data whenever refreshTrigger changes
  useEffect(() => {
    loadData();
  }, [loadData, refreshTrigger]);

  // Filter consignments
  const filteredConsignments = consignments.filter(consignment => {
    const shipperVal = (consignment.shipper || consignment.vendor || consignment.consignee || '').toLowerCase();
    const matchesSearch =
      consignment.awbNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      consignment.blNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (consignment.kodeBarang || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      shipperVal.includes(searchTerm.toLowerCase()) ||
      (consignment.tujuanBarang || '').toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  // CRUD operations
  const handleAdd = () => {
    setSelectedConsignment(null);
    setDialogOpen(true);
  };

  const handleEdit = (consignment) => {
    setSelectedConsignment(consignment);
    setDialogOpen(true);
  };

  // Helper function for safe server sync (completely non-blocking)
  const syncToLocalServer = async (method, url, data) => {
    // Fire and forget - no await, no try-catch that blocks
    fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    }).catch(err => {
      // Silently fail - server sync is optional
      console.debug('Server sync skipped:', err.message);
    });
  };

  const handleSave = async (data) => {
    console.log('Parent handleSave called with data:', data);
    console.log('selectedConsignment:', selectedConsignment);

    setLoading(true);
    try {
      let result;
      let previousStatus = selectedConsignment ? selectedConsignment.status : null;
      const statusChanged = previousStatus !== data.status;

      if (selectedConsignment) {
        // Update existing consignment
        console.log('Updating consignment with ID:', selectedConsignment.id);
        result = warehouseService.update(selectedConsignment.id, data);
        setNotification({ open: true, message: 'Consignment berhasil diperbarui!', severity: 'success' });
        // Non-blocking server sync
        syncToLocalServer('PUT', `${LOCAL_API}/api/consignments/${encodeURIComponent(result.id)}`, result);
      } else {
        // Create new consignment
        console.log('Creating new consignment');
        result = warehouseService.create(data);
        setNotification({ open: true, message: 'Consignment berhasil dibuat!', severity: 'success' });
        // Non-blocking server sync
        syncToLocalServer('POST', `${LOCAL_API}/api/consignments`, result);
      }

      console.log('Result after save:', result);

      // Auto-trigger tanggalMasuk if status is Inventory/Warehouse
      if (result && result.status === 'Inventory/Warehouse' && !result.tanggalMasuk) {
        console.log('Auto-setting tanggalMasuk for Inventory status');
        const today = new Date().toISOString().split('T')[0];
        result.tanggalMasuk = today;
        result.jamMasuk = new Date().toTimeString().split(' ')[0];
        warehouseService.update(result.id, result);
      }

      // Auto-trigger tanggalKeluar if status is Exit
      if (result && result.status === 'Exit' && !result.tanggalKeluar) {
        console.log('Auto-setting tanggalKeluar for Exit status');
        const today = new Date().toISOString().split('T')[0];
        result.tanggalKeluar = today;
        result.jamKeluar = new Date().toTimeString().split(' ')[0];
        warehouseService.update(result.id, result);
      }

      // Auto-trigger inventory sync if status changed to trigger status
      if (statusChanged && warehouseInventoryAutoTrigger.shouldTriggerSync(data.status)) {
        console.log('🔄 Status changed to trigger status, initiating auto-sync to inventory:', data.status);

        try {
          const syncResult = await warehouseInventoryAutoTrigger.handleWarehouseStatusChange(result, data.status);

          if (syncResult.success) {
            console.log('✅ Auto-sync to inventory successful:', syncResult);
            // Add success notification
            setNotification({
              open: true,
              message: `Consignment berhasil diperbarui dan auto-sync ke inventory berhasil!`,
              severity: 'success'
            });
          } else if (!syncResult.skipped) {
            console.warn('⚠️ Auto-sync to inventory failed:', syncResult);
            // Add warning notification but don't fail the main operation
            setNotification({
              open: true,
              message: `Consignment berhasil diperbarui, tapi auto-sync ke inventory gagal: ${syncResult.error}`,
              severity: 'warning'
            });
          }
        } catch (syncError) {
          console.error('❌ Auto-sync error:', syncError);
          // Don't fail the main operation, just log the error
          setNotification({
            open: true,
            message: `Consignment berhasil diperbarui. Auto-sync ke inventory mengalami error.`,
            severity: 'warning'
          });
        }
      }

      // Close all dialogs
      setDialogOpen(false);
      setDetailDialogOpen(false);
      setSelectedConsignment(null);

      // Trigger data refresh with small delay to ensure localStorage is updated
      setTimeout(() => {
        console.log('Triggering refresh');
        setRefreshTrigger(prev => prev + 1);
      }, 100);
    } catch (error) {
      console.error('Save error:', error);
      setNotification({
        open: true,
        message: `Error menyimpan consignment: ${error.message}`,
        severity: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = (consignment) => {
    setConfirmDialog({ open: true, consignment });
  };

  const confirmDelete = async () => {
    setLoading(true);
    try {
      const consignmentId = confirmDialog.consignment.id;

      // delete locally first
      warehouseService.delete(consignmentId);
      setNotification({ open: true, message: 'Consignment berhasil dihapus!', severity: 'success' });

      // attempt to delete on local storage server (non-blocking)
      syncToLocalServer('DELETE', `${LOCAL_API}/api/consignments/${encodeURIComponent(consignmentId)}`);

      setConfirmDialog({ open: false, consignment: null });
      setDetailDialogOpen(false);
      setSelectedConsignment(null);

      // Force reload data
      setTimeout(() => {
        setRefreshTrigger(prev => prev + 1);
      }, 100);
    } catch (error) {
      console.error('Delete error:', error);
      setNotification({
        open: true,
        message: `Error menghapus consignment: ${error.message}`,
        severity: 'error'
      });
    } finally {
      setLoading(false);
    }
  };

  const handleView = (consignment) => {
    setSelectedConsignment(consignment);
    setDetailDialogOpen(true);
  };

  const handleEditFromDetail = (consignment) => {
    setDetailDialogOpen(false);
    // Refresh data terlebih dahulu untuk memastikan kita punya data terbaru
    const latestData = warehouseService.getAll();
    const latest = latestData.consignments.find(c => c.id === consignment.id);
    setSelectedConsignment(latest || consignment);
    setDialogOpen(true);
  };

  const handleDeleteFromDetail = (consignment) => {
    setDetailDialogOpen(false);
    setConfirmDialog({ open: true, consignment });
  };

  // Configuration dialog handlers
  const handleOpenConfig = () => {
    setTriggerConfig(warehouseInventoryAutoTrigger.getConfig());
    setSyncStats(warehouseInventoryAutoTrigger.getSyncStats());
    setConfigDialogOpen(true);
  };

  const handleConfigChange = (field, value) => {
    setTriggerConfig(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleTriggerStatusChange = (status, checked) => {
    setTriggerConfig(prev => ({
      ...prev,
      triggerStatuses: checked
        ? [...prev.triggerStatuses, status]
        : prev.triggerStatuses.filter(s => s !== status)
    }));
  };

  const handleSaveConfig = () => {
    const success = warehouseInventoryAutoTrigger.saveConfig(triggerConfig);
    if (success) {
      setSyncStats(warehouseInventoryAutoTrigger.getSyncStats());
      setNotification({
        open: true,
        message: 'Konfigurasi auto-sync berhasil disimpan!',
        severity: 'success'
      });
      setConfigDialogOpen(false);
    } else {
      setNotification({
        open: true,
        message: 'Gagal menyimpan konfigurasi auto-sync',
        severity: 'error'
      });
    }
  };

  const handleResetConfig = () => {
    if (window.confirm('Apakah Anda yakin ingin mengembalikan konfigurasi ke pengaturan default?')) {
      const success = warehouseInventoryAutoTrigger.resetConfig();
      if (success) {
        setTriggerConfig(warehouseInventoryAutoTrigger.getConfig());
        setNotification({
          open: true,
          message: 'Konfigurasi berhasil dikembalikan ke default!',
          severity: 'success'
        });
      }
    }
  };

  const handleClearSyncHistory = () => {
    if (window.confirm('Apakah Anda yakin ingin menghapus riwayat sinkronisasi? Tindakan ini tidak dapat dibatalkan.')) {
      const success = warehouseInventoryAutoTrigger.clearSyncHistory();
      if (success) {
        setSyncStats(warehouseInventoryAutoTrigger.getSyncStats());
        setNotification({
          open: true,
          message: 'Riwayat sinkronisasi berhasil dihapus!',
          severity: 'success'
        });
      }
    }
  };

  const handleClearWarehouseData = () => {
    if (window.confirm('Apakah Anda yakin ingin menghapus SEMUA data warehouse? Tindakan ini akan menghapus semua data consignment dan tidak dapat dibatalkan.')) {
      try {
        // Clear localStorage using service
        warehouseService.clear();

        // Clear server data if available
        if (LOCAL_API) {
          syncToLocalServer('DELETE', `${LOCAL_API}/api/consignments/clear`, {});
        }

        // Reset state
        setConsignments([]);
        setRefreshTrigger(prev => prev + 1);

        setNotification({
          open: true,
          message: 'Semua data warehouse berhasil dihapus!',
          severity: 'success'
        });
      } catch (error) {
        console.error('Error clearing warehouse data:', error);
        setNotification({
          open: true,
          message: `Error menghapus data: ${error.message}`,
          severity: 'error'
        });
      }
    }
  };

  // Dispatch consignment to inventory
  const handleDispatch = async (consignment) => {
    // Parse SKU from keterangan (format: "HS: XXXX - Description")
    const keteranganParts = (consignment.keterangan || '').split(' - ');
    const hsCode = keteranganParts[0]?.replace('HS: ', '').trim();

    if (!hsCode) {
      setNotification({
        open: true,
        message: 'Cannot dispatch: HS Code not found in description. Please edit and add HS Code.',
        severity: 'error'
      });
      return;
    }

    // Get warehouse from tujuan lokasi - simplified: use first matching warehouse name
    // For now, we'll prompt user to select which warehouse this consignment is being dispatched from
    // Actually, use asalLokasi if it's a local warehouse, otherwise tujuanLokasi
    const warehouseId = mapLocationToWarehouseId(consignment.asalLokasi || consignment.tujuanLokasi);

    if (!warehouseId) {
      setNotification({
        open: true,
        message: 'Cannot dispatch: Warehouse not found. Please ensure location is set correctly.',
        severity: 'error'
      });
      return;
    }

    // TODO: For now, assume qty = 100 as placeholder. In real implementation, would add qty field
    const qty = 100;

    setDispatchLoading(true);
    try {
      const response = await fetch(`${LOCAL_API}/api/consignments/dispatch`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          consignmentId: consignment.id,
          warehouseId,
          items: [{ sku: hsCode, qty }]
        })
      });

      const result = await response.json();

      if (!response.ok) {
        setNotification({
          open: true,
          message: `Dispatch failed: ${result.message || 'Unknown error'}`,
          severity: 'error'
        });
        return;
      }

      // Mark consignment as dispatched
      const updated = warehouseService.update(consignment.id, {
        dispatchedToInventory: true,
        dispatchedAt: new Date().toISOString()
      });

      setSelectedConsignment(updated);
      setNotification({
        open: true,
        message: `✓ Consignment dispatched! Inventory decremented by ${qty}.`,
        severity: 'success'
      });
      loadData();
    } catch (error) {
      console.error('Dispatch error:', error);
      setNotification({
        open: true,
        message: `Dispatch error: ${error.message}`,
        severity: 'error'
      });
    } finally {
      setDispatchLoading(false);
    }
  };

  // Map location to warehouse ID
  const mapLocationToWarehouseId = (location) => {
    // Hardcoded mapping for now - could be dynamic from server later
    const locationMap = {
      'Jakarta': 'wh-jakarta-01',
      'Jakarta Port': 'wh-jakarta-02',
      'Surabaya': 'wh-surabaya-01',
      'Bandung': 'wh-bandung-01',
      'Medan': 'wh-medan-01'
    };
    return locationMap[location] || null;
  };

  // Export data functions
  const exportToPDF = (dataToExport = filteredConsignments) => {
    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();
      const pageHeight = doc.internal.pageSize.getHeight();
      const margin = 10;

      // Header
      doc.setFontSize(16);
      doc.text('WAREHOUSE MANAGEMENT DATA REPORT', margin, 15);

      // Export info
      doc.setFontSize(10);
      doc.text(`Generated: ${new Date().toLocaleString('id-ID')}`, margin, 25);
      doc.text(`Total Records: ${dataToExport.length}`, margin, 30);

      // Table Data
      const tableData = dataToExport.map(c => [
        c.id || '-',
        c.awbNumber || '-',
        c.blNumber || '-',
        c.kodeBarang || '-',
        (c.shipper || c.vendor || c.consignee) || '-',
        c.asalBC || '-',
        c.status || '-',
        c.tanggalMasuk ? new Date(c.tanggalMasuk).toLocaleDateString('id-ID') : '-'
      ]);

      doc.autoTable({
        startY: 35,
        head: [['ID', 'AWB', 'BL', 'Kode Barang', 'Shipper', 'BC Type', 'Status', 'Tgl Masuk']],
        body: tableData,
        margin: { top: 35, bottom: 10, left: margin, right: margin },
        didDrawPage: () => {
          doc.setFontSize(9);
          doc.text(
            `Page ${doc.internal.getPages().length}`,
            pageWidth - margin - 20,
            pageHeight - 10
          );
        }
      });

      doc.save('warehouse_data.pdf');
      setNotification({ open: true, message: 'PDF exported successfully!', severity: 'success' });
    } catch (error) {
      console.error('PDF export error:', error);
      setNotification({ open: true, message: `Export error: ${error.message}`, severity: 'error' });
    }
  };

  const exportToCSV = (dataToExport = filteredConsignments) => {
    try {
      const headers = ['ID', 'AWB', 'BL', 'Kode Barang', 'Shipper', 'BC Type', 'Status', 'Tanggal Masuk', 'Tanggal Keluar', 'Keterangan'];
      const rows = dataToExport.map(c => [
        c.id || '',
        c.awbNumber || '',
        c.blNumber || '',
        c.kodeBarang || '',
        (c.shipper || c.vendor || c.consignee) || '',
        c.asalBC || '',
        c.status || '',
        c.tanggalMasuk || '',
        c.tanggalKeluar || '',
        c.keterangan || ''
      ]);

      const csvContent = [
        headers.join(','),
        ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
      ].join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `warehouse_data_${new Date().getTime()}.csv`;
      a.click();
      URL.revokeObjectURL(url);

      setNotification({ open: true, message: 'CSV exported successfully!', severity: 'success' });
    } catch (error) {
      console.error('CSV export error:', error);
      setNotification({ open: true, message: `Export error: ${error.message}`, severity: 'error' });
    }
  };

  const exportToXLSX = (dataToExport = filteredConsignments) => {
    try {
      const wsData = [
        ['ID', 'AWB', 'BL', 'Kode Barang', 'Shipper', 'BC Type', 'Status', 'Tanggal Masuk', 'Tanggal Keluar', 'Keterangan']
      ];
      dataToExport.forEach(c => {
        wsData.push([
          c.id || '',
          c.awbNumber || '',
          c.blNumber || '',
          c.kodeBarang || '',
          (c.shipper || c.vendor || c.consignee) || '',
          c.asalBC || '',
          c.status || '',
          c.tanggalMasuk || '',
          c.tanggalKeluar || '',
          c.keterangan || ''
        ]);
      });

      const ws = XLSX.utils.aoa_to_sheet(wsData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Warehouse');
      XLSX.writeFile(wb, `warehouse_data_${Date.now()}.xlsx`);

      setNotification({ open: true, message: 'XLSX exported successfully!', severity: 'success' });
    } catch (error) {
      console.error('XLSX export error:', error);
      setNotification({ open: true, message: `Export error: ${error.message}`, severity: 'error' });
    }
  };

  const exportToTXT = (dataToExport = filteredConsignments) => {
    try {
      const lines = dataToExport.map(c => {
        return [`ID: ${c.id || ''}`,
        `AWB: ${c.awbNumber || ''}`,
        `BL: ${c.blNumber || ''}`,
        `Kode Barang: ${c.kodeBarang || ''}`,
        `Shipper: ${(c.shipper || c.vendor || c.consignee) || ''}`,
        `BC Type: ${c.asalBC || ''}`,
        `Status: ${c.status || ''}`,
        `Tanggal Masuk: ${c.tanggalMasuk || ''}`,
        `Tanggal Keluar: ${c.tanggalKeluar || ''}`,
        `Keterangan: ${c.keterangan || ''}`].join(' | ');
      }).join('\n');

      const blob = new Blob([lines], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `warehouse_data_${Date.now()}.txt`;
      a.click();
      URL.revokeObjectURL(url);

      setNotification({ open: true, message: 'TXT exported successfully!', severity: 'success' });
    } catch (error) {
      console.error('TXT export error:', error);
      setNotification({ open: true, message: `Export error: ${error.message}`, severity: 'error' });
    }
  };

  const handleExportData = (type, format) => {
    try {
      const dataToExport = type === 'filtered' ? filteredConsignments : consignments;

      if (format === 'pdf') {
        exportToPDF(dataToExport);
      } else if (format === 'csv') {
        exportToCSV(dataToExport);
      } else if (format === 'xlsx') {
        exportToXLSX(dataToExport);
      } else if (format === 'txt') {
        exportToTXT(dataToExport);
      }
    } catch (error) {
      console.error('Export error:', error);
      setNotification({
        open: true,
        message: `Error exporting data: ${error.message}`,
        severity: 'error'
      });
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Baru Masuk': return 'default';
      case 'Proses BC': return 'warning';
      case 'Selesai BC': return 'info';
      case 'Siap Keluar': return 'primary';
      case 'Sudah Keluar': return 'success';
      default: return 'default';
    }
  };

  // Get display status for barang masuk/keluar tables
  const getDisplayStatus = (status) => {
    switch (status) {
      case 'Inventory/Warehouse': return 'Masuk Warehouse';
      case 'Exit': return 'Exit';
      case 'Proses BC': return 'Event';
      default: return 'Event';
    }
  };

  return (
    <Box>
      {/* Page Header */}
      <Box sx={{
        bgcolor: '#f5f5f5',
        px: 4,
        py: 3,
        mb: 0,
        borderBottom: '1px solid #e0e0e0',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
      }}>
        <Box>
          <Typography sx={{ fontWeight: 700, fontSize: '1.75rem', color: '#1a1a1a', letterSpacing: '-0.5px', mb: 0.5 }}>
            Warehouse Management
          </Typography>
          <Typography sx={{ color: '#666666', fontSize: '0.875rem' }}>
            Inbound/Outbound Document
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleAdd}
          sx={{
            background: 'linear-gradient(135deg, #2C5364 0%, #203A43 100%)',
            color: 'white',
            fontWeight: 600,
            borderRadius: 2,
            textTransform: 'none',
            px: 3,
            '&:hover': {
              background: 'linear-gradient(135deg, #203A43 0%, #0F2027 100%)',
            }
          }}
        >
          Add New Entry
        </Button>
      </Box>

      <Box sx={{ p: 3 }}>
        {/* Export Buttons Row */}
        <Box display="flex" gap={1} flexWrap="wrap" sx={{ mb: 2 }}>
          <Button variant="outlined" size="small" startIcon={<PdfIcon />} onClick={() => handleExportData('filtered', 'pdf')}>PDF</Button>
          <Button variant="outlined" size="small" onClick={() => handleExportData('filtered', 'csv')}>CSV</Button>
          <Button variant="outlined" size="small" onClick={() => handleExportData('filtered', 'xlsx')}>XLSX</Button>
          <Button variant="outlined" size="small" onClick={() => handleExportData('filtered', 'txt')}>TXT</Button>
          <Button variant="outlined" size="small" onClick={() => handleExportData('all', 'pdf')}>📋 Summary</Button>
          <Button
            variant="outlined"
            size="small"
            color="error"
            startIcon={<DeleteIcon />}
            onClick={handleClearWarehouseData}
            sx={{ ml: 2 }}
          >
            Clear All Data
          </Button>
        </Box>

        {/* Modern Search Card */}
        <Card sx={{
          mb: 3,
          borderRadius: 3,
          background: 'linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)',
          boxShadow: '0 10px 40px rgba(0,0,0,0.08)',
          border: '1px solid rgba(0,0,0,0.05)',
          overflow: 'hidden'
        }}>
          <CardContent sx={{ p: 3 }}>
            <Box sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 2,
              mb: 3,
              pb: 2,
              borderBottom: '2px solid',
              borderImage: 'linear-gradient(90deg, #1976d2, #42a5f5, transparent) 1'
            }}>
              <Box sx={{
                width: 48,
                height: 48,
                borderRadius: 2,
                background: 'linear-gradient(135deg, #1976d2 0%, #42a5f5 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(25, 118, 210, 0.3)'
              }}>
                <SearchIcon sx={{ color: 'white', fontSize: 28 }} />
              </Box>
              <Box>
                <Typography variant="h6" sx={{ fontWeight: 700, color: '#1e293b', letterSpacing: '-0.5px' }}>
                  Pencarian Warehouse
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  Cari berdasarkan dokumen, AWB/BL, barang, atau status
                </Typography>
              </Box>
            </Box>

            <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
              <TextField
                fullWidth
                placeholder="Ketik untuk mencari No. Dokumen, AWB/BL, Kode Barang, PIC, Kondisi, atau Keterangan..."
                variant="outlined"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <Box sx={{ mr: 1, color: 'text.secondary' }}>
                      <SearchIcon />
                    </Box>
                  ),
                  sx: {
                    borderRadius: 2,
                    bgcolor: 'rgba(25, 118, 210, 0.04)',
                    '&:hover': {
                      bgcolor: 'rgba(25, 118, 210, 0.08)'
                    },
                    '& .MuiOutlinedInput-notchedOutline': {
                      borderColor: 'rgba(25, 118, 210, 0.2)'
                    },
                    '&:hover .MuiOutlinedInput-notchedOutline': {
                      borderColor: 'rgba(25, 118, 210, 0.4)'
                    },
                    '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                      borderColor: '#1976d2'
                    }
                  }
                }}
              />
              {searchTerm && (
                <Button
                  variant="outlined"
                  onClick={() => setSearchTerm('')}
                  sx={{
                    borderRadius: 2,
                    minWidth: 'auto',
                    px: 2,
                    borderColor: 'rgba(244, 67, 54, 0.5)',
                    color: '#f44336',
                    '&:hover': {
                      borderColor: '#f44336',
                      bgcolor: 'rgba(244, 67, 54, 0.04)'
                    }
                  }}
                >
                  <CloseIcon fontSize="small" />
                </Button>
              )}
            </Box>

            {searchTerm && (
              <Box sx={{ mt: 2, display: 'flex', alignItems: 'center', gap: 1 }}>
                <Chip
                  label={`${filteredConsignments.length} hasil ditemukan`}
                  size="small"
                  color="primary"
                  variant="outlined"
                  sx={{ borderRadius: 1.5 }}
                />
              </Box>
            )}
          </CardContent>
        </Card>

        {/* Enhanced Statistics Cards - Matching Inventory Management Colors */}
        <Grid container spacing={1.5} sx={{ mb: 3 }}>
          <Grid item xs={12} sm={6} md={2.4} lg={2.4} xl={2.4}>
            <BridgeStatCard
              title="Total Items"
              value={consignments.length}
              gradient="linear-gradient(135deg, #1976d2 0%, #42a5f5 100%)"
            />
          </Grid>

          <Grid item xs={12} sm={6} md={2.4} lg={2.4} xl={2.4}>
            <BridgeStatCard
              title="warehouse"
              value={consignments.filter(c => c.status === 'Inventory/Warehouse').length}
              gradient="linear-gradient(135deg, #f093fb 0%, #f5576c 100%)"
            />
          </Grid>

          <Grid item xs={12} sm={6} md={2.4} lg={2.4} xl={2.4}>
            <BridgeStatCard
              title="exit"
              value={consignments.filter(c => c.status === 'Exit').length}
              gradient="linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)"
            />
          </Grid>

          <Grid item xs={12} sm={6} md={2.4} lg={2.4} xl={2.4}>
            <BridgeStatCard
              title="Event"
              value={consignments.filter(c => {
                const tanggal = c.tanggalMasuk ? new Date(c.tanggalMasuk) : (c.createdAt ? new Date(c.createdAt) : null);
                if (!tanggal) return false;
                const diffMs = Math.abs(new Date() - tanggal);
                const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
                return diffDays > 60;
              }).length}
              gradient="linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)"
            />
          </Grid>
        </Grid>

        {/* Data Umum + Barang Masuk / Barang Keluar layout */}
        <Box sx={{ width: '100%' }}>
          {/* Data Umum (full-width) */}
          <Paper sx={{
            p: 2,
            mb: 2,
            boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
            borderRadius: 3,
            overflow: 'hidden',
            mx: 1
          }}>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{
                    backgroundColor: '#f8f9fa',
                    '& .MuiTableCell-root': {
                      borderBottom: 'none',
                      paddingTop: '8px',
                      paddingBottom: '8px',
                    },
                    '&:first-child td:first-child': {
                      borderTopLeftRadius: '8px',
                    },
                    '&:first-child td:last-child': {
                      borderTopRightRadius: '8px',
                    }
                  }}>
                    <TableCell sx={{ fontSize: '0.75rem', fontWeight: '600', width: '9%' }}>No. Dokumen</TableCell>
                    <TableCell sx={{ fontSize: '0.75rem', fontWeight: '600', width: '7%' }}>Tanggal</TableCell>
                    <TableCell sx={{
                      fontSize: '0.75rem',
                      fontWeight: '600',
                      width: '12%',
                      minWidth: '100px',
                      maxWidth: '150px'
                    }}>AWB/BL</TableCell>
                    <TableCell sx={{ fontSize: '0.75rem', fontWeight: '600', width: '10%' }}>No. Pabean</TableCell>
                    <TableCell sx={{ fontSize: '0.75rem', fontWeight: '600', width: '8%' }}>Kode Barang</TableCell>
                    <TableCell sx={{ fontSize: '0.75rem', fontWeight: '600', width: '12%' }}>Shipper</TableCell>
                    <TableCell sx={{ fontSize: '0.75rem', fontWeight: '600', width: '12%' }}>Nama Barang</TableCell>
                    <TableCell sx={{ fontSize: '0.75rem', fontWeight: '600', width: '5%' }}>Durasi</TableCell>
                    <TableCell sx={{ fontSize: '0.75rem', fontWeight: '600', width: '4%' }}>Kurs</TableCell>
                    <TableCell sx={{ fontSize: '0.75rem', fontWeight: '600', width: '6%' }}>Nilai</TableCell>
                    <TableCell sx={{ fontSize: '0.75rem', fontWeight: '600', width: '7%' }}>Jumlah</TableCell>
                    <TableCell sx={{ fontSize: '0.75rem', fontWeight: '600', width: '5%' }}>Satuan</TableCell>
                    <TableCell sx={{ fontSize: '0.75rem', fontWeight: '600', width: '7%' }}>Status</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {filteredConsignments.map(c => {
                    const tanggal = c.tanggalMasuk ? new Date(c.tanggalMasuk) : (c.createdAt ? new Date(c.createdAt) : null);
                    const tglKeluar = c.tanggalKeluar ? new Date(c.tanggalKeluar) : null;
                    let durasi = '-';
                    if (tanggal && tglKeluar) {
                      const diffMs = Math.abs(tglKeluar - tanggal);
                      const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
                      durasi = `${diffDays}`;
                    } else if (tanggal && !tglKeluar) {
                      const diffMs = Math.abs(new Date() - tanggal);
                      const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
                      durasi = `${diffDays}`;
                    }

                    // Check if durasi > 60 days
                    const durasiDays = parseInt(durasi) || 0;
                    const isDurationHigh = durasiDays > 60;

                    const inventorySummary = (() => {
                      try {
                        const inventoryData = JSON.parse(localStorage.getItem('bridgeInventoryData') || '[]');
                        const linkedItems = inventoryData.filter(item =>
                          (item.warehouseId === c.id) ||
                          (item.awb === c.awbNumber && c.awbNumber) ||
                          (item.bl === c.blNumber && c.blNumber)
                        );
                        const totalQty = linkedItems.reduce((sum, item) => sum + (item.quantity || item.jumlah_sisa || 0), 0);
                        return { linkedItems, totalQty };
                      } catch (error) {
                        return { linkedItems: [], totalQty: 0 };
                      }
                    })();

                    const derivedJumlah = inventorySummary.linkedItems.length > 0
                      ? inventorySummary.totalQty
                      : (c.quantity?.masuk ?? c.quantity ?? null);

                    const jumlahText = derivedJumlah === null || derivedJumlah === undefined
                      ? '-'
                      : new Intl.NumberFormat('id-ID').format(Number(derivedJumlah));

                    return (
                      <TableRow
                        key={c.id}
                        hover
                        onClick={() => handleView(c)}
                        sx={{
                          cursor: 'pointer',
                          '&:hover': {
                            backgroundColor: '#f5f5f5',
                          },
                          '&:last-child td': {
                            borderBottom: 'none',
                          }
                        }}
                      >
                        <TableCell sx={{ fontSize: '0.75rem' }}>{c.id || '-'}</TableCell>
                        <TableCell sx={{ fontSize: '0.75rem' }}>{tanggal ? tanggal.toLocaleDateString('id-ID') : '-'}</TableCell>
                        <TableCell sx={{
                          fontSize: '0.75rem',
                          fontFamily: 'monospace',
                          whiteSpace: 'normal',
                          wordBreak: 'break-word',
                          lineHeight: 1.4,
                          minHeight: '40px',
                          py: 1
                        }}>
                          {(c.awbNumber || c.blNumber) ? (
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                              <Box sx={{
                                display: 'block',
                                fontWeight: c.awbNumber ? '500' : 'normal',
                                color: c.awbNumber ? '#1976d2' : 'inherit'
                              }}>
                                {c.awbNumber || '-'}
                              </Box>
                              <Box sx={{
                                display: 'block',
                                fontWeight: c.blNumber ? '500' : 'normal',
                                color: c.blNumber ? '#1976d2' : 'inherit'
                              }}>
                                {c.blNumber || '-'}
                              </Box>
                            </Box>
                          ) : '-'}
                        </TableCell>
                        <TableCell sx={{ fontSize: '0.75rem', fontFamily: 'monospace' }}>
                          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.3 }}>
                            <Box sx={{ fontWeight: '500', color: '#1976d2' }}>
                              {c.noPabean || '-'}
                            </Box>
                            {c.jenisDokumenPabean && (
                              <Chip
                                label={c.jenisDokumenPabean}
                                size="small"
                                variant="outlined"
                                sx={{
                                  fontSize: '0.65rem',
                                  height: '18px',
                                  '& .MuiChip-label': { px: 0.5 }
                                }}
                              />
                            )}
                          </Box>
                        </TableCell>
                        <TableCell sx={{ fontSize: '0.75rem', fontFamily: 'monospace', fontWeight: '500', color: '#1976d2' }}>
                          {c.kodeBarang || '-'}
                        </TableCell>
                        <TableCell sx={{ fontSize: '0.75rem' }}>{c.shipper || '-'}</TableCell>
                        <TableCell sx={{ fontSize: '0.75rem' }}>{c.namaBarang || c.keterangan || '-'}</TableCell>
                        <TableCell sx={{
                          fontSize: '0.75rem',
                          color: isDurationHigh ? '#d32f2f' : 'inherit',
                          fontWeight: isDurationHigh ? 'bold' : 'normal'
                        }}>
                          {durasi}
                        </TableCell>
                        <TableCell sx={{ fontSize: '0.75rem', fontWeight: 'bold', color: '#1976d2' }}>
                          {c.kurs || 'IDR'}
                        </TableCell>
                        <TableCell sx={{ fontSize: '0.75rem', fontFamily: 'monospace', textAlign: 'right' }}>
                          {c.nilai ? new Intl.NumberFormat('id-ID').format(c.nilai) : '0'}
                        </TableCell>
                        <TableCell sx={{ fontSize: '0.75rem', fontWeight: '600', textAlign: 'right' }}>
                          {jumlahText}
                        </TableCell>
                        <TableCell sx={{ fontSize: '0.75rem' }}>
                          {c.satuan || '-'}
                        </TableCell>
                        <TableCell sx={{
                          fontSize: '0.75rem',
                          py: 1
                        }}>
                          <Box sx={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center' }}>
                            <Chip
                              label={c.status}
                              size="small"
                              color={getStatusColor(c.status)}
                              variant="outlined"
                              sx={{
                                height: '24px',
                                fontSize: '0.7rem',
                                '& .MuiChip-label': {
                                  px: 1
                                }
                              }}
                            />
                          </Box>
                        </TableCell>
                      </TableRow>
                    );
                  })}
                  {filteredConsignments.length === 0 && (
                    <TableRow>
                      <TableCell colSpan={12} align="center" sx={{ fontSize: '0.875rem', color: 'text.secondary', py: 4 }}>
                        <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
                          <Typography variant="body2" color="textSecondary">
                            Tidak ada data tersedia
                          </Typography>
                          <Button
                            variant="outlined"
                            size="small"
                            startIcon={<AddIcon />}
                            onClick={handleAdd}
                          >
                            Tambah Data Baru
                          </Button>
                        </Box>
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>


        </Box>

        {/* Form Dialog */}
        <ConsignmentFormDialog
          open={dialogOpen}
          onClose={() => setDialogOpen(false)}
          onSave={handleSave}
          consignment={selectedConsignment}
          loading={loading}
        />

        {/* Detail View Dialog */}
        <DetailViewDialog
          open={detailDialogOpen}
          onClose={() => setDetailDialogOpen(false)}
          consignment={selectedConsignment}
          onEdit={() => handleEditFromDetail(selectedConsignment)}
          onDelete={() => handleDeleteFromDetail(selectedConsignment)}
          onDispatch={handleDispatch}
          dispatchLoading={dispatchLoading}
        />

        {/* Confirmation Dialog */}
        <ConfirmDialog
          open={confirmDialog.open}
          onClose={() => setConfirmDialog({ open: false, consignment: null })}
          onConfirm={confirmDelete}
          title="Delete Consignment"
          message={`Are you sure you want to delete this entry? This action cannot be undone.`}
          loading={loading}
        />

        {/* Auto-Sync Configuration Dialog */}
        <Dialog open={configDialogOpen} onClose={() => setConfigDialogOpen(false)} maxWidth="md" fullWidth>
          <DialogTitle>
            <Box display="flex" alignItems="center" gap={1}>
              <SyncIcon color="primary" />
              Warehouse-Inventory Auto-Sync Configuration
            </Box>
          </DialogTitle>
          <DialogContent>
            <Box sx={{ mt: 2 }}>
              <Grid container spacing={3}>

                {/* Sync Statistics */}
                <Grid item xs={12}>
                  <Card variant="outlined" sx={{ mb: 2 }}>
                    <CardContent>
                      <Typography variant="h6" gutterBottom>
                        📊 Sync Statistics
                      </Typography>
                      <Grid container spacing={2}>
                        <Grid item xs={6} sm={3}>
                          <Box textAlign="center">
                            <Typography variant="h4" color="primary">{syncStats.total}</Typography>
                            <Typography variant="body2" color="textSecondary">Total Syncs</Typography>
                          </Box>
                        </Grid>
                        <Grid item xs={6} sm={3}>
                          <Box textAlign="center">
                            <Typography variant="h4" color="success.main">{syncStats.successful}</Typography>
                            <Typography variant="body2" color="textSecondary">Successful</Typography>
                          </Box>
                        </Grid>
                        <Grid item xs={6} sm={3}>
                          <Box textAlign="center">
                            <Typography variant="h4" color="error.main">{syncStats.failed}</Typography>
                            <Typography variant="body2" color="textSecondary">Failed</Typography>
                          </Box>
                        </Grid>
                        <Grid item xs={6} sm={3}>
                          <Box textAlign="center">
                            <Typography variant="h4" color="info.main">{Math.round(syncStats.successRate)}%</Typography>
                            <Typography variant="body2" color="textSecondary">Success Rate</Typography>
                          </Box>
                        </Grid>
                      </Grid>
                      {syncStats.lastSync && (
                        <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
                          Last Sync: {new Date(syncStats.lastSync).toLocaleString('id-ID')}
                        </Typography>
                      )}
                    </CardContent>
                  </Card>
                </Grid>

                {/* Basic Settings */}
                <Grid item xs={12}>
                  <Typography variant="h6" gutterBottom>
                    ⚙️ Basic Settings
                  </Typography>
                </Grid>

                <Grid item xs={12}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={triggerConfig.enabled}
                        onChange={(e) => handleConfigChange('enabled', e.target.checked)}
                        color="primary"
                      />
                    }
                    label="Enable Auto-Sync to Inventory"
                  />
                  <Typography variant="body2" color="textSecondary">
                    Automatically sync warehouse data to Bridge-Inventory Management when status changes
                  </Typography>
                </Grid>

                <Grid item xs={12}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={triggerConfig.notifyOnSync}
                        onChange={(e) => handleConfigChange('notifyOnSync', e.target.checked)}
                        color="primary"
                      />
                    }
                    label="Show Notifications"
                  />
                  <Typography variant="body2" color="textSecondary">
                    Display notifications when auto-sync events occur
                  </Typography>
                </Grid>

                {/* Trigger Statuses */}
                <Grid item xs={12}>
                  <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
                    🎯 Trigger Conditions
                  </Typography>
                  <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                    Select which warehouse status changes should trigger auto-sync to inventory:
                  </Typography>
                </Grid>

                {STATUS_OPTIONS.map((status) => (
                  <Grid item xs={12} sm={6} key={status.value}>
                    <FormControlLabel
                      control={
                        <Checkbox
                          checked={triggerConfig.triggerStatuses.includes(status.value)}
                          onChange={(e) => handleTriggerStatusChange(status.value, e.target.checked)}
                          disabled={!triggerConfig.enabled}
                          color="primary"
                        />
                      }
                      label={status.label}
                    />
                  </Grid>
                ))}

                {/* Advanced Options */}
                <Grid item xs={12}>
                  <Typography variant="h6" gutterBottom sx={{ mt: 2 }}>
                    🔧 Advanced Options
                  </Typography>
                </Grid>

                <Grid item xs={12}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={triggerConfig.mapQuantityFromWarehouse}
                        onChange={(e) => handleConfigChange('mapQuantityFromWarehouse', e.target.checked)}
                        disabled={!triggerConfig.enabled}
                        color="primary"
                      />
                    }
                    label="Auto-map Quantities from Warehouse"
                  />
                  <Typography variant="body2" color="textSecondary">
                    Automatically extract quantity information from warehouse data (masuk/berat fields)
                  </Typography>
                </Grid>

                <Grid item xs={12} sm={6}>
                  <TextField
                    fullWidth
                    label="Default Mutation Type"
                    value={triggerConfig.defaultMutationType}
                    onChange={(e) => handleConfigChange('defaultMutationType', e.target.value)}
                    disabled={!triggerConfig.enabled}
                    helperText="Mutation type to use for auto-synced records"
                  />
                </Grid>

                <Grid item xs={12} sm={6}>
                  <FormControl fullWidth disabled={!triggerConfig.enabled}>
                    <InputLabel>Auto-Dispatch</InputLabel>
                    <Select
                      value={triggerConfig.autoDispatch ? 'yes' : 'no'}
                      onChange={(e) => handleConfigChange('autoDispatch', e.target.value === 'yes')}
                      label="Auto-Dispatch"
                    >
                      <MenuItem value="no">No</MenuItem>
                      <MenuItem value="yes">Yes</MenuItem>
                    </Select>
                    <Typography variant="body2" color="textSecondary" sx={{ mt: 1 }}>
                      Automatically dispatch to inventory after sync
                    </Typography>
                  </FormControl>
                </Grid>

              </Grid>
            </Box>
          </DialogContent>
          <DialogActions>
            <Box display="flex" justifyContent="space-between" width="100%">
              <Box>
                <Button
                  variant="outlined"
                  color="warning"
                  onClick={handleResetConfig}
                  size="small"
                >
                  Reset to Default
                </Button>
                <Button
                  variant="outlined"
                  color="error"
                  onClick={handleClearSyncHistory}
                  size="small"
                  sx={{ ml: 1 }}
                >
                  Clear History
                </Button>
              </Box>
              <Box>
                <Button onClick={() => setConfigDialogOpen(false)}>Cancel</Button>
                <Button
                  onClick={handleSaveConfig}
                  variant="contained"
                  disabled={!triggerConfig.enabled && triggerConfig.triggerStatuses.length === 0}
                  sx={{ ml: 1 }}
                >
                  Save Configuration
                </Button>
              </Box>
            </Box>
          </DialogActions>
        </Dialog>

        {/* Notification */}
        <Snackbar
          open={notification.open}
          autoHideDuration={4000}
          onClose={() => setNotification({ ...notification, open: false })}
          anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        >
          <Alert
            onClose={() => setNotification({ ...notification, open: false })}
            severity={notification.severity}
            sx={{ width: '100%' }}
          >
            {notification.message}
          </Alert>
        </Snackbar>
      </Box>
    </Box>
  );
};

export default WarehouseManagement;