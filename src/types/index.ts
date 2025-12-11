/**
 * Comprehensive TypeScript type definitions for Indonesian E-commerce Order Management System
 * Ensures type safety and prevents runtime errors
 */

// Base Entity Types
export interface BaseEntity {
  id: string;
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
  updatedBy?: string;
  version?: number;
}

// Customer Management Types
export interface Customer extends BaseEntity {
  customerId: string;
  companyName: string;
  legalName?: string;
  contactPerson: string;
  secondaryContact?: string;
  email: string;
  secondaryEmail?: string;
  phone: string;
  mobile?: string;
  fax?: string;
  website?: string;
  
  // Address Information
  businessAddress: string;
  shippingAddress?: string;
  warehouseAddress?: string;
  city: string;
  state?: string;
  country: string;
  postalCode?: string;
  timeZone: string;
  
  // Business Details
  industry: string;
  businessType: string;
  taxId?: string;
  businessRegistration?: string;
  yearEstablished?: string;
  employeeCount?: string;
  annualRevenue?: string;
  
  // Financial Information
  paymentTerms: string;
  paymentMethod?: string;
  currencyPreference: string;
  creditRating: 'A+' | 'A' | 'B+' | 'B' | 'C';
  outstandingBalance: number;
  paymentHistory: 'Excellent' | 'Good' | 'Fair' | 'Poor';
  
  // Freight Forwarding Specific
  preferredServices: string[];
  regularRoutes: string[];
  commodityTypes: string[];
  volumeInfo?: string;
  customsBrokerPreference?: string;
  insuranceRequirements?: string;
  temperatureRequirements?: string;
  
  // Documentation
  requiredDocuments: string[];
  customsDocumentation?: string;
  complianceRequirements?: string;
  importExportLicenses?: string;
  
  // Status and Preferences
  status: 'Active' | 'Inactive' | 'Suspended' | 'Pending' | 'VIP';
  preferredCustomer: boolean;
  notes?: string;
}

// Quotation Types
export interface QuotationItem {
  id: string;
  itemName: string;
  sku?: string;
  description?: string;
  commodityType?: string;
  hsCode?: string;
  countryOfOrigin?: string;
  quantity: number;
  unitOfMeasure: string;
  grossWeight?: number;
  netWeight?: number;
  dimensions?: string;
  cbm?: number;
  unitPrice: number;
  total: number;
}

export interface QuotationService {
  id: string;
  serviceName: string;
  quantity: number;
  unitOfMeasure: string;
  unitPrice: number;
  total: number;
}

export interface QuotationEvent {
  name: string;
  type: 'exhibition' | 'conference' | 'trade_show' | 'other';
  startDate: string;
  endDate: string;
  venue: string;
  city: string;
  country: string;
  internationalStatus: 'domestic' | 'international';
}

export interface QuotationShipment {
  referenceNumber?: string;
  importExportStatus: 'domestic' | 'import' | 'export';
  awb?: string;
  bl?: string;
  customsDocType: 'BC23' | 'BC25' | 'BC27' | 'BC30';
  hsCode?: string;
  countryOfOrigin?: string;
  estimatedArrival?: string;
  transportMode: 'air' | 'sea' | 'land';
  carrier?: string;
  incoterms: 'EXW' | 'FCA' | 'CPT' | 'CIP' | 'DAP' | 'DPU' | 'DDP' | 'FAS' | 'FOB' | 'CFR' | 'CIF';
}

export interface QuotationWarehouse {
  storageStartDate?: string;
  storageEndDate?: string;
  totalStorageDays?: number;
  storageType: 'normal' | 'climate-control' | 'cold_storage' | 'hazardous';
  areaNeeded?: number;
  specialRequirements: string[];
}

export interface QuotationCosts {
  goodsSubtotal: number;
  servicesSubtotal: number;
  subtotalBeforeTax: number;
  taxPercent: number;
  taxAmount: number;
  total: number;
}

export interface QuotationTerms {
  paymentTerms: string;
  depositPercent: number;
  deliveryTerms?: string;
}

