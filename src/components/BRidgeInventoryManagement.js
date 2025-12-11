import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Box,
  Grid,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Tabs,
  Tab,
  IconButton,
  Chip,
  Card,
  CardContent,
  Collapse,
  Autocomplete,
  Divider,
  Alert,
  LinearProgress,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Snackbar,
  Tooltip
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  Inventory as InventoryIcon,
  LocalShipping as ShippingIcon,
  Assignment as DocumentIcon,
  LocationOn as LocationIcon,
  ExpandMore as ExpandMoreIcon,
  ExpandLess as ExpandLessIcon,
  Visibility as VisibilityIcon,
  Upload as UploadIcon,
  PictureAsPdf as PdfIcon,
  Image as ImageIcon,
  Description as FileIcon,
  Close as CloseIcon,
  GetApp as ExportIcon,
  Save as SaveIcon,
  History as HistoryIcon,
  Refresh as RefreshIcon
} from '@mui/icons-material';

// PDF Generation
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';

import notificationService from '../services/notificationService';
import customerService from '../services/customerService';
import BridgeStatCard from './BridgeStatCard';
import { BRIDGE_COLORS, BRIDGE_STYLES, BRIDGE_TYPOGRAPHY } from '../styles/bridgeStyles';
import { fetchItems, createItem, createMovement, updateMovement, fetchInventoryMovements } from '../services/kepabeananService';
import syncService from '../services/RealTimeSyncService.js';
import dataSyncService from '../services/dataSync.js';
import mutationTrackingService from '../services/mutationTrackingService.js';
import inventoryWarehouseDataConsistencyService from '../services/inventoryWarehouseDataConsistencyService.js';
import warehouseInventoryAutoTrigger from '../services/warehouseInventoryAutoTrigger.js';
// WarehouseManagement is provided as a top-level Bridge module; remove duplicate in Inventory

// Constants
const BC_TYPES = [
  'BC 2.5',
  'BC 2.6.1',
  'BC 2.8',
  'BC 3.0',
  'BC 4.1',
  'BC 4.2',
  'BC 25',
  'BC 30'
];

const SHIPPING_STATUSES = [
  'Event',
  'Ready to Ship',
  'Domestic Sales'
];

const STATUS_BARANG_OPTIONS = [
  'masuk warehouse',
  'event',
  'mutasi antar tppB',
  'penjualan dalam negeri',
  'import',
  're export'
];

const CONDITIONS = ['baik', 'rusak', 'habis_pakai', 'penjualan_dn'];

// Mutation status options for item detail
const MUTATION_STATUS_OPTIONS = [
  { value: 'Event', label: 'Event (Pameran/Acara)' },
  { value: 'Warehouse', label: 'Warehouse (Simpan di Gudang)' },
  { value: 'Exit', label: 'Exit (Keluar)' }
];

// Document types for pabean
const JENIS_DOKUMEN_PABEAN_OPTIONS = [
  { value: 'PIB', label: 'PIB (Pemberitahuan Impor Barang)' },
  { value: 'PEB', label: 'PEB (Pemberitahuan Ekspor Barang)' },
  { value: 'BC 2.3', label: 'BC 2.3 - Pemasukan dari Luar Negeri' },
  { value: 'BC 2.5', label: 'BC 2.5 - Pengeluaran Untuk Dijual' },
  { value: 'BC 2.6.1', label: 'BC 2.6.1 - Pengeluaran Subkontrak' },
  { value: 'BC 2.6.2', label: 'BC 2.6.2 - Re-impor Subkontrak' },
  { value: 'BC 2.7', label: 'BC 2.7 - Transfer Antar TPPB' },
  { value: 'BC 3.0', label: 'BC 3.0 - Re-ekspor' },
  { value: 'BC 4.0', label: 'BC 4.0 - Pemasukan dari TLDDP' },
  { value: 'BC 4.1', label: 'BC 4.1 - Pengeluaran ke TLDDP' }
];

// Countries for import/re-export
const COUNTRIES = [
  'Afghanistan', 'Albania', 'Algeria', 'Andorra', 'Angola', 'Antigua and Barbuda',
  'Argentina', 'Armenia', 'Australia', 'Austria', 'Azerbaijan', 'Bahamas',
  'Bahrain', 'Bangladesh', 'Barbados', 'Belarus', 'Belgium', 'Belize',
  'Benin', 'Bhutan', 'Bolivia', 'Bosnia and Herzegovina', 'Botswana', 'Brazil',
  'Brunei', 'Bulgaria', 'Burkina Faso', 'Burundi', 'Cambodia', 'Cameroon',
  'Canada', 'Cape Verde', 'Central African Republic', 'Chad', 'Chile', 'China',
  'Colombia', 'Comoros', 'Congo', 'Costa Rica', 'Croatia', 'Cuba', 'Cyprus',
  'Czech Republic', 'Czechia', 'Denmark', 'Djibouti', 'Dominica', 'Dominican Republic',
  'East Timor', 'Ecuador', 'Egypt', 'El Salvador', 'Equatorial Guinea', 'Eritrea',
  'Estonia', 'Ethiopia', 'Fiji', 'Finland', 'France', 'Gabon', 'Gambia', 'Georgia',
  'Germany', 'Ghana', 'Greece', 'Grenada', 'Guatemala', 'Guinea', 'Guinea-Bissau',
  'Guyana', 'Haiti', 'Honduras', 'Hong Kong', 'Hungary', 'Iceland', 'India',
  'Indonesia', 'Iran', 'Iraq', 'Ireland', 'Israel', 'Italy', 'Jamaica', 'Japan',
  'Jordan', 'Kazakhstan', 'Kenya', 'Kiribati', 'Kosovo', 'Kuwait', 'Kyrgyzstan',
  'Laos', 'Latvia', 'Lebanon', 'Lesotho', 'Liberia', 'Libya', 'Liechtenstein',
  'Lithuania', 'Luxembourg', 'Madagascar', 'Malawi', 'Malaysia', 'Maldives',
  'Mali', 'Malta', 'Marshall Islands', 'Mauritania', 'Mauritius', 'Mexico',
  'Micronesia', 'Moldova', 'Monaco', 'Mongolia', 'Montenegro', 'Morocco',
  'Mozambique', 'Myanmar', 'Namibia', 'Nauru', 'Nepal', 'Netherlands',
  'New Zealand', 'Nicaragua', 'Niger', 'Nigeria', 'North Korea', 'North Macedonia',
  'Norway', 'Oman', 'Pakistan', 'Palau', 'Palestine', 'Panama', 'Papua New Guinea',
  'Paraguay', 'Peru', 'Philippines', 'Poland', 'Portugal', 'Qatar', 'Romania',
  'Russia', 'Rwanda', 'Saint Kitts and Nevis', 'Saint Lucia',
  'Saint Vincent and the Grenadines', 'Samoa', 'San Marino', 'Sao Tome and Principe',
  'Saudi Arabia', 'Senegal', 'Serbia', 'Seychelles', 'Sierra Leone', 'Singapore',
  'Slovakia', 'Slovenia', 'Solomon Islands', 'Somalia', 'South Africa', 'South Korea',
  'South Sudan', 'Spain', 'Sri Lanka', 'Sudan', 'Suriname', 'Sweden', 'Switzerland',
  'Syria', 'Taiwan', 'Tajikistan', 'Tanzania', 'Thailand', 'Timor-Leste', 'Togo',
  'Tonga', 'Trinidad and Tobago', 'Tunisia', 'Turkey', 'Turkmenistan', 'Tuvalu',
  'Uganda', 'Ukraine', 'United Arab Emirates', 'United Kingdom', 'United States',
  'Uruguay', 'Uzbekistan', 'Vanuatu', 'Vatican City', 'Venezuela', 'Vietnam',
  'Yemen', 'Zambia', 'Zimbabwe'
];

// Major Indonesian Cities
const INDONESIAN_CITIES = [
  'Jakarta', 'Surabaya', 'Bandung', 'Medan', 'Semarang', 'Makassar',
  'Palembang', 'Tangerang', 'Depok', 'Bekasi', 'Denpasar', 'Batam',
  'Yogyakarta', 'Malang', 'Lampung', 'Pontianak', 'Banjarmasin',
  'Manado', 'Jayapura', 'Pekanbaru', 'Cirebon', 'Bogor', 'Serang',
  'Cilegon', 'Karawang', 'Purwakarta', 'Tasikmalaya', 'Garut',
  'Sukabumi', 'Indramayu', 'Kuningan', 'Majalengka', 'Cimahi',
  'Subang', 'Sumedang', 'Pangandaran', 'Ciamis', 'Cilacap',
  'Brebes', 'Tegal', 'Slawi', 'Rembang', 'Kudus', 'Pati',
  'Blora', 'Grobogan', 'Purwodadi', 'Salatiga', 'Madiun',
  'Magetan', 'Ngawi', 'Ponorogo', 'Pacitan', 'Wonogiri',
  'Sragen', 'Karanganyar', 'Solo', 'Klaten', 'Boyolali',
  'Sukoharjo', 'Teras', 'Sleman', 'Bantul', 'Gunung Kidul',
  'Wonokromo', 'Tuban', 'Lamongan', 'Gresik', 'Sidoarjo',
  'Mojokerto', 'Jombang', 'Nganjuk', 'Kediri', 'Tulungagung',
  'Blitar', 'Situbondo', 'Bondowoso', 'Jember', 'Lumajang',
  'Probolinggo', 'Pasuruan', 'Mojosari', 'Purbalingga', 'Banjarnegara',
  'Kebumen', 'Wonosobo', 'Magelang', 'Mungkidan', 'Kota Magelang',
  'Kota Salatiga', 'Kota Solo', 'Kota Semarang', 'Kota Pekalongan',
  'Kota Tegal', 'Kota Kediri', 'Kota Blitar', 'Kota Malang',
  'Kota Surabaya', 'Kota Mojokerto', 'Kota Madiun'
];

