import React, { useState, useEffect, memo, useCallback, useMemo } from 'react';
import jsPDF from 'jspdf';
import 'jspdf-autotable';
import * as XLSX from 'xlsx';
import {
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Grid,
  Card,
  CardContent,
  Typography,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Autocomplete,
  Stepper,
  Step,
  StepLabel,
  Alert,
  Snackbar,
  IconButton,
  Chip,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Divider,
  RadioGroup,
  Radio,
  FormControlLabel,
  FormLabel,
  Switch,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  LinearProgress,
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Calculate as CalculateIcon,
  LocalShipping as ShippingIcon,
  Business as BusinessIcon,
  Receipt as ReceiptIcon,
  Save as SaveIcon,
  Send as SendIcon,
  Search as SearchIcon,
  MoreVert as MoreVertIcon,
  ExpandMore as ExpandMoreIcon,
  Menu as MenuIcon,
  PictureAsPdf as PdfIcon,
  TableChart as ExcelIcon,
  Email as EmailIcon,
  Sms as SmsIcon,
} from '@mui/icons-material';
import {
  customerService,
  quotationService,
} from '../services/localStorage';
import dataSyncService from '../services/dataSync';
import CargoDetailsForm from './shared/CargoDetailsForm';
import {
  INDONESIAN_CITIES,
  COUNTRIES,
  CURRENCIES,
  PACKAGE_TYPES,
  SERVICE_TYPES,
  STANDARD_COSTS,
  ORDER_TYPES,
  INDONESIAN_CAPITALS_LIST,
  INTERNATIONAL_COUNTRIES_LIST,
} from '../data/locationData';
import { sampleQuotations, initializeSampleQuotationData } from '../data/sampleQuotationData';