export interface Quotation extends BaseEntity {
  quotationNumber: string;
  quotationDate: string;
  validUntil?: string;
  customer: Customer;
  event: QuotationEvent;
  shipment: QuotationShipment;
  warehouse: QuotationWarehouse;
  items: QuotationItem[];
  services: QuotationService[];
  costs: QuotationCosts;
  terms: QuotationTerms;
  notes?: string;
  status: 'draft' | 'pending' | 'approved' | 'rejected' | 'expired';
  quotationType: 'standard' | 'event_warehouse' | 'customs_clearance' | 'logistics';
  approvedAt?: string;
  rejectedAt?: string;
  approvedBy?: string;
  rejectedBy?: string;
}

// Sales Order Types
export interface SalesOrderItem {
  sku: string;
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface SalesOrder extends BaseEntity {
  id: string;
  salesOrderNumber: string;
  quotationId?: string;
  quotationNumber?: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  customer?: Customer;
  items: SalesOrderItem[];
  subtotal: number;
  tax: number;
  total: number;
  deliveryDate?: string;
  status: 'pending_confirmation' | 'confirmed' | 'fulfilling' | 'shipped' | 'delivered' | 'cancelled';
  confirmedAt?: string;
  confirmedBy?: string;
  fulfilledAt?: string;
  shippedAt?: string;
  deliveredAt?: string;
}

// Invoice Types
export interface InvoiceItem {
  id?: string;
  description: string;
  quantity: number;
  unitPrice: number;
  total: number;
}

export interface Invoice extends BaseEntity {
  id: string;
  invoiceNumber: string;
  salesOrderId?: string;
  quotationId?: string;
  invoiceDate: string;
  dueDate: string;
  customer: {
    name: string;
    email: string;
    phone: string;
    address?: string;
  };
  items: InvoiceItem[];
  subtotal: number;
  taxPercent: number;
  taxAmount: number;
  total: number;
  notes?: string;
  status: 'draft' | 'sent' | 'paid' | 'overdue' | 'cancelled';
  sentAt?: string;
  paidAt?: string;
  paymentMethod?: string;
  paymentReference?: string;
}

// Inventory Types
export interface InventoryItem extends BaseEntity {
  sku: string;
  itemName: string;
  description?: string;
  category: string;
  quantity: number;
  reservedQuantity: number;
  availableQuantity: number;
  unitOfMeasure: string;
  unitPrice: number;
  totalValue: number;
  location?: string;
  supplier?: string;
  lastRestocked?: string;
  minimumStock: number;
  maximumStock: number;
  status: 'active' | 'inactive' | 'discontinued';
}

// User and Authentication Types
export interface User extends BaseEntity {
  userId: string;
  username: string;
  email: string;
  firstName: string;
  lastName: string;
  role: 'admin' | 'manager' | 'sales' | 'customer_service' | 'viewer';
  department: string;
  permissions: string[];
  isActive: boolean;
  lastLogin?: string;
}

// API Response Types
export interface ApiResponse<T> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: string[];
  timestamp: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
  message?: string;
  timestamp: string;
}

// Error Types
export interface AppError {
  code: string;
  message: string;
  details?: string;
  field?: string;
  timestamp: string;
}

// Form Types
export interface FormField {
  name: string;
  label: string;
  type: 'text' | 'email' | 'number' | 'date' | 'select' | 'textarea' | 'checkbox';
  required: boolean;
  value?: any;
  options?: { value: string; label: string }[];
  validation?: {
    min?: number;
    max?: number;
    pattern?: string;
    custom?: (value: any) => string | null;
  };
}

// Notification Types
export interface Notification {
  id: string;
  type: 'success' | 'error' | 'warning' | 'info';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  persistent?: boolean;
  action?: {
    label: string;
    handler: () => void;
  };
}

// Real-time Data Sync Types
export interface DataSyncEvent {
  id: string;
  entity: 'customer' | 'quotation' | 'sales_order' | 'invoice' | 'inventory';
  action: 'create' | 'update' | 'delete' | 'sync';
  entityId: string;
  data: any;
  timestamp: string;
  userId?: string;
  source: 'web' | 'mobile' | 'api';
}

export interface SyncStatus {
  entity: string;
  lastSync: string;
  status: 'synced' | 'pending' | 'error';
  pendingChanges: number;
  lastError?: string;
}

// Dashboard and Analytics Types
export interface DashboardStats {
  totalCustomers: number;
  totalQuotations: number;
  totalSalesOrders: number;
  totalInvoices: number;
  totalRevenue: number;
  pendingQuotations: number;
  pendingOrders: number;
  overdueInvoices: number;
  conversionRate: number;
  averageOrderValue: number;
}

// All types are already exported above