// Enhanced Inventory Detail Modal Component with Two Tables
const InventoryDetailModal = ({ open, onClose, item, allItems, onUpdate, onNotification, onRefresh }) => {
  const [generalData, setGeneralData] = useState(null);
  const [mutationHistory, setMutationHistory] = useState([]);
  const [editingMutation, setEditingMutation] = useState(null);
  const [newMutation, setNewMutation] = useState({
    tanggal: new Date().toISOString().split('T')[0],
    jam: new Date().toTimeString().slice(0, 5),
    jenis: 'Warehouse',
    jumlah: 0,
    pic: '',
    dokumen: '',
    kondisi: 'baik',
    keterangan: ''
  });
  const [isAddingMutation, setIsAddingMutation] = useState(false);
  const [loading, setLoading] = useState(false);
  const fileInputRef = useRef(null);

  // Document upload states
  const [uploadedDocuments, setUploadedDocuments] = useState([]);
  const [documentPreviewUrl, setDocumentPreviewUrl] = useState(null);
  const [showDocumentPreview, setShowDocumentPreview] = useState(false);

  // PIC list state
  const [picList, setPicList] = useState([]);
  const [customPicInput, setCustomPicInput] = useState('');

  // Helper function to safely extract dimensi/berat values from warehouse data
  const getSafeValue = useCallback((value) => {
    if (typeof value === 'string' || typeof value === 'number') {
      return value;
    }
    if (typeof value === 'object' && value !== null) {
      if (value.masuk !== undefined) return value.masuk;
      if (value.keluar !== undefined) return value.keluar;
      return JSON.stringify(value);
    }
    return '';
  }, []);

  // Get warehouse data to auto-fill pabean fields
  const getWarehouseData = useCallback(() => {
    try {
      const warehouseData = localStorage.getItem('warehouseData');
      if (warehouseData) {
        const parsed = JSON.parse(warehouseData);
        return parsed.consignments || [];
      }
    } catch (e) {
      console.warn('Failed to load warehouse data:', e);
    }
    return [];
  }, []);

  // Find matching warehouse entry for pabean data consistency
  const findMatchingWarehouseEntry = useCallback((inventoryItem) => {
    if (!inventoryItem) return null;
    const warehouseConsignments = getWarehouseData();

    // Match by no_dokumen, AWB, or BL
    return warehouseConsignments.find(c =>
      (c.id === inventoryItem.warehouseId) ||
      (c.noDokumen && c.noDokumen === inventoryItem.no_dokumen) ||
      (c.awbNumber && c.awbNumber === inventoryItem.awb) ||
      (c.blNumber && c.blNumber === inventoryItem.bl)
    );
  }, [getWarehouseData]);

  // Get all items with matching nomor pengajuan (no_dokumen)
  const getRelatedItems = useCallback(() => {
    if (!item || !item.no_dokumen) return [item];

    // Filter all items that have the same no_dokumen
    const related = (allItems || []).filter(i =>
      i.no_dokumen === item.no_dokumen
    );

    return related.length > 0 ? related : [item];
  }, [item, allItems]);

  // Load PIC list on mount
  useEffect(() => {
    const loadedPicList = mutationTrackingService.getPICList();
    setPicList(loadedPicList);
  }, []);

  // Initialize form data when item changes
  useEffect(() => {
    if (item) {
      // Find matching warehouse entry for pabean auto-fill
      const warehouseEntry = findMatchingWarehouseEntry(item);

      setGeneralData({
        id: item.id,
        no_dokumen: item.no_dokumen || '',
        awb: item.awb || '',
        bl: item.bl || '',
        // Auto-fill pabean data from warehouse if available
        noPabean: item.noPabean || warehouseEntry?.noPabean || '',
        jenisDokumenPabean: item.jenisDokumenPabean || warehouseEntry?.jenisDokumenPabean || '',
        kode_barang: item.kode_barang || '',
        nama_barang: item.nama_barang || '',
        pemilik: item.pemilik || item.consignee || '',
        shipper: item.shipper || '',
        hs_code: item.hs_code || '',
        country_of_origin: item.country_of_origin || '',
        jumlah_masuk: item.jumlah_masuk || item.quantity || 0,
        jumlah_keluar: item.jumlah_keluar || 0,
        jumlah_sisa: item.jumlah_sisa || item.quantity || 0,
        status_barang: item.status_barang || 'masuk warehouse',
        tanggal_masuk: item.tanggal_status || item.warehouseEntryDate || '',
        jam_masuk: item.jam_status || '',
        lokasi: item.lokasi || `${item.area || ''}/${item.row || ''}/${item.rack || ''}`,
        dimensi: item.dimensi || getSafeValue(warehouseEntry?.dimensi) || '',
        berat: item.berat || getSafeValue(warehouseEntry?.berat) || 0,
        condition: item.condition || 'baik',
        keterangan: item.keterangan || item.notes || '',
        warehouseId: item.warehouseId || warehouseEntry?.id || '',
        documents: item.documents || []
      });

      // Load mutation history from item or initialize empty
      const existingMutations = item.mutationHistory || [];
      setMutationHistory(existingMutations);

      // Load existing documents
      setUploadedDocuments(item.documents || []);
    }
  }, [item, findMatchingWarehouseEntry]);

  // Calculate remaining quantity based on mutations
  const calculateSisaBarang = useCallback(() => {
    if (!generalData) return 0;

    const jumlahMasuk = Number(generalData.jumlah_masuk) || 0;
    let totalKeluar = 0;

    mutationHistory.forEach(m => {
      if (m.jenis === 'Exit' || m.jenis === 'Event') {
        totalKeluar += Number(m.jumlah) || 0;
      } else if (m.jenis === 'Warehouse' && m.direction === 'IN') {
        totalKeluar -= Number(m.jumlah) || 0; // Returns add to stock
      }
    });

    return Math.max(0, jumlahMasuk - totalKeluar);
  }, [generalData, mutationHistory]);

  // Update sisa barang when mutations change
  useEffect(() => {
    if (generalData) {
      const newSisa = calculateSisaBarang();
      if (newSisa !== generalData.jumlah_sisa) {
        setGeneralData(prev => ({
          ...prev,
          jumlah_sisa: newSisa
        }));
      }
    }
  }, [mutationHistory, calculateSisaBarang, generalData]);

  const handleGeneralDataChange = (field, value) => {
    setGeneralData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleAddMutation = () => {
    if (!newMutation.jumlah || newMutation.jumlah <= 0) {
      if (onNotification) {
        onNotification({
          type: 'error',
          message: 'Jumlah mutasi harus lebih dari 0',
          timestamp: new Date().toISOString()
        });
      }
      return;
    }

    const mutation = {
      id: `MUT-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
      ...newMutation,
      jumlah: Number(newMutation.jumlah),
      createdAt: new Date().toISOString()
    };

    setMutationHistory(prev => [...prev, mutation]);
    setNewMutation({
      tanggal: new Date().toISOString().split('T')[0],
      jam: new Date().toTimeString().slice(0, 5),
      jenis: 'Warehouse',
      jumlah: 0,
      pic: '',
      dokumen: '',
      kondisi: 'baik',
      keterangan: ''
    });
    setIsAddingMutation(false);

    if (onNotification) {
      onNotification({
        type: 'success',
        message: 'Mutasi berhasil ditambahkan',
        timestamp: new Date().toISOString()
      });
    }
  };

  const handleEditMutation = (mutation) => {
    setEditingMutation({ ...mutation });
  };

  const handleSaveMutationEdit = () => {
    if (!editingMutation) return;

    setMutationHistory(prev =>
      prev.map(m => m.id === editingMutation.id ? {
        ...editingMutation,
        updatedAt: new Date().toISOString()
      } : m)
    );
    setEditingMutation(null);

    if (onNotification) {
      onNotification({
        type: 'success',
        message: 'Mutasi berhasil diperbarui',
        timestamp: new Date().toISOString()
      });
    }
  };

  const handleDeleteMutation = (mutationId) => {
    if (window.confirm('Apakah Anda yakin ingin menghapus mutasi ini?')) {
      setMutationHistory(prev => prev.filter(m => m.id !== mutationId));

      if (onNotification) {
        onNotification({
          type: 'success',
          message: 'Mutasi berhasil dihapus',
          timestamp: new Date().toISOString()
        });
      }
    }
  };

  // Update handleSaveAll to include documents
  const handleSaveAll = async () => {
    if (!generalData || !item) return;

    setLoading(true);
    try {
      const updatedItem = {
        ...item,
        ...generalData,
        mutationHistory: mutationHistory,
        documents: uploadedDocuments, // Include uploaded documents
        jumlah_keluar: mutationHistory
          .filter(m => m.jenis === 'Exit' || m.jenis === 'Event')
          .reduce((sum, m) => sum + (Number(m.jumlah) || 0), 0),
        jumlah_sisa: calculateSisaBarang(),
        updatedAt: new Date().toISOString()
      };

      if (onUpdate) {
        await onUpdate(updatedItem);
      }

      if (onNotification) {
        onNotification({
          type: 'success',
          message: 'Data inventory berhasil disimpan!',
          timestamp: new Date().toISOString()
        });
      }

      onClose();
    } catch (error) {
      console.error('Error saving inventory:', error);
      if (onNotification) {
        onNotification({
          type: 'error',
          message: 'Gagal menyimpan data: ' + error.message,
          timestamp: new Date().toISOString()
        });
      }
    } finally {
      setLoading(false);
    }
  };

  // Export functions
  const exportToPDF = () => {
    try {
      const doc = new jsPDF();
      const pageWidth = doc.internal.pageSize.getWidth();

      // Title
      doc.setFontSize(16);
      doc.text('DETAIL MUTASI INVENTORY', pageWidth / 2, 15, { align: 'center' });

      // General Info
      doc.setFontSize(12);
      doc.text(`No. Dokumen: ${generalData?.no_dokumen || '-'}`, 14, 30);
      doc.text(`AWB/BL: ${generalData?.awb || '-'} / ${generalData?.bl || '-'}`, 14, 38);
      doc.text(`No. Pabean: ${generalData?.noPabean || '-'} (${generalData?.jenisDokumenPabean || '-'})`, 14, 46);
      doc.text(`Nama Barang: ${generalData?.nama_barang || '-'}`, 14, 54);
      doc.text(`Tanggal Export: ${new Date().toLocaleDateString('id-ID')}`, 14, 62);

      // Mutation Table
      const tableData = mutationHistory.map((m, idx) => [
        idx + 1,
        m.tanggal || '-',
        m.jam || '-',
        m.jenis || '-',
        m.jumlah?.toLocaleString() || '0',
        m.pic || '-',
        m.dokumen || '-',
        m.keterangan || '-'
      ]);

      doc.autoTable({
        startY: 70,
        head: [['No', 'Tanggal', 'Jam', 'Jenis', 'Jumlah', 'PIC', 'Dokumen', 'Keterangan']],
        body: tableData,
        margin: { top: 70, bottom: 20, left: 14, right: 14 },
        styles: { fontSize: 8 },
        headStyles: { fillColor: [25, 118, 210] }
      });

      // Summary
      const finalY = doc.lastAutoTable.finalY + 10;
      doc.setFontSize(10);
      doc.text(`Total Masuk: ${generalData?.jumlah_masuk?.toLocaleString() || 0}`, 14, finalY);
      doc.text(`Total Keluar: ${(generalData?.jumlah_masuk - calculateSisaBarang())?.toLocaleString() || 0}`, 14, finalY + 8);
      doc.text(`Sisa Barang: ${calculateSisaBarang()?.toLocaleString() || 0}`, 14, finalY + 16);

      doc.save(`inventory_detail_${generalData?.no_dokumen || 'export'}_${Date.now()}.pdf`);

      if (onNotification) {
        onNotification({
          type: 'success',
          message: 'PDF berhasil diexport!',
          timestamp: new Date().toISOString()
        });
      }
    } catch (error) {
      console.error('PDF export error:', error);
      if (onNotification) {
        onNotification({
          type: 'error',
          message: 'Gagal export PDF: ' + error.message,
          timestamp: new Date().toISOString()
        });
      }
    }
  };

  const exportToXLS = () => {
    try {
      // General data sheet
      const generalSheet = XLSX.utils.json_to_sheet([{
        'No. Dokumen': generalData?.no_dokumen || '',
        'AWB': generalData?.awb || '',
        'BL': generalData?.bl || '',
        'No. Pabean': generalData?.noPabean || '',
        'Jenis Dokumen Pabean': generalData?.jenisDokumenPabean || '',
        'Kode Barang': generalData?.kode_barang || '',
        'Nama Barang': generalData?.nama_barang || '',
        'Pemilik': generalData?.pemilik || '',
        'Shipper': generalData?.shipper || '',
        'Jumlah Masuk': generalData?.jumlah_masuk || 0,
        'Jumlah Keluar': generalData?.jumlah_masuk - calculateSisaBarang() || 0,
        'Sisa Barang': calculateSisaBarang() || 0,
        'Status': generalData?.status_barang || '',
        'Lokasi': generalData?.lokasi || '',
        'Kondisi': generalData?.condition || ''
      }]);

      // Mutation history sheet
      const mutationSheet = XLSX.utils.json_to_sheet(mutationHistory.map((m, idx) => ({
        'No': idx + 1,
        'Tanggal': m.tanggal || '',
        'Jam': m.jam || '',
        'Jenis Mutasi': m.jenis || '',
        'Jumlah': m.jumlah || 0,
        'PIC': m.pic || '',
        'Dokumen': m.dokumen || '',
        'Keterangan': m.keterangan || ''
      })));

      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, generalSheet, 'Data Umum');
      XLSX.utils.book_append_sheet(wb, mutationSheet, 'Mutasi');

      XLSX.writeFile(wb, `inventory_detail_${generalData?.no_dokumen || 'export'}_${Date.now()}.xlsx`);

      if (onNotification) {
        onNotification({
          type: 'success',
          message: 'Excel berhasil diexport!',
          timestamp: new Date().toISOString()
        });
      }
    } catch (error) {
      console.error('Excel export error:', error);
      if (onNotification) {
        onNotification({
          type: 'error',
          message: 'Gagal export Excel: ' + error.message,
          timestamp: new Date().toISOString()
        });
      }
    }
  };

  const exportToCSV = () => {
    try {
      // Combine general data and mutations
      const headers = ['No', 'Tanggal', 'Jam', 'Jenis', 'Jumlah', 'PIC', 'Dokumen', 'Keterangan'];
      const rows = mutationHistory.map((m, idx) => [
        idx + 1,
        m.tanggal || '',
        m.jam || '',
        m.jenis || '',
        m.jumlah || 0,
        m.pic || '',
        m.dokumen || '',
        m.keterangan || ''
      ]);

      const csvContent = [
        `No. Dokumen: ${generalData?.no_dokumen || ''}`,
        `AWB/BL: ${generalData?.awb || ''} / ${generalData?.bl || ''}`,
        `No. Pabean: ${generalData?.noPabean || ''} (${generalData?.jenisDokumenPabean || ''})`,
        `Nama Barang: ${generalData?.nama_barang || ''}`,
        '',
        headers.join(','),
        ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
      ].join('\n');

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `inventory_detail_${generalData?.no_dokumen || 'export'}_${Date.now()}.csv`;
      a.click();
      URL.revokeObjectURL(url);

      if (onNotification) {
        onNotification({
          type: 'success',
          message: 'CSV berhasil diexport!',
          timestamp: new Date().toISOString()
        });
      }
    } catch (error) {
      console.error('CSV export error:', error);
      if (onNotification) {
        onNotification({
          type: 'error',
          message: 'Gagal export CSV: ' + error.message,
          timestamp: new Date().toISOString()
        });
      }
    }
  };

  // Document upload handler
  const handleDocumentUpload = (event) => {
    const files = Array.from(event.target.files);
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];

    files.forEach(file => {
      if (!allowedTypes.includes(file.type)) {
        if (onNotification) {
          onNotification({
            type: 'error',
            message: `File ${file.name} tidak didukung. Gunakan PDF, JPEG, atau PNG.`,
            timestamp: new Date().toISOString()
          });
        }
        return;
      }

      if (file.size > 10 * 1024 * 1024) { // 10MB limit
        if (onNotification) {
          onNotification({
            type: 'error',
            message: `File ${file.name} terlalu besar. Maksimal 10MB.`,
            timestamp: new Date().toISOString()
          });
        }
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const document = {
          id: `DOC-${Date.now()}-${Math.random().toString(36).substr(2, 6)}`,
          name: file.name,
          type: file.type,
          size: file.size,
          data: e.target.result, // Base64 data
          uploadDate: new Date().toISOString()
        };

        setUploadedDocuments(prev => [...prev, document]);
      };
      reader.readAsDataURL(file);
    });

    // Reset file input
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  // Remove document
  const handleRemoveDocument = (docId) => {
    setUploadedDocuments(prev => prev.filter(doc => doc.id !== docId));
  };

  // Preview document
  const handlePreviewDocument = (doc) => {
    setDocumentPreviewUrl(doc.data);
    setShowDocumentPreview(true);
  };

  // Format file size
  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  // Get file icon based on type
  const getFileIcon = (type) => {
    if (type.includes('pdf')) return <PdfIcon color="error" />;
    if (type.includes('image')) return <ImageIcon color="primary" />;
    return <FileIcon color="action" />;
  };

  // Add custom PIC to list
  const handleAddPIC = (picName) => {
    if (picName && !picList.includes(picName)) {
      const updatedList = [...picList, picName];
      setPicList(updatedList);
      mutationTrackingService.addPIC(picName);
    }
  };

  if (!generalData) return null;

  const relatedItems = getRelatedItems();

  return (
    <Dialog open={open} onClose={onClose} maxWidth="xl" fullWidth>
      <DialogTitle sx={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        bgcolor: 'primary.main',
        color: 'white',
        py: 1.5
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          <InventoryIcon />
          <Typography variant="h6">Detail Mutasi Inventory - {generalData.no_dokumen || 'New'}</Typography>
        </Box>
        <Box sx={{ display: 'flex', gap: 1 }}>
          <Tooltip title="Export PDF">
            <IconButton onClick={exportToPDF} sx={{ color: 'white' }}>
              <PdfIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Export Excel">
            <IconButton onClick={exportToXLS} sx={{ color: 'white' }}>
              <ExportIcon />
            </IconButton>
          </Tooltip>
          <Tooltip title="Export CSV">
            <IconButton onClick={exportToCSV} sx={{ color: 'white' }}>
              <FileIcon />
            </IconButton>
          </Tooltip>
          <IconButton onClick={onClose} sx={{ color: 'white' }}>
            <CloseIcon />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent sx={{ mt: 2, maxHeight: '80vh', overflowY: 'auto' }}>
        {/* Related Items Alert */}
        {relatedItems.length > 1 && (
          <Alert severity="info" sx={{ mb: 2 }}>
            <Typography variant="body2">
              Ditemukan <strong>{relatedItems.length} item</strong> dengan nomor pengajuan yang sama ({generalData.no_dokumen})
            </Typography>
          </Alert>
        )}

        {/* TABLE 1: Data Umum (General Data) - Modern Redesign */}
        <Card sx={{
          mb: 3,
          borderRadius: 3,
          background: 'linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)',
          boxShadow: '0 10px 40px rgba(0,0,0,0.08)',
          border: '1px solid rgba(0,0,0,0.05)'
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
                <DocumentIcon sx={{ color: 'white', fontSize: 28 }} />
              </Box>
              <Box>
                <Typography variant="h5" sx={{ fontWeight: 700, color: '#1e293b', letterSpacing: '-0.5px' }}>
                  Tabel 1: Data Umum
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  Informasi dasar dokumen dan barang
                </Typography>
              </Box>
            </Box>

            {/* Modern Grid Layout for Data Umum */}
            <Grid container spacing={3}>
              {/* Document Info Section */}
              <Grid item xs={12}>
                <Box sx={{
                  p: 2.5,
                  borderRadius: 2,
                  bgcolor: 'rgba(25, 118, 210, 0.04)',
                  border: '1px solid rgba(25, 118, 210, 0.1)'
                }}>
                  <Typography variant="subtitle2" sx={{
                    mb: 2,
                    fontWeight: 600,
                    color: '#1976d2',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    fontSize: '0.75rem'
                  }}>
                    📄 Informasi Dokumen
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} md={4}>
                      <TextField
                        fullWidth
                        label="No. Dokumen"
                        size="small"
                        value={generalData.no_dokumen}
                        onChange={(e) => handleGeneralDataChange('no_dokumen', e.target.value)}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            bgcolor: 'white',
                            '&:hover': { bgcolor: 'rgba(25, 118, 210, 0.02)' }
                          }
                        }}
                      />
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <TextField
                        fullWidth
                        label="No. AWB"
                        size="small"
                        value={generalData.awb}
                        onChange={(e) => handleGeneralDataChange('awb', e.target.value)}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            bgcolor: 'white'
                          }
                        }}
                      />
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <TextField
                        fullWidth
                        label="No. BL"
                        size="small"
                        value={generalData.bl}
                        onChange={(e) => handleGeneralDataChange('bl', e.target.value)}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            bgcolor: 'white'
                          }
                        }}
                      />
                    </Grid>
                  </Grid>
                </Box>
              </Grid>

              {/* Customs Info Section */}
              <Grid item xs={12}>
                <Box sx={{
                  p: 2.5,
                  borderRadius: 2,
                  bgcolor: 'rgba(156, 39, 176, 0.04)',
                  border: '1px solid rgba(156, 39, 176, 0.1)'
                }}>
                  <Typography variant="subtitle2" sx={{
                    mb: 2,
                    fontWeight: 600,
                    color: '#9c27b0',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    fontSize: '0.75rem'
                  }}>
                    🏛️ Informasi Pabean
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} md={6}>
                      <TextField
                        fullWidth
                        label="No. Pabean"
                        size="small"
                        value={generalData.noPabean}
                        onChange={(e) => handleGeneralDataChange('noPabean', e.target.value)}
                        placeholder="Auto-filled dari Warehouse"
                        helperText={generalData.warehouseId ? `Linked: ${generalData.warehouseId}` : ''}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            bgcolor: 'white'
                          }
                        }}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <FormControl fullWidth size="small">
                        <InputLabel>Jenis Dokumen Pabean</InputLabel>
                        <Select
                          value={generalData.jenisDokumenPabean}
                          onChange={(e) => handleGeneralDataChange('jenisDokumenPabean', e.target.value)}
                          label="Jenis Dokumen Pabean"
                          sx={{ borderRadius: 2, bgcolor: 'white' }}
                        >
                          <MenuItem value="">-- Pilih Jenis --</MenuItem>
                          {JENIS_DOKUMEN_PABEAN_OPTIONS.map(opt => (
                            <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>
                  </Grid>
                </Box>
              </Grid>

              {/* Item Info Section */}
              <Grid item xs={12}>
                <Box sx={{
                  p: 2.5,
                  borderRadius: 2,
                  bgcolor: 'rgba(76, 175, 80, 0.04)',
                  border: '1px solid rgba(76, 175, 80, 0.1)'
                }}>
                  <Typography variant="subtitle2" sx={{
                    mb: 2,
                    fontWeight: 600,
                    color: '#4caf50',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    fontSize: '0.75rem'
                  }}>
                    📦 Informasi Barang
                  </Typography>
                  <Grid container spacing={2}>
                    <Grid item xs={12} md={4}>
                      <TextField
                        fullWidth
                        label="Kode Barang"
                        size="small"
                        value={generalData.kode_barang}
                        onChange={(e) => handleGeneralDataChange('kode_barang', e.target.value)}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            bgcolor: 'white'
                          }
                        }}
                      />
                    </Grid>
                    <Grid item xs={12} md={8}>
                      <TextField
                        fullWidth
                        label="Nama Barang"
                        size="small"
                        value={generalData.nama_barang}
                        onChange={(e) => handleGeneralDataChange('nama_barang', e.target.value)}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            bgcolor: 'white'
                          }
                        }}
                      />
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <Box sx={{
                        p: 2,
                        borderRadius: 2,
                        bgcolor: 'white',
                        border: '1px solid rgba(0,0,0,0.08)'
                      }}>
                        <Typography variant="caption" sx={{ color: 'text.secondary' }}>Pemilik</Typography>
                        <Typography variant="body1" sx={{ fontWeight: 500 }}>{generalData.pemilik || '-'}</Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={12} md={6}>
                      <Box sx={{
                        p: 2,
                        borderRadius: 2,
                        bgcolor: 'white',
                        border: '1px solid rgba(0,0,0,0.08)'
                      }}>
                        <Typography variant="caption" sx={{ color: 'text.secondary' }}>Shipper</Typography>
                        <Typography variant="body1" sx={{ fontWeight: 500 }}>{generalData.shipper || '-'}</Typography>
                      </Box>
                    </Grid>
                  </Grid>
                </Box>
              </Grid>

              {/* Quantity & Status Section */}
              <Grid item xs={12}>
                <Box sx={{
                  p: 2.5,
                  borderRadius: 2,
                  bgcolor: 'rgba(255, 152, 0, 0.04)',
                  border: '1px solid rgba(255, 152, 0, 0.1)'
                }}>
                  <Typography variant="subtitle2" sx={{
                    mb: 2,
                    fontWeight: 600,
                    color: '#ff9800',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    fontSize: '0.75rem'
                  }}>
                    📊 Kuantitas & Status
                  </Typography>
                  <Grid container spacing={2}>
                    {/* Quantity Cards */}
                    <Grid item xs={12} md={4}>
                      <Box sx={{
                        p: 2.5,
                        borderRadius: 2,
                        background: 'linear-gradient(135deg, #4caf50 0%, #66bb6a 100%)',
                        color: 'white',
                        textAlign: 'center',
                        boxShadow: '0 4px 12px rgba(76, 175, 80, 0.25)'
                      }}>
                        <Typography variant="caption" sx={{ opacity: 0.9, fontWeight: 500 }}>JUMLAH MASUK</Typography>
                        <Typography variant="h4" sx={{ fontWeight: 700, mt: 0.5 }}>
                          {generalData.jumlah_masuk?.toLocaleString() || 0}
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <Box sx={{
                        p: 2.5,
                        borderRadius: 2,
                        background: 'linear-gradient(135deg, #f44336 0%, #ef5350 100%)',
                        color: 'white',
                        textAlign: 'center',
                        boxShadow: '0 4px 12px rgba(244, 67, 54, 0.25)'
                      }}>
                        <Typography variant="caption" sx={{ opacity: 0.9, fontWeight: 500 }}>JUMLAH KELUAR</Typography>
                        <Typography variant="h4" sx={{ fontWeight: 700, mt: 0.5 }}>
                          {(generalData.jumlah_masuk - calculateSisaBarang())?.toLocaleString() || 0}
                        </Typography>
                      </Box>
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <Box sx={{
                        p: 2.5,
                        borderRadius: 2,
                        background: 'linear-gradient(135deg, #2196f3 0%, #42a5f5 100%)',
                        color: 'white',
                        textAlign: 'center',
                        boxShadow: '0 4px 12px rgba(33, 150, 243, 0.25)'
                      }}>
                        <Typography variant="caption" sx={{ opacity: 0.9, fontWeight: 500 }}>SISA BARANG</Typography>
                        <Typography variant="h4" sx={{ fontWeight: 700, mt: 0.5 }}>
                          {calculateSisaBarang()?.toLocaleString() || 0}
                        </Typography>
                      </Box>
                    </Grid>

                    {/* Status & Condition */}
                    <Grid item xs={12} md={4}>
                      <TextField
                        fullWidth
                        label="Tanggal Masuk"
                        type="date"
                        size="small"
                        value={generalData.tanggal_masuk}
                        onChange={(e) => handleGeneralDataChange('tanggal_masuk', e.target.value)}
                        InputLabelProps={{ shrink: true }}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            bgcolor: 'white'
                          }
                        }}
                      />
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <TextField
                        fullWidth
                        label="Lokasi (Area/Row/Rack)"
                        size="small"
                        value={generalData.lokasi}
                        onChange={(e) => handleGeneralDataChange('lokasi', e.target.value)}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            bgcolor: 'white'
                          }
                        }}
                      />
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <FormControl fullWidth size="small">
                        <InputLabel>Status Barang</InputLabel>
                        <Select
                          value={generalData.status_barang}
                          onChange={(e) => handleGeneralDataChange('status_barang', e.target.value)}
                          label="Status Barang"
                          sx={{ borderRadius: 2, bgcolor: 'white' }}
                        >
                          {STATUS_BARANG_OPTIONS.map(status => (
                            <MenuItem key={status} value={status}>{status}</MenuItem>
                          ))}
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12} md={4}>
                      <FormControl fullWidth size="small">
                        <InputLabel>Kondisi</InputLabel>
                        <Select
                          value={generalData.condition}
                          onChange={(e) => handleGeneralDataChange('condition', e.target.value)}
                          label="Kondisi"
                          sx={{ borderRadius: 2, bgcolor: 'white' }}
                        >
                          <MenuItem value="baik">
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'success.main' }} />
                              Baik
                            </Box>
                          </MenuItem>
                          <MenuItem value="rusak">
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'error.main' }} />
                              Rusak
                            </Box>
                          </MenuItem>
                          <MenuItem value="habis_pakai">
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'warning.main' }} />
                              Habis Pakai
                            </Box>
                          </MenuItem>
                          <MenuItem value="penjualan_dn">
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'info.main' }} />
                              Penjualan DN
                            </Box>
                          </MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>
                    <Grid item xs={12} md={8}>
                      <TextField
                        fullWidth
                        label="Keterangan"
                        size="small"
                        multiline
                        rows={2}
                        value={generalData.keterangan}
                        onChange={(e) => handleGeneralDataChange('keterangan', e.target.value)}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 2,
                            bgcolor: 'white'
                          }
                        }}
                      />
                    </Grid>
                  </Grid>
                </Box>
              </Grid>

              {/* Document Upload Section */}
              <Grid item xs={12}>
                <Box sx={{
                  p: 2.5,
                  borderRadius: 2,
                  bgcolor: 'rgba(233, 30, 99, 0.04)',
                  border: '1px solid rgba(233, 30, 99, 0.1)'
                }}>
                  <Typography variant="subtitle2" sx={{
                    mb: 2,
                    fontWeight: 600,
                    color: '#e91e63',
                    textTransform: 'uppercase',
                    letterSpacing: '0.5px',
                    fontSize: '0.75rem'
                  }}>
                    📎 Dokumen Pendukung
                  </Typography>

                  <Box sx={{ display: 'flex', gap: 2, mb: 2, flexWrap: 'wrap' }}>
                    <Button
                      variant="outlined"
                      component="label"
                      startIcon={<UploadIcon />}
                      sx={{
                        borderRadius: 2,
                        borderStyle: 'dashed',
                        borderWidth: 2,
                        py: 1.5,
                        px: 3,
                        '&:hover': {
                          borderStyle: 'dashed',
                          bgcolor: 'rgba(233, 30, 99, 0.04)'
                        }
                      }}
                    >
                      Upload File (PDF, JPEG, PNG)
                      <input
                        ref={fileInputRef}
                        type="file"
                        multiple
                        accept=".pdf,.jpg,.jpeg,.png"
                        onChange={handleDocumentUpload}
                        style={{ display: 'none' }}
                      />
                    </Button>
                    <Typography variant="body2" sx={{ color: 'text.secondary', alignSelf: 'center' }}>
                      Maks. 10MB per file
                    </Typography>
                  </Box>

                  {/* Uploaded Documents List */}
                  {uploadedDocuments.length > 0 && (
                    <Box sx={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      gap: 1.5,
                      p: 2,
                      bgcolor: 'white',
                      borderRadius: 2,
                      border: '1px solid rgba(0,0,0,0.08)'
                    }}>
                      {uploadedDocuments.map((doc) => (
                        <Chip
                          key={doc.id}
                          icon={getFileIcon(doc.type)}
                          label={
                            <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                              <Typography variant="body2" sx={{ fontWeight: 500, maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                                {doc.name}
                              </Typography>
                              <Typography variant="caption" sx={{ color: 'text.secondary' }}>
                                {formatFileSize(doc.size)}
                              </Typography>
                            </Box>
                          }
                          variant="outlined"
                          onDelete={() => handleRemoveDocument(doc.id)}
                          onClick={() => handlePreviewDocument(doc)}
                          sx={{
                            height: 'auto',
                            py: 1,
                            borderRadius: 2,
                            cursor: 'pointer',
                            '&:hover': { bgcolor: 'rgba(0,0,0,0.04)' }
                          }}
                        />
                      ))}
                    </Box>
                  )}

                  {uploadedDocuments.length === 0 && (
                    <Box sx={{
                      p: 3,
                      textAlign: 'center',
                      bgcolor: 'white',
                      borderRadius: 2,
                      border: '1px dashed rgba(0,0,0,0.15)'
                    }}>
                      <FileIcon sx={{ fontSize: 40, color: 'text.disabled', mb: 1 }} />
                      <Typography variant="body2" color="text.secondary">
                        Belum ada dokumen di-upload
                      </Typography>
                    </Box>
                  )}
                </Box>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {/* TABLE 2: Data Mutasi Barang - Modern Redesign */}
        <Card sx={{
          mb: 3,
          borderRadius: 3,
          background: 'linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)',
          boxShadow: '0 10px 40px rgba(0,0,0,0.08)',
          border: '1px solid rgba(0,0,0,0.05)'
        }}>
          <CardContent sx={{ p: 3 }}>
            <Box sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 2,
              mb: 3,
              pb: 2,
              borderBottom: '2px solid',
              borderImage: 'linear-gradient(90deg, #ff9800, #ffb74d, transparent) 1'
            }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                <Box sx={{
                  width: 48,
                  height: 48,
                  borderRadius: 2,
                  background: 'linear-gradient(135deg, #ff9800 0%, #ffb74d 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 4px 12px rgba(255, 152, 0, 0.3)'
                }}>
                  <HistoryIcon sx={{ color: 'white', fontSize: 28 }} />
                </Box>
                <Box>
                  <Typography variant="h5" sx={{ fontWeight: 700, color: '#1e293b', letterSpacing: '-0.5px' }}>
                    Tabel 2: Data Mutasi Barang
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    Riwayat pergerakan dan mutasi inventory
                  </Typography>
                </Box>
              </Box>
              <Button
                variant="contained"
                startIcon={<AddIcon />}
                onClick={() => setIsAddingMutation(true)}
                size="small"
                sx={{
                  borderRadius: 2,
                  px: 3,
                  background: 'linear-gradient(135deg, #ff9800 0%, #ffb74d 100%)',
                  boxShadow: '0 4px 12px rgba(255, 152, 0, 0.25)',
                  '&:hover': {
                    background: 'linear-gradient(135deg, #f57c00 0%, #ff9800 100%)',
                  }
                }}
              >
                Tambah Mutasi
              </Button>
            </Box>

            {/* Add Mutation Form - Enhanced with PIC Dropdown */}
            {isAddingMutation && (
              <Paper sx={{
                p: 3,
                mb: 2,
                borderRadius: 2,
                background: 'linear-gradient(145deg, #fafbfc 0%, #f0f4f8 100%)',
                border: '1px solid rgba(25, 118, 210, 0.15)'
              }}>
                <Typography variant="subtitle1" sx={{
                  mb: 2.5,
                  fontWeight: 700,
                  color: '#1976d2',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1
                }}>
                  <AddIcon /> Tambah Mutasi Baru
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={2}>
                    <TextField
                      fullWidth
                      label="Tanggal"
                      type="date"
                      size="small"
                      value={newMutation.tanggal}
                      onChange={(e) => setNewMutation(prev => ({ ...prev, tanggal: e.target.value }))}
                      InputLabelProps={{ shrink: true }}
                      sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2, bgcolor: 'white' } }}
                    />
                  </Grid>
                  <Grid item xs={12} md={2}>
                    <TextField
                      fullWidth
                      label="Jam"
                      type="time"
                      size="small"
                      value={newMutation.jam}
                      onChange={(e) => setNewMutation(prev => ({ ...prev, jam: e.target.value }))}
                      InputLabelProps={{ shrink: true }}
                      sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2, bgcolor: 'white' } }}
                    />
                  </Grid>
                  <Grid item xs={12} md={2}>
                    <FormControl fullWidth size="small">
                      <InputLabel>Jenis Mutasi</InputLabel>
                      <Select
                        value={newMutation.jenis}
                        onChange={(e) => setNewMutation(prev => ({ ...prev, jenis: e.target.value }))}
                        label="Jenis Mutasi"
                        sx={{ borderRadius: 2, bgcolor: 'white' }}
                      >
                        {MUTATION_STATUS_OPTIONS.map(opt => (
                          <MenuItem key={opt.value} value={opt.value}>{opt.label}</MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12} md={1}>
                    <TextField
                      fullWidth
                      label="Jumlah"
                      type="number"
                      size="small"
                      value={newMutation.jumlah}
                      onChange={(e) => setNewMutation(prev => ({ ...prev, jumlah: Number(e.target.value) }))}
                      inputProps={{ min: 0 }}
                      sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2, bgcolor: 'white' } }}
                    />
                  </Grid>
                  <Grid item xs={12} md={2}>
                    {/* PIC Dropdown with Add Capability */}
                    <Autocomplete
                      fullWidth
                      freeSolo
                      options={picList}
                      value={newMutation.pic}
                      onChange={(event, newValue) => {
                        setNewMutation(prev => ({ ...prev, pic: newValue || '' }));
                        // Add to PIC list if new
                        if (newValue && !picList.includes(newValue)) {
                          handleAddPIC(newValue);
                        }
                      }}
                      onInputChange={(event, inputValue) => {
                        setNewMutation(prev => ({ ...prev, pic: inputValue }));
                      }}
                      renderInput={(params) => (
                        <TextField
                          {...params}
                          label="PIC"
                          size="small"
                          placeholder="Pilih atau ketik nama"
                          sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2, bgcolor: 'white' } }}
                        />
                      )}
                      renderOption={(props, option) => (
                        <li {...props}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Box sx={{
                              width: 28, height: 28, borderRadius: '50%',
                              bgcolor: 'primary.light', color: 'white',
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                              fontSize: '0.75rem', fontWeight: 600
                            }}>
                              {option.charAt(0).toUpperCase()}
                            </Box>
                            {option}
                          </Box>
                        </li>
                      )}
                      noOptionsText={
                        <Box sx={{ p: 1, color: 'primary.main' }}>
                          Tekan Enter untuk menambah PIC baru
                        </Box>
                      }
                    />
                  </Grid>
                  <Grid item xs={12} md={2}>
                    <FormControl fullWidth size="small">
                      <InputLabel>Kondisi</InputLabel>
                      <Select
                        value={newMutation.kondisi}
                        onChange={(e) => setNewMutation(prev => ({ ...prev, kondisi: e.target.value }))}
                        label="Kondisi"
                        sx={{ borderRadius: 2, bgcolor: 'white' }}
                      >
                        <MenuItem value="baik">
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'success.main' }} />
                            Baik
                          </Box>
                        </MenuItem>
                        <MenuItem value="rusak">
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'error.main' }} />
                            Rusak
                          </Box>
                        </MenuItem>
                        <MenuItem value="habis_pakai">
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'warning.main' }} />
                            Habis Pakai
                          </Box>
                        </MenuItem>
                        <MenuItem value="penjualan_dn">
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            <Box sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: 'info.main' }} />
                            Penjualan DN
                          </Box>
                        </MenuItem>
                      </Select>
                    </FormControl>
                  </Grid>
                  <Grid item xs={12} md={3}>
                    <TextField
                      fullWidth
                      label="Keterangan"
                      size="small"
                      value={newMutation.keterangan}
                      onChange={(e) => setNewMutation(prev => ({ ...prev, keterangan: e.target.value }))}
                      sx={{ '& .MuiOutlinedInput-root': { borderRadius: 2, bgcolor: 'white' } }}
                    />
                  </Grid>
                </Grid>
                <Box sx={{ mt: 2.5, display: 'flex', gap: 1.5, justifyContent: 'flex-end' }}>
                  <Button
                    onClick={() => setIsAddingMutation(false)}
                    size="small"
                    sx={{ borderRadius: 2, px: 3 }}
                  >
                    Batal
                  </Button>
                  <Button
                    variant="contained"
                    onClick={handleAddMutation}
                    size="small"
                    sx={{
                      borderRadius: 2,
                      px: 3,
                      background: 'linear-gradient(135deg, #1976d2 0%, #42a5f5 100%)',
                      boxShadow: '0 4px 12px rgba(25, 118, 210, 0.25)'
                    }}
                  >
                    Simpan Mutasi
                  </Button>
                </Box>
              </Paper>
            )}

            {/* Mutation History Table */}
            <TableContainer component={Paper} sx={{
              borderRadius: 2,
              border: '1px solid rgba(255, 152, 0, 0.2)',
              overflow: 'hidden'
            }}>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ background: 'linear-gradient(135deg, #ff9800 0%, #ffb74d 100%)' }}>
                    <TableCell sx={{ color: 'white', fontWeight: 600, fontSize: '0.75rem', py: 1.5 }}>No</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 600, fontSize: '0.75rem', py: 1.5 }}>Tanggal</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 600, fontSize: '0.75rem', py: 1.5 }}>Jam</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 600, fontSize: '0.75rem', py: 1.5 }}>Jenis Mutasi</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 600, fontSize: '0.75rem', py: 1.5 }}>Jumlah</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 600, fontSize: '0.75rem', py: 1.5 }}>PIC</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 600, fontSize: '0.75rem', py: 1.5 }}>Kondisi</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 600, fontSize: '0.75rem', py: 1.5 }}>Dokumen</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 600, fontSize: '0.75rem', py: 1.5 }}>Keterangan</TableCell>
                    <TableCell sx={{ color: 'white', fontWeight: 600, fontSize: '0.75rem', py: 1.5 }} align="center">Aksi</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {mutationHistory.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={10} align="center" sx={{ py: 4 }}>
                        <Typography color="text.secondary">
                          Belum ada data mutasi. Klik "Tambah Mutasi" untuk menambahkan.
                        </Typography>
                      </TableCell>
                    </TableRow>
                  ) : (
                    mutationHistory.map((mutation, index) => (
                      <TableRow
                        key={mutation.id}
                        hover
                        sx={{
                          bgcolor: editingMutation?.id === mutation.id ? 'warning.50' : 'inherit'
                        }}
                      >
                        <TableCell>{index + 1}</TableCell>
                        <TableCell>
                          {editingMutation?.id === mutation.id ? (
                            <TextField
                              type="date"
                              size="small"
                              value={editingMutation.tanggal}
                              onChange={(e) => setEditingMutation(prev => ({ ...prev, tanggal: e.target.value }))}
                              variant="standard"
                            />
                          ) : (
                            mutation.tanggal || '-'
                          )}
                        </TableCell>
                        <TableCell>
                          {editingMutation?.id === mutation.id ? (
                            <TextField
                              type="time"
                              size="small"
                              value={editingMutation.jam}
                              onChange={(e) => setEditingMutation(prev => ({ ...prev, jam: e.target.value }))}
                              variant="standard"
                            />
                          ) : (
                            mutation.jam || '-'
                          )}
                        </TableCell>
                        <TableCell>
                          {editingMutation?.id === mutation.id ? (
                            <Select
                              size="small"
                              value={editingMutation.jenis}
                              onChange={(e) => setEditingMutation(prev => ({ ...prev, jenis: e.target.value }))}
                              variant="standard"
                            >
                              {MUTATION_STATUS_OPTIONS.map(opt => (
                                <MenuItem key={opt.value} value={opt.value}>{opt.value}</MenuItem>
                              ))}
                            </Select>
                          ) : (
                            <Chip
                              label={mutation.jenis}
                              size="small"
                              color={
                                mutation.jenis === 'Exit' ? 'error' :
                                  mutation.jenis === 'Event' ? 'warning' :
                                    'success'
                              }
                              variant="outlined"
                            />
                          )}
                        </TableCell>
                        <TableCell>
                          {editingMutation?.id === mutation.id ? (
                            <TextField
                              type="number"
                              size="small"
                              value={editingMutation.jumlah}
                              onChange={(e) => setEditingMutation(prev => ({ ...prev, jumlah: Number(e.target.value) }))}
                              variant="standard"
                              inputProps={{ min: 0 }}
                              sx={{ width: 80 }}
                            />
                          ) : (
                            <Typography sx={{
                              fontWeight: 'bold', color:
                                mutation.jenis === 'Exit' ? 'error.main' :
                                  mutation.jenis === 'Event' ? 'warning.main' :
                                    'success.main'
                            }}>
                              {mutation.jenis === 'Warehouse' ? '+' : '-'}{mutation.jumlah?.toLocaleString() || 0}
                            </Typography>
                          )}
                        </TableCell>
                        <TableCell>
                          {editingMutation?.id === mutation.id ? (
                            <Autocomplete
                              fullWidth
                              freeSolo
                              options={picList}
                              value={editingMutation.pic}
                              onChange={(event, newValue) => {
                                setEditingMutation(prev => ({ ...prev, pic: newValue || '' }));
                                if (newValue && !picList.includes(newValue)) {
                                  handleAddPIC(newValue);
                                }
                              }}
                              onInputChange={(event, inputValue) => {
                                setEditingMutation(prev => ({ ...prev, pic: inputValue }));
                              }}
                              renderInput={(params) => (
                                <TextField
                                  {...params}
                                  size="small"
                                  variant="standard"
                                  placeholder="Pilih PIC"
                                />
                              )}
                              size="small"
                            />
                          ) : (
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                              <Box sx={{
                                width: 24, height: 24, borderRadius: '50%',
                                bgcolor: 'primary.light', color: 'white',
                                display: 'flex', alignItems: 'center', justifyContent: 'center',
                                fontSize: '0.65rem', fontWeight: 600
                              }}>
                                {(mutation.pic || '?').charAt(0).toUpperCase()}
                              </Box>
                              <Typography variant="body2">{mutation.pic || '-'}</Typography>
                            </Box>
                          )}
                        </TableCell>
                        <TableCell>
                          {editingMutation?.id === mutation.id ? (
                            <Select
                              size="small"
                              value={editingMutation.kondisi || 'baik'}
                              onChange={(e) => setEditingMutation(prev => ({ ...prev, kondisi: e.target.value }))}
                              variant="standard"
                            >
                              <MenuItem value="baik">Baik</MenuItem>
                              <MenuItem value="rusak">Rusak</MenuItem>
                              <MenuItem value="habis_pakai">Habis Pakai</MenuItem>
                              <MenuItem value="penjualan_dn">Penjualan DN</MenuItem>
                            </Select>
                          ) : (
                            <Chip
                              label={
                                mutation.kondisi === 'baik' ? 'Baik' :
                                  mutation.kondisi === 'rusak' ? 'Rusak' :
                                    mutation.kondisi === 'habis_pakai' ? 'Habis Pakai' :
                                      mutation.kondisi === 'penjualan_dn' ? 'Penjualan DN' :
                                        mutation.kondisi || 'Baik'
                              }
                              size="small"
                              color={
                                mutation.kondisi === 'baik' ? 'success' :
                                  mutation.kondisi === 'rusak' ? 'error' :
                                    mutation.kondisi === 'habis_pakai' ? 'warning' :
                                      mutation.kondisi === 'penjualan_dn' ? 'info' :
                                        'success'
                              }
                              variant="outlined"
                            />
                          )}
                        </TableCell>
                        <TableCell>
                          {editingMutation?.id === mutation.id ? (
                            <TextField
                              size="small"
                              value={editingMutation.dokumen}
                              onChange={(e) => setEditingMutation(prev => ({ ...prev, dokumen: e.target.value }))}
                              variant="standard"
                            />
                          ) : (
                            mutation.dokumen || '-'
                          )}
                        </TableCell>
                        <TableCell>
                          {editingMutation?.id === mutation.id ? (
                            <TextField
                              size="small"
                              value={editingMutation.keterangan}
                              onChange={(e) => setEditingMutation(prev => ({ ...prev, keterangan: e.target.value }))}
                              variant="standard"
                            />
                          ) : (
                            mutation.keterangan || '-'
                          )}
                        </TableCell>
                        <TableCell align="center">
                          {editingMutation?.id === mutation.id ? (
                            <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
                              <Tooltip title="Simpan">
                                <IconButton size="small" color="success" onClick={handleSaveMutationEdit}>
                                  <SaveIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Batal">
                                <IconButton size="small" onClick={() => setEditingMutation(null)}>
                                  <CloseIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            </Box>
                          ) : (
                            <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
                              <Tooltip title="Edit">
                                <IconButton size="small" color="primary" onClick={() => handleEditMutation(mutation)}>
                                  <EditIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Hapus">
                                <IconButton size="small" color="error" onClick={() => handleDeleteMutation(mutation.id)}>
                                  <DeleteIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            </Box>
                          )}
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </TableContainer>

            {/* Summary - Modern Style */}
            {mutationHistory.length > 0 && (
              <Box sx={{
                mt: 3,
                p: 2.5,
                borderRadius: 2,
                bgcolor: 'rgba(255, 152, 0, 0.04)',
                border: '1px solid rgba(255, 152, 0, 0.1)'
              }}>
                <Typography variant="subtitle2" sx={{
                  mb: 2,
                  fontWeight: 600,
                  color: '#ff9800',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                  fontSize: '0.75rem'
                }}>
                  📊 Ringkasan Mutasi
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={4}>
                    <Box sx={{
                      p: 2.5,
                      borderRadius: 2,
                      background: 'linear-gradient(135deg, #4caf50 0%, #66bb6a 100%)',
                      color: 'white',
                      textAlign: 'center',
                      boxShadow: '0 4px 12px rgba(76, 175, 80, 0.25)'
                    }}>
                      <Typography variant="caption" sx={{ opacity: 0.9, fontWeight: 500 }}>TOTAL MUTASI MASUK</Typography>
                      <Typography variant="h4" sx={{ fontWeight: 700, mt: 0.5 }}>
                        +{mutationHistory
                          .filter(m => m.jenis === 'Warehouse')
                          .reduce((sum, m) => sum + (Number(m.jumlah) || 0), 0)
                          .toLocaleString()}
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Box sx={{
                      p: 2.5,
                      borderRadius: 2,
                      background: 'linear-gradient(135deg, #f44336 0%, #ef5350 100%)',
                      color: 'white',
                      textAlign: 'center',
                      boxShadow: '0 4px 12px rgba(244, 67, 54, 0.25)'
                    }}>
                      <Typography variant="caption" sx={{ opacity: 0.9, fontWeight: 500 }}>TOTAL MUTASI KELUAR</Typography>
                      <Typography variant="h4" sx={{ fontWeight: 700, mt: 0.5 }}>
                        -{mutationHistory
                          .filter(m => m.jenis === 'Exit' || m.jenis === 'Event')
                          .reduce((sum, m) => sum + (Number(m.jumlah) || 0), 0)
                          .toLocaleString()}
                      </Typography>
                    </Box>
                  </Grid>
                  <Grid item xs={12} md={4}>
                    <Box sx={{
                      p: 2.5,
                      borderRadius: 2,
                      background: 'linear-gradient(135deg, #2196f3 0%, #42a5f5 100%)',
                      color: 'white',
                      textAlign: 'center',
                      boxShadow: '0 4px 12px rgba(33, 150, 243, 0.25)'
                    }}>
                      <Typography variant="caption" sx={{ opacity: 0.9, fontWeight: 500 }}>SISA BARANG</Typography>
                      <Typography variant="h4" sx={{ fontWeight: 700, mt: 0.5 }}>
                        {calculateSisaBarang().toLocaleString()}
                      </Typography>
                    </Box>
                  </Grid>
                </Grid>
              </Box>
            )}
          </CardContent>
        </Card>
      </DialogContent>

      <DialogActions sx={{ p: 2, bgcolor: 'grey.50', gap: 1 }}>
        <Box sx={{ flex: 1, display: 'flex', gap: 1 }}>
          <Button
            variant="outlined"
            startIcon={<PdfIcon />}
            onClick={exportToPDF}
            size="small"
          >
            PDF
          </Button>
          <Button
            variant="outlined"
            startIcon={<ExportIcon />}
            onClick={exportToXLS}
            size="small"
          >
            Excel
          </Button>
          <Button
            variant="outlined"
            startIcon={<FileIcon />}
            onClick={exportToCSV}
            size="small"
          >
            CSV
          </Button>
        </Box>
        <Button onClick={onClose} variant="outlined">
          Tutup
        </Button>
        <Button
          onClick={handleSaveAll}
          variant="contained"
          color="primary"
          disabled={loading}
          startIcon={loading ? <RefreshIcon className="spin" /> : <SaveIcon />}
        >
          {loading ? 'Menyimpan...' : 'Simpan Semua'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

const BridgeInventoryManagement = ({ onNotification }) => {
  // State management
  const [inventory, setInventory] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [issueDialogOpen, setIssueDialogOpen] = useState(false);
  const [selectedItem, setSelectedItem] = useState(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState(0);
  const [customers, setCustomers] = useState([]);
  const [vendors, setVendors] = useState([]);

  // Fixed inventory data (constant for each item)
  const [fixedData, setFixedData] = useState({
    no_dokumen: '',
    awb: '',
    bl: '',
    no_peijinan_bea_cukai: '',
    kode_barang: '',
    nama_barang: '',
    pemilik: '',
    shipper: '',
    hs_code: '',
    country_of_origin: '',
    fob_value: 0,
    cif_value: 0,
    origin: '',
    destinasi: '',
    custom_location: ''
  });

  // Dynamic mutation data (changes with each activity)
  const [mutationData, setMutationData] = useState({
    jumlah_masuk: 0,
    jumlah_keluar: 0,
    jumlah_sisa: 0,
    status_barang: 'masuk warehouse',
    tanggal_status: new Date().toISOString().slice(0, 10),
    jam_status: new Date().toTimeString().slice(0, 5),
    pic_status: '',
    nomor_dokumen_pendukung: '',
    jenis_dokumen_pendukung: '',
    area: '',
    row: '',
    rack: '',
    dimensi: '',
    berat: 0,
    condition: 'baik',
    notes: ''
  });

  // Goods issue form state
  const [issueForm, setIssueForm] = useState({
    doc_type: 'BRIDGE-OUT',
    doc_number: '',
    doc_date: '',
    receipt_number: '',
    location_id: '',
    items: []
  });

  const [itemsList, setItemsList] = useState([]);
  const [expandedSections, setExpandedSections] = useState({
    fixed: true,
    mutation: true,
    location: true,
    documents: true
  });

  // New state for item detail modal
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [selectedDetailItem, setSelectedDetailItem] = useState(null);

  // Warehouse data for auto-populating dimensi and berat
  const [warehouseData, setWarehouseData] = useState([]);

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const toggleSection = (section) => {
    setExpandedSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  // Load customers for pemilik dropdown with improved fallback
  useEffect(() => {
    const loadCustomers = async () => {
      try {
        // Try to load from dataSync service first (shared state)
        const dataSyncCustomers = dataSyncService.getCustomerData();
        if (dataSyncCustomers && Array.isArray(dataSyncCustomers) && dataSyncCustomers.length > 0) {
          console.log('✓ Loaded customers from dataSync service:', dataSyncCustomers.length);
          setCustomers(dataSyncCustomers);
          return;
        }

        // Try API call
        const customersList = await customerService.fetchCustomers();
        if (customersList && Array.isArray(customersList)) {
          console.log('✓ Loaded customers from API:', customersList.length);
          setCustomers(customersList);
          // Update shared state
          dataSyncService.setCustomerData(customersList);
          return;
        }
      } catch (error) {
        console.warn('Failed to load customers from API, trying fallback:', error);
      }

      // Fallback: Load from localStorage or provide default options
      try {
        const localData = JSON.parse(localStorage.getItem('bridgeCustomers') || '[]');
        if (localData && localData.length > 0) {
          console.log('✓ Loaded customers from localStorage:', localData.length);
          setCustomers(localData);
          dataSyncService.setCustomerData(localData);
        } else {
          // Provide default customer options to avoid empty dropdown
          const defaultCustomers = [
            { id: 'default-1', companyName: 'Walk-in Customer', legalName: 'Individual Customer' },
            { id: 'default-2', companyName: 'Cash Customer', legalName: 'Individual Customer' }
          ];
          console.log('✓ Using default customer options:', defaultCustomers.length);
          setCustomers(defaultCustomers);
          dataSyncService.setCustomerData(defaultCustomers);
        }
      } catch (localError) {
        console.warn('Failed to load from localStorage, using empty array:', localError);
        setCustomers([]);
      }
    };
    loadCustomers();
  }, []);

  // Load vendors for shipper dropdown
  useEffect(() => {
    const loadVendors = async () => {
      try {
        // Try to load from dataSync service first (shared state)
        const dataSyncVendors = dataSyncService.getVendorData();
        if (dataSyncVendors && Array.isArray(dataSyncVendors) && dataSyncVendors.length > 0) {
          console.log('✓ Loaded vendors from dataSync service:', dataSyncVendors.length);
          setVendors(dataSyncVendors);
          return;
        }
      } catch (error) {
        console.warn('Failed to load vendors from dataSync service:', error);
      }

      // Fallback: Load from localStorage
      try {
        const localData = JSON.parse(localStorage.getItem('bridgeVendorData') || '[]');
        if (localData && localData.length > 0) {
          console.log('✓ Loaded vendors from localStorage:', localData.length);
          setVendors(localData);
          dataSyncService.setVendorData(localData);
        } else {
          console.log('✓ No vendor data found, using empty array');
          setVendors([]);
        }
      } catch (localError) {
        console.warn('Failed to load from localStorage, using empty array:', localError);
        setVendors([]);
      }
    };
    loadVendors();
  }, []);

  // Generate automatic submission number
  const generateNoPengajuan = () => {
    const year = new Date().getFullYear().toString().slice(-2);
    const month = (new Date().getMonth() + 1).toString().padStart(2, '0');
    const date = new Date().getDate().toString().padStart(2, '0');
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `BBR-${year}${month}${date}${random}`;
  };

  const getExistingNoDokumen = () => {
    return inventory.map(item => item.no_dokumen).filter(Boolean);
  };

  const generateUniqueNoPengajuan = () => {
    let noPengajuan;
    const existing = getExistingNoPengajuan();

    do {
      noPengajuan = generateNoPengajuan();
    } while (existing.includes(noPengajuan));

    return noPengajuan;
  };

  // Get location options based on status_barang
  const getLocationOptions = () => {
    if (!mutationData.status_barang) return [];

    const status = mutationData.status_barang.toLowerCase();
    if (status === 'import' || status === 're export') {
      return COUNTRIES;
    } else if (status === 'penjualan dalam negeri') {
      return INDONESIAN_CITIES;
    } else if (status === 'mutasi antar tppB') {
      return []; // Empty array for manual entry
    }
    return [];
  };

  const getLocationFieldType = () => {
    const status = mutationData.status_barang.toLowerCase();
    if (status === 'import' || status === 're export') {
      return 'autocomplete'; // Countries dropdown
    } else if (status === 'penjualan dalam negeri') {
      return 'autocomplete'; // Cities dropdown
    } else if (status === 'mutasi antar tppB') {
      return 'textfield'; // Manual entry
    }
    return 'none';
  };
  const handleFixedInputChange = (field) => (event) => {
    const value = event.target.value;
    setFixedData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // Mutation data handlers
  const handleMutationInputChange = (field) => (event) => {
    const value = event.target.value;
    setMutationData(prev => ({
      ...prev,
      [field]: value
    }));

    // Auto-calculate remaining quantity
    if (field === 'jumlah_masuk' || field === 'jumlah_keluar') {
      const masuk = field === 'jumlah_masuk' ? Number(value || 0) : mutationData.jumlah_masuk || 0;
      const keluar = field === 'jumlah_keluar' ? Number(value || 0) : mutationData.jumlah_keluar || 0;
      setMutationData(prev => ({
        ...prev,
        [field]: value,
        jumlah_sisa: masuk - keluar
      }));
    }
  };

  const updateLocation = (area, row, rack) => {
    setMutationData(prev => ({
      ...prev,
      area,
      row,
      rack
    }));
  };

  const loadData = useCallback(async () => {
    console.log('🔄 Starting inventory data load...');
    setLoading(true);
    let loadedData = [];

    try {
      // ALWAYS start fresh from localStorage to ensure we get latest data
      const primaryData = localStorage.getItem('bridgeInventoryData');
      const legacyData = localStorage.getItem('bridgeInventory');

      console.log('📦 Storage keys check:', {
        primaryData: primaryData ? `exists (${JSON.parse(primaryData || '[]').length} items)` : 'missing',
        legacyData: legacyData ? `exists (${JSON.parse(legacyData || '[]').length} items)` : 'missing'
      });

      const localData = JSON.parse(primaryData || legacyData || '[]');

      if (localData && localData.length > 0) {
        console.log('✅ Loaded inventory from localStorage:', localData.length, 'items');
        console.log('📊 Sample item satuan:', localData[0]?.satuan, 'unit:', localData[0]?.unit);

        // Force state update with new array reference
        setInventory([...localData]);
        dataSyncService.setInventoryData(localData);
        loadedData = localData;

        // Ensure both storage keys are synchronized
        const consistentData = JSON.stringify(localData);
        if (primaryData !== consistentData) {
          console.log('🔧 Synchronizing bridgeInventoryData...');
          localStorage.setItem('bridgeInventoryData', consistentData);
        }
        if (legacyData !== consistentData) {
          console.log('🔧 Synchronizing bridgeInventory...');
          localStorage.setItem('bridgeInventory', consistentData);
        }
      } else {
        console.log('ℹ️ No inventory data found in localStorage');

        // Try API as fallback only if localStorage is empty
        try {
          console.log('🌐 Attempting API sync as fallback...');
          await syncService.syncPendingChanges();
          const apiResp = await fetchInventoryMovements();

          if (apiResp && Array.isArray(apiResp.rows) && apiResp.rows.length > 0) {
            const mapped = apiResp.rows.map(mapMovementToInventory);
            console.log('✅ Inventory data loaded from API:', mapped.length, 'items');
            setInventory(mapped);
            dataSyncService.setInventoryData(mapped);

            // Sync both localStorage keys
            localStorage.setItem('bridgeInventoryData', JSON.stringify(mapped));
            localStorage.setItem('bridgeInventory', JSON.stringify(mapped));

            loadedData = mapped;
          } else {
            setInventory([]);
            dataSyncService.setInventoryData([]);
            loadedData = [];
          }
        } catch (apiError) {
          console.warn('⚠️ API call failed:', apiError.message);
          setInventory([]);
          dataSyncService.setInventoryData([]);
          loadedData = [];
        }
      }
    } catch (error) {
      console.error('❌ Error loading inventory data:', error);
      setInventory([]);
      dataSyncService.setInventoryData([]);
      loadedData = [];
    } finally {
      setLoading(false);
      console.log('✅ Inventory load completed. Total items:', loadedData.length);
    }
  }, []); // Empty deps - loadData doesn't depend on external state

  function mapMovementToInventory(m) {
    const mapped = {
      id: m.id,
      no_dokumen: m.no_dokumen || '',
      awb: m.receipt_number || '',
      bl: m.doc_number || '',
      no_peijinan_bea_cukai: m.no_peijinan_bea_cukai || '',
      kode_barang: m.item_code || m.kode_barang || '',
      nama_barang: m.item_name || m.nama_barang || '',
      jumlah_masuk: Number(m.movement_type === 'IN' ? m.qty || 0 : 0),
      jumlah_keluar: Number(m.movement_type === 'OUT' ? m.qty || 0 : 0),
      jumlah_sisa: Number(m.jumlah_sisa || m.qty || 0),
      status_barang: m.golongan || m.status_barang || 'masuk warehouse',
      tanggal_status: m.masuk_warehouse_date || m.tanggal_status || m.doc_date || '',
      jam_status: m.jam_status || '',
      pic_status: m.pic_status || '',
      nomor_dokumen_pendukung: m.nomor_dokumen_pendukung || '',
      jenis_dokumen_pendukung: m.jenis_dokumen_pendukung || '',
      area: m.area || '',
      row: m.lot || m.row || '',
      rack: m.rack || '',
      lokasi: [m.area, m.lot, m.rack].filter(Boolean).join('/') || m.location || '',
      dimensi: m.dimensi || '',
      berat: Number(m.berat || 0),
      condition: m.condition || 'baik',
      warehouseEntryDate: m.doc_date || '',
      bcInputType: m.doc_type || '',
      item: `${m.item_code || ''}${m.item_code && m.item_name ? ' - ' : ''}${m.item_name || ''}`,
      quantity: Number(m.qty || 0),
      location: [m.area, m.lot, m.rack].filter(Boolean).join('/') || m.location || '',
      consignee: m.sender_name || '',
      shippingStatus: 'Event',
      description: m.note || '',
      customsStatus: m.source && m.source.toLowerCase().includes('pib') ? 'Import' : 'Import',
      module: 'INVENTORY',
      moduleType: 'inventory_movement',
      createdAt: m.createdAt || m.created_at || new Date().toISOString(),
      updatedAt: m.updatedAt || m.created_at || new Date().toISOString()
    };

    console.log('📊 MAPPED ITEM:', {
      id: mapped.id,
      kode_barang: mapped.kode_barang,
      nama_barang: mapped.nama_barang,
      quantity: mapped.quantity,
      status: mapped.status_barang
    });

    return mapped;
  }

  useEffect(() => {
    loadData();
    (async () => {
      try {
        const itemsResp = await fetchItems();
        setItemsList(itemsResp.rows || []);
      } catch (e) {
        console.warn('Failed to fetch master items', e);
      }
    })();
  }, []);

  // Load warehouse data for auto-populating dimensi and berat
  useEffect(() => {
    const loadWarehouseData = () => {
      try {
        const data = localStorage.getItem('warehouseData');
        if (data) {
          const parsed = JSON.parse(data);
          setWarehouseData(parsed.consignments || []);
        }
      } catch (e) {
        console.warn('Failed to load warehouse data:', e);
      }
    };
    loadWarehouseData();
  }, []);

  // Function to find matching warehouse entry for auto-populating dimensi/berat
  const findWarehouseEntry = useCallback((item) => {
    if (!item) return null;
    return warehouseData.find(c =>
      (c.id === item.warehouseId) ||
      (c.noDokumen && c.noDokumen === item.no_dokumen) ||
      (c.awbNumber && c.awbNumber === item.awb) ||
      (c.blNumber && c.blNumber === item.bl)
    );
  }, [warehouseData]);

  // Helper function to safely extract dimensi/berat values from warehouse data
  const getSafeValue = useCallback((value) => {
    if (typeof value === 'string' || typeof value === 'number') {
      return value;
    }
    if (typeof value === 'object' && value !== null) {
      // If it's an object, try to extract a meaningful value
      if (value.masuk !== undefined) return value.masuk;
      if (value.keluar !== undefined) return value.keluar;
      // If it has other properties, convert to string
      return JSON.stringify(value);
    }
    return '';
  }, []);

  // Auto-refresh when inventory data changes from warehouse sync
  useEffect(() => {
    const handleWarehouseSync = (event) => {
      console.log('🔄 Warehouse sync event received:', event.detail);

      // Force immediate reload - no setTimeout
      loadData().then(() => {
        console.log('✅ Data reloaded after warehouse sync');
      });

      // Show notification if available
      if (onNotification && event.detail) {
        onNotification({
          type: 'success',
          message: `Data inventory telah di-sync dari warehouse: ${event.detail.warehouseId || 'Unknown'}`,
          timestamp: new Date().toISOString()
        });
      }
    };

    const handleInventoryUpdate = (event) => {
      console.log('🔄 Inventory update event received:', event.detail);

      // Force immediate reload - no setTimeout
      loadData().then(() => {
        console.log('✅ Data reloaded after inventory update');
      });
    };

    const handleStorageChange = (event) => {
      // Listen for changes to inventory data from other tabs/components
      if (event.key === 'bridgeInventoryData' || event.key === 'bridgeInventory') {
        console.log('🔄 Storage change detected for inventory, reloading...');
        loadData().then(() => {
          console.log('✅ Data reloaded after storage change');
        });
      }
    };

    // Listen for warehouse-inventory sync events
    window.addEventListener('warehouseInventorySync', handleWarehouseSync);

    // Listen for general inventory updates
    window.addEventListener('inventoryUpdate', handleInventoryUpdate);

    // Listen for storage changes from other tabs
    window.addEventListener('storage', handleStorageChange);

    return () => {
      window.removeEventListener('warehouseInventorySync', handleWarehouseSync);
      window.removeEventListener('inventoryUpdate', handleInventoryUpdate);
      window.removeEventListener('storage', handleStorageChange);
    };
  }, [loadData, onNotification]);

  // Get all inventory without filtering
  const allInventory = inventory;

  // Filter inventory
  const filteredInventory = inventory.filter(item => {
    const matchesSearch =
      item.no_dokumen?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.awb?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.bl?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.shipper?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.kode_barang?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.nama_barang?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.status_barang?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.pic_status?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.location?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.dimensi?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.berat?.toString().toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.condition?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (item.area && item.area.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (item.row && item.row.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (item.rack && item.rack.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesSearch;
  });

  const getStats = () => {
    const dataToUse = searchTerm ? filteredInventory : inventory;
    const totalItems = dataToUse.length;
    const shippingStatusCounts = {
      'Event': 0,
      'Ready to Ship': 0,
      'Domestic Sales': 0
    };

    dataToUse.forEach(item => {
      shippingStatusCounts[item.shippingStatus] = (shippingStatusCounts[item.shippingStatus] || 0) + 1;
    });

    return { totalItems, shippingStatusCounts };
  };

  const stats = getStats();

  const handleSave = async () => {
    try {
      setLoading(true);

      console.log('🔄 Starting inventory save operation...');

      // Force immediate UI update for debugging
      console.log('📊 Current inventory state before save:', inventory.length, 'items');

      // Combine fixed and mutation data
      const combinedData = {
        ...fixedData,
        ...mutationData,
        quantity: mutationData.jumlah_sisa,
        location: [mutationData.area, mutationData.row, mutationData.rack].filter(Boolean).join('/'),
        createdAt: selectedItem ? fixedData.createdAt : new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      console.log('📝 Combined data for save:', combinedData);

      // Validation
      if (!combinedData.nama_barang && !combinedData.item) {
        setLoading(false);
        alert('Nama Barang is required');
        return;
      }

      // Extract item_code and item_name with better handling
      let item_code = combinedData.kode_barang || null;
      let item_name = combinedData.nama_barang || combinedData.item || '';

      // If no explicit kode_barang provided, try to extract from combined format
      if (!item_code) {
        const mm = String(combinedData.kode_barang || combinedData.item).match(/^([A-Z0-9\-]+)\s*-\s*(.+)$/i);
        if (mm) {
          item_code = mm[1];
          item_name = mm[2] || item_name;
        }
      }

      // Generate unique item code if still not available
      if (!item_code) {
        item_code = `INV-${Date.now()}-${Math.random().toString(36).slice(2, 6).toUpperCase()}`;
      }

      console.log('📋 Item code determination:', {
        kode_barang_input: combinedData.kode_barang,
        extracted_code: item_code,
        nama_barang: item_name
      });

      const movementData = {
        doc_type: combinedData.bcInputType || 'BRIDGE',
        doc_number: combinedData.bl || '',
        doc_date: combinedData.warehouseEntryDate || new Date().toISOString().slice(0, 10),
        receipt_number: combinedData.awb || '',
        receipt_date: combinedData.warehouseEntryDate || null,
        sender_name: combinedData.consignee || combinedData.pemilik || '',
        item_code,
        item_name,
        kode_barang: item_code, // Ensure kode_barang field is included
        nama_barang: item_name, // Ensure nama_barang field is included
        qty: Number(combinedData.quantity || 0),
        unit: '',
        value_amount: 0,
        value_currency: 'IDR',
        movement_type: 'IN',
        source: 'BRIDGE',
        note: combinedData.description || combinedData.notes || '',
        ...combinedData
      };

      console.log('📦 Movement data to save:', movementData);

      // Create/update master item
      try {
        await createItem({ item_code, item_name, unit: '' });
      } catch (e) {
        /* ignore duplicate item */
      }

      let result;
      let apiCallSucceeded = false;

      // Only allow UPDATE operations - no CREATE operations
      if (!selectedItem || !selectedItem.id) {
        setLoading(false);
        alert('Error: Cannot create new inventory items directly. Use Warehouse Management to create inventory entries.');
        return;
      }

      // Try API call first for UPDATE only
      try {
        console.log('Updating existing inventory item via API:', selectedItem.id);
        result = await updateMovement(selectedItem.id, movementData);
        syncService.queueSyncEvent('inventory', 'update', movementData, selectedItem.id);

        // Trigger immediate sync for real-time updates
        const currentInventory = dataSyncService.getInventoryData() || [];
        const updatedInventory = currentInventory.map(item =>
          item.id === selectedItem.id ? { ...item, ...movementData, id: selectedItem.id } : item
        );

        // Save and sync
        localStorage.setItem('bridgeInventoryData', JSON.stringify(updatedInventory));
        localStorage.setItem('bridgeInventory', JSON.stringify(updatedInventory));
        dataSyncService.setInventoryData(updatedInventory);
        setInventory(updatedInventory);

        // Dispatch custom event
        window.dispatchEvent(new CustomEvent('inventoryUpdate', {
          detail: { action: 'update', itemId: selectedItem.id, timestamp: new Date().toISOString() }
        }));

        apiCallSucceeded = true;
      } catch (apiError) {
        console.warn('API call failed, using localStorage fallback:', apiError.message);

        // Fallback to localStorage when API is not available - UPDATE only
        const localInventory = dataSyncService.getInventoryData() || [];
        const updatedInventory = localInventory.map(item =>
          item.id === selectedItem.id ? { ...item, ...movementData, id: selectedItem.id } : item
        );

        // Enhanced inventory data saving with proper synchronization
        console.log('💾 Saving inventory data:', updatedInventory.length, 'items');

        // Update ALL state sources immediately
        setInventory([...updatedInventory]); // Force new array reference
        dataSyncService.setInventoryData([...updatedInventory]); // Force new array reference

        // Update localStorage with immediate UI update trigger
        const inventoryString = JSON.stringify(updatedInventory);
        localStorage.setItem('bridgeInventoryData', inventoryString);
        localStorage.setItem('bridgeInventory', inventoryString);

        // Trigger storage event for cross-component synchronization
        localStorage.setItem('bridge_inventory_update', JSON.stringify({
          timestamp: new Date().toISOString(),
          action: 'update',
          itemId: selectedItem?.id,
          count: updatedInventory.length
        }));

        // Dispatch sync event
        window.dispatchEvent(new CustomEvent('inventoryUpdate', {
          detail: {
            action: 'update',
            itemId: selectedItem?.id,
            timestamp: new Date().toISOString(),
            count: updatedInventory.length
          }
        }));

        result = { success: true, local: true };
        console.log('✅ INVENTORY UPDATED - UI should update immediately');
      }

      // Simple state update - no forced reloads needed
      console.log('✅ Inventory update completed successfully');

      // Show success message
      if (onNotification) {
        onNotification({
          type: 'success',
          message: apiCallSucceeded
            ? (selectedItem ? 'Inventory item updated successfully' : 'Inventory item created successfully')
            : 'Inventory item saved locally (API unavailable)',
          timestamp: new Date().toISOString()
        });
      } else {
        // Fallback notification
        alert(apiCallSucceeded
          ? (selectedItem ? 'Inventory item updated successfully' : 'Inventory item created successfully')
          : 'Inventory item saved locally (API unavailable)');
      }

      // Delay dialog close to ensure all operations complete
      setTimeout(() => {
        handleCloseDialog();
      }, 1000);
    } catch (error) {
      console.error('Error saving inventory item:', error);
      const errorMessage = 'Failed to save inventory item: ' + (error.message || error);

      if (onNotification) {
        onNotification({
          type: 'error',
          message: errorMessage,
          timestamp: new Date().toISOString()
        });
      } else {
        alert(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (item = null) => {
    if (!item) {
      // Prevent direct creation - redirect to warehouse
      const message = 'Inventory items HANYA bisa dibuat secara otomatis dari Warehouse entries.\n\n' +
        'Untuk menambah inventory baru:\n' +
        '1. Buka Warehouse Management\n' +
        '2. Tambah atau update entry warehouse\n' +
        '3. Sistem akan otomatis membuat inventory\n\n' +
        'Apakah Anda ingin membuka Warehouse Management sekarang?';

      if (window.confirm(message)) {
        // Try to navigate to warehouse route, fallback to alert if not available
        if (window.location.href.includes('/bridge/')) {
          window.location.href = '/bridge/warehouse';
        } else {
          alert('Silakan buka menu Warehouse Management untuk menambah inventory baru.');
        }
      }
      return;
    }

    // Only allow editing existing items - no creation
    setSelectedItem(item);
    setFixedData({
      no_dokumen: item.no_dokumen || '',
      awb: item.awb || '',
      bl: item.bl || '',
      no_peijinan_bea_cukai: item.no_peijinan_bea_cukai || '',
      kode_barang: item.kode_barang || item.item_code || (item.item ? item.item.split(' - ')[0] : ''),
      nama_barang: item.nama_barang || item.item_name || (item.item ? item.item.split(' - ')[1] || item.item : ''),
      pemilik: item.consignee || '',
      shipper: item.shipper || '',
      hs_code: item.hs_code || '',
      country_of_origin: item.country_of_origin || '',
      fob_value: item.fob_value || 0,
      cif_value: item.cif_value || 0,
      origin: item.origin || '',
      destinasi: item.destinasi || '',
      custom_location: item.custom_location || ''
    });
    setMutationData({
      jumlah_masuk: item.jumlah_masuk || item.quantity || 0,
      jumlah_keluar: item.jumlah_keluar || 0,
      jumlah_sisa: item.jumlah_sisa || item.quantity || 0,
      status_barang: item.status_barang || 'masuk warehouse',
      tanggal_status: item.tanggal_status || '',
      jam_status: item.jam_status || '',
      pic_status: item.pic_status || '',
      nomor_dokumen_pendukung: item.nomor_dokumen_pendukung || '',
      jenis_dokumen_pendukung: item.jenis_dokumen_pendukung || '',
      area: item.area || '',
      row: item.row || item.lot || '',
      rack: item.rack || '',
      dimensi: item.dimensi || '',
      berat: item.berat || 0,
      condition: item.condition || 'baik',
      notes: item.description || ''
    });
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setSelectedItem(null);
  };

  const handleDeleteItem = async (item) => {
    const itemName = item.item || item.nama_barang || item.kode_barang || 'Unknown Item';
    if (window.confirm(`Are you sure you want to delete "${itemName}"?`)) {
      try {
        setLoading(true);
        console.log('🗑️ Deleting inventory item:', item.id, itemName);

        const updatedInventory = inventory.filter(i => i.id !== item.id);

        // Update all storage locations
        localStorage.setItem('bridgeInventoryData', JSON.stringify(updatedInventory));
        localStorage.setItem('bridgeInventory', JSON.stringify(updatedInventory));
        dataSyncService.setInventoryData(updatedInventory);
        setInventory(updatedInventory);

        // Trigger sync events
        localStorage.setItem('bridge_inventory_update', JSON.stringify({
          timestamp: new Date().toISOString(),
          action: 'delete',
          itemId: item.id
        }));

        window.dispatchEvent(new CustomEvent('inventoryUpdate', {
          detail: { action: 'delete', itemId: item.id, timestamp: new Date().toISOString() }
        }));

        // Clean up
        setTimeout(() => {
          localStorage.removeItem('bridge_inventory_update');
        }, 100);

        console.log('✅ Inventory item deleted successfully');

        // Show notification
        if (onNotification) {
          onNotification({
            type: 'success',
            message: 'Inventory item deleted successfully',
            timestamp: new Date().toISOString()
          });
        }
      } catch (error) {
        console.error('❌ Error deleting inventory item:', error);
        if (onNotification) {
          onNotification({
            type: 'error',
            message: 'Failed to delete inventory item: ' + error.message,
            timestamp: new Date().toISOString()
          });
        }
      } finally {
        setLoading(false);
      }
    }
  };

  const handleClearAllInventory = async () => {
    if (window.confirm('Are you sure you want to delete ALL inventory data from both frontend and database? This action cannot be undone!')) {
      try {
        setLoading(true);
        console.log('🗑️ Starting comprehensive inventory data clearing...');

        const emptyInventory = [];

        // Step 1: Clear unified inventory service data first
        try {
          console.log('🗄️ Clearing unified inventory service data...');
          if (window.unifiedInventoryService && window.unifiedInventoryService.clearAllData) {
            window.unifiedInventoryService.clearAllData();
            console.log('✅ Unified inventory service data cleared');
          }
        } catch (unifiedError) {
          console.warn('⚠️ Failed to clear unified inventory service:', unifiedError.message);
        }

        // Step 2: Clear database first (most critical)
        try {
          console.log('🗄️ Clearing database inventory data...');
          const response = await fetch(`${process.env.REACT_APP_API_BASE || 'http://localhost:4000'}/api/inventory/clear-all`, {
            method: 'DELETE',
            headers: {
              'Content-Type': 'application/json',
            }
          });

          if (response.ok) {
            const result = await response.json();
            console.log('✅ Database cleared successfully:', result.message);
          } else {
            console.warn('⚠️ Database clear failed, but continuing with frontend cleanup');
          }
        } catch (dbError) {
          console.warn('⚠️ Failed to clear database, continuing with frontend cleanup:', dbError.message);
        }

        // Step 3: Clear all frontend storage locations using dataSyncService
        console.log('💾 Clearing frontend storage via dataSyncService...');
        dataSyncService.clearAllInventoryData();

        // Clear additional keys that might not be covered by dataSyncService
        const additionalKeys = [
          'bridgeUnifiedInventory'
        ];

        additionalKeys.forEach(key => {
          const currentValue = localStorage.getItem(key);
          if (currentValue) {
            console.log(`🗑️ Clearing additional localStorage key: ${key}`);
            localStorage.removeItem(key);
          }
        });

        // Clear component state
        setInventory(emptyInventory);

        // Step 4: Clear related data
        try {
          // Clear mutation tracking data
          if (window.mutationTrackingService && window.mutationTrackingService.clearAllData) {
            window.mutationTrackingService.clearAllData();
          }

          // Clear mutations from localStorage
          const mutations = JSON.parse(localStorage.getItem('bridgeMutations') || '[]');
          if (mutations.length > 0) {
            localStorage.setItem('bridgeMutations', JSON.stringify([]));
          }

          // Clear any pending sync data
          const pendingSync = localStorage.getItem('bridgePendingSync');
          if (pendingSync) {
            const syncData = JSON.parse(pendingSync);
            if (syncData.inventory) {
              delete syncData.inventory;
              localStorage.setItem('bridgePendingSync', JSON.stringify(syncData));
            }
          }
        } catch (cleanupError) {
          console.warn('⚠️ Some cleanup operations failed:', cleanupError.message);
        }

        // Step 5: Trigger comprehensive sync events
        console.log('🔄 Triggering sync events...');
        localStorage.setItem('bridge_inventory_update', JSON.stringify({
          timestamp: new Date().toISOString(),
          action: 'clear_all_database',
          count: 0,
          source: 'comprehensive_clear'
        }));

        window.dispatchEvent(new CustomEvent('inventoryUpdate', {
          detail: {
            action: 'clear_all_database',
            timestamp: new Date().toISOString(),
            count: 0,
            source: 'comprehensive_clear'
          }
        }));

        // Additional event for warehouse sync
        window.dispatchEvent(new CustomEvent('warehouseInventorySync', {
          detail: {
            action: 'clear_all',
            timestamp: new Date().toISOString(),
            source: 'inventory_clear'
          }
        }));

        // Step 6: Force immediate reload to ensure clean state
        console.log('🔄 Forcing immediate data reload...');

        // Clear any cached data and reload from clean database
        setTimeout(async () => {
          console.log('🔄 Reloading data from clean database...');
          await loadData(); // Refresh from clean database

          // Double-check: Force clear localStorage one more time
          console.log('🔄 Final localStorage cleanup...');
          const inventoryKeys = [
            'bridgeInventoryData',
            'bridgeInventory',
            'bridgeUnifiedInventory',
            'bridge_inventory_update'
          ];
          inventoryKeys.forEach(key => {
            localStorage.removeItem(key);
          });

          // Also clear unified inventory service cache
          if (window.unifiedInventoryService && window.unifiedInventoryService.clearAllData) {
            window.unifiedInventoryService.clearAllData();
          }
        }, 200);

        // Clean up temporary storage key
        setTimeout(() => {
          localStorage.removeItem('bridge_inventory_update');
        }, 500);

        console.log('✅ Comprehensive inventory data clearing completed successfully');

        // Show success notification
        if (onNotification) {
          onNotification({
            type: 'success',
            message: 'All inventory data has been cleared from both frontend and database successfully',
            timestamp: new Date().toISOString()
          });
        } else {
          alert('All inventory data has been cleared from both frontend and database successfully');
        }

      } catch (error) {
        console.error('❌ Error during comprehensive inventory clearing:', error);

        // Even if there was an error, try to clear frontend data as fallback
        try {
          const emptyInventory = [];

          // Clear all storage keys as fallback
          const fallbackKeys = [
            'bridgeInventoryData',
            'bridgeInventory',
            'bridgeUnifiedInventory',
            'bridge_inventory_update'
          ];

          fallbackKeys.forEach(key => {
            localStorage.removeItem(key);
          });

          dataSyncService.setInventoryData(emptyInventory);
          setInventory(emptyInventory);
        } catch (fallbackError) {
          console.error('❌ Fallback cleanup also failed:', fallbackError);
        }

        if (onNotification) {
          onNotification({
            type: 'error',
            message: 'Failed to clear inventory data completely: ' + error.message,
            timestamp: new Date().toISOString()
          });
        } else {
          alert('Failed to clear inventory data completely: ' + error.message);
        }
      } finally {
        setLoading(false);
      }
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'Event':
        return 'primary';
      case 'Ready to Ship':
        return 'success';
      case 'Domestic Sales':
        return 'warning';
      default:
        return 'default';
    }
  };

  return (
    <Box>
      {/* Page Header */}
      <Box sx={BRIDGE_STYLES.PAGE_HEADER}>
        <Box>
          <Typography sx={BRIDGE_STYLES.PAGE_HEADER_TITLE}>Inventory Management</Typography>
          <Typography sx={BRIDGE_STYLES.PAGE_HEADER_SUBTITLE}>Goods Status</Typography>
        </Box>
        <Box display="flex" gap={1} sx={{ flexWrap: 'wrap' }}>
          <Button
            variant="outlined"
            color="error"
            startIcon={<DeleteIcon />}
            onClick={handleClearAllInventory}
            size="small"
          >
            Clear All Data
          </Button>
          <Button
            variant="contained"
            startIcon={<InventoryIcon />}
            onClick={async () => {
              setLoading(true);
              try {
                console.log('🔄 Starting sync from Warehouse to Inventory...');

                // Get all warehouse data
                const warehouseData = localStorage.getItem('warehouseData');
                const parsedWarehouse = warehouseData ? JSON.parse(warehouseData) : { consignments: [] };
                const consignments = parsedWarehouse.consignments || [];

                // Filter only items with "Inventory/Warehouse" status
                const inventoryItems = consignments.filter(c => c.status === 'Inventory/Warehouse');

                if (inventoryItems.length === 0) {
                  if (onNotification) {
                    onNotification({
                      type: 'info',
                      message: 'Tidak ada data warehouse dengan status "Inventory/Warehouse" untuk di-sync.',
                      timestamp: new Date().toISOString()
                    });
                  }
                  return;
                }

                console.log(`📦 Found ${inventoryItems.length} warehouse items with Inventory/Warehouse status`);

                // Sync all items using bulk sync
                const results = await warehouseInventoryAutoTrigger.bulkSync(inventoryItems);

                const successCount = results.filter(r => r.success && r.action !== 'skipped').length;
                const updateCount = results.filter(r => r.success && r.action === 'updated').length;
                const skipCount = results.filter(r => r.skipped || r.action === 'updated').length;
                const failCount = results.filter(r => !r.success && !r.skipped).length;

                console.log('✅ Bulk sync completed:', { successCount, updateCount, skipCount, failCount });

                // Refresh data
                await loadData();

                if (onNotification) {
                  if (successCount > 0 || updateCount > 0) {
                    onNotification({
                      type: 'success',
                      message: `Sync dari warehouse berhasil! ${successCount} item baru ditambahkan, ${updateCount} item sudah ada.`,
                      timestamp: new Date().toISOString()
                    });
                  } else if (skipCount > 0) {
                    onNotification({
                      type: 'info',
                      message: `Tidak ada item baru. ${skipCount} item sudah terdaftar di inventory.`,
                      timestamp: new Date().toISOString()
                    });
                  } else if (failCount > 0) {
                    onNotification({
                      type: 'warning',
                      message: `Sync selesai dengan ${failCount} error. Coba lagi atau cek console log.`,
                      timestamp: new Date().toISOString()
                    });
                  }
                }
              } catch (error) {
                console.error('❌ Sync dari warehouse gagal:', error);
                if (onNotification) {
                  onNotification({
                    type: 'error',
                    message: 'Sync dari warehouse gagal: ' + error.message,
                    timestamp: new Date().toISOString()
                  });
                }
              } finally {
                setLoading(false);
              }
            }}
            size="small"
            sx={BRIDGE_STYLES.PAGE_HEADER_BUTTON}
            disabled={loading}
          >
            🔄 Sync dari Warehouse
          </Button>
        </Box>
      </Box>

      <Box sx={{ p: 3 }}>
        {/* Inventory tab label removed to match desired form layout */}

        {activeTab === 0 && (
          <>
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
                      Pencarian Inventory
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
                      label={`${filteredInventory.length} hasil ditemukan`}
                      size="small"
                      color="primary"
                      variant="outlined"
                      sx={{ borderRadius: 1.5 }}
                    />
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      dari {inventory.length} total item
                    </Typography>
                  </Box>
                )}
              </CardContent>
            </Card>

            {/* Statistics Cards - Modern Design with Solid Colors */}
            <Grid container spacing={2} sx={{ mb: 3 }}>
              {/* Pengajuan - Count unique no_dokumen */}
              <Grid item xs={12} sm={6} md={4} lg={2}>
                <Card sx={{
                  borderRadius: 2,
                  bgcolor: '#1565c0',
                  color: 'white',
                  boxShadow: '0 4px 12px rgba(21, 101, 192, 0.3)'
                }}>
                  <CardContent sx={{ p: 1.5, textAlign: 'center', '&:last-child': { pb: 1.5 } }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, mb: 0.5 }}>
                      <DocumentIcon sx={{ fontSize: 18 }} />
                      <Typography variant="caption" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', fontSize: '0.65rem' }}>
                        Pengajuan
                      </Typography>
                    </Box>
                    <Typography variant="h5" sx={{ fontWeight: 700 }}>
                      {new Set((searchTerm ? filteredInventory : inventory).map(item => item.no_dokumen).filter(Boolean)).size}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              {/* Warehouse - Items in warehouse */}
              <Grid item xs={12} sm={6} md={4} lg={2}>
                <Card sx={{
                  borderRadius: 2,
                  bgcolor: '#c2185b',
                  color: 'white',
                  boxShadow: '0 4px 12px rgba(194, 24, 91, 0.3)'
                }}>
                  <CardContent sx={{ p: 1.5, textAlign: 'center', '&:last-child': { pb: 1.5 } }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, mb: 0.5 }}>
                      <InventoryIcon sx={{ fontSize: 18 }} />
                      <Typography variant="caption" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', fontSize: '0.65rem' }}>
                        Warehouse
                      </Typography>
                    </Box>
                    <Typography variant="h5" sx={{ fontWeight: 700 }}>
                      {(searchTerm ? filteredInventory : inventory).filter(item =>
                        (item.status_barang || 'masuk warehouse').toLowerCase() === 'masuk warehouse'
                      ).reduce((sum, item) => sum + (Number(item.jumlah_sisa) || Number(item.quantity) || 0), 0).toLocaleString()}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              {/* Exit - Items with exit status */}
              <Grid item xs={12} sm={6} md={4} lg={2}>
                <Card sx={{
                  borderRadius: 2,
                  bgcolor: '#0097a7',
                  color: 'white',
                  boxShadow: '0 4px 12px rgba(0, 151, 167, 0.3)'
                }}>
                  <CardContent sx={{ p: 1.5, textAlign: 'center', '&:last-child': { pb: 1.5 } }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, mb: 0.5 }}>
                      <ShippingIcon sx={{ fontSize: 18 }} />
                      <Typography variant="caption" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', fontSize: '0.65rem' }}>
                        Exit
                      </Typography>
                    </Box>
                    <Typography variant="h5" sx={{ fontWeight: 700 }}>
                      {(searchTerm ? filteredInventory : inventory).filter(item =>
                        item.status_barang?.toLowerCase() === 're export' ||
                        item.status_barang?.toLowerCase() === 'exit' ||
                        item.mutationHistory?.some(m => m.jenis === 'Exit')
                      ).reduce((sum, item) => sum + (Number(item.jumlah_keluar) || 0), 0).toLocaleString()}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              {/* Event - Items in event status */}
              <Grid item xs={12} sm={6} md={4} lg={2}>
                <Card sx={{
                  borderRadius: 2,
                  bgcolor: '#2e7d32',
                  color: 'white',
                  boxShadow: '0 4px 12px rgba(46, 125, 50, 0.3)'
                }}>
                  <CardContent sx={{ p: 1.5, textAlign: 'center', '&:last-child': { pb: 1.5 } }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, mb: 0.5 }}>
                      <LocationIcon sx={{ fontSize: 18 }} />
                      <Typography variant="caption" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', fontSize: '0.65rem' }}>
                        Event
                      </Typography>
                    </Box>
                    <Typography variant="h5" sx={{ fontWeight: 700 }}>
                      {(searchTerm ? filteredInventory : inventory).filter(item =>
                        item.status_barang?.toLowerCase() === 'event' ||
                        item.mutationHistory?.some(m => m.jenis === 'Event')
                      ).reduce((sum, item) => {
                        const eventMutations = (item.mutationHistory || []).filter(m => m.jenis === 'Event');
                        return sum + eventMutations.reduce((s, m) => s + (Number(m.jumlah) || 0), 0);
                      }, 0).toLocaleString()}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              {/* Sales - Items with Penjualan DN status */}
              <Grid item xs={12} sm={6} md={4} lg={2}>
                <Card sx={{
                  borderRadius: 2,
                  bgcolor: '#ef6c00',
                  color: 'white',
                  boxShadow: '0 4px 12px rgba(239, 108, 0, 0.3)'
                }}>
                  <CardContent sx={{ p: 1.5, textAlign: 'center', '&:last-child': { pb: 1.5 } }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, mb: 0.5 }}>
                      <InventoryIcon sx={{ fontSize: 18 }} />
                      <Typography variant="caption" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', fontSize: '0.65rem' }}>
                        Sales
                      </Typography>
                    </Box>
                    <Typography variant="h5" sx={{ fontWeight: 700 }}>
                      {(searchTerm ? filteredInventory : inventory).filter(item =>
                        item.status_barang?.toLowerCase() === 'penjualan dalam negeri' ||
                        item.status_barang?.toLowerCase() === 'penjualan_dn' ||
                        item.condition === 'penjualan_dn'
                      ).reduce((sum, item) => sum + (Number(item.jumlah_sisa) || Number(item.quantity) || 0), 0).toLocaleString()}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              {/* Reject - Items with rusak or habis_pakai status */}
              <Grid item xs={12} sm={6} md={4} lg={2}>
                <Card sx={{
                  borderRadius: 2,
                  bgcolor: '#c62828',
                  color: 'white',
                  boxShadow: '0 4px 12px rgba(198, 40, 40, 0.3)'
                }}>
                  <CardContent sx={{ p: 1.5, textAlign: 'center', '&:last-child': { pb: 1.5 } }}>
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 1, mb: 0.5 }}>
                      <DeleteIcon sx={{ fontSize: 18 }} />
                      <Typography variant="caption" sx={{ fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px', fontSize: '0.65rem' }}>
                        Reject
                      </Typography>
                    </Box>
                    <Typography variant="h5" sx={{ fontWeight: 700 }}>
                      {(searchTerm ? filteredInventory : inventory).filter(item =>
                        item.condition === 'rusak' ||
                        item.condition === 'habis_pakai'
                      ).reduce((sum, item) => sum + (Number(item.jumlah_sisa) || Number(item.quantity) || 0), 0).toLocaleString()}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>
            </Grid>

            {/* Inventory Table - Modern Design */}
            <Card sx={{
              borderRadius: 3,
              background: 'linear-gradient(145deg, #ffffff 0%, #f8fafc 100%)',
              boxShadow: '0 10px 40px rgba(0,0,0,0.08)',
              border: '1px solid rgba(0,0,0,0.05)',
              overflow: 'hidden'
            }}>
              <Box sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 2,
                p: 2.5,
                borderBottom: '2px solid',
                borderImage: 'linear-gradient(90deg, #1976d2, #42a5f5, transparent) 1',
                background: 'linear-gradient(135deg, rgba(25, 118, 210, 0.04) 0%, rgba(66, 165, 245, 0.02) 100%)'
              }}>
                <Box sx={{
                  width: 44,
                  height: 44,
                  borderRadius: 2,
                  background: 'linear-gradient(135deg, #1976d2 0%, #42a5f5 100%)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 4px 12px rgba(25, 118, 210, 0.3)'
                }}>
                  <InventoryIcon sx={{ color: 'white', fontSize: 24 }} />
                </Box>
                <Box>
                  <Typography variant="h6" sx={{ fontWeight: 700, color: '#1e293b', letterSpacing: '-0.5px' }}>
                    Data Inventory
                  </Typography>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    {filteredInventory.length} item{filteredInventory.length !== 1 ? 's' : ''} ditemukan
                  </Typography>
                </Box>
              </Box>

              <TableContainer sx={{ overflowX: 'auto' }}>
                <Table sx={{ minWidth: 1200 }}>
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
                      <TableCell sx={{
                        fontSize: '0.75rem',
                        fontWeight: '600',
                        py: 1.5,
                        minWidth: 120,
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                        borderBottom: 'none'
                      }}>Dokumen</TableCell>
                      <TableCell sx={{
                        fontSize: '0.75rem',
                        fontWeight: '600',
                        py: 1.5,
                        minWidth: 100,
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                        borderBottom: 'none'
                      }}>Tanggal</TableCell>
                      <TableCell sx={{
                        fontSize: '0.75rem',
                        fontWeight: '600',
                        py: 1.5,
                        minWidth: 160,
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                        borderBottom: 'none'
                      }}>AWB/BL</TableCell>
                      <TableCell sx={{
                        fontSize: '0.75rem',
                        fontWeight: '600',
                        py: 1.5,
                        minWidth: 100,
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                        borderBottom: 'none'
                      }}>Kode</TableCell>
                      <TableCell sx={{
                        fontSize: '0.75rem',
                        fontWeight: '600',
                        py: 1.5,
                        minWidth: 150,
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                        borderBottom: 'none'
                      }}>Item</TableCell>
                      <TableCell sx={{
                        fontSize: '0.75rem',
                        fontWeight: '600',
                        py: 1.5,
                        minWidth: 100,
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                        borderBottom: 'none'
                      }}>PIC</TableCell>
                      <TableCell sx={{
                        fontSize: '0.75rem',
                        fontWeight: '600',
                        py: 1.5,
                        minWidth: 80,
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                        borderBottom: 'none'
                      }}>Jumlah</TableCell>
                      <TableCell sx={{
                        fontSize: '0.75rem',
                        fontWeight: '600',
                        py: 1.5,
                        minWidth: 100,
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                        borderBottom: 'none'
                      }}>Dimensi</TableCell>
                      <TableCell sx={{
                        fontSize: '0.75rem',
                        fontWeight: '600',
                        py: 1.5,
                        minWidth: 80,
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                        borderBottom: 'none'
                      }}>Berat</TableCell>
                      <TableCell sx={{
                        fontSize: '0.75rem',
                        fontWeight: '600',
                        py: 1.5,
                        minWidth: 120,
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                        borderBottom: 'none'
                      }}>Kondisi</TableCell>
                      <TableCell sx={{
                        fontSize: '0.75rem',
                        fontWeight: '600',
                        py: 1.5,
                        minWidth: 150,
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                        borderBottom: 'none'
                      }}>Keterangan</TableCell>
                      <TableCell align="center" sx={{
                        fontSize: '0.75rem',
                        fontWeight: '600',
                        py: 1.5,
                        minWidth: 100,
                        textTransform: 'uppercase',
                        letterSpacing: '0.5px',
                        borderBottom: 'none'
                      }}>Aksi</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredInventory.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={12} align="center" sx={{ py: 6 }}>
                          <Box sx={{ textAlign: 'center' }}>
                            <InventoryIcon sx={{ fontSize: 48, color: 'text.disabled', mb: 2 }} />
                            <Typography variant="body1" color="textSecondary" sx={{ fontWeight: 500 }}>
                              {inventory.length === 0 ? 'Belum ada data inventory' : 'Tidak ada item yang cocok dengan pencarian'}
                            </Typography>
                            <Typography variant="body2" color="textSecondary" sx={{ mt: 0.5 }}>
                              {inventory.length === 0 ? 'Gunakan menu Warehouse untuk menambahkan data inventory baru' : 'Coba kata kunci lain atau reset pencarian'}
                            </Typography>
                          </Box>
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredInventory.map((item, index) => (
                        <TableRow
                          key={item.id}
                          hover
                          onClick={() => {
                            setSelectedDetailItem(item);
                            setDetailModalOpen(true);
                          }}
                          sx={{
                            bgcolor: index % 2 === 0 ? 'transparent' : 'rgba(25, 118, 210, 0.02)',
                            '&:hover': {
                              backgroundColor: 'rgba(25, 118, 210, 0.08) !important',
                              transform: 'scale(1.002)',
                              boxShadow: '0 2px 8px rgba(25, 118, 210, 0.15)'
                            },
                            transition: 'all 0.2s ease',
                            cursor: 'pointer',
                            '&:active': { backgroundColor: 'rgba(25, 118, 210, 0.12)' },
                            borderBottom: '1px solid rgba(0,0,0,0.06)'
                          }}
                        >
                          <TableCell sx={{ py: 2, fontSize: '0.75rem', fontWeight: 'normal', minWidth: 120, fontFamily: 'monospace' }}>
                            {item.no_dokumen || '-'}
                          </TableCell>
                          <TableCell sx={{ py: 2, fontSize: '0.75rem', fontWeight: 'normal', minWidth: 100 }}>
                            {item.tanggal_status ? new Date(item.tanggal_status).toLocaleDateString('id-ID') : '-'}
                          </TableCell>
                          <TableCell sx={{
                            py: 2,
                            fontSize: '0.75rem',
                            fontWeight: 'normal',
                            minWidth: 160
                          }}>
                            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 0.5 }}>
                              <Box sx={{
                                display: 'block',
                                fontWeight: item.awb ? '500' : 'normal',
                                color: item.awb ? '#1976d2' : 'inherit',
                                wordBreak: 'break-word',
                                lineHeight: 1.2
                              }}>
                                {item.awb || '-'}
                              </Box>
                              <Box sx={{
                                display: 'block',
                                fontWeight: item.bl ? '500' : 'normal',
                                color: item.bl ? '#1976d2' : 'inherit',
                                wordBreak: 'break-word',
                                lineHeight: 1.2
                              }}>
                                {item.bl || '-'}
                              </Box>
                            </Box>
                          </TableCell>
                          <TableCell sx={{ py: 2, fontSize: '0.75rem', fontWeight: 'normal', minWidth: 100, fontFamily: 'monospace' }}>
                            {item.kode_barang || (item.item ? item.item.split(' - ')[0] || item.item : '-')}
                          </TableCell>
                          <TableCell sx={{ py: 2, fontSize: '0.75rem', fontWeight: 'normal', minWidth: 150 }}>
                            {item.nama_barang || item.namaBarang || (item.item ? item.item.split(' - ')[1] || item.item : '-')}
                          </TableCell>
                          <TableCell sx={{ py: 2, fontSize: '0.75rem', fontWeight: 'normal', minWidth: 100 }}>
                            {item.pic_status || '-'}
                          </TableCell>
                          <TableCell sx={{ py: 2, textAlign: 'center', fontSize: '0.75rem', fontWeight: 'normal', minWidth: 80, color: 'primary.main' }}>
                            {(item.jumlah_sisa || item.quantity || 0).toLocaleString()
                            }
                          </TableCell>
                          <TableCell sx={{ py: 2, fontSize: '0.75rem', fontWeight: 'normal', minWidth: 100 }}>
                            {(() => {
                              const warehouseEntry = findWarehouseEntry(item);
                              const dimensi = item.dimensi || getSafeValue(warehouseEntry?.dimensi) || '-';
                              return dimensi;
                            })()}
                          </TableCell>
                          <TableCell sx={{ py: 2, fontSize: '0.75rem', fontWeight: 'normal', minWidth: 80 }}>
                            {(() => {
                              const warehouseEntry = findWarehouseEntry(item);
                              const berat = item.berat || getSafeValue(warehouseEntry?.berat) || 0;
                              return berat ? `${berat} kg` : '-';
                            })()}
                          </TableCell>
                          <TableCell sx={{ py: 2, fontSize: '0.75rem', fontWeight: 'normal', minWidth: 120 }}>
                            <Chip
                              label={
                                item.condition === 'baik' ? 'Baik' :
                                  item.condition === 'rusak' ? 'Rusak' :
                                    item.condition === 'habis_pakai' ? 'Habis Pakai' :
                                      item.condition === 'penjualan_dn' ? 'Penjualan DN' :
                                        item.condition || 'Baik'
                              }
                              color={
                                item.condition === 'baik' ? 'success' :
                                  item.condition === 'rusak' ? 'error' :
                                    item.condition === 'habis_pakai' ? 'warning' :
                                      item.condition === 'penjualan_dn' ? 'info' : 'success'
                              }
                              size="small"
                              variant="outlined"
                              sx={{
                                height: '24px',
                                fontSize: '0.7rem',
                                '& .MuiChip-label': {
                                  px: 1
                                }
                              }}
                            />
                          </TableCell>
                          <TableCell sx={{ py: 2, fontSize: '0.75rem', fontWeight: 'normal', minWidth: 150 }}>
                            {item.keterangan || item.description || '-'}
                          </TableCell>
                          <TableCell align="center" sx={{ py: 2, minWidth: 100 }}>
                            <Box sx={{ display: 'flex', gap: 0.5, justifyContent: 'center' }}>
                              <Tooltip title="Lihat Detail Mutasi" arrow>
                                <IconButton
                                  size="small"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setSelectedDetailItem(item);
                                    setDetailModalOpen(true);
                                  }}
                                  sx={{
                                    color: 'primary.main',
                                    bgcolor: 'rgba(25, 118, 210, 0.08)',
                                    '&:hover': {
                                      bgcolor: 'rgba(25, 118, 210, 0.15)',
                                      transform: 'scale(1.1)'
                                    },
                                    transition: 'all 0.2s ease'
                                  }}
                                >
                                  <VisibilityIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Edit Item" arrow>
                                <IconButton
                                  size="small"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleOpenDialog(item);
                                  }}
                                  sx={{
                                    color: '#ff9800',
                                    bgcolor: 'rgba(255, 152, 0, 0.08)',
                                    '&:hover': {
                                      bgcolor: 'rgba(255, 152, 0, 0.15)',
                                      transform: 'scale(1.1)'
                                    },
                                    transition: 'all 0.2s ease'
                                  }}
                                >
                                  <EditIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                              <Tooltip title="Hapus Item" arrow>
                                <IconButton
                                  size="small"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleDeleteItem(item);
                                  }}
                                  sx={{
                                    color: '#f44336',
                                    bgcolor: 'rgba(244, 67, 54, 0.08)',
                                    '&:hover': {
                                      bgcolor: 'rgba(244, 67, 54, 0.15)',
                                      transform: 'scale(1.1)'
                                    },
                                    transition: 'all 0.2s ease'
                                  }}
                                >
                                  <DeleteIcon fontSize="small" />
                                </IconButton>
                              </Tooltip>
                            </Box>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </TableContainer>

              {/* Table Footer with Summary */}
              {filteredInventory.length > 0 && (
                <Box sx={{
                  p: 2,
                  bgcolor: 'rgba(25, 118, 210, 0.04)',
                  borderTop: '1px solid rgba(0,0,0,0.06)',
                  display: 'flex',
                  justifyContent: 'flex-start',
                  alignItems: 'center'
                }}>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    Menampilkan <strong>{filteredInventory.length}</strong> dari <strong>{inventory.length}</strong> total item
                  </Typography>
                </Box>
              )}
            </Card>
          </>
        )}

        {/* Warehouse tab removed from Inventory to avoid duplication. Use Bridge -> Warehouse route instead. */}

        {/* Simplified Add/Edit Dialog */}
        <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="lg" fullWidth>
          <DialogTitle>
            {selectedItem ? `Edit Inventory Item - ${fixedData.nama_barang}` : 'Inventory Items (Read-Only - Use Warehouse to Add New)'}
          </DialogTitle>
          <DialogContent>
            <Box sx={{ mt: 2 }}>
              <Grid container spacing={3}>

                {/* Fixed Inventory Data Section */}
                <Grid item xs={12}>
                  <Card sx={{ mb: 2 }}>
                    <CardContent>
                      <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
                        <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <DocumentIcon color="primary" />
                          Fixed Inventory Data
                        </Typography>
                        <IconButton onClick={() => toggleSection('fixed')}>
                          {expandedSections.fixed ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                        </IconButton>
                      </Box>
                      <Collapse in={expandedSections.fixed}>
                        <Grid container spacing={2}>
                          <Grid item xs={12} md={6}>
                            <TextField
                              fullWidth
                              label="No. Dokumen"
                              value={fixedData.no_dokumen}
                              onChange={handleFixedInputChange('no_dokumen')}
                              InputProps={{
                                readOnly: true,
                                sx: { fontWeight: 'bold', bgcolor: 'grey.50' }
                              }}
                              helperText="Auto-generated submission number"
                            />
                          </Grid>
                          <Grid item xs={12} md={6}>
                            <TextField
                              fullWidth
                              label="AWB"
                              value={fixedData.awb}
                              onChange={handleFixedInputChange('awb')}
                              placeholder="e.g., AWB-2024-001-AB"
                            />
                          </Grid>
                          <Grid item xs={12} md={6}>
                            <TextField
                              fullWidth
                              label="BL"
                              value={fixedData.bl}
                              onChange={handleFixedInputChange('bl')}
                              placeholder="e.g., BL-2024-001"
                            />
                          </Grid>
                          <Grid item xs={12} md={6}>
                            <TextField
                              fullWidth
                              label="No. Peijinan (Bea Cukai)"
                              value={fixedData.no_peijinan_bea_cukai}
                              onChange={handleFixedInputChange('no_peijinan_bea_cukai')}
                              placeholder="e.g., BC 2.5/2024/001"
                            />
                          </Grid>
                          <Grid item xs={12} md={6}>
                            <TextField
                              fullWidth
                              label="Kode Barang"
                              value={fixedData.kode_barang}
                              onChange={handleFixedInputChange('kode_barang')}
                              placeholder="e.g., ITEM-001"
                              required
                              helperText="Item code for inventory tracking"
                              InputProps={{
                                'aria-describedby': 'kode_barang-helper-text'
                              }}
                            />
                          </Grid>
                          <Grid item xs={12} md={6}>
                            <TextField
                              fullWidth
                              label="Nama Barang"
                              value={fixedData.nama_barang}
                              onChange={handleFixedInputChange('nama_barang')}
                              placeholder="Nama barang/jasa"
                              required
                            />
                          </Grid>
                          <Grid item xs={12} md={6}>
                            <Autocomplete
                              fullWidth
                              freeSolo
                              options={customers}
                              getOptionLabel={(option) => {
                                if (typeof option === 'string') return option;
                                return option.companyName || option.legalName || '';
                              }}
                              value={fixedData.pemilik}
                              onChange={(event, newValue) => {
                                if (typeof newValue === 'string') {
                                  // User typed a new customer name
                                  setFixedData(prev => ({
                                    ...prev,
                                    pemilik: newValue
                                  }));

                                  // Check if this is a new customer (not in existing list)
                                  const exists = customers.some(c =>
                                    (c.companyName === newValue || c.legalName === newValue)
                                  );

                                  if (!exists && newValue.trim()) {
                                    // Save new customer to localStorage for future use
                                    const newCustomer = {
                                      id: `new-${Date.now()}`,
                                      companyName: newValue,
                                      legalName: newValue,
                                      contactPerson: '',
                                      createdAt: new Date().toISOString(),
                                      updatedAt: new Date().toISOString()
                                    };

                                    const updatedCustomers = [...customers, newCustomer];
                                    setCustomers(updatedCustomers);
                                    dataSyncService.setCustomerData(updatedCustomers);
                                    localStorage.setItem('bridgeCustomers', JSON.stringify(updatedCustomers));

                                    console.log('✓ New customer saved:', newValue);
                                  }
                                } else if (newValue) {
                                  // User selected an existing customer
                                  setFixedData(prev => ({
                                    ...prev,
                                    pemilik: newValue.companyName || newValue.legalName || ''
                                  }));
                                } else {
                                  setFixedData(prev => ({
                                    ...prev,
                                    pemilik: ''
                                  }));
                                }
                              }}
                              onInputChange={(event, inputValue) => {
                                setFixedData(prev => ({
                                  ...prev,
                                  pemilik: inputValue
                                }));
                              }}
                              renderInput={(params) => (
                                <TextField
                                  {...params}
                                  label="Pemilik (Customer)"
                                  placeholder="Select existing or type new customer name"
                                  helperText="Type a new customer name to add it automatically"
                                />
                              )}
                              noOptionsText="Type to add new customer"
                              loading={loading}
                            />
                          </Grid>
                          <Grid item xs={12} md={6}>
                            <Autocomplete
                              fullWidth
                              freeSolo
                              options={vendors}
                              getOptionLabel={(option) => {
                                if (typeof option === 'string') return option;
                                return option.companyName || option.legalName || '';
                              }}
                              value={fixedData.shipper}
                              onChange={(event, newValue) => {
                                if (typeof newValue === 'string') {
                                  // User typed a new shipper name
                                  setFixedData(prev => ({
                                    ...prev,
                                    shipper: newValue
                                  }));

                                  // Check if this is a new vendor (not in existing list)
                                  const exists = vendors.some(v =>
                                    (v.companyName === newValue || v.legalName === newValue)
                                  );

                                  if (!exists && newValue.trim()) {
                                    // Save new vendor to localStorage for future use
                                    const newVendor = {
                                      id: `new-vendor-${Date.now()}`,
                                      vendorId: `BRIV${new Date().getFullYear().toString().slice(-2)}${String(vendors.length + 1).padStart(6, '0')}`,
                                      companyName: newValue,
                                      legalName: newValue,
                                      contactPerson: '',
                                      serviceType: 'Unknown',
                                      status: 'Active',
                                      createdAt: new Date().toISOString(),
                                      updatedAt: new Date().toISOString()
                                    };

                                    const updatedVendors = [...vendors, newVendor];
                                    setVendors(updatedVendors);
                                    dataSyncService.setVendorData(updatedVendors);
                                    localStorage.setItem('bridgeVendorData', JSON.stringify(updatedVendors));

                                    console.log('✓ New shipper vendor saved:', newValue);
                                  }
                                } else if (newValue) {
                                  // User selected an existing vendor
                                  setFixedData(prev => ({
                                    ...prev,
                                    shipper: newValue.companyName || newValue.legalName || ''
                                  }));
                                } else {
                                  setFixedData(prev => ({
                                    ...prev,
                                    shipper: ''
                                  }));
                                }
                              }}
                              onInputChange={(event, inputValue) => {
                                setFixedData(prev => ({
                                  ...prev,
                                  shipper: inputValue
                                }));
                              }}
                              renderInput={(params) => (
                                <TextField
                                  {...params}
                                  label="Shipper"
                                  placeholder="Select existing or type new shipper name"
                                  helperText="Type a new shipper name to add it automatically"
                                />
                              )}
                              noOptionsText="Type to add new shipper"
                              loading={loading}
                            />
                          </Grid>
                          <Grid item xs={12} md={6}>
                            <TextField
                              fullWidth
                              label="HS Code"
                              value={fixedData.hs_code}
                              onChange={handleFixedInputChange('hs_code')}
                              placeholder="e.g., 3916.90.20"
                            />
                          </Grid>
                          <Grid item xs={12} md={6}>
                            <TextField
                              fullWidth
                              label="Country of Origin"
                              value={fixedData.country_of_origin}
                              onChange={handleFixedInputChange('country_of_origin')}
                              placeholder="e.g., China, Singapore"
                            />
                          </Grid>
                          <Grid item xs={12} md={6}>
                            <TextField
                              fullWidth
                              label="FOB Value"
                              type="number"
                              value={fixedData.fob_value}
                              onChange={handleFixedInputChange('fob_value')}
                              placeholder="0"
                            />
                          </Grid>
                          <Grid item xs={12} md={6}>
                            <TextField
                              fullWidth
                              label="CIF Value"
                              type="number"
                              value={fixedData.cif_value}
                              onChange={handleFixedInputChange('cif_value')}
                              placeholder="0"
                            />
                          </Grid>
                        </Grid>
                      </Collapse>
                    </CardContent>
                  </Card>
                </Grid>

                {/* Mutation Tracking Section */}
                <Grid item xs={12}>
                  <Card sx={{ mb: 2 }}>
                    <CardContent>
                      <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
                        <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <InventoryIcon color="primary" />
                          Mutation Tracking (Activity Data)
                        </Typography>
                        <IconButton onClick={() => toggleSection('mutation')}>
                          {expandedSections.mutation ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                        </IconButton>
                      </Box>
                      <Collapse in={expandedSections.mutation}>
                        <Grid container spacing={2}>
                          {/* Quantity Tracking */}
                          <Grid item xs={12}>
                            <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 'bold', color: 'primary.main' }}>
                              Quantity Movement
                            </Typography>
                          </Grid>
                          <Grid item xs={12} md={4}>
                            <TextField
                              fullWidth
                              label="Jumlah Masuk"
                              type="number"
                              value={mutationData.jumlah_masuk}
                              onChange={handleMutationInputChange('jumlah_masuk')}
                              placeholder="0"
                            />
                          </Grid>
                          <Grid item xs={12} md={4}>
                            <TextField
                              fullWidth
                              label="Jumlah Keluar"
                              type="number"
                              value={mutationData.jumlah_keluar}
                              onChange={handleMutationInputChange('jumlah_keluar')}
                              placeholder="0"
                            />
                          </Grid>
                          <Grid item xs={12} md={4}>
                            <TextField
                              fullWidth
                              label="Jumlah Sisa"
                              type="number"
                              value={mutationData.jumlah_sisa}
                              InputProps={{
                                readOnly: true,
                                sx: { fontWeight: 'bold' }
                              }}
                              helperText="Auto-calculated"
                            />
                          </Grid>

                          {/* Status Tracking */}
                          <Grid item xs={12}>
                            <Typography variant="subtitle2" sx={{ mt: 2, mb: 1, fontWeight: 'bold', color: 'primary.main' }}>
                              Status & Timeline
                            </Typography>
                          </Grid>
                          <Grid item xs={12} md={4}>
                            <FormControl fullWidth>
                              <InputLabel>Status Barang</InputLabel>
                              <Select
                                value={mutationData.status_barang}
                                onChange={handleMutationInputChange('status_barang')}
                                label="Status Barang"
                              >
                                {STATUS_BARANG_OPTIONS.map(status => (
                                  <MenuItem key={status} value={status}>{status}</MenuItem>
                                ))}
                              </Select>
                            </FormControl>
                          </Grid>
                          <Grid item xs={12} md={4}>
                            <TextField
                              fullWidth
                              label="Tanggal Status"
                              type="date"
                              value={mutationData.tanggal_status}
                              onChange={handleMutationInputChange('tanggal_status')}
                              InputLabelProps={{ shrink: true }}
                            />
                          </Grid>
                          <Grid item xs={12} md={4}>
                            <TextField
                              fullWidth
                              label="Jam Status"
                              type="time"
                              value={mutationData.jam_status}
                              onChange={handleMutationInputChange('jam_status')}
                              InputLabelProps={{ shrink: true }}
                            />
                          </Grid>
                          <Grid item xs={12} md={6}>
                            <Autocomplete
                              fullWidth
                              freeSolo
                              options={mutationTrackingService.getPICList()}
                              value={mutationData.pic_status}
                              onChange={(event, newValue) => {
                                setMutationData(prev => ({
                                  ...prev,
                                  pic_status: newValue || ''
                                }));
                              }}
                              onInputChange={(event, inputValue) => {
                                setMutationData(prev => ({
                                  ...prev,
                                  pic_status: inputValue
                                }));
                              }}
                              renderInput={(params) => (
                                <TextField
                                  {...params}
                                  label="PIC Status"
                                  placeholder="Select or type PIC name"
                                  helperText="You can type a new PIC name or select from existing list"
                                />
                              )}
                              noOptionsText="Type to add new PIC"
                            />
                          </Grid>
                          <Grid item xs={12} md={6}>
                            <FormControl fullWidth>
                              <InputLabel>Condition</InputLabel>
                              <Select
                                value={mutationData.condition}
                                onChange={handleMutationInputChange('condition')}
                                label="Condition"
                              >
                                {CONDITIONS.map(cond => (
                                  <MenuItem key={cond} value={cond}>{cond}</MenuItem>
                                ))}
                              </Select>
                            </FormControl>
                          </Grid>

                          {/* Origin & Destination */}
                          <Grid item xs={12}>
                            <Typography variant="subtitle2" sx={{ mt: 2, mb: 1, fontWeight: 'bold', color: 'primary.main' }}>
                              Origin & Destination
                            </Typography>
                          </Grid>
                          {getLocationFieldType() === 'autocomplete' && (
                            <>
                              <Grid item xs={12} md={6}>
                                <Autocomplete
                                  fullWidth
                                  freeSolo
                                  options={getLocationOptions()}
                                  value={fixedData.origin}
                                  onChange={(event, newValue) => {
                                    setFixedData(prev => ({
                                      ...prev,
                                      origin: newValue || ''
                                    }));
                                  }}
                                  onInputChange={(event, inputValue) => {
                                    setFixedData(prev => ({
                                      ...prev,
                                      origin: inputValue
                                    }));
                                  }}
                                  renderInput={(params) => (
                                    <TextField
                                      {...params}
                                      label={mutationData.status_barang === 'import' || mutationData.status_barang === 're export' ? 'Country of Origin' : 'City of Origin'}
                                      placeholder={mutationData.status_barang === 'penjualan dalam negeri' ? 'Select or type city' : 'Select or type country'}
                                    />
                                  )}
                                />
                              </Grid>
                              <Grid item xs={12} md={6}>
                                <Autocomplete
                                  fullWidth
                                  freeSolo
                                  options={getLocationOptions()}
                                  value={fixedData.destinasi}
                                  onChange={(event, newValue) => {
                                    setFixedData(prev => ({
                                      ...prev,
                                      destinasi: newValue || ''
                                    }));
                                  }}
                                  onInputChange={(event, inputValue) => {
                                    setFixedData(prev => ({
                                      ...prev,
                                      destinasi: inputValue
                                    }));
                                  }}
                                  renderInput={(params) => (
                                    <TextField
                                      {...params}
                                      label={mutationData.status_barang === 'import' || mutationData.status_barang === 're export' ? 'Country of Destination' : 'City of Destination'}
                                      placeholder={mutationData.status_barang === 'penjualan dalam negeri' ? 'Select or type city' : 'Select or type country'}
                                    />
                                  )}
                                />
                              </Grid>
                            </>
                          )}
                          {getLocationFieldType() === 'textfield' && (
                            <>
                              <Grid item xs={12} md={6}>
                                <TextField
                                  fullWidth
                                  label="Origin / TPPB Asal"
                                  value={fixedData.origin}
                                  onChange={(e) => setFixedData(prev => ({
                                    ...prev,
                                    origin: e.target.value
                                  }))}
                                  placeholder="Enter TPPB origin"
                                />
                              </Grid>
                              <Grid item xs={12} md={6}>
                                <TextField
                                  fullWidth
                                  label="Destination / TPPB Tujuan"
                                  value={fixedData.destinasi}
                                  onChange={(e) => setFixedData(prev => ({
                                    ...prev,
                                    destinasi: e.target.value
                                  }))}
                                  placeholder="Enter TPPB destination"
                                />
                              </Grid>
                            </>
                          )}
                        </Grid>
                      </Collapse>
                    </CardContent>
                  </Card>
                </Grid>

                {/* Location & Physical Info */}
                <Grid item xs={12}>
                  <Card sx={{ mb: 2 }}>
                    <CardContent>
                      <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
                        <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <LocationIcon color="primary" />
                          Location & Physical Info
                        </Typography>
                        <IconButton onClick={() => toggleSection('location')}>
                          {expandedSections.location ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                        </IconButton>
                      </Box>
                      <Collapse in={expandedSections.location}>
                        <Grid container spacing={2}>
                          <Grid item xs={12} md={3}>
                            <TextField
                              fullWidth
                              label="Area"
                              value={mutationData.area}
                              onChange={(e) => updateLocation(e.target.value, mutationData.row, mutationData.rack)}
                              placeholder="e.g., A, B, C, D"
                            />
                          </Grid>
                          <Grid item xs={12} md={3}>
                            <TextField
                              fullWidth
                              label="Row"
                              value={mutationData.row}
                              onChange={(e) => updateLocation(mutationData.area, e.target.value, mutationData.rack)}
                              placeholder="e.g., 01, 02, 03"
                            />
                          </Grid>
                          <Grid item xs={12} md={3}>
                            <TextField
                              fullWidth
                              label="Rack"
                              value={mutationData.rack}
                              onChange={(e) => updateLocation(mutationData.area, mutationData.row, e.target.value)}
                              placeholder="e.g., 05, 12, 15"
                            />
                          </Grid>
                          <Grid item xs={12} md={3}>
                            <TextField
                              fullWidth
                              label="Berat (kg)"
                              type="number"
                              value={mutationData.berat}
                              onChange={handleMutationInputChange('berat')}
                              placeholder="0.00"
                              inputProps={{ step: 0.01 }}
                            />
                          </Grid>
                          <Grid item xs={12}>
                            <TextField
                              fullWidth
                              label="Dimensi"
                              value={mutationData.dimensi}
                              onChange={handleMutationInputChange('dimensi')}
                              placeholder="e.g., 100cm x 50cm x 30cm"
                            />
                          </Grid>
                        </Grid>
                      </Collapse>
                    </CardContent>
                  </Card>
                </Grid>

                {/* Document Management */}
                <Grid item xs={12}>
                  <Card>
                    <CardContent>
                      <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
                        <Typography variant="h6" sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          <DocumentIcon color="primary" />
                          Document Management
                        </Typography>
                        <IconButton onClick={() => toggleSection('documents')}>
                          {expandedSections.documents ? <ExpandLessIcon /> : <ExpandMoreIcon />}
                        </IconButton>
                      </Box>
                      <Collapse in={expandedSections.documents}>
                        <Grid container spacing={2}>
                          <Grid item xs={12} md={6}>
                            <TextField
                              fullWidth
                              label="Nomor Dokumen Pendukung"
                              value={mutationData.nomor_dokumen_pendukung}
                              onChange={handleMutationInputChange('nomor_dokumen_pendukung')}
                              placeholder="e.g., DOC-2024-001"
                            />
                          </Grid>
                          <Grid item xs={12} md={6}>
                            <TextField
                              fullWidth
                              label="Jenis Dokumen Pendukung"
                              value={mutationData.jenis_dokumen_pendukung}
                              onChange={handleMutationInputChange('jenis_dokumen_pendukung')}
                              placeholder="e.g., Invoice, Packing List, Bill of Lading"
                            />
                          </Grid>
                          <Grid item xs={12}>
                            <TextField
                              fullWidth
                              label="Notes"
                              multiline
                              rows={3}
                              value={mutationData.notes}
                              onChange={handleMutationInputChange('notes')}
                              placeholder="Additional notes or remarks"
                            />
                          </Grid>
                        </Grid>
                      </Collapse>
                    </CardContent>
                  </Card>
                </Grid>

              </Grid>
            </Box>
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Close</Button>
            <Button
              onClick={handleSave}
              variant="contained"
              disabled={loading || !selectedItem}
              color="primary"
            >
              {loading ? 'Saving...' : 'Update Item'}
            </Button>
          </DialogActions>
        </Dialog>

        {/* Enhanced Inventory Detail Modal with Two Tables */}
        <InventoryDetailModal
          open={detailModalOpen}
          onClose={() => {
            setDetailModalOpen(false);
            setSelectedDetailItem(null);
          }}
          item={selectedDetailItem}
          allItems={inventory}
          onUpdate={async (updatedItem) => {
            try {
              // Update the inventory item
              const currentInventory = dataSyncService.getInventoryData() || [];
              const updatedInventory = currentInventory.map(inv =>
                inv.id === updatedItem.id ? updatedItem : inv
              );

              // Save to all storage locations
              localStorage.setItem('bridgeInventoryData', JSON.stringify(updatedInventory));
              localStorage.setItem('bridgeInventory', JSON.stringify(updatedInventory));
              dataSyncService.setInventoryData(updatedInventory);
              setInventory(updatedInventory);

              // Dispatch update event
              window.dispatchEvent(new CustomEvent('inventoryUpdate', {
                detail: { action: 'update', itemId: updatedItem.id, timestamp: new Date().toISOString() }
              }));

              console.log('✅ Item detail updated successfully:', updatedItem.id);
            } catch (error) {
              console.error('❌ Error updating item detail:', error);
              if (onNotification) {
                onNotification({
                  type: 'error',
                  message: 'Gagal menyimpan detail item: ' + error.message,
                  timestamp: new Date().toISOString()
                });
              }
            }
          }}
          onNotification={onNotification}
          onRefresh={loadData}
        />

      </Box>
    </Box>
  );
};

export default BridgeInventoryManagement;