// Enhanced data for freight forwarding
const freightServiceTypes = [
  'Sea Freight',
  'Air Freight',
  'Trucking',
  'Rail Freight',
  'Express Courier',
  'Door to Door',
  'Warehousing',
  'Customs Clearance',
  'Consolidation'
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

const bcCodes = [
  { code: 'BC 2.3', description: 'Peng impor barang untuk dirakit/dipasang di dalam negeri' },
  { code: 'BC 2.5', description: 'Peng impor barang contoh untuk perkembangan industry' },
  { code: 'BC 2.7', description: 'Peng impor sementara' },
  { code: 'BC 3.0', description: 'Peng ekspor barang' },
  { code: 'BC 2.3.1', description: 'BC 2.3 dengan financial assistance' },
  { code: 'BC 2.5.1', description: 'BC 2.5 untuk grace period' }
];

// Initialize enhanced consignment fees structure
const initializeConsignmentFees = () => ({
  // Base Fees
  baseFreight: 0,
  documentation: 0,
  handling: 0,
  // Additional Services
  insurance: 0,
  customsClearance: 0,
  warehousing: 0,
  delivery: 0,
  // Operational Fees
  fuelSurcharge: 0,
  securityFee: 0,
  equipmentFee: 0,
  // Special Services
  temperatureControlled: 0,
  hazardousCargo: 0,
  expressService: 0,
  // Total Calculation
  subtotal: 0,
  taxRate: 11,
  taxAmount: 0,
  total: 0
});
import {
  handleError,
  showSuccessToast,
  showErrorToast,
  useFormValidation,
  getFieldStateColor,
  getFieldStateIcon,
  FIELD_STATES,
  freightValidationRules
} from '../services/errorHandler';
import notificationService from '../services/notificationService';
import {
  formatCurrency,
  formatCurrencyInput,
  parseCurrencyInput,
  getCurrencySymbol,
  formatNumber
} from '../services/currencyUtils';


// Import optimized components and hooks

/**
 * Custom hook for Quotation form management
 */
const useQuotationForm = (initialValues = {}, validationRules = {}) => {
  const [activeTab, setActiveTab] = useState(0);
  const [snackbar, setSnackbar] = useState({ open: false, message: '', severity: 'success' });

  // Memoized initial form values
  const defaultValues = useMemo(() => ({
    customerId: '',
    customerName: '',
    customerType: 'Corporate',
    customerAddress: '',
    customerPhone: '',
    customerEmail: '',
    // Route type selection
    routeType: 'Domestic', // Domestic or International
    orderType: 'REG',
    packageType: 'Domestic',
    origin: '',
    originCountry: 'Indonesia',
    destination: '',
    destinationCountry: '',
    serviceType: 'Sea Freight',
    priority: 'Normal',
    transitTime: '',
    freeTime: '',
    estimatedCost: '',
    sellingPrice: '',
    margin: '',
    specialInstructions: '',
    paymentMethod: 'Bank Transfer',
    paymentTerms: 'Net 30',
    currency: 'IDR',
    exchangeRate: 15000, // Default USD to IDR rate
    // Tax & Duty calculations
    importDuty: 0,
    vat: 11,
    excise: 0,
    // Cargo value for tax calculation (will be calculated from cargo items)
    cargoValueForTax: 0,
    // Additional service costs with single currency selection
    customsClearanceFee: 0,
    customsClearanceCurrency: 'IDR',
    documentationFee: 0,
    documentationCurrency: 'IDR',
    thcFee: 0,
    thcCurrency: 'IDR',
    // Custom other costs array for dynamic cost addition
    otherCosts: [],
    // Insurance settings
    insuranceCoverage: 110,
    insuranceType: 'All Risk',
    // Terms & Conditions
    liabilityTerms: 'PT. Bakhtera 6 MGN liability is limited to the freight charges only. We act as agents only and are not responsible for any loss or damage to cargo unless caused by our negligence.',
    forceMajeureTerms: 'Neither party shall be liable for any failure or delay in performance under this agreement which is due to fire, flood, earthquake, elements of nature or acts of God, acts of war, terrorism, riots, civil disorders, rebellions or revolutions, or any other cause beyond the reasonable control of such party.',
    additionalTerms: '',
    includeStandardTerms: true,
    // Cargo items array - updated structure
    cargoItems: [],
    // Enhanced Freight Forwarding Features from SalesOrder
    consignments: [],

    // Freight Details
    awbNumber: '',
    blNumber: '',
    vesselName: '',
    voyageNumber: '',
    portLoading: '',
    portDischarge: '',

    // Cargo Details (Enhanced from SalesOrder)
    cargoItems: [
      {
        id: `cargo_${Date.now()}`,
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
      }
    ],

    // Customs & Documentation
    bcCode: '',
    bcDescription: '',
    importLicense: '',
    exportLicense: '',
    certificateOrigin: '',

    // Documentation Management
    documents: [
      {
        id: `doc_${Date.now()}`,
        name: '',
        type: '',
        status: 'pending',
        uploadDate: null,
        expiryDate: null,
        required: true,
        uploadedBy: '',
        notes: ''
      }
    ],

    // Customs Workflow
    customsWorkflow: {
      currentStep: 'preparation',
      steps: [
        { id: 'preparation', name: 'Document Preparation', completed: false, date: null },
        { id: 'submission', name: 'BC Submission', completed: false, date: null },
        { id: 'verification', name: 'Customs Verification', completed: false, date: null },
        { id: 'clearance', name: 'Customs Clearance', completed: false, date: null },
        { id: 'release', name: 'Cargo Release', completed: false, date: null }
      ],
      customsOfficer: '',
      remarks: '',
      estimatedProcessingTime: ''
    },

    // Consignment Fee Structure
    consignmentFees: initializeConsignmentFees(),

    // Owner Information
    consignor: '',
    consignee: '',
    notifyParty: '',

    // Additional Information
    specialInstructions: '',
    marksAndNumbers: '',
    hazardous: false,
    temperature: '',

    // Status tracking
    status: 'Draft',
    quotationNumber: '',
    validUntil: '',
    notes: '',
  }), []);

  const formValues = { ...defaultValues, ...initialValues };
  const formValidation = useFormValidation(formValues, validationRules);

  const {
    values,
    errors,
    touched,
    fieldStates,
    isSubmitting,
    handleFieldChange,
    handleFieldBlur,
    handleSubmit: validateAndSubmit,
    reset,
    getFieldProps,
    setValues
  } = formValidation;

  // Generate quotation number automatically
  const generateQuotationNumber = useCallback(() => {
    const now = new Date();
    const year = now.getFullYear().toString().slice(-2);
    const month = (now.getMonth() + 1).toString().padStart(2, '0');

    // Get quotation type code
    const typeCode = values.orderType === 'REG' ? 'R' : values.orderType === 'PAM' ? 'P' : 'J';

    // Get current quotations for this month to determine next number
    const quotations = quotationService.getAll() || [];
    const currentMonthQuotations = quotations.filter(q => {
      if (!q.createdAt) return false;
      const createdDate = new Date(q.createdAt);
      return createdDate.getFullYear() === now.getFullYear() &&
        (createdDate.getMonth() + 1) === (now.getMonth() + 1);
    });

    const nextNumber = (currentMonthQuotations.length + 1).toString().padStart(5, '0');
    const quotationNumber = `Q${typeCode}${year}${month}${nextNumber}`;

    setValues(prev => ({
      ...prev,
      quotationNumber,
      validUntil: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    }));
  }, [values.orderType, setValues]);

  // Auto-generate quotation number when form opens
  useEffect(() => {
    if (!values.quotationNumber) {
      generateQuotationNumber();
    }
  }, [generateQuotationNumber, values.quotationNumber]);

  // Enhanced Cargo items management functions (from SalesOrder)
  const addCargoItem = useCallback(() => {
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
      currency: 'IDR',

      // Enhanced cost fields from SalesOrder
      basicFreight: 0,
      bunkerSurcharge: 0,
      pickupCharge: 0,
      exportDocumentationFee: 0,
      originTHC: 0,
      importDocumentationFee: 0,
      destinationTHC: 0,
      insuranceCost: 0,

      // Additional cost fields
      vgmFee: 0,
      securitySurcharge: 0,
      warRiskSurcharge: 0,
      deliveryCharge: 0,
      storageFee: 0,
      detentionFee: 0,
      specialHandlingFee: 0,

      // Additional fields
      hazardous: false,
      certificateRequired: false,
      inspectionRequired: false,
      quarantineRequired: false,
      createdAt: new Date().toISOString()
    };

    setValues(prev => ({
      ...prev,
      cargoItems: [...(prev.cargoItems || []), newItem]
    }));
  }, [setValues]);

  const updateCargoItem = useCallback((itemId, field, value) => {
    setValues(prev => ({
      ...prev,
      cargoItems: (prev.cargoItems || []).map(item =>
        item.id === itemId ? { ...item, [field]: value } : item
      )
    }));
  }, [setValues]);

  const removeCargoItem = useCallback((itemId) => {
    setValues(prev => ({
      ...prev,
      cargoItems: (prev.cargoItems || []).filter(item => item.id !== itemId)
    }));
  }, [setValues]);

  // Document management functions (from SalesOrder)
  const addDocument = useCallback(() => {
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

    setValues(prev => ({
      ...prev,
      documents: [...(prev.documents || []), newDocument]
    }));
  }, [setValues]);

  const updateDocument = useCallback((docId, field, value) => {
    setValues(prev => ({
      ...prev,
      documents: (prev.documents || []).map(doc =>
        doc.id === docId ? { ...doc, [field]: value } : doc
      )
    }));
  }, [setValues]);

  const removeDocument = useCallback((docId) => {
    setValues(prev => ({
      ...prev,
      documents: (prev.documents || []).filter(doc => doc.id !== docId)
    }));
  }, [setValues]);

  // Customs workflow functions (from SalesOrder)
  const updateCustomsStep = useCallback((stepId, completed) => {
    setValues(prev => ({
      ...prev,
      customsWorkflow: {
        ...prev.customsWorkflow,
        steps: prev.customsWorkflow.steps.map(step =>
          step.id === stepId ? { ...step, completed, date: completed ? new Date().toISOString() : null } : step
        )
      }
    }));
  }, [setValues]);

  const getCustomsWorkflowProgress = useCallback(() => {
    const completedSteps = values.customsWorkflow.steps.filter(step => step.completed).length;
    return (completedSteps / values.customsWorkflow.steps.length) * 100;
  }, [values.customsWorkflow]);

  // Consignment fee management functions (from SalesOrder)
  const updateConsignmentFee = useCallback((feeType, value) => {
    setValues(prev => ({
      ...prev,
      consignmentFees: {
        ...initializeConsignmentFees(),
        ...prev.consignmentFees,
        [feeType]: value || 0
      }
    }));
  }, [setValues]);

  // Custom other costs management functions
  const addOtherCost = useCallback(() => {
    const newCost = {
      id: Date.now().toString(),
      description: '',
      amount: 0,
      currency: 'IDR',
      category: 'Other',
      createdAt: new Date().toISOString()
    };

    setValues(prev => ({
      ...prev,
      otherCosts: [...(prev.otherCosts || []), newCost]
    }));
  }, [setValues]);

  const updateOtherCost = useCallback((costId, field, value) => {
    setValues(prev => ({
      ...prev,
      otherCosts: (prev.otherCosts || []).map(cost =>
        cost.id === costId ? { ...cost, [field]: value } : cost
      )
    }));
  }, [setValues]);

  const removeOtherCost = useCallback((costId) => {
    setValues(prev => ({
      ...prev,
      otherCosts: (prev.otherCosts || []).filter(cost => cost.id !== costId)
    }));
  }, [setValues]);


  // Enhanced comprehensive cost calculation
  const calculateTotals = useCallback(() => {
    const exchangeRate = values.exchangeRate || 15000;

    // 1. Calculate cargo item costs with comprehensive breakdown
    const cargoCosts = values.cargoItems?.reduce((acc, item) => {
      const itemCurrency = item.currency || 'IDR';
      const isUSD = itemCurrency === 'USD';

      // Convert all costs to IDR for consistent calculation
      const convertToIDR = (amount) => isUSD ? (amount || 0) * exchangeRate : (amount || 0);

      // Origin costs per item
      const pickupCharge = convertToIDR(item.pickupCharge);
      const exportDocFee = convertToIDR(item.exportDocumentationFee);
      const originTHC = convertToIDR(item.originTHC);
      const vgmFee = convertToIDR(item.vgmFee);

      // Freight costs per item
      const basicFreight = convertToIDR(item.basicFreight);
      const bunkerSurcharge = convertToIDR(item.bunkerSurcharge);
      const securitySurcharge = convertToIDR(item.securitySurcharge);
      const warRiskSurcharge = convertToIDR(item.warRiskSurcharge);

      // Destination costs per item
      const importDocFee = convertToIDR(item.importDocumentationFee);
      const destinationTHC = convertToIDR(item.destinationTHC);
      const deliveryCharge = convertToIDR(item.deliveryCharge);

      // Additional costs per item
      const storageFee = convertToIDR(item.storageFee);
      const detentionFee = convertToIDR(item.detentionFee);
      const specialHandlingFee = convertToIDR(item.specialHandlingFee);
      const insuranceCost = convertToIDR(item.insuranceCost);

      // Calculate totals per item
      const totalOriginCosts = pickupCharge + exportDocFee + originTHC + vgmFee;
      const totalFreightCosts = basicFreight + bunkerSurcharge + securitySurcharge + warRiskSurcharge;
      const totalDestinationCosts = importDocFee + destinationTHC + deliveryCharge;
      const totalAdditionalCosts = storageFee + detentionFee + specialHandlingFee + insuranceCost;

      const itemTotalCost = totalOriginCosts + totalFreightCosts + totalDestinationCosts + totalAdditionalCosts;

      return {
        // Per item totals
        totalOriginCosts: acc.totalOriginCosts + totalOriginCosts,
        totalFreightCosts: acc.totalFreightCosts + totalFreightCosts,
        totalDestinationCosts: acc.totalDestinationCosts + totalDestinationCosts,
        totalAdditionalCosts: acc.totalAdditionalCosts + totalAdditionalCosts,
        itemTotalCost: acc.itemTotalCost + itemTotalCost,

        // Detailed breakdowns
        pickupCharges: acc.pickupCharges + pickupCharge,
        exportDocFees: acc.exportDocFees + exportDocFee,
        originTHCs: acc.originTHCs + originTHC,
        vgmFees: acc.vgmFees + vgmFee,
        basicFreights: acc.basicFreights + basicFreight,
        bunkerSurcharges: acc.bunkerSurcharges + bunkerSurcharge,
        securitySurcharges: acc.securitySurcharges + securitySurcharge,
        warRiskSurcharges: acc.warRiskSurcharges + warRiskSurcharge,
        importDocFees: acc.importDocFees + importDocFee,
        destinationTHCs: acc.destinationTHCs + destinationTHC,
        deliveryCharges: acc.deliveryCharges + deliveryCharge,
        storageFees: acc.storageFees + storageFee,
        detentionFees: acc.detentionFees + detentionFee,
        specialHandlingFees: acc.specialHandlingFees + specialHandlingFee,
        insuranceCosts: acc.insuranceCosts + insuranceCost,

        // Item count
        itemCount: acc.itemCount + 1
      };
    }, {
      // Initialize all cost categories
      totalOriginCosts: 0,
      totalFreightCosts: 0,
      totalDestinationCosts: 0,
      totalAdditionalCosts: 0,
      itemTotalCost: 0,

      // Detailed costs
      pickupCharges: 0,
      exportDocFees: 0,
      originTHCs: 0,
      vgmFees: 0,
      basicFreights: 0,
      bunkerSurcharges: 0,
      securitySurcharges: 0,
      warRiskSurcharges: 0,
      importDocFees: 0,
      destinationTHCs: 0,
      deliveryCharges: 0,
      storageFees: 0,
      detentionFees: 0,
      specialHandlingFees: 0,
      insuranceCosts: 0,

      itemCount: 0
    }) || {
      totalOriginCosts: 0,
      totalFreightCosts: 0,
      totalDestinationCosts: 0,
      totalAdditionalCosts: 0,
      itemTotalCost: 0,
      pickupCharges: 0,
      exportDocFees: 0,
      originTHCs: 0,
      vgmFees: 0,
      basicFreights: 0,
      bunkerSurcharges: 0,
      securitySurcharges: 0,
      warRiskSurcharges: 0,
      importDocFees: 0,
      destinationTHCs: 0,
      deliveryCharges: 0,
      storageFees: 0,
      detentionFees: 0,
      specialHandlingFees: 0,
      insuranceCosts: 0,
      itemCount: 0
    };

    // 2. Calculate additional service costs (main quotation level)
    const customsClearanceFee = values.customsClearanceCurrency === 'USD' ?
      (values.customsClearanceFee || 0) * exchangeRate :
      (values.customsClearanceFee || 0);

    const documentationFee = values.documentationCurrency === 'USD' ?
      (values.documentationFee || 0) * exchangeRate :
      (values.documentationFee || 0);

    const thcFee = values.thcCurrency === 'USD' ?
      (values.thcFee || 0) * exchangeRate :
      (values.thcFee || 0);

    // Calculate custom other costs
    const otherCostsTotal = (values.otherCosts || []).reduce((total, cost) => {
      const costAmount = cost.currency === 'USD' ?
        (cost.amount || 0) * exchangeRate :
        (cost.amount || 0);
      return total + costAmount;
    }, 0);

    // 3. Calculate cargo value for tax (from cargo items + additional costs)
    const cargoValueForTax = values.cargoItems?.reduce((total, item) => {
      const itemValue = item.currency === 'USD' ?
        (item.value || 0) * exchangeRate :
        (item.value || 0);
      return total + (itemValue || 0);
    }, 0) || 0;

    // 4. Enhanced tax base calculation (cargo value + freight costs + additional costs)
    const freightAndAdditionalCosts = cargoCosts.totalFreightCosts + cargoCosts.totalAdditionalCosts;
    const enhancedTaxBaseValue = cargoValueForTax + freightAndAdditionalCosts;

    // Enhanced Consignment Fees Calculation (from SalesOrder)
    const consignmentFees = values.consignmentFees || {};
    const consignmentSubtotal = Object.keys(consignmentFees)
      .filter(key => key !== 'subtotal' && key !== 'taxRate' && key !== 'taxAmount' && key !== 'total')
      .reduce((sum, key) => sum + (consignmentFees[key] || 0), 0);

    const consignmentTaxAmount = consignmentSubtotal * ((consignmentFees.taxRate || 11) / 100);
    const consignmentTotal = consignmentSubtotal + consignmentTaxAmount;

    // 5. Comprehensive tax calculation
    const importDuty = (enhancedTaxBaseValue || 0) * ((values.importDuty || 0) / 100);
    const vatBase = (enhancedTaxBaseValue || 0) + (importDuty || 0);
    const vat = (vatBase || 0) * ((values.vat || 0) / 100);
    const excise = (enhancedTaxBaseValue || 0) * ((values.excise || 0) / 100);

    // 6. Calculate comprehensive subtotals
    const cargoItemsSubtotal = cargoCosts.itemTotalCost;
    const additionalServicesSubtotal = customsClearanceFee + documentationFee + thcFee + otherCostsTotal;
    const subtotalBeforeTax = cargoItemsSubtotal + additionalServicesSubtotal;

    const totalTax = (importDuty || 0) + (vat || 0) + (excise || 0);
    const grandTotal = subtotalBeforeTax + totalTax;

    // 7. Calculate margin and profitability
    const sellingPrice = parseFloat(values.sellingPrice) || 0;
    const margin = sellingPrice - grandTotal;
    const marginPercentage = grandTotal > 0 ? (margin / grandTotal) * 100 : 0;

    return {
      // Main totals
      cargoItemsSubtotal: cargoItemsSubtotal || 0,
      additionalServicesSubtotal: additionalServicesSubtotal || 0,
      subtotalBeforeTax: subtotalBeforeTax || 0,
      totalTax: totalTax || 0,
      grandTotal: grandTotal || 0,

      // Legacy support (for backward compatibility)
      customsClearanceFee: customsClearanceFee || 0,
      documentationFee: documentationFee || 0,
      thcFee: thcFee || 0,
      otherFees: otherCostsTotal || 0, // Use new otherCosts total
      subtotal: subtotalBeforeTax || 0,

      // New other costs tracking
      otherCostsTotal: otherCostsTotal || 0,
      otherCosts: values.otherCosts || [],
      importDuty: importDuty || 0,
      vat: vat || 0,
      excise: excise || 0,
      cargoValueForTax: enhancedTaxBaseValue || 0,

      // Enhanced cargo cost breakdowns
      ...cargoCosts,

      // Margin analysis
      margin: margin || 0,
      marginPercentage: marginPercentage || 0,

      // Exchange rate info
      exchangeRate: exchangeRate,

      // Summary info
      totalItems: cargoCosts.itemCount,
      averageCostPerItem: cargoCosts.itemCount > 0 ? cargoCosts.itemTotalCost / cargoCosts.itemCount : 0
    };
  }, [values]);

  const totals = useMemo(() => calculateTotals(), [calculateTotals]);

  // Auto-calculate margin when selling price or estimated cost changes
  useEffect(() => {
    if (values.sellingPrice && (values.estimatedCost || totals.grandTotal > 0)) {
      const cost = parseFloat(values.estimatedCost) || totals.grandTotal;
      const price = parseFloat(values.sellingPrice) || 0;
      const margin = price - cost;

      if (Math.abs(parseFloat(values.margin || 0) - margin) > 0.01) {
        setValues(prev => ({
          ...prev,
          margin: margin.toString(),
        }));
      }
    }
  }, [values.sellingPrice, values.estimatedCost, totals.grandTotal, values.margin, setValues]);

  // Enhanced form submission with operational cost creation
  const handleSubmit = useCallback(async (onSave) => {
    if (isSubmitting) return;

    try {
      const result = await validateAndSubmit(async (formData) => {
        const quotationData = {
          ...formData,
          ...totals,
          status: formData.status || 'Draft',
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        };

        const savedQuotation = await onSave(quotationData);

        // Auto-create operational cost record if quotation is approved
        if (savedQuotation && formData.status === 'Approved') {
          await createOperationalCostRecord(savedQuotation);
        }

        return savedQuotation;
      });

      if (result) {
        const statusMessage = values.status === 'Approved' ?
          'approved and operational cost record created' :
          values.id ? 'updated' : 'created';

        setSnackbar({ open: true, message: `Quotation ${values.quotationNumber} ${statusMessage} successfully!`, severity: 'success' });
        return { success: true, data: result };
      } else {
        setSnackbar({ open: true, message: 'Please correct the validation errors', severity: 'error' });
        return { success: false };
      }
    } catch (error) {
      setSnackbar({ open: true, message: `Error saving quotation: ${error.message}`, severity: 'error' });
      throw error;
    }
  }, [isSubmitting, validateAndSubmit, totals, values.id, values.quotationNumber, values.status, setSnackbar]);

  // Create operational cost record for approved quotations
  const createOperationalCostRecord = useCallback(async (quotationData) => {
    try {
      const operationalCostData = {
        quotationId: quotationData.id,
        quotationNumber: quotationData.quotationNumber,
        customerName: quotationData.customerName,
        status: 'Active',
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),

        // Operational cost items based on quotation
        operationalItems: (quotationData.cargoItems || []).map(item => ({
          id: `op_${item.id}`,
          quotationItemId: item.id,
          description: item.description,
          weight: item.weight,
          volume: item.volume,

          // Original quotation costs (read-only)
          originalQuotationCosts: {
            value: item.value,
            currency: item.currency,
            basicFreight: item.basicFreight,
            bunkerSurcharge: item.bunkerSurcharge,
            pickupCharge: item.pickupCharge,
            exportDocumentationFee: item.exportDocumentationFee,
            originTHC: item.originTHC,
            importDocumentationFee: item.importDocumentationFee,
            destinationTHC: item.destinationTHC,
            insuranceCost: item.insuranceCost
          },

          // Operational costs (editable)
          operationalCosts: {
            actualFreightCost: item.basicFreight || 0,
            actualBunkerSurcharge: item.bunkerSurcharge || 0,
            actualPickupCharge: item.pickupCharge || 0,
            actualExportDocFee: item.exportDocumentationFee || 0,
            actualOriginTHC: item.originTHC || 0,
            actualImportDocFee: item.importDocumentationFee || 0,
            actualDestinationTHC: item.destinationTHC || 0,
            actualInsuranceCost: item.insuranceCost || 0,

            // Additional operational costs
            additionalCosts: []
          },

          // Comparison and analysis
          costDifference: 0,
          margin: 0,
          profitability: 'Normal'
        })),

        // Additional operational costs at quotation level
        additionalOperationalCosts: [],

        // Summary calculations
        totalQuotationValue: quotationData.sellingPrice || 0,
        totalOperationalCost: 0,
        totalMargin: 0,
        overallProfitability: 'Normal'
      };

      // Save operational cost record
      const operationalCostService = {
        create: (data) => {
          const existing = JSON.parse(localStorage.getItem('operationalCosts') || '[]');
          const updated = [...existing, { ...data, id: Date.now().toString() }];
          localStorage.setItem('operationalCosts', JSON.stringify(updated));
          return data;
        }
      };

      await operationalCostService.create(operationalCostData);

      // Update dashboard L/R data
      updateDashboardLR(quotationData, operationalCostData);

    } catch (error) {
      console.error('Error creating operational cost record:', error);
    }
  }, []);

  // Update dashboard L/R data
  const updateDashboardLR = useCallback((quotationData, operationalCostData) => {
    try {
      const lrData = {
        quotationId: quotationData.id,
        quotationNumber: quotationData.quotationNumber,
        customerName: quotationData.customerName,
        sellingPrice: quotationData.sellingPrice || 0,
        totalCost: operationalCostData.totalOperationalCost || 0,
        margin: quotationData.margin || 0,
        marginPercentage: quotationData.marginPercentage || 0,
        status: 'Active',
        lastUpdated: new Date().toISOString()
      };

      const existingLR = JSON.parse(localStorage.getItem('dashboardLR') || '[]');
      const updatedLR = existingLR.filter(item => item.quotationId !== quotationData.id);
      updatedLR.push(lrData);
      localStorage.setItem('dashboardLR', JSON.stringify(updatedLR));

    } catch (error) {
      console.error('Error updating dashboard L/R:', error);
    }
  }, []);

  return {
    // Form state
    values,
    errors,
    touched,
    fieldStates,
    isSubmitting,
    activeTab,
    snackbar,
    totals,

    // Form actions
    setActiveTab,
    setSnackbar,
    setValues,
    handleFieldChange,
    handleFieldBlur,
    getFieldProps,

    // Cargo items management
    addCargoItem,
    updateCargoItem,
    removeCargoItem,

    // Other costs management
    addOtherCost,
    updateOtherCost,
    removeOtherCost,

    // Document management (from SalesOrder)
    addDocument,
    updateDocument,
    removeDocument,

    // Customs workflow management (from SalesOrder)
    updateCustomsStep,
    getCustomsWorkflowProgress,

    // Consignment fee management (from SalesOrder)
    updateConsignmentFee,

    // Actions
    handleSubmit,
    generateQuotationNumber,

    // Utilities
    formValidation
  };
};

/**
 * Customer Information Tab Component
 */
const CustomerInfoTab = memo(({
  values,
  fieldStates,
  getFieldProps,
  getFieldStateColor,
  getFieldStateIcon,
  FIELD_STATES,
  handleFieldChange,
  customers
}) => {
  return (
    <Grid container spacing={2}>
      <Grid item xs={12} sm={6}>
        <Autocomplete
          options={customers}
          getOptionLabel={(option) => `${option.name} (${option.type})`}
          value={customers.find(c => c.id === values.customerId) || null}
          onChange={(event, newValue) => {
            handleFieldChange('customerId', newValue?.id || '');
            handleFieldChange('customerName', newValue?.name || '');
            handleFieldChange('customerType', newValue?.type || 'Corporate');
            handleFieldChange('customerAddress', newValue?.address || '');
            handleFieldChange('customerPhone', newValue?.phone || '');
            handleFieldChange('customerEmail', newValue?.email || '');
          }}
          renderInput={(params) => (
            <TextField
              {...params}
              label="Select Customer"
              {...getFieldProps('customerId')}
              color={getFieldStateColor(fieldStates.customerId)}
              InputProps={{
                ...params.InputProps,
                endAdornment: (
                  <>
                    {fieldStates.customerId && fieldStates.customerId !== FIELD_STATES.IDLE ? (
                      <Box component="span" sx={{ color: getFieldStateColor(fieldStates.customerId) + '.main', fontSize: '20px', mr: 1 }}>
                        {getFieldStateIcon(fieldStates.customerId)}
                      </Box>
                    ) : null}
                    {params.InputProps.endAdornment}
                  </>
                )
              }}
            />
          )}
        />
      </Grid>

      <Grid item xs={12} sm={6}>
        <TextField
          fullWidth
          label="Customer Name"
          value={values.customerName || ''}
          onChange={(e) => handleFieldChange('customerName', e.target.value)}
          {...getFieldProps('customerName')}
          color={getFieldStateColor(fieldStates.customerName)}
        />
      </Grid>

      <Grid item xs={12} sm={6}>
        <FormControl fullWidth>
          <InputLabel>Customer Type</InputLabel>
          <Select
            name="customerType"
            value={values.customerType || 'Corporate'}
            onChange={(e) => handleFieldChange('customerType', e.target.value)}
            label="Customer Type"
          >
            <MenuItem value="Corporate">Corporate</MenuItem>
            <MenuItem value="Individual">Individual</MenuItem>
          </Select>
        </FormControl>
      </Grid>

      <Grid item xs={12} sm={6}>
        <TextField
          fullWidth
          label="Phone Number"
          value={values.customerPhone || ''}
          onChange={(e) => handleFieldChange('customerPhone', e.target.value)}
          {...getFieldProps('customerPhone')}
          color={getFieldStateColor(fieldStates.customerPhone)}
        />
      </Grid>

      <Grid item xs={12} sm={6}>
        <TextField
          fullWidth
          label="Email Address"
          type="email"
          value={values.customerEmail || ''}
          onChange={(e) => handleFieldChange('customerEmail', e.target.value)}
          {...getFieldProps('customerEmail')}
          color={getFieldStateColor(fieldStates.customerEmail)}
        />
      </Grid>

      <Grid item xs={12}>
        <TextField
          fullWidth
          label="Address"
          multiline
          rows={3}
          value={values.customerAddress || ''}
          onChange={(e) => handleFieldChange('customerAddress', e.target.value)}
          {...getFieldProps('customerAddress')}
          color={getFieldStateColor(fieldStates.customerAddress)}
        />
      </Grid>
    </Grid>
  );
});

CustomerInfoTab.displayName = 'CustomerInfoTab';

/**
 * Route & Service Details Tab Component
 */
const RouteServiceTab = memo(({
  values,
  fieldStates,
  getFieldProps,
  getFieldStateColor,
  getFieldStateIcon,
  FIELD_STATES,
  handleFieldChange
}) => {
  // Get location options based on route type
  const getLocationOptions = () => {
    if (values.routeType === 'International') {
      return INTERNATIONAL_COUNTRIES_LIST;
    }
    return INDONESIAN_CAPITALS_LIST;
  };

  const locationOptions = getLocationOptions();

  return (
    <Grid container spacing={2}>
      <Grid item xs={12} sm={6}>
        <FormControl fullWidth>
          <InputLabel>Route Type</InputLabel>
          <Select
            name="routeType"
            value={values.routeType || 'Domestic'}
            onChange={(e) => {
              handleFieldChange('routeType', e.target.value);
              // Clear origin and destination when route type changes
              handleFieldChange('origin', '');
              handleFieldChange('destination', '');
            }}
            label="Route Type"
          >
            <MenuItem value="Domestic">Domestic</MenuItem>
            <MenuItem value="International">International</MenuItem>
          </Select>
        </FormControl>
      </Grid>

      <Grid item xs={12} sm={6}>
        <Autocomplete
          freeSolo
          options={locationOptions}
          value={values.origin || ''}
          onChange={(event, newValue) => {
            handleFieldChange('origin', newValue || '');
          }}
          onInputChange={(event, newInputValue) => {
            handleFieldChange('origin', newInputValue);
          }}
          renderInput={(params) => (
            <TextField
              {...params}
              fullWidth
              label={values.routeType === 'International' ? 'Origin Country' : 'Origin City'}
              {...getFieldProps('origin')}
              color={getFieldStateColor(fieldStates.origin)}
            />
          )}
        />
      </Grid>

      <Grid item xs={12} sm={6}>
        <Autocomplete
          freeSolo
          options={locationOptions}
          value={values.destination || ''}
          onChange={(event, newValue) => {
            handleFieldChange('destination', newValue || '');
          }}
          onInputChange={(event, newInputValue) => {
            handleFieldChange('destination', newInputValue);
          }}
          renderInput={(params) => (
            <TextField
              {...params}
              fullWidth
              label={values.routeType === 'International' ? 'Destination Country' : 'Destination City'}
              {...getFieldProps('destination')}
              color={getFieldStateColor(fieldStates.destination)}
            />
          )}
        />
      </Grid>

      <Grid item xs={12} sm={6}>
        <FormControl fullWidth>
          <InputLabel>Service Type</InputLabel>
          <Select
            name="serviceType"
            value={values.serviceType || 'Sea Freight'}
            onChange={(e) => handleFieldChange('serviceType', e.target.value)}
            label="Service Type"
          >
            <MenuItem value="Sea Freight">Sea Freight</MenuItem>
            <MenuItem value="Air Freight">Air Freight</MenuItem>
            <MenuItem value="Land Transport">Land Transport</MenuItem>
            <MenuItem value="Rail Transport">Rail Transport</MenuItem>
            <MenuItem value="Courier">Courier</MenuItem>
          </Select>
        </FormControl>
      </Grid>

      <Grid item xs={12} sm={6}>
        <FormControl fullWidth>
          <InputLabel>Package Type</InputLabel>
          <Select
            name="packageType"
            value={values.packageType || 'Domestic'}
            onChange={(e) => handleFieldChange('packageType', e.target.value)}
            label="Package Type"
          >
            <MenuItem value="FCL">FCL (Full Container Load)</MenuItem>
            <MenuItem value="LCL">LCL (Less than Container Load)</MenuItem>
            <MenuItem value="Breakbulk">Breakbulk</MenuItem>
            <MenuItem value="Bulk">Bulk Cargo</MenuItem>
            <MenuItem value="Container">Container</MenuItem>
            <MenuItem value="Pallet">Pallet</MenuItem>
          </Select>
        </FormControl>
      </Grid>

      <Grid item xs={12} sm={6}>
        <FormControl fullWidth>
          <InputLabel>Priority</InputLabel>
          <Select
            name="priority"
            value={values.priority || 'Normal'}
            onChange={(e) => handleFieldChange('priority', e.target.value)}
            label="Priority"
          >
            <MenuItem value="Express">Express</MenuItem>
            <MenuItem value="Urgent">Urgent</MenuItem>
            <MenuItem value="Normal">Normal</MenuItem>
            <MenuItem value="Economy">Economy</MenuItem>
          </Select>
        </FormControl>
      </Grid>

      <Grid item xs={12} sm={6}>
        <FormControl fullWidth>
          <InputLabel>Order Type</InputLabel>
          <Select
            name="orderType"
            value={values.orderType || 'REG'}
            onChange={(e) => handleFieldChange('orderType', e.target.value)}
            label="Order Type"
          >
            <MenuItem value="REG">Regular</MenuItem>
            <MenuItem value="PAM">PAM (Project Cargo)</MenuItem>
            <MenuItem value="JUM">Jumbo Cargo</MenuItem>
          </Select>
        </FormControl>
      </Grid>

      <Grid item xs={12} sm={6}>
        <TextField
          fullWidth
          label="Transit Time (days)"
          type="number"
          value={values.transitTime || ''}
          onChange={(e) => handleFieldChange('transitTime', parseInt(e.target.value) || '')}
        />
      </Grid>

      <Grid item xs={12} sm={6}>
        <TextField
          fullWidth
          label="Free Time (days)"
          type="number"
          value={values.freeTime || ''}
          onChange={(e) => handleFieldChange('freeTime', parseInt(e.target.value) || '')}
        />
      </Grid>

      <Grid item xs={12}>
        <TextField
          fullWidth
          label="Special Instructions"
          multiline
          rows={3}
          value={values.specialInstructions || ''}
          onChange={(e) => handleFieldChange('specialInstructions', e.target.value)}
          {...getFieldProps('specialInstructions')}
          color={getFieldStateColor(fieldStates.specialInstructions)}
        />
      </Grid>
    </Grid>
  );
});

RouteServiceTab.displayName = 'RouteServiceTab';

/**
 * Enhanced Cargo Details Tab Component with Comprehensive Cost Fields (from SalesOrder)
 */
const CargoDetailsTab = memo(({
  values,
  fieldStates,
  getFieldProps,
  getFieldStateColor,
  getFieldStateIcon,
  FIELD_STATES,
  handleFieldChange,
  cargoItems,
  onAddItem,
  onUpdateItem,
  onRemoveItem,
  hsCodes
}) => {
  // Container type options (from SalesOrder)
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

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h6">Cargo Items</Typography>
        <Button startIcon={<AddIcon />} onClick={onAddItem} variant="contained">
          Add Cargo Item
        </Button>
      </Box>

      {cargoItems.map((item, index) => (
        <Card key={item.id} sx={{ mb: 3 }}>
          <CardContent>
            {/* Basic Information Section */}
            <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 'bold', color: 'primary.main' }}>
              Basic Information
            </Typography>
            <Grid container spacing={2} sx={{ mb: 3 }}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Description"
                  value={item.description || ''}
                  onChange={(e) => onUpdateItem(item.id, 'description', e.target.value)}
                />
              </Grid>

              <Grid item xs={12} sm={3}>
                <TextField
                  fullWidth
                  label="Weight (kg)"
                  type="number"
                  value={item.weight || 0}
                  onChange={(e) => onUpdateItem(item.id, 'weight', parseFloat(e.target.value) || 0)}
                />
              </Grid>

              <Grid item xs={12} sm={3}>
                <TextField
                  fullWidth
                  label="Volume (cbm)"
                  type="number"
                  value={item.volume || 0}
                  onChange={(e) => onUpdateItem(item.id, 'volume', parseFloat(e.target.value) || 0)}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label={`Value (${getCurrencySymbol(item.currency)})`}
                  value={formatNumber(item.value || 0)}
                  onChange={(e) => {
                    const cleanedValue = formatCurrencyInput(e.target.value);
                    const numericValue = parseFloat(cleanedValue) || 0;
                    onUpdateItem(item.id, 'value', numericValue);
                  }}
                  InputProps={{
                    startAdornment: <Typography variant="body2" sx={{ mr: 1 }}>{getCurrencySymbol(item.currency)}</Typography>
                  }}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <FormControl fullWidth>
                  <InputLabel>Currency</InputLabel>
                  <Select
                    value={item.currency || 'IDR'}
                    onChange={(e) => onUpdateItem(item.id, 'currency', e.target.value)}
                    label="Currency"
                  >
                    {CURRENCIES.map(currency => (
                      <MenuItem key={currency.code} value={currency.code}>
                        {currency.flag} {currency.code} - {currency.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>

            {/* Container Details Section */}
            <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 'bold', color: 'primary.main' }}>
              Container Details
            </Typography>
            <Grid container spacing={2} sx={{ mb: 3 }}>
              <Grid item xs={12} sm={4}>
                <FormControl fullWidth>
                  <InputLabel>Container Type</InputLabel>
                  <Select
                    value={item.containerType || '20DC'}
                    onChange={(e) => onUpdateItem(item.id, 'containerType', e.target.value)}
                    label="Container Type"
                  >
                    {containerTypes.map(type => (
                      <MenuItem key={type.value} value={type.value}>
                        {type.label}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  label="Container Number"
                  value={item.containerNumber || ''}
                  onChange={(e) => onUpdateItem(item.id, 'containerNumber', e.target.value)}
                />
              </Grid>

              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  label="Seal Number"
                  value={item.sealNumber || ''}
                  onChange={(e) => onUpdateItem(item.id, 'sealNumber', e.target.value)}
                />
              </Grid>
            </Grid>

            {/* Cost Breakdown Sections */}
            <Typography variant="subtitle1" gutterBottom sx={{ fontWeight: 'bold', color: 'primary.main' }}>
              Cost Breakdown
            </Typography>

            {/* Origin Costs - Simplified with Single Currency Column */}
            <Typography variant="subtitle2" gutterBottom sx={{ mt: 2, color: 'secondary.main' }}>
              Origin Costs
            </Typography>
            <Grid container spacing={2} sx={{ mb: 2 }}>
              <Grid item xs={12} sm={8}>
                <TextField
                  fullWidth
                  label="Pickup Charge"
                  value={formatNumber(item.pickupCharge || 0)}
                  onChange={(e) => {
                    const cleanedValue = formatCurrencyInput(e.target.value);
                    const numericValue = parseFloat(cleanedValue) || 0;
                    onUpdateItem(item.id, 'pickupCharge', numericValue);
                  }}
                  InputProps={{
                    startAdornment: <Typography variant="body2" sx={{ mr: 1 }}>{getCurrencySymbol(item.currency)}</Typography>
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <FormControl fullWidth>
                  <InputLabel>Currency</InputLabel>
                  <Select
                    value={item.currency || 'IDR'}
                    onChange={(e) => onUpdateItem(item.id, 'currency', e.target.value)}
                    label="Currency"
                  >
                    <MenuItem value="IDR">🇮🇩 IDR</MenuItem>
                    <MenuItem value="USD">🇺🇸 USD</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={8}>
                <TextField
                  fullWidth
                  label="Export Documentation Fee"
                  value={formatNumber(item.exportDocumentationFee || 0)}
                  onChange={(e) => {
                    const cleanedValue = formatCurrencyInput(e.target.value);
                    const numericValue = parseFloat(cleanedValue) || 0;
                    onUpdateItem(item.id, 'exportDocumentationFee', numericValue);
                  }}
                  InputProps={{
                    startAdornment: <Typography variant="body2" sx={{ mr: 1 }}>{getCurrencySymbol(item.currency)}</Typography>
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <FormControl fullWidth>
                  <InputLabel>Currency</InputLabel>
                  <Select
                    value={item.currency || 'IDR'}
                    onChange={(e) => onUpdateItem(item.id, 'currency', e.target.value)}
                    label="Currency"
                  >
                    <MenuItem value="IDR">🇮🇩 IDR</MenuItem>
                    <MenuItem value="USD">🇺🇸 USD</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={8}>
                <TextField
                  fullWidth
                  label="Origin THC"
                  value={formatNumber(item.originTHC || 0)}
                  onChange={(e) => {
                    const cleanedValue = formatCurrencyInput(e.target.value);
                    const numericValue = parseFloat(cleanedValue) || 0;
                    onUpdateItem(item.id, 'originTHC', numericValue);
                  }}
                  InputProps={{
                    startAdornment: <Typography variant="body2" sx={{ mr: 1 }}>{getCurrencySymbol(item.currency)}</Typography>
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <FormControl fullWidth>
                  <InputLabel>Currency</InputLabel>
                  <Select
                    value={item.currency || 'IDR'}
                    onChange={(e) => onUpdateItem(item.id, 'currency', e.target.value)}
                    label="Currency"
                  >
                    <MenuItem value="IDR">🇮🇩 IDR</MenuItem>
                    <MenuItem value="USD">🇺🇸 USD</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>

            {/* Freight Costs - Simplified with Single Currency Column */}
            <Typography variant="subtitle2" gutterBottom sx={{ color: 'secondary.main' }}>
              Freight Costs
            </Typography>
            <Grid container spacing={2} sx={{ mb: 2 }}>
              <Grid item xs={12} sm={8}>
                <TextField
                  fullWidth
                  label="Basic Freight"
                  value={formatNumber(item.basicFreight || 0)}
                  onChange={(e) => {
                    const cleanedValue = formatCurrencyInput(e.target.value);
                    const numericValue = parseFloat(cleanedValue) || 0;
                    onUpdateItem(item.id, 'basicFreight', numericValue);
                  }}
                  InputProps={{
                    startAdornment: <Typography variant="body2" sx={{ mr: 1 }}>{getCurrencySymbol(item.currency)}</Typography>
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <FormControl fullWidth>
                  <InputLabel>Currency</InputLabel>
                  <Select
                    value={item.currency || 'IDR'}
                    onChange={(e) => onUpdateItem(item.id, 'currency', e.target.value)}
                    label="Currency"
                  >
                    <MenuItem value="IDR">🇮🇩 IDR</MenuItem>
                    <MenuItem value="USD">🇺🇸 USD</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={8}>
                <TextField
                  fullWidth
                  label="Bunker Surcharge"
                  value={formatNumber(item.bunkerSurcharge || 0)}
                  onChange={(e) => {
                    const cleanedValue = formatCurrencyInput(e.target.value);
                    const numericValue = parseFloat(cleanedValue) || 0;
                    onUpdateItem(item.id, 'bunkerSurcharge', numericValue);
                  }}
                  InputProps={{
                    startAdornment: <Typography variant="body2" sx={{ mr: 1 }}>{getCurrencySymbol(item.currency)}</Typography>
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <FormControl fullWidth>
                  <InputLabel>Currency</InputLabel>
                  <Select
                    value={item.currency || 'IDR'}
                    onChange={(e) => onUpdateItem(item.id, 'currency', e.target.value)}
                    label="Currency"
                  >
                    <MenuItem value="IDR">🇮🇩 IDR</MenuItem>
                    <MenuItem value="USD">🇺🇸 USD</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>

            {/* Destination Costs - Simplified with Single Currency Column */}
            <Typography variant="subtitle2" gutterBottom sx={{ color: 'secondary.main' }}>
              Destination Costs
            </Typography>
            <Grid container spacing={2} sx={{ mb: 2 }}>
              <Grid item xs={12} sm={8}>
                <TextField
                  fullWidth
                  label="Import Documentation Fee"
                  value={formatNumber(item.importDocumentationFee || 0)}
                  onChange={(e) => {
                    const cleanedValue = formatCurrencyInput(e.target.value);
                    const numericValue = parseFloat(cleanedValue) || 0;
                    onUpdateItem(item.id, 'importDocumentationFee', numericValue);
                  }}
                  InputProps={{
                    startAdornment: <Typography variant="body2" sx={{ mr: 1 }}>{getCurrencySymbol(item.currency)}</Typography>
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <FormControl fullWidth>
                  <InputLabel>Currency</InputLabel>
                  <Select
                    value={item.currency || 'IDR'}
                    onChange={(e) => onUpdateItem(item.id, 'currency', e.target.value)}
                    label="Currency"
                  >
                    <MenuItem value="IDR">🇮🇩 IDR</MenuItem>
                    <MenuItem value="USD">🇺🇸 USD</MenuItem>
                  </Select>
                </FormControl>
              </Grid>

              <Grid item xs={12} sm={8}>
                <TextField
                  fullWidth
                  label="Destination THC"
                  value={formatNumber(item.destinationTHC || 0)}
                  onChange={(e) => {
                    const cleanedValue = formatCurrencyInput(e.target.value);
                    const numericValue = parseFloat(cleanedValue) || 0;
                    onUpdateItem(item.id, 'destinationTHC', numericValue);
                  }}
                  InputProps={{
                    startAdornment: <Typography variant="body2" sx={{ mr: 1 }}>{getCurrencySymbol(item.currency)}</Typography>
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <FormControl fullWidth>
                  <InputLabel>Currency</InputLabel>
                  <Select
                    value={item.currency || 'IDR'}
                    onChange={(e) => onUpdateItem(item.id, 'currency', e.target.value)}
                    label="Currency"
                  >
                    <MenuItem value="IDR">🇮🇩 IDR</MenuItem>
                    <MenuItem value="USD">🇺🇸 USD</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>

            {/* Insurance and Additional Costs - Simplified */}
            <Typography variant="subtitle2" gutterBottom sx={{ color: 'secondary.main' }}>
              Insurance & Additional Costs
            </Typography>
            <Grid container spacing={2} sx={{ mb: 2 }}>
              <Grid item xs={12} sm={8}>
                <TextField
                  fullWidth
                  label="Insurance Cost"
                  value={formatNumber(item.insuranceCost || 0)}
                  onChange={(e) => {
                    const cleanedValue = formatCurrencyInput(e.target.value);
                    const numericValue = parseFloat(cleanedValue) || 0;
                    onUpdateItem(item.id, 'insuranceCost', numericValue);
                  }}
                  InputProps={{
                    startAdornment: <Typography variant="body2" sx={{ mr: 1 }}>{getCurrencySymbol(item.currency)}</Typography>
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <FormControl fullWidth>
                  <InputLabel>Currency</InputLabel>
                  <Select
                    value={item.currency || 'IDR'}
                    onChange={(e) => onUpdateItem(item.id, 'currency', e.target.value)}
                    label="Currency"
                  >
                    <MenuItem value="IDR">🇮🇩 IDR</MenuItem>
                    <MenuItem value="USD">🇺🇸 USD</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>

            {/* HS Code and Regulatory */}
            <Typography variant="subtitle2" gutterBottom sx={{ color: 'secondary.main' }}>
              HS Code & Regulatory
            </Typography>
            <Grid container spacing={2} sx={{ mb: 2 }}>
              <Grid item xs={12} sm={6}>
                <Autocomplete
                  options={hsCodes}
                  getOptionLabel={(option) => `${option.code} - ${option.description}`}
                  value={hsCodes.find(hs => hs.code === item.hsCode) || null}
                  onChange={(event, newValue) => {
                    onUpdateItem(item.id, 'hsCode', newValue?.code || '');
                    onUpdateItem(item.id, 'hsCodeDescription', newValue?.description || '');
                    onUpdateItem(item.id, 'importDuty', newValue?.importDuty || 0);
                    onUpdateItem(item.id, 'vat', newValue?.vat || 11);
                    onUpdateItem(item.id, 'excise', newValue?.excise || 0);
                  }}
                  renderInput={(params) => (
                    <TextField {...params} label="HS Code" fullWidth />
                  )}
                />
              </Grid>

              <Grid item xs={12} sm={6}>
                <Box display="flex" gap={1} flexWrap="wrap">
                  <FormControlLabel
                    control={
                      <Switch
                        checked={item.hazardous}
                        onChange={(e) => onUpdateItem(item.id, 'hazardous', e.target.checked)}
                      />
                    }
                    label="Hazardous"
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        checked={item.certificateRequired}
                        onChange={(e) => onUpdateItem(item.id, 'certificateRequired', e.target.checked)}
                      />
                    }
                    label="Certificate Required"
                  />
                  <FormControlLabel
                    control={
                      <Switch
                        checked={item.inspectionRequired}
                        onChange={(e) => onUpdateItem(item.id, 'inspectionRequired', e.target.checked)}
                      />
                    }
                    label="Inspection Required"
                  />
                </Box>
              </Grid>
            </Grid>

            {/* Action Buttons */}
            <Box display="flex" justifyContent="flex-end" mt={2}>
              <IconButton onClick={() => onRemoveItem(item.id)} color="error">
                <DeleteIcon />
              </IconButton>
            </Box>
          </CardContent>
        </Card>
      ))}
    </Box>
  );
});

CargoDetailsTab.displayName = 'CargoDetailsTab';

/**
 * Enhanced Cost Calculation Tab Component with Comprehensive Breakdown
 */
const CostCalculationTab = memo(({
  values,
  fieldStates,
  getFieldProps,
  getFieldStateColor,
  getFieldStateIcon,
  FIELD_STATES,
  handleFieldChange,
  totals,
  addOtherCost,
  updateOtherCost,
  removeOtherCost
}) => {
  return (
    <Grid container spacing={2}>
      {/* Enhanced Cargo Items Cost Breakdown */}
      <Grid item xs={12} lg={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom sx={{ color: 'primary.main' }}>
              📦 Cargo Items Cost Breakdown
            </Typography>

            <TableContainer component={Paper} variant="outlined" sx={{ mt: 2 }}>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ backgroundColor: 'primary.light' }}>
                    <TableCell sx={{ fontWeight: 'bold', color: 'primary.contrastText' }}>Item</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 'bold', color: 'primary.contrastText' }}>Origin</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 'bold', color: 'primary.contrastText' }}>Freight</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 'bold', color: 'primary.contrastText' }}>Destination</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 'bold', color: 'primary.contrastText' }}>Additional</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 'bold', color: 'primary.contrastText' }}>Total</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {(values.cargoItems || []).map((item, index) => {
                    const itemCurrency = item.currency || 'IDR';
                    const isUSD = itemCurrency === 'USD';
                    const exchangeRate = values.exchangeRate || 15000;

                    // Calculate costs per item in IDR
                    const originCosts = isUSD ?
                      ((item.pickupChargeUSD || 0) + (item.exportDocumentationFeeUSD || 0) + (item.originTHCUSD || 0) + (item.vgmFeeUSD || 0)) * exchangeRate :
                      (item.pickupCharge || 0) + (item.exportDocumentationFee || 0) + (item.originTHC || 0) + (item.vgmFee || 0);

                    const freightCosts = isUSD ?
                      ((item.basicFreightUSD || 0) + (item.bunkerSurchargeUSD || 0) + (item.securitySurchargeUSD || 0) + (item.warRiskSurchargeUSD || 0)) * exchangeRate :
                      (item.basicFreight || 0) + (item.bunkerSurcharge || 0) + (item.securitySurcharge || 0) + (item.warRiskSurcharge || 0);

                    const destinationCosts = isUSD ?
                      ((item.importDocumentationFeeUSD || 0) + (item.destinationTHCUSD || 0) + (item.deliveryChargeUSD || 0)) * exchangeRate :
                      (item.importDocumentationFee || 0) + (item.destinationTHC || 0) + (item.deliveryCharge || 0);

                    const additionalCosts = isUSD ?
                      ((item.storageFeeUSD || 0) + (item.detentionFeeUSD || 0) + (item.specialHandlingFeeUSD || 0) + (item.insuranceCostUSD || 0)) * exchangeRate :
                      (item.storageFee || 0) + (item.detentionFee || 0) + (item.specialHandlingFee || 0) + (item.insuranceCost || 0);

                    const itemTotal = originCosts + freightCosts + destinationCosts + additionalCosts;

                    return (
                      <TableRow key={item.id || index} hover>
                        <TableCell>
                          <Typography variant="body2" sx={{ fontWeight: 'bold' }}>
                            {item.description || `Item ${index + 1}`}
                          </Typography>
                          <Typography variant="caption" color="textSecondary">
                            {item.weight}kg • {item.volume}cbm
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2" color="secondary.main">
                            {formatCurrency(originCosts, 'IDR')}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2" color="info.main">
                            {formatCurrency(freightCosts, 'IDR')}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2" color="warning.main">
                            {formatCurrency(destinationCosts, 'IDR')}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2" color="success.main">
                            {formatCurrency(additionalCosts, 'IDR')}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          <Typography variant="body2" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                            {formatCurrency(itemTotal, 'IDR')}
                          </Typography>
                        </TableCell>
                      </TableRow>
                    );
                  })}

                  {/* Summary Row */}
                  <TableRow sx={{ backgroundColor: 'grey.100' }}>
                    <TableCell sx={{ fontWeight: 'bold' }}>TOTAL CARGO COSTS</TableCell>
                    <TableCell align="right" sx={{ fontWeight: 'bold', color: 'secondary.main' }}>
                      {formatCurrency(totals.totalOriginCosts, 'IDR')}
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 'bold', color: 'info.main' }}>
                      {formatCurrency(totals.totalFreightCosts, 'IDR')}
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 'bold', color: 'warning.main' }}>
                      {formatCurrency(totals.totalDestinationCosts, 'IDR')}
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 'bold', color: 'success.main' }}>
                      {formatCurrency(totals.totalAdditionalCosts, 'IDR')}
                    </TableCell>
                    <TableCell align="right" sx={{ fontWeight: 'bold', color: 'primary.main' }}>
                      {formatCurrency(totals.cargoItemsSubtotal, 'IDR')}
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        </Card>
      </Grid>

      {/* Enhanced Tax & Duty Calculation */}
      <Grid item xs={12} lg={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom sx={{ color: 'primary.main' }}>
              🏛️ Tax & Duty Calculation
            </Typography>

            <Grid container spacing={2} sx={{ mb: 2 }}>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  label="Import Duty (%)"
                  type="number"
                  value={values.importDuty || 0}
                  onChange={(e) => handleFieldChange('importDuty', parseFloat(e.target.value) || 0)}
                  InputProps={{
                    endAdornment: <Typography variant="body2">%</Typography>
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  label="VAT (%)"
                  type="number"
                  value={values.vat || 11}
                  onChange={(e) => handleFieldChange('vat', parseFloat(e.target.value) || 0)}
                  InputProps={{
                    endAdornment: <Typography variant="body2">%</Typography>
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  fullWidth
                  label="Excise (%)"
                  type="number"
                  value={values.excise || 0}
                  onChange={(e) => handleFieldChange('excise', parseFloat(e.target.value) || 0)}
                  InputProps={{
                    endAdornment: <Typography variant="body2">%</Typography>
                  }}
                />
              </Grid>
            </Grid>

            <Divider sx={{ my: 2 }} />

            <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 'bold' }}>
              Tax Base Calculation:
            </Typography>
            <Typography variant="body2" sx={{ mb: 1 }}>
              Cargo Value: {formatCurrency(totals.cargoValueForTax - (totals.totalFreightCosts + totals.totalAdditionalCosts), 'IDR')}
            </Typography>
            <Typography variant="body2" sx={{ mb: 1 }}>
              Freight Costs: {formatCurrency(totals.totalFreightCosts, 'IDR')}
            </Typography>
            <Typography variant="body2" sx={{ mb: 1 }}>
              Additional Costs: {formatCurrency(totals.totalAdditionalCosts, 'IDR')}
            </Typography>
            <Typography variant="body2" sx={{ mb: 2, fontWeight: 'bold' }}>
              Total Tax Base: {formatCurrency(totals.cargoValueForTax, 'IDR')}
            </Typography>

            <Divider sx={{ my: 2 }} />

            <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 'bold' }}>
              Tax Breakdown:
            </Typography>
            <Typography variant="body2" sx={{ mb: 1 }}>
              Import Duty ({values.importDuty || 0}%): {formatCurrency(totals.importDuty, 'IDR')}
            </Typography>
            <Typography variant="body2" sx={{ mb: 1 }}>
              VAT ({values.vat || 0}%): {formatCurrency(totals.vat, 'IDR')}
            </Typography>
            <Typography variant="body2" sx={{ mb: 1 }}>
              Excise ({values.excise || 0}%): {formatCurrency(totals.excise, 'IDR')}
            </Typography>
            <Typography variant="body2" sx={{ mb: 2, fontWeight: 'bold', color: 'error.main' }}>
              Total Tax: {formatCurrency(totals.totalTax, 'IDR')}
            </Typography>
          </CardContent>
        </Card>
      </Grid>

      {/* Enhanced Additional Service Costs with Custom Costs */}
      <Grid item xs={12} lg={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom sx={{ color: 'primary.main' }}>
              🔧 Additional Service Costs
            </Typography>

            {/* Standard Service Costs */}
            <Typography variant="subtitle2" gutterBottom sx={{ mt: 2, fontWeight: 'bold' }}>
              Standard Service Costs:
            </Typography>

            <Grid container spacing={2} sx={{ mb: 2 }}>
              <Grid item xs={12} sm={8}>
                <TextField
                  fullWidth
                  label="Customs Clearance Fee"
                  value={formatNumber(values.customsClearanceFee || 0)}
                  onChange={(e) => {
                    const cleanedValue = formatCurrencyInput(e.target.value);
                    const numericValue = parseFloat(cleanedValue) || 0;
                    handleFieldChange('customsClearanceFee', numericValue);
                  }}
                  InputProps={{
                    startAdornment: <Typography variant="body2" sx={{ mr: 1 }}>{getCurrencySymbol(values.customsClearanceCurrency)}</Typography>
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <FormControl fullWidth>
                  <InputLabel>Currency</InputLabel>
                  <Select
                    value={values.customsClearanceCurrency || 'IDR'}
                    onChange={(e) => handleFieldChange('customsClearanceCurrency', e.target.value)}
                    label="Currency"
                  >
                    <MenuItem value="IDR">🇮🇩 IDR</MenuItem>
                    <MenuItem value="USD">🇺🇸 USD</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>

            <Grid container spacing={2} sx={{ mb: 2 }}>
              <Grid item xs={12} sm={8}>
                <TextField
                  fullWidth
                  label="Documentation Fee"
                  value={formatNumber(values.documentationFee || 0)}
                  onChange={(e) => {
                    const cleanedValue = formatCurrencyInput(e.target.value);
                    const numericValue = parseFloat(cleanedValue) || 0;
                    handleFieldChange('documentationFee', numericValue);
                  }}
                  InputProps={{
                    startAdornment: <Typography variant="body2" sx={{ mr: 1 }}>{getCurrencySymbol(values.documentationCurrency)}</Typography>
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <FormControl fullWidth>
                  <InputLabel>Currency</InputLabel>
                  <Select
                    value={values.documentationCurrency || 'IDR'}
                    onChange={(e) => handleFieldChange('documentationCurrency', e.target.value)}
                    label="Currency"
                  >
                    <MenuItem value="IDR">🇮🇩 IDR</MenuItem>
                    <MenuItem value="USD">🇺🇸 USD</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>

            <Grid container spacing={2} sx={{ mb: 3 }}>
              <Grid item xs={12} sm={8}>
                <TextField
                  fullWidth
                  label="THC Fee"
                  value={formatNumber(values.thcFee || 0)}
                  onChange={(e) => {
                    const cleanedValue = formatCurrencyInput(e.target.value);
                    const numericValue = parseFloat(cleanedValue) || 0;
                    handleFieldChange('thcFee', numericValue);
                  }}
                  InputProps={{
                    startAdornment: <Typography variant="body2" sx={{ mr: 1 }}>{getCurrencySymbol(values.thcCurrency)}</Typography>
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <FormControl fullWidth>
                  <InputLabel>Currency</InputLabel>
                  <Select
                    value={values.thcCurrency || 'IDR'}
                    onChange={(e) => handleFieldChange('thcCurrency', e.target.value)}
                    label="Currency"
                  >
                    <MenuItem value="IDR">🇮🇩 IDR</MenuItem>
                    <MenuItem value="USD">🇺🇸 USD</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>

            <Divider sx={{ my: 2 }} />

            {/* Custom Other Costs Section */}
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
              <Typography variant="subtitle2" sx={{ fontWeight: 'bold' }}>
                Custom Additional Costs:
              </Typography>
              <Button startIcon={<AddIcon />} onClick={addOtherCost} variant="outlined" size="small">
                Add Cost
              </Button>
            </Box>

            {(values.otherCosts || []).map((cost, index) => (
              <Grid container spacing={2} key={cost.id} sx={{ mb: 2, p: 2, backgroundColor: 'grey.50', borderRadius: 1 }}>
                <Grid item xs={12} sm={5}>
                  <TextField
                    fullWidth
                    label="Cost Description"
                    value={cost.description || ''}
                    onChange={(e) => updateOtherCost(cost.id, 'description', e.target.value)}
                    placeholder="e.g. Certificate Fee, Port Charges"
                  />
                </Grid>
                <Grid item xs={12} sm={4}>
                  <TextField
                    fullWidth
                    label="Amount"
                    value={formatNumber(cost.amount || 0)}
                    onChange={(e) => {
                      const cleanedValue = formatCurrencyInput(e.target.value);
                      const numericValue = parseFloat(cleanedValue) || 0;
                      updateOtherCost(cost.id, 'amount', numericValue);
                    }}
                    InputProps={{
                      startAdornment: <Typography variant="body2" sx={{ mr: 1 }}>{getCurrencySymbol(cost.currency)}</Typography>
                    }}
                  />
                </Grid>
                <Grid item xs={12} sm={2}>
                  <FormControl fullWidth>
                    <InputLabel>Currency</InputLabel>
                    <Select
                      value={cost.currency || 'IDR'}
                      onChange={(e) => updateOtherCost(cost.id, 'currency', e.target.value)}
                      label="Currency"
                    >
                      <MenuItem value="IDR">🇮🇩 IDR</MenuItem>
                      <MenuItem value="USD">🇺🇸 USD</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} sm={1}>
                  <IconButton onClick={() => removeOtherCost(cost.id)} color="error" size="small">
                    <DeleteIcon />
                  </IconButton>
                </Grid>
              </Grid>
            ))}

            <Divider sx={{ my: 2 }} />

            <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 'bold' }}>
              Additional Services Summary:
            </Typography>
            <Typography variant="body2" sx={{ mb: 1 }}>
              Customs Clearance: {formatCurrency(totals.customsClearanceFee, 'IDR')}
            </Typography>
            <Typography variant="body2" sx={{ mb: 1 }}>
              Documentation: {formatCurrency(totals.documentationFee, 'IDR')}
            </Typography>
            <Typography variant="body2" sx={{ mb: 1 }}>
              THC: {formatCurrency(totals.thcFee, 'IDR')}
            </Typography>
            {(values.otherCosts || []).map((cost, index) => {
              const costAmount = cost.currency === 'USD' ?
                (cost.amount || 0) * (values.exchangeRate || 15000) :
                (cost.amount || 0);
              return (
                <Typography key={cost.id} variant="body2" sx={{ mb: 1 }}>
                  {cost.description || `Cost ${index + 1}`}: {formatCurrency(costAmount, 'IDR')}
                </Typography>
              );
            })}
            <Typography variant="body2" sx={{ mb: 2, fontWeight: 'bold' }}>
              Subtotal: {formatCurrency(totals.additionalServicesSubtotal, 'IDR')}
            </Typography>
          </CardContent>
        </Card>
      </Grid>

      {/* Enhanced Financial Summary */}
      <Grid item xs={12} lg={6}>
        <Card>
          <CardContent>
            <Typography variant="h6" gutterBottom sx={{ color: 'primary.main' }}>
              💰 Financial Summary & Analysis
            </Typography>

            <Grid container spacing={2} sx={{ mb: 3 }}>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Selling Price"
                  value={formatNumber(values.sellingPrice || 0)}
                  onChange={(e) => {
                    const cleanedValue = formatCurrencyInput(e.target.value);
                    const numericValue = parseFloat(cleanedValue) || 0;
                    handleFieldChange('sellingPrice', numericValue);
                  }}
                  InputProps={{
                    startAdornment: <Typography variant="body2" sx={{ mr: 1 }}>Rp</Typography>
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  fullWidth
                  label="Estimated Cost"
                  value={formatNumber(values.estimatedCost || totals.grandTotal)}
                  onChange={(e) => {
                    const cleanedValue = formatCurrencyInput(e.target.value);
                    const numericValue = parseFloat(cleanedValue) || 0;
                    handleFieldChange('estimatedCost', numericValue);
                  }}
                  InputProps={{
                    startAdornment: <Typography variant="body2" sx={{ mr: 1 }}>Rp</Typography>
                  }}
                />
              </Grid>
            </Grid>

            <Divider sx={{ my: 2 }} />

            <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 'bold' }}>
              Cost Breakdown:
            </Typography>
            <Typography variant="body2" sx={{ mb: 1 }}>
              Cargo Items: {formatCurrency(totals.cargoItemsSubtotal, 'IDR')}
            </Typography>
            <Typography variant="body2" sx={{ mb: 1 }}>
              Additional Services: {formatCurrency(totals.additionalServicesSubtotal, 'IDR')}
            </Typography>
            <Typography variant="body2" sx={{ mb: 1, fontWeight: 'bold' }}>
              Subtotal: {formatCurrency(totals.subtotalBeforeTax, 'IDR')}
            </Typography>
            <Typography variant="body2" sx={{ mb: 1 }}>
              Total Tax: {formatCurrency(totals.totalTax, 'IDR')}
            </Typography>
            <Typography variant="body2" sx={{ mb: 2, fontWeight: 'bold', fontSize: '1.1em' }}>
              Grand Total: {formatCurrency(totals.grandTotal, 'IDR')}
            </Typography>

            <Divider sx={{ my: 2 }} />

            <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 'bold' }}>
              Margin Analysis:
            </Typography>
            <Typography variant="body2" sx={{ mb: 1 }}>
              Selling Price: {formatCurrency(values.sellingPrice || 0, 'IDR')}
            </Typography>
            <Typography variant="body2" sx={{ mb: 1 }}>
              Total Cost: {formatCurrency(totals.grandTotal, 'IDR')}
            </Typography>
            <Typography
              variant="body2"
              sx={{
                mb: 2,
                fontWeight: 'bold',
                color: totals.margin >= 0 ? 'success.main' : 'error.main'
              }}
            >
              Margin: {formatCurrency(totals.margin, 'IDR')} ({formatNumber(totals.marginPercentage, 2)}%)
            </Typography>

            {totals.itemCount > 0 && (
              <>
                <Divider sx={{ my: 2 }} />
                <Typography variant="subtitle2" gutterBottom sx={{ fontWeight: 'bold' }}>
                  Per Item Analysis:
                </Typography>
                <Typography variant="body2" sx={{ mb: 1 }}>
                  Total Items: {totals.itemCount}
                </Typography>
                <Typography variant="body2">
                  Average Cost per Item: {formatCurrency(totals.averageCostPerItem, 'IDR')}
                </Typography>
              </>
            )}
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );
});

CostCalculationTab.displayName = 'CostCalculationTab';

/**
 * Terms & Conditions Tab Component
 */
const TermsConditionsTab = memo(({
  values,
  fieldStates,
  getFieldProps,
  getFieldStateColor,
  getFieldStateIcon,
  FIELD_STATES,
  handleFieldChange
}) => {
  return (
    <Grid container spacing={2}>
      <Grid item xs={12} sm={6}>
        <FormControl fullWidth>
          <InputLabel>Payment Method</InputLabel>
          <Select
            name="paymentMethod"
            value={values.paymentMethod || 'Bank Transfer'}
            onChange={(e) => handleFieldChange('paymentMethod', e.target.value)}
            label="Payment Method"
          >
            <MenuItem value="Bank Transfer">Bank Transfer</MenuItem>
            <MenuItem value="Cash">Cash</MenuItem>
            <MenuItem value="Check">Check</MenuItem>
            <MenuItem value="Letter of Credit">Letter of Credit (L/C)</MenuItem>
            <MenuItem value="Credit Card">Credit Card</MenuItem>
            <MenuItem value="COD">Cash on Delivery (COD)</MenuItem>
          </Select>
        </FormControl>
      </Grid>

      <Grid item xs={12} sm={6}>
        <FormControl fullWidth>
          <InputLabel>Payment Terms</InputLabel>
          <Select
            name="paymentTerms"
            value={values.paymentTerms || 'Net 30'}
            onChange={(e) => handleFieldChange('paymentTerms', e.target.value)}
            label="Payment Terms"
          >
            <MenuItem value="COD">Cash on Delivery (COD)</MenuItem>
            <MenuItem value="Net 7">Net 7 Days</MenuItem>
            <MenuItem value="Net 15">Net 15 Days</MenuItem>
            <MenuItem value="Net 30">Net 30 Days</MenuItem>
            <MenuItem value="Net 45">Net 45 Days</MenuItem>
            <MenuItem value="Net 60">Net 60 Days</MenuItem>
            <MenuItem value="Net 90">Net 90 Days</MenuItem>
            <MenuItem value="2/10 Net 30">2/10 Net 30</MenuItem>
            <MenuItem value="Advance Payment">Advance Payment</MenuItem>
          </Select>
        </FormControl>
      </Grid>

      <Grid item xs={12} sm={6}>
        <TextField
          fullWidth
          label="Insurance Coverage (%)"
          type="number"
          value={values.insuranceCoverage || 110}
          onChange={(e) => handleFieldChange('insuranceCoverage', parseFloat(e.target.value) || 110)}
          helperText="Percentage of cargo value to be insured (default: 110%)"
        />
      </Grid>

      <Grid item xs={12} sm={6}>
        <FormControl fullWidth>
          <InputLabel>Insurance Type</InputLabel>
          <Select
            name="insuranceType"
            value={values.insuranceType || 'All Risk'}
            onChange={(e) => handleFieldChange('insuranceType', e.target.value)}
            label="Insurance Type"
          >
            <MenuItem value="All Risk">All Risk</MenuItem>
            <MenuItem value="Total Loss">Total Loss Only</MenuItem>
            <MenuItem value="Named Perils">Named Perils</MenuItem>
            <MenuItem value="Free of Particular Average">Free of Particular Average (FPA)</MenuItem>
          </Select>
        </FormControl>
      </Grid>

      <Grid item xs={12}>
        <TextField
          fullWidth
          label="Liability Terms"
          multiline
          rows={3}
          value={values.liabilityTerms || 'PT. Bakhtera 6 MGN liability is limited to the freight charges only. We act as agents only and are not responsible for any loss or damage to cargo unless caused by our negligence.'}
          onChange={(e) => handleFieldChange('liabilityTerms', e.target.value)}
        />
      </Grid>

      <Grid item xs={12}>
        <TextField
          fullWidth
          label="Force Majeure Terms"
          multiline
          rows={3}
          value={values.forceMajeureTerms || 'Neither party shall be liable for any failure or delay in performance under this agreement which is due to fire, flood, earthquake, elements of nature or acts of God, acts of war, terrorism, riots, civil disorders, rebellions or revolutions, or any other cause beyond the reasonable control of such party.'}
          onChange={(e) => handleFieldChange('forceMajeureTerms', e.target.value)}
        />
      </Grid>

      <Grid item xs={12}>
        <TextField
          fullWidth
          label="Additional Terms & Conditions"
          multiline
          rows={4}
          value={values.additionalTerms || ''}
          onChange={(e) => handleFieldChange('additionalTerms', e.target.value)}
          placeholder="Enter any additional terms and conditions..."
        />
      </Grid>

      <Grid item xs={12}>
        <FormControlLabel
          control={
            <Switch
              checked={values.includeStandardTerms || true}
              onChange={(e) => handleFieldChange('includeStandardTerms', e.target.checked)}
            />
          }
          label="Include Standard Trading Terms & Conditions"
        />
      </Grid>
    </Grid>
  );
});

TermsConditionsTab.displayName = 'TermsConditionsTab';

/**
 * Documentation Management Tab Component (from SalesOrder)
 */
const DocumentationManagementTab = memo(({
  values,
  fieldStates,
  getFieldProps,
  getFieldStateColor,
  getFieldStateIcon,
  FIELD_STATES,
  handleFieldChange,
  documents,
  onAddDocument,
  onUpdateDocument,
  onRemoveDocument
}) => {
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

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h6">Document Management</Typography>
        <Button startIcon={<AddIcon />} onClick={onAddDocument}>
          Add Document
        </Button>
      </Box>

      {documents.map((doc, index) => (
        <Card key={doc.id} sx={{ mb: 2 }}>
          <CardContent>
            <Grid container spacing={2}>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Document Name"
                  value={doc.name}
                  onChange={(e) => onUpdateDocument(doc.id, 'name', e.target.value)}
                  required
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <FormControl fullWidth>
                  <InputLabel>Document Type</InputLabel>
                  <Select
                    value={doc.type}
                    onChange={(e) => onUpdateDocument(doc.id, 'type', e.target.value)}
                    label="Document Type"
                  >
                    {documentTypes.map(type => (
                      <MenuItem key={type} value={type}>{type}</MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={4}>
                <FormControl fullWidth>
                  <InputLabel>Status</InputLabel>
                  <Select
                    value={doc.status}
                    onChange={(e) => onUpdateDocument(doc.id, 'status', e.target.value)}
                    label="Status"
                  >
                    <MenuItem value="pending">Pending</MenuItem>
                    <MenuItem value="uploaded">Uploaded</MenuItem>
                    <MenuItem value="verified">Verified</MenuItem>
                    <MenuItem value="rejected">Rejected</MenuItem>
                    <MenuItem value="expired">Expired</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Upload Date"
                  type="date"
                  value={doc.uploadDate ? doc.uploadDate.split('T')[0] : ''}
                  onChange={(e) => onUpdateDocument(doc.id, 'uploadDate', e.target.value ? new Date(e.target.value).toISOString() : null)}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Expiry Date"
                  type="date"
                  value={doc.expiryDate ? doc.expiryDate.split('T')[0] : ''}
                  onChange={(e) => onUpdateDocument(doc.id, 'expiryDate', e.target.value ? new Date(e.target.value).toISOString() : null)}
                  InputLabelProps={{ shrink: true }}
                />
              </Grid>
              <Grid item xs={12} md={4}>
                <TextField
                  fullWidth
                  label="Uploaded By"
                  value={doc.uploadedBy}
                  onChange={(e) => onUpdateDocument(doc.id, 'uploadedBy', e.target.value)}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Notes"
                  multiline
                  rows={2}
                  value={doc.notes}
                  onChange={(e) => onUpdateDocument(doc.id, 'notes', e.target.value)}
                />
              </Grid>
              <Grid item xs={12}>
                <Box display="flex" alignItems="center" gap={2}>
                  <Checkbox
                    checked={doc.required}
                    onChange={(e) => onUpdateDocument(doc.id, 'required', e.target.checked)}
                  />
                  <Typography variant="body2">Required Document</Typography>
                  <IconButton
                    color="error"
                    onClick={() => onRemoveDocument(doc.id)}
                    disabled={documents.length === 1}
                  >
                    <DeleteIcon />
                  </IconButton>
                </Box>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      ))}

      {/* Document Summary */}
      <Card sx={{
        mt: 2,
        bgcolor: 'info.main',
        color: 'white',
        borderRadius: 2,
        boxShadow: '0 4px 20px rgba(0,0,0,0.15)'
      }}>
        <CardContent sx={{ p: 2.5 }}>
          <Typography variant="h6" gutterBottom sx={{
            fontSize: '1.1rem',
            fontWeight: 'bold',
            mb: 2
          }}>
            Document Summary
          </Typography>
          <Grid container spacing={2}>
            <Grid item xs={12} md={3}>
              <Typography variant="body2" sx={{
                opacity: 0.8,
                fontSize: '0.75rem',
                textTransform: 'uppercase',
                fontWeight: 500,
                mb: 0.5
              }}>
                Total Documents
              </Typography>
              <Typography variant="h5" sx={{
                fontSize: '1.25rem',
                fontWeight: 'bold'
              }}>
                {documents.length}
              </Typography>
            </Grid>
            <Grid item xs={12} md={3}>
              <Typography variant="body2" sx={{
                opacity: 0.8,
                fontSize: '0.75rem',
                textTransform: 'uppercase',
                fontWeight: 500,
                mb: 0.5
              }}>
                Required
              </Typography>
              <Typography variant="h5" sx={{
                fontSize: '1.25rem',
                fontWeight: 'bold'
              }}>
                {documents.filter(doc => doc.required).length}
              </Typography>
            </Grid>
            <Grid item xs={12} md={3}>
              <Typography variant="body2" sx={{
                opacity: 0.8,
                fontSize: '0.75rem',
                textTransform: 'uppercase',
                fontWeight: 500,
                mb: 0.5
              }}>
                Uploaded
              </Typography>
              <Typography variant="h5" sx={{
                fontSize: '1.25rem',
                fontWeight: 'bold'
              }}>
                {documents.filter(doc => doc.status === 'uploaded' || doc.status === 'verified').length}
              </Typography>
            </Grid>
            <Grid item xs={12} md={3}>
              <Typography variant="body2" sx={{
                opacity: 0.8,
                fontSize: '0.75rem',
                textTransform: 'uppercase',
                fontWeight: 500,
                mb: 0.5
              }}>
                Pending
              </Typography>
              <Typography variant="h5" sx={{
                fontSize: '1.25rem',
                fontWeight: 'bold'
              }}>
                {documents.filter(doc => doc.status === 'pending').length}
              </Typography>
            </Grid>
          </Grid>
        </CardContent>
      </Card>
    </Box>
  );
});

DocumentationManagementTab.displayName = 'DocumentationManagementTab';

/**
 * Customs Workflow Tab Component (from SalesOrder)
 */
const CustomsWorkflowTab = memo(({
  values,
  fieldStates,
  getFieldProps,
  getFieldStateColor,
  getFieldStateIcon,
  FIELD_STATES,
  handleFieldChange,
  customsWorkflow,
  onUpdateCustomsStep,
  getCustomsWorkflowProgress
}) => {
  return (
    <Box>
      <Typography variant="h6" gutterBottom>
        Customs Workflow Management
      </Typography>

      {/* Customs Progress */}
      <Card sx={{ mb: 3, bgcolor: 'primary.main', color: 'white' }}>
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

      {/* Customs Steps */}
      <List>
        {customsWorkflow.steps.map((step, index) => (
          <ListItem key={step.id}>
            <ListItemIcon>
              <Checkbox
                checked={step.completed}
                onChange={(e) => onUpdateCustomsStep(step.id, e.target.checked)}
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

      {/* Customs Details */}
      <Grid container spacing={2} sx={{ mt: 2 }}>
        <Grid item xs={12} md={6}>
          <FormControl fullWidth>
            <InputLabel>Current Step</InputLabel>
            <Select
              value={customsWorkflow.currentStep}
              onChange={(e) => handleFieldChange('customsWorkflow.currentStep', e.target.value)}
              label="Current Step"
            >
              {customsWorkflow.steps.map(step => (
                <MenuItem key={step.id} value={step.id}>{step.name}</MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            label="Customs Officer"
            value={customsWorkflow.customsOfficer}
            onChange={(e) => handleFieldChange('customsWorkflow.customsOfficer', e.target.value)}
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            label="Estimated Processing Time"
            value={customsWorkflow.estimatedProcessingTime}
            onChange={(e) => handleFieldChange('customsWorkflow.estimatedProcessingTime', e.target.value)}
            placeholder="e.g., 2-3 business days"
          />
        </Grid>
        <Grid item xs={12}>
          <TextField
            fullWidth
            label="Customs Remarks"
            multiline
            rows={3}
            value={customsWorkflow.remarks}
            onChange={(e) => handleFieldChange('customsWorkflow.remarks', e.target.value)}
          />
        </Grid>
      </Grid>
    </Box>
  );
});

CustomsWorkflowTab.displayName = 'CustomsWorkflowTab';

/**
 * Customs Declaration Tab Component (from SalesOrder)
 */
const CustomsDeclarationTab = memo(({
  values,
  fieldStates,
  getFieldProps,
  getFieldStateColor,
  getFieldStateIcon,
  FIELD_STATES,
  handleFieldChange
}) => {
  return (
    <Card>
      <CardContent>
        <Typography variant="h6" gutterBottom>
          Customs Declaration Details
        </Typography>
        <Grid container spacing={2}>
          <Grid item xs={12} md={6}>
            <FormControl fullWidth>
              <InputLabel>BC Code</InputLabel>
              <Select
                value={values.bcCode}
                onChange={(e) => handleFieldChange('bcCode', e.target.value)}
                label="BC Code"
              >
                <MenuItem value=""><em>No BC Code</em></MenuItem>
                {bcCodes.map(code => (
                  <MenuItem key={code.code} value={code.code}>
                    {code.code} - {code.description}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="BC Description"
              value={values.bcDescription}
              onChange={(e) => handleFieldChange('bcDescription', e.target.value)}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Import License"
              value={values.importLicense}
              onChange={(e) => handleFieldChange('importLicense', e.target.value)}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Export License"
              value={values.exportLicense}
              onChange={(e) => handleFieldChange('exportLicense', e.target.value)}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Certificate of Origin"
              value={values.certificateOrigin}
              onChange={(e) => handleFieldChange('certificateOrigin', e.target.value)}
            />
          </Grid>

          {/* Freight Details from SalesOrder */}
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="AWB Number (Air)"
              value={values.awbNumber}
              onChange={(e) => handleFieldChange('awbNumber', e.target.value)}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="BL Number (Sea)"
              value={values.blNumber}
              onChange={(e) => handleFieldChange('blNumber', e.target.value)}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Vessel Name"
              value={values.vesselName}
              onChange={(e) => handleFieldChange('vesselName', e.target.value)}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Voyage Number"
              value={values.voyageNumber}
              onChange={(e) => handleFieldChange('voyageNumber', e.target.value)}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Port of Loading"
              value={values.portLoading}
              onChange={(e) => handleFieldChange('portLoading', e.target.value)}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              label="Port of Discharge"
              value={values.portDischarge}
              onChange={(e) => handleFieldChange('portDischarge', e.target.value)}
            />
          </Grid>

          {/* Owner Information */}
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              label="Consignor"
              value={values.consignor}
              onChange={(e) => handleFieldChange('consignor', e.target.value)}
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              label="Consignee"
              value={values.consignee}
              onChange={(e) => handleFieldChange('consignee', e.target.value)}
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <TextField
              fullWidth
              label="Notify Party"
              value={values.notifyParty}
              onChange={(e) => handleFieldChange('notifyParty', e.target.value)}
            />
          </Grid>

          {/* Additional Information */}
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Marks and Numbers"
              multiline
              rows={2}
              value={values.marksAndNumbers}
              onChange={(e) => handleFieldChange('marksAndNumbers', e.target.value)}
            />
          </Grid>
          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Special Instructions"
              multiline
              rows={3}
              value={values.specialInstructions}
              onChange={(e) => handleFieldChange('specialInstructions', e.target.value)}
            />
          </Grid>
        </Grid>
      </CardContent>
    </Card>
  );
});

CustomsDeclarationTab.displayName = 'CustomsDeclarationTab';

/**
 * Main Quotation Component
 */
const Quotation = () => {
  const [quotations, setQuotations] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [hsCodes, setHSCodes] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [selectedQuotation, setSelectedQuotation] = useState(null);
  const [dialogOpen, setDialogOpen] = useState(false);

  // Use quotation form hook
  const formHook = useQuotationForm(selectedQuotation);

  const {
    values,
    errors,
    fieldStates,
    isSubmitting,
    activeTab,
    snackbar,
    setActiveTab,
    setSnackbar,
    setValues,
    handleFieldChange,
    getFieldProps,
    addCargoItem,
    updateCargoItem,
    removeCargoItem,
    addOtherCost,
    updateOtherCost,
    removeOtherCost,
    addDocument,
    updateDocument,
    removeDocument,
    updateCustomsStep,
    getCustomsWorkflowProgress,
    updateConsignmentFee,
    handleSubmit,
    generateQuotationNumber,
    totals
  } = formHook;

  // Load data effect
  useEffect(() => {
    const loadData = async () => {
      try {
        // Load customers
        if (customerService?.getAll) {
          const customersData = customerService.getAll();
          setCustomers(customersData || []);
        }

        // Load HS Codes
        if (dataSyncService?.getHSCodes) {
          const hsCodesData = await dataSyncService.getHSCodes() || [];
          setHSCodes(hsCodesData);
        }

        // Load quotations
        if (quotationService?.getAll) {
          const quotationsData = quotationService.getAll() || [];
          setQuotations(quotationsData);
        }

      } catch (error) {
        console.error('Error loading data:', error);
      }
    };

    loadData();
  }, []);

  // Optimized event handlers
  const handleAdd = useCallback(() => {
    setSelectedQuotation(null);
    setDialogOpen(true);
  }, []);

  const handleEdit = useCallback((quotation) => {
    setSelectedQuotation(quotation);
    setDialogOpen(true);
  }, []);

  const handleSave = useCallback(async (quotationData) => {
    try {
      if (selectedQuotation) {
        // Update existing quotation
        const updatedQuotation = await quotationService.update(selectedQuotation.id, quotationData);
        if (updatedQuotation) {
          const quotationsData = quotationService.getAll() || [];
          setQuotations(quotationsData);
          notificationService.showSuccess('Quotation updated successfully');
          return updatedQuotation;
        }
      } else {
        // Create new quotation
        const newQuotation = await quotationService.create(quotationData);
        if (newQuotation) {
          const quotationsData = quotationService.getAll() || [];
          setQuotations(quotationsData);
          notificationService.showSuccess(`Quotation ${newQuotation.quotationNumber} created successfully`);
          return newQuotation;
        }
      }
    } catch (error) {
      notificationService.showError(`Failed to save quotation: ${error.message}`);
      throw error;
    }
  }, [selectedQuotation]);

  // Delete quotation
  const handleDelete = async (quotationId) => {
    if (!window.confirm('Apakah Anda yakin ingin menghapus quotation ini?')) return;
    try {
      quotationService.delete(quotationId);
      const quotationsData = quotationService.getAll() || [];
      setQuotations(quotationsData);
      notificationService.showSuccess('Quotation berhasil dihapus');
    } catch (error) {
      notificationService.showError(`Gagal menghapus quotation: ${error.message}`);
    }
  };

  // Export functions
  const exportToPDF = useCallback(() => {
    try {
      const doc = new jsPDF();

      // Header with company branding
      doc.setFontSize(24);
      doc.setFont('helvetica', 'bold');
      doc.text('PT. BAKHTERA 6 MGN', 105, 25, { align: 'center' });

      doc.setFontSize(16);
      doc.setFont('helvetica', 'normal');
      doc.text('QUOTATION', 105, 40, { align: 'center' });

      // Quotation details
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.text('QUOTATION DETAILS', 20, 60);

      doc.setFont('helvetica', 'normal');
      doc.text(`Quotation Number: ${values.quotationNumber}`, 20, 75);
      doc.text(`Date: ${new Date().toLocaleDateString('id-ID')}`, 20, 85);
      doc.text(`Valid Until: ${values.validUntil}`, 20, 95);
      doc.text(`Order Type: ${ORDER_TYPES.find(t => t.value === values.orderType)?.label || values.orderType}`, 20, 105);

      // Customer information
      doc.setFont('helvetica', 'bold');
      doc.text('CUSTOMER INFORMATION', 20, 125);

      doc.setFont('helvetica', 'normal');
      doc.text(`Name: ${values.customerName || 'Not specified'}`, 20, 140);
      doc.text(`Type: ${values.customerType || 'N/A'}`, 20, 150);
      doc.text(`Phone: ${values.customerPhone || 'N/A'}`, 20, 160);
      doc.text(`Email: ${values.customerEmail || 'N/A'}`, 20, 170);

      // Route information
      doc.setFont('helvetica', 'bold');
      doc.text('ROUTE & SERVICE', 20, 190);

      doc.setFont('helvetica', 'normal');
      doc.text(`Route Type: ${values.routeType || 'Domestic'}`, 20, 205);
      doc.text(`Service Type: ${values.serviceType || 'N/A'}`, 20, 215);
      doc.text(`Package Type: ${values.packageType || 'N/A'}`, 20, 225);
      doc.text(`Priority: ${values.priority || 'Normal'}`, 20, 235);

      // Service details
      doc.setFont('helvetica', 'bold');
      doc.text('SERVICE DETAILS', 20, 255);

      doc.setFont('helvetica', 'normal');
      doc.text(`Route Type: ${values.routeType || 'Domestic'}`, 20, 270);
      doc.text(`Service Type: ${values.serviceType || 'N/A'}`, 20, 285);
      doc.text(`Package Type: ${values.packageType || 'N/A'}`, 20, 300);
      doc.text(`Priority: ${values.priority || 'Normal'}`, 20, 315);

      // Cost breakdown
      let finalY = 335;

      // Additional service costs
      if (values.customsClearanceFee || values.documentationFee || values.thcFee || values.otherFees) {
        doc.setFont('helvetica', 'bold');
        doc.text('ADDITIONAL SERVICE COSTS', 20, finalY);

        const serviceCostData = [];

        if (values.customsClearanceFee || values.customsClearanceFeeUSD) {
          const customsFee = values.customsClearanceCurrency === 'USD' ?
            (values.customsClearanceFeeUSD || 0) * (values.exchangeRate || 15000) :
            (values.customsClearanceFee || 0);
          serviceCostData.push(['Customs Clearance', `IDR ${customsFee.toLocaleString()}`]);
        }

        if (values.documentationFee || values.documentationFeeUSD) {
          const docFee = values.documentationCurrency === 'USD' ?
            (values.documentationFeeUSD || 0) * (values.exchangeRate || 15000) :
            (values.documentationFee || 0);
          serviceCostData.push(['Documentation', `IDR ${docFee.toLocaleString()}`]);
        }

        if (values.thcFee || values.thcFeeUSD) {
          const thcFee = values.thcCurrency === 'USD' ?
            (values.thcFeeUSD || 0) * (values.exchangeRate || 15000) :
            (values.thcFee || 0);
          serviceCostData.push(['THC', `IDR ${thcFee.toLocaleString()}`]);
        }

        if (values.otherFees || values.otherFeesUSD) {
          const otherFee = values.otherFeesCurrency === 'USD' ?
            (values.otherFeesUSD || 0) * (values.exchangeRate || 15000) :
            (values.otherFees || 0);
          serviceCostData.push(['Other Fees', `IDR ${otherFee.toLocaleString()}`]);
        }

        if (serviceCostData.length > 0) {
          doc.autoTable({
            startY: finalY + 10,
            head: [['Service', 'Amount']],
            body: serviceCostData,
            theme: 'grid',
            styles: { fontSize: 8 },
            headStyles: { fillColor: [155, 89, 182], textColor: 255 },
            columnStyles: {
              0: { cellWidth: 50 },
              1: { cellWidth: 40 }
            }
          });
          finalY = doc.lastAutoTable.finalY + 20;
        }
      }

      // Financial summary
      doc.setFont('helvetica', 'bold');
      doc.text('FINANCIAL SUMMARY', 20, finalY);

      doc.setFont('helvetica', 'normal');
      doc.text(`Subtotal: IDR ${totals.subtotal.toLocaleString()}`, 20, finalY + 15);
      doc.text(`Import Duty: IDR ${totals.importDuty.toLocaleString()}`, 20, finalY + 25);
      doc.text(`VAT: IDR ${totals.vat.toLocaleString()}`, 20, finalY + 35);
      doc.text(`Excise: IDR ${totals.excise.toLocaleString()}`, 20, finalY + 45);
      doc.text(`Total Tax: IDR ${totals.totalTax.toLocaleString()}`, 20, finalY + 55);
      doc.text(`Grand Total: IDR ${(totals.grandTotal || 0).toLocaleString()}`, 20, finalY + 70);
      doc.text(`Selling Price: IDR ${(values.sellingPrice || 0).toLocaleString()}`, 20, finalY + 85);
      doc.text(`Margin: IDR ${(values.margin || 0).toLocaleString()}`, 20, finalY + 100);

      // Footer
      const pageHeight = doc.internal.pageSize.height;
      doc.setFontSize(8);
      doc.setFont('helvetica', 'italic');
      doc.text('This quotation is valid for 30 days from the date of issue.', 20, pageHeight - 30);
      doc.text('PT. BAKHTERA 6 MGN - Professional Logistics Solutions', 20, pageHeight - 20);

      // Add page numbers
      const pageCount = doc.internal.getNumberOfPages();
      for (let i = 1; i <= pageCount; i++) {
        doc.setPage(i);
        doc.text(`Page ${i} of ${pageCount}`, 180, pageHeight - 10);
      }

      doc.save(`Quotation_${values.quotationNumber}.pdf`);
      setSnackbar({ open: true, message: 'PDF exported successfully!', severity: 'success' });
    } catch (error) {
      console.error('PDF export error:', error);
      setSnackbar({ open: true, message: 'Failed to export PDF', severity: 'error' });
    }
  }, [values, totals, setSnackbar]);

  const exportToExcel = useCallback(() => {
    try {
      const workbook = XLSX.utils.book_new();

      // Main quotation data
      const quotationData = [{
        'Quotation Number': values.quotationNumber,
        'Customer': values.customerName || 'Not specified',
        'Customer Type': values.customerType || 'Corporate',
        'Origin': values.origin || 'N/A',
        'Destination': values.destination || 'N/A',
        'Service Type': values.serviceType || 'N/A',
        'Package Type': values.packageType || 'N/A',
        'Order Type': ORDER_TYPES.find(t => t.value === values.orderType)?.label || values.orderType,
        'Estimated Cost': values.estimatedCost || 0,
        'Selling Price': values.sellingPrice || 0,
        'Margin': values.margin || 0,
        'Status': values.status || 'Draft',
        'Created Date': new Date().toLocaleDateString()
      }];

      const quotationSheet = XLSX.utils.json_to_sheet(quotationData);
      XLSX.utils.book_append_sheet(workbook, quotationSheet, 'Quotation Summary');

      // Cargo items
      if (values.cargoItems && values.cargoItems.length > 0) {
        const cargoData = values.cargoItems.map(item => ({
          'Description': item.description || 'N/A',
          'Weight (kg)': item.weight || 0,
          'Volume (cbm)': item.volume || 0,
          'Value': item.value || 0,
          'Currency': item.currency || 'IDR',
          'HS Code': item.hsCode || 'N/A',
          'Freight Cost (IDR)': item.freightCost || 0,
          'Freight Cost (USD)': item.freightCostUSD || 0,
          'Insurance Cost (IDR)': item.insuranceCost || 0,
          'Insurance Cost (USD)': item.insuranceCostUSD || 0,
          'Hazardous': item.hazardous ? 'Yes' : 'No'
        }));

        const cargoSheet = XLSX.utils.json_to_sheet(cargoData);
        XLSX.utils.book_append_sheet(workbook, cargoSheet, 'Cargo Details');
      }

      XLSX.writeFile(workbook, `Quotation_${values.quotationNumber}.xlsx`);
      setSnackbar({ open: true, message: 'Excel exported successfully!', severity: 'success' });
    } catch (error) {
      console.error('Excel export error:', error);
      setSnackbar({ open: true, message: 'Failed to export Excel', severity: 'error' });
    }
  }, [values, setSnackbar]);

  // Optimized filtering
  const filteredQuotations = useMemo(() => {
    return quotations.filter(quotation => {
      const matchesSearch =
        quotation.quotationNumber?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        quotation.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        quotation.destination?.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus = selectedStatus === 'all' || quotation.status === selectedStatus;

      return matchesSearch && matchesStatus;
    });
  }, [quotations, searchTerm, selectedStatus]);

  // Helper functions
  const getStatusColor = useCallback((status) => {
    switch (status) {
      case 'Approved': return 'success';
      case 'Sent': return 'primary';
      case 'Rejected': return 'error';
      case 'Draft': return 'warning';
      default: return 'info';
    }
  }, []);

  const steps = ['Customer Info', 'Route & Service', 'Cargo Details', 'Cost Calculation', 'Documentation Management', 'Customs Workflow', 'Customs Declaration', 'Terms & Conditions', 'Review & Submit'];

  // Calculate statistics for display
  const totalQuotations = quotations.length;
  const activeQuotations = quotations.filter(q => q.status === 'Draft' || q.status === 'Pending').length;
  const confirmedQuotations = quotations.filter(q => q.status === 'Approved' || q.status === 'Sent').length;
  const totalRevenue = quotations
    .filter(q => q.status === 'Approved')
    .reduce((sum, q) => sum + (parseFloat(q.sellingPrice) || 0), 0);

  return (
    <Box>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Box>
          <Typography variant="h4" sx={{ fontWeight: 'bold', fontSize: '2rem', color: 'primary.main', mb: 1 }}>
            Quotation Management
          </Typography>
          <Typography variant="subtitle1" sx={{ color: 'text.secondary', fontSize: '1rem' }}>
            BridGe Warehouse Management - Enhanced Quotation & Cost Management
          </Typography>
        </Box>
        <Button
          variant="contained"
          startIcon={<AddIcon />}
          onClick={handleAdd}
          sx={{
            fontSize: '1rem',
            fontWeight: 'bold',
            py: 1.5,
            px: 3
          }}
        >
          Create New Quotation
        </Button>
      </Box>

      {/* Statistics Cards */}
      <Grid container spacing={2} sx={{ mb: 3 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{
            height: '100%',
            minHeight: 120,
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            color: 'white',
            borderRadius: 2,
            boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
          }}>
            <CardContent sx={{ p: 2.5 }}>
              <Typography sx={{
                fontSize: '0.75rem',
                fontWeight: 500,
                opacity: 0.9,
                mb: 1.5,
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}>
                Total Quotations
              </Typography>
              <Typography variant="h4" sx={{
                fontWeight: 'bold',
                fontSize: '2rem',
                lineHeight: 1.2,
                wordBreak: 'break-word'
              }}>
                {totalQuotations}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{
            height: '100%',
            minHeight: 120,
            background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
            color: 'white',
            borderRadius: 2,
            boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
          }}>
            <CardContent sx={{ p: 2.5 }}>
              <Typography sx={{
                fontSize: '0.75rem',
                fontWeight: 500,
                opacity: 0.9,
                mb: 1.5,
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}>
                Active Quotations
              </Typography>
              <Typography variant="h4" sx={{
                fontWeight: 'bold',
                fontSize: '2rem',
                lineHeight: 1.2,
                wordBreak: 'break-word'
              }}>
                {activeQuotations}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{
            height: '100%',
            minHeight: 120,
            background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
            color: 'white',
            borderRadius: 2,
            boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
          }}>
            <CardContent sx={{ p: 2.5 }}>
              <Typography sx={{
                fontSize: '0.75rem',
                fontWeight: 500,
                opacity: 0.9,
                mb: 1.5,
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}>
                Confirmed Quotations
              </Typography>
              <Typography variant="h4" sx={{
                fontWeight: 'bold',
                fontSize: '2rem',
                lineHeight: 1.2,
                wordBreak: 'break-word'
              }}>
                {confirmedQuotations}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <Card sx={{
            height: '100%',
            minHeight: 120,
            background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
            color: 'white',
            borderRadius: 2,
            boxShadow: '0 4px 20px rgba(0,0,0,0.1)'
          }}>
            <CardContent sx={{ p: 2.5 }}>
              <Typography sx={{
                fontSize: '0.75rem',
                fontWeight: 500,
                opacity: 0.9,
                mb: 1.5,
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}>
                Total Revenue
              </Typography>
              <Typography variant="h5" sx={{
                fontWeight: 'bold',
                fontSize: { xs: '1rem', sm: '1.25rem', md: '1.5rem' },
                lineHeight: 1.2,
                wordBreak: 'break-word',
                overflow: 'hidden',
                textOverflow: 'ellipsis'
              }}>
                {formatCurrency(totalRevenue)}
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Alert severity="info" sx={{ mb: 2 }}>
        <strong>Enhanced Quotation System:</strong> Complete freight forwarding quotation management with comprehensive
        cargo details, consignment fee structures, customs documentation, and cost calculations. All quotations are
        integrated with customer data and inventory for accurate pricing.
      </Alert>

      {/* Search and Filters */}
      <Grid container spacing={2} sx={{ mb: 2 }}>
        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            label="Search quotations..."
            variant="outlined"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            InputProps={{
              startAdornment: <SearchIcon sx={{ mr: 1, color: 'text.secondary' }} />,
            }}
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <FormControl fullWidth>
            <InputLabel>Filter by Status</InputLabel>
            <Select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              label="Filter by Status"
            >
              <MenuItem value="all">All Status</MenuItem>
              <MenuItem value="Draft">Draft</MenuItem>
              <MenuItem value="Pending">Pending</MenuItem>
              <MenuItem value="Approved">Approved</MenuItem>
              <MenuItem value="Sent">Sent</MenuItem>
              <MenuItem value="Rejected">Rejected</MenuItem>
            </Select>
          </FormControl>
        </Grid>
      </Grid>

      <TableContainer component={Paper}>
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Quotation #</TableCell>
              <TableCell>Customer</TableCell>
              <TableCell>Route</TableCell>
              <TableCell>Service</TableCell>
              <TableCell>Financial</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Actions</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {filteredQuotations.map((quotation) => (
              <TableRow key={quotation.id} hover>
                <TableCell>
                  <Typography variant="subtitle2">{quotation.quotationNumber}</Typography>
                  <Typography variant="body2" color="textSecondary">
                    {new Date(quotation.createdAt).toLocaleDateString()}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Typography variant="subtitle2">{quotation.customerName}</Typography>
                  <Chip
                    label={quotation.customerType}
                    size="small"
                    color={quotation.customerType === 'Corporate' ? 'primary' : 'secondary'}
                    variant="outlined"
                  />
                </TableCell>
                <TableCell>
                  <Typography variant="body2">{quotation.origin}</Typography>
                  <Typography variant="body2" color="textSecondary">
                    → {quotation.destination}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Chip
                    label={quotation.serviceType}
                    size="small"
                    variant="outlined"
                  />
                </TableCell>
                <TableCell>
                  <Typography variant="body2">
                    {formatCurrency(quotation.sellingPrice)}
                  </Typography>
                  <Typography variant="body2" color="textSecondary">
                    Cost: {formatCurrency(quotation.estimatedCost)}
                  </Typography>
                  <Typography variant="body2" color="success.main">
                    Margin: {formatCurrency(quotation.margin)}
                  </Typography>
                </TableCell>
                <TableCell>
                  <Chip
                    label={quotation.status || 'Draft'}
                    color={getStatusColor(quotation.status)}
                    size="small"
                  />
                </TableCell>
                <TableCell align="right">
                  <Box display="flex" gap={1}>
                    <IconButton
                      size="small"
                      onClick={() => handleEdit(quotation)}
                      color="primary"
                      title="Edit Quotation"
                    >
                      <EditIcon />
                    </IconButton>
                    <IconButton
                      size="small"
                      onClick={() => handleDelete(quotation.id)}
                      color="error"
                      title="Delete Quotation"
                    >
                      <DeleteIcon />
                    </IconButton>
                    <IconButton
                      size="small"
                      title="More Options"
                    >
                      <MoreVertIcon />
                    </IconButton>
                  </Box>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={dialogOpen} onClose={() => setDialogOpen(false)} maxWidth="lg" fullWidth>
        <DialogTitle>
          {selectedQuotation ? 'Edit Quotation' : 'Create New Quotation'}
        </DialogTitle>

        <DialogContent>
          <Box sx={{ width: '100%', mt: 2 }}>
            <Stepper activeStep={activeTab} alternativeLabel>
              {steps.map((label, index) => (
                <Step key={`step-${index}`}>
                  <StepLabel>{label}</StepLabel>
                </Step>
              ))}
            </Stepper>

            <Box sx={{ mt: 3 }}>
              {activeTab === 0 && (
                <CustomerInfoTab
                  values={values}
                  fieldStates={fieldStates}
                  getFieldProps={getFieldProps}
                  getFieldStateColor={getFieldStateColor}
                  getFieldStateIcon={getFieldStateIcon}
                  FIELD_STATES={FIELD_STATES}
                  handleFieldChange={handleFieldChange}
                  customers={customers || []}
                />
              )}

              {activeTab === 1 && (
                <RouteServiceTab
                  values={values}
                  fieldStates={fieldStates}
                  getFieldProps={getFieldProps}
                  getFieldStateColor={getFieldStateColor}
                  getFieldStateIcon={getFieldStateIcon}
                  FIELD_STATES={FIELD_STATES}
                  handleFieldChange={handleFieldChange}
                />
              )}

              {activeTab === 2 && (
                <CargoDetailsForm
                  cargoItems={values.cargoItems || []}
                  documents={values.documents || []}
                  customsWorkflow={values.customsWorkflow || { currentStep: 'preparation', steps: [] }}
                  onCargoItemsChange={(items) => setValues(prev => ({ ...prev, cargoItems: items }))}
                  onDocumentsChange={(docs) => setValues(prev => ({ ...prev, documents: docs }))}
                  onCustomsWorkflowChange={(workflow) => setValues(prev => ({ ...prev, customsWorkflow: workflow }))}
                  showCustomsWorkflow={true}
                  showDocuments={true}
                />
              )}

              {activeTab === 3 && (
                <CostCalculationTab
                  values={values}
                  fieldStates={fieldStates}
                  getFieldProps={getFieldProps}
                  getFieldStateColor={getFieldStateColor}
                  getFieldStateIcon={getFieldStateIcon}
                  FIELD_STATES={FIELD_STATES}
                  handleFieldChange={handleFieldChange}
                  totals={totals}
                  addOtherCost={addOtherCost}
                  updateOtherCost={updateOtherCost}
                  removeOtherCost={removeOtherCost}
                />
              )}

              {activeTab === 4 && (
                <DocumentationManagementTab
                  values={values}
                  fieldStates={fieldStates}
                  getFieldProps={getFieldProps}
                  getFieldStateColor={getFieldStateColor}
                  getFieldStateIcon={getFieldStateIcon}
                  FIELD_STATES={FIELD_STATES}
                  handleFieldChange={handleFieldChange}
                  documents={values.documents || []}
                  onAddDocument={addDocument}
                  onUpdateDocument={updateDocument}
                  onRemoveDocument={removeDocument}
                />
              )}

              {activeTab === 5 && (
                <CustomsWorkflowTab
                  values={values}
                  fieldStates={fieldStates}
                  getFieldProps={getFieldProps}
                  getFieldStateColor={getFieldStateColor}
                  getFieldStateIcon={getFieldStateIcon}
                  FIELD_STATES={FIELD_STATES}
                  handleFieldChange={handleFieldChange}
                  customsWorkflow={values.customsWorkflow}
                  onUpdateCustomsStep={updateCustomsStep}
                  getCustomsWorkflowProgress={getCustomsWorkflowProgress}
                />
              )}

              {activeTab === 6 && (
                <CustomsDeclarationTab
                  values={values}
                  fieldStates={fieldStates}
                  getFieldProps={getFieldProps}
                  getFieldStateColor={getFieldStateColor}
                  getFieldStateIcon={getFieldStateIcon}
                  FIELD_STATES={FIELD_STATES}
                  handleFieldChange={handleFieldChange}
                />
              )}

              {activeTab === 7 && (
                <TermsConditionsTab
                  values={values}
                  fieldStates={fieldStates}
                  getFieldProps={getFieldProps}
                  getFieldStateColor={getFieldStateColor}
                  getFieldStateIcon={getFieldStateIcon}
                  FIELD_STATES={FIELD_STATES}
                  handleFieldChange={handleFieldChange}
                />
              )}

              {activeTab === 5 && (
                <Box>
                  <Typography variant="h6" gutterBottom>Review & Submit</Typography>

                  <Grid container spacing={2}>
                    <Grid item xs={12} md={6}>
                      <Card>
                        <CardContent>
                          <Typography variant="subtitle1" gutterBottom>Quotation Summary</Typography>
                          <Typography>Quotation #: {values.quotationNumber}</Typography>
                          <Typography>Customer: {values.customerName}</Typography>
                          <Typography>Route: {values.origin} → {values.destination}</Typography>
                          <Typography>Service: {values.serviceType}</Typography>
                          <Typography>Package Type: {values.packageType}</Typography>
                          <Typography>Priority: {values.priority}</Typography>
                        </CardContent>
                      </Card>
                    </Grid>

                    <Grid item xs={12} md={6}>
                      <Card>
                        <CardContent>
                          <Typography variant="subtitle1" gutterBottom>Payment & Terms</Typography>
                          <Typography>Payment Method: {values.paymentMethod}</Typography>
                          <Typography>Payment Terms: {values.paymentTerms}</Typography>
                          <Typography>Insurance: {values.insuranceCoverage}% ({values.insuranceType})</Typography>
                          <Typography>Cargo Items: {values.cargoItems?.length || 0} items</Typography>
                        </CardContent>
                      </Card>
                    </Grid>

                    <Grid item xs={12} md={6}>
                      <Card>
                        <CardContent>
                          <Typography variant="subtitle1" gutterBottom>Financial Summary</Typography>
                          <Typography>Subtotal: IDR {(totals.subtotal || 0).toLocaleString()}</Typography>
                          <Typography>Total Tax: IDR {(totals.totalTax || 0).toLocaleString()}</Typography>
                          <Typography variant="h6" color="primary">
                            Grand Total: IDR {(totals.grandTotal || 0).toLocaleString()}
                          </Typography>
                          <Typography>Selling Price: IDR {(values.sellingPrice || 0).toLocaleString()}</Typography>
                          <Typography color="success.main">
                            Margin: IDR {(values.margin || 0).toLocaleString()}
                          </Typography>

                          <Divider sx={{ my: 2 }} />

                          <Typography variant="body2" gutterBottom>Cost Breakdown:</Typography>
                          <Typography variant="body2">
                            Customs Clearance: IDR {(totals.customsClearanceFee || 0).toLocaleString()}
                          </Typography>
                          <Typography variant="body2">
                            Documentation: IDR {(totals.documentationFee || 0).toLocaleString()}
                          </Typography>
                          <Typography variant="body2">
                            THC: IDR {(totals.thcFee || 0).toLocaleString()}
                          </Typography>
                          <Typography variant="body2">
                            Other Fees: IDR {(totals.otherFees || 0).toLocaleString()}
                          </Typography>
                        </CardContent>
                      </Card>
                    </Grid>

                    <Grid item xs={12} md={6}>
                      <Card>
                        <CardContent>
                          <Typography variant="subtitle1" gutterBottom>Cargo Summary</Typography>
                          {values.cargoItems?.map((item, index) => (
                            <Box key={item.id} sx={{ mb: 1 }}>
                              <Typography variant="body2">
                                {item.description || `Item ${index + 1}`}: {item.weight}kg, {item.volume}cbm
                              </Typography>
                              <Typography variant="body2" color="textSecondary">
                                Value: {item.currency} {formatCurrency(item.value || 0, item.currency)}
                              </Typography>
                            </Box>
                          )) || (
                              <Typography variant="body2" color="textSecondary">No cargo items added</Typography>
                            )}
                        </CardContent>
                      </Card>
                    </Grid>
                  </Grid>
                </Box>
              )}
            </Box>
          </Box>
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setDialogOpen(false)}>Cancel</Button>
          <Box sx={{ flex: '1 1 auto' }} />
          {activeTab > 0 && (
            <Button onClick={() => setActiveTab(prev => prev - 1)}>
              Previous
            </Button>
          )}
          {activeTab < steps.length - 1 ? (
            <Button onClick={() => setActiveTab(prev => prev + 1)} variant="contained">
              Next
            </Button>
          ) : (
            <Box display="flex" gap={1} flexWrap="wrap">
              <Button
                onClick={exportToPDF}
                variant="outlined"
                startIcon={<PdfIcon />}
                color="error"
                disabled={!values.customerId || !values.origin || !values.destination}
              >
                Export PDF
              </Button>
              <Button
                onClick={exportToExcel}
                variant="outlined"
                startIcon={<ExcelIcon />}
                color="success"
                disabled={!values.customerId || !values.origin || !values.destination}
              >
                Export Excel
              </Button>
              <Button
                onClick={() => handleSubmit(handleSave)}
                variant="contained"
                startIcon={<SaveIcon />}
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Saving...' : (selectedQuotation ? 'Update' : 'Create') + ' Quotation'}
              </Button>
            </Box>
          )}
        </DialogActions>

        <Snackbar
          open={snackbar.open}
          autoHideDuration={4000}
          onClose={() => setSnackbar({ ...snackbar, open: false })}
        >
          <Alert severity={snackbar.severity} onClose={() => setSnackbar({ ...snackbar, open: false })}>
            {snackbar.message}
          </Alert>
        </Snackbar>
      </Dialog>
    </Box>
  );
};

// Export OperationalCost component for use in App.js
export const OperationalCost = () => {
  return (
    <Box sx={{ p: 2 }}>
      <Typography variant="h6" color="textSecondary">
        Operational Cost Management - Please use the dedicated OperationalCost component
      </Typography>
    </Box>
  );
};

export default Quotation;