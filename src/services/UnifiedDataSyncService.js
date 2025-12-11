/**
 * Unified Data Sync Service
 * Merges functionality from dataSync.js, enhancedDataSync.js, and warehouseIntegrationService.js
 * Provides comprehensive data synchronization across all modules
 */

import notificationService from './notificationService';

// Module-specific storage keys
const STORAGE_KEYS = {
  // BLINK Module
  BLINK: {
    CUSTOMERS: 'blink_customers',
    VENDORS: 'blink_vendors',
    SALES_ORDERS: 'blink_sales_orders',
    INVOICES: 'blink_invoices',
    WAREHOUSE_DATA: 'blink_warehouse_data'
  },

  // BRIDGE Module
  BRIDGE: {
    CUSTOMERS: 'bridgeCustomers',
    SALES_ORDERS: 'bridge_sales_orders',
    WAREHOUSE_DATA: 'bridge_warehouse_data',
    ACCOUNTING_LEDGER: 'bridge_accounting_ledger',
    INVENTORY: 'bridgeUnifiedInventory',
    CUSTOMS_PORTAL: 'bridge_customs_portal',
    VENDORS: 'bridgeVendors'
  },

  // BIG Module
  BIG: {
    CUSTOMERS: 'big_customers',
    VENDORS: 'big_vendors',
    SALES_ORDERS: 'big_sales_orders',
    INVOICES: 'big_invoices',
    ACCOUNTING: 'big_accounting'
  },

  // Shared/Common
  SHARED: {
    INVOICES: 'bridgeInvoices',
    QUOTATIONS: 'quotations',
    OPERATIONAL_COSTS: 'operationalCosts',
    HS_CODES: 'hsCodes'
  }
};

// Safe localStorage operations
const safeStorage = {
  get: (key) => {
    try {
      const item = localStorage.getItem(key);
      return item ? JSON.parse(item) : null;
    } catch (error) {
      console.error(`Error getting ${key} from localStorage:`, error);
      return null;
    }
  },

  set: (key, value) => {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (error) {
      console.error(`Error setting ${key} in localStorage:`, error);
      return false;
    }
  },

  remove: (key) => {
    try {
      localStorage.removeItem(key);
      return true;
    } catch (error) {
      console.error(`Error removing ${key} from localStorage:`, error);
      return false;
    }
  }
};

class UnifiedDataSyncService {
  constructor() {
    this.syncInterval = 30000; // 30 seconds
    this.isSyncing = false;
    this.subscribers = [];
    this.apiBase = process.env.REACT_APP_API_BASE || 'http://localhost:4000/api';
  }

  // Initialize sync service
  initializeSync() {
    this.startPeriodicSync();
    this.setupEventListeners();
  }

  // Start periodic synchronization
  startPeriodicSync() {
    setInterval(() => {
      this.performSync();
    }, this.syncInterval);
  }

  // Setup event listeners for data changes
  setupEventListeners() {
    // Listen for various data changes
    this.subscribe('quotation_updated', (data) => {
      this.handleQuotationUpdate(data);
    });

    this.subscribe('invoice_updated', (data) => {
      this.handleInvoiceUpdate(data);
    });

    this.subscribe('operational_cost_updated', (data) => {
      this.handleOperationalCostUpdate(data);
    });
  }

  // Subscribe to sync updates
  subscribe(callback) {
    this.subscribers.push(callback);
  }

  // Unsubscribe from sync updates
  unsubscribe(callback) {
    this.subscribers = this.subscribers.filter(sub => sub !== callback);
  }

  // Notify all subscribers
  notify(type, data) {
    this.subscribers.forEach(callback => {
      try {
        callback(type, data);
      } catch (error) {
        console.error('Error notifying subscriber:', error);
      }
    });
  }

  // Perform comprehensive data synchronization
  async performSync() {
    if (this.isSyncing) return;

    this.isSyncing = true;
    try {
      await Promise.all([
        this.syncConsignments(),
        this.syncCosts(),
        this.syncInvoices(),
        this.syncQuotations(),
        this.syncModuleData()
      ]);
    } catch (error) {
      console.error('Error during comprehensive sync:', error);
      notificationService.showError('Data sync failed');
    } finally {
      this.isSyncing = false;
    }
  }

  // Module-specific data getters
  getBLINKData(type) {
    const key = STORAGE_KEYS.BLINK[type.toUpperCase().replace(/S$/, '') + 'S'] ||
                STORAGE_KEYS.BLINK[type.toUpperCase() + '_DATA'];
    return safeStorage.get(key) || [];
  }

  getBRIDGEData(type) {
    const key = STORAGE_KEYS.BRIDGE[type.toUpperCase().replace(/S$/, '') + 'S'] ||
                STORAGE_KEYS.BRIDGE[type.toUpperCase() + '_DATA'];
    return safeStorage.get(key) || [];
  }

  getBIGData(type) {
    const key = STORAGE_KEYS.BIG[type.toUpperCase().replace(/S$/, '') + 'S'];
    return safeStorage.get(key) || [];
  }

  getSharedData(type) {
    const key = STORAGE_KEYS.SHARED[type.toUpperCase().replace(/S$/, '') + 'S'];
    return safeStorage.get(key) || [];
  }

  // Module-specific data setters
  setBLINKData(type, data) {
    const key = STORAGE_KEYS.BLINK[type.toUpperCase().replace(/S$/, '') + 'S'] ||
                STORAGE_KEYS.BLINK[type.toUpperCase() + '_DATA'];
    return safeStorage.set(key, data);
  }

  setBRIDGEData(type, data) {
    const key = STORAGE_KEYS.BRIDGE[type.toUpperCase().replace(/S$/, '') + 'S'] ||
                STORAGE_KEYS.BRIDGE[type.toUpperCase() + '_DATA'];
    return safeStorage.set(key, data);
  }

  setBIGData(type, data) {
    const key = STORAGE_KEYS.BIG[type.toUpperCase().replace(/S$/, '') + 'S'];
    return safeStorage.set(key, data);
  }

  setSharedData(type, data) {
    const key = STORAGE_KEYS.SHARED[type.toUpperCase().replace(/S$/, '') + 'S'];
    return safeStorage.set(key, data);
  }

  // Generic data getter/setter
  getData(key) {
    return safeStorage.get(key);
  }

  setData(key, data) {
    return safeStorage.set(key, data);
  }

  // Sync consignments with master quotations
  async syncConsignments() {
    try {
      const quotations = this.getSharedData('quotations') || [];
      const consignments = this.getData('consignments') || [];

      // Update consignment references to master quotations
      for (let consignment of consignments) {
        const relatedQuotation = quotations.find(q =>
          q.id === consignment.masterQuotationId
        );

        if (relatedQuotation) {
          consignment.quotationReference = relatedQuotation;
          consignment.quotationAmount = relatedQuotation.totalAmount;
          consignment.syncStatus = 'synced';
        } else {
          consignment.syncStatus = 'missing_quotation';
        }
      }

      this.setData('consignments', consignments);
      this.notify('consignments_synced', consignments);
    } catch (error) {
      console.error('Error syncing consignments:', error);
    }
  }

  // Sync cost tracking with operational costs
  async syncCosts() {
    try {
      const operationalCosts = this.getSharedData('operationalCosts') || [];
      const costTracking = this.getData('warehouseCostTracking') || [];

      // Update cost tracking with operational cost data
      for (let cost of costTracking) {
        const relatedCosts = operationalCosts.filter(cost =>
          cost.relatedConsignmentId === cost.consignmentId
        );

        if (relatedCosts.length > 0) {
          cost.operationalCosts = relatedCosts;
          cost.lastSyncTime = new Date().toISOString();
          cost.syncStatus = 'synced';
        }
      }

      this.setData('warehouseCostTracking', costTracking);
      this.notify('costs_synced', costTracking);
    } catch (error) {
      console.error('Error syncing costs:', error);
    }
  }

  // Sync invoices across modules
  async syncInvoices() {
    try {
      const systemInvoices = this.getSharedData('invoices') || [];
      const warehouseInvoices = this.getData('warehouseInvoices') || [];

      // Auto-sync warehouse invoices with system invoices
      for (let whInvoice of warehouseInvoices) {
        const systemInvoice = systemInvoices.find(inv =>
          inv.referenceId === whInvoice.id || inv.relatedConsignmentId === whInvoice.consignmentId
        );

        if (systemInvoice) {
          whInvoice.systemInvoiceId = systemInvoice.id;
          whInvoice.systemInvoiceStatus = systemInvoice.status;
          whInvoice.lastSyncTime = new Date().toISOString();
          whInvoice.syncStatus = 'synced';

          // Update if amounts differ
          if (Math.abs(whInvoice.totalAmount - systemInvoice.totalAmount) > 0.01) {
            whInvoice.totalAmount = systemInvoice.totalAmount;
            whInvoice.varianceAmount = systemInvoice.totalAmount - whInvoice.originalAmount;
            whInvoice.variancePercent = (whInvoice.varianceAmount / whInvoice.originalAmount) * 100;
            whInvoice.needsReview = true;
          }
        } else {
          whInvoice.syncStatus = 'missing_system_invoice';
        }
      }

      this.setData('warehouseInvoices', warehouseInvoices);
      this.notify('invoices_synced', warehouseInvoices);
    } catch (error) {
      console.error('Error syncing invoices:', error);
    }
  }

  // Sync quotations across modules
  async syncQuotations() {
    try {
      const systemQuotations = this.getSharedData('quotations') || [];
      const warehouseQuotations = this.getData('warehouseQuotations') || [];

      // Update warehouse quotations with system quotation data
      for (let whQuote of warehouseQuotations) {
        const systemQuote = systemQuotations.find(quote =>
          quote.id === whQuote.systemQuotationId
        );

        if (systemQuote) {
          whQuote.status = systemQuote.status;
          whQuote.validUntil = systemQuote.validUntil;
          whQuote.lastSyncTime = new Date().toISOString();
          whQuote.syncStatus = 'synced';
        } else {
          whQuote.syncStatus = 'missing_system_quotation';
        }
      }

      this.setData('warehouseQuotations', warehouseQuotations);
      this.notify('quotations_synced', warehouseQuotations);
    } catch (error) {
      console.error('Error syncing quotations:', error);
    }
  }

  // Sync module-specific data
  async syncModuleData() {
    try {
      // Sync BRIDGE module data
      await this.syncBRIDGEData();

      // Sync BLINK module data
      await this.syncBLINKData();

      // Sync BIG module data
      await this.syncBIGData();
    } catch (error) {
      console.error('Error syncing module data:', error);
    }
  }

  async syncBRIDGEData() {
    // Ensure BRIDGE data consistency
    const customers = this.getBRIDGEData('customers');
    const salesOrders = this.getBRIDGEData('salesOrders');

    // Cross-reference validation
    salesOrders.forEach(order => {
      const customer = customers.find(c => c.id === order.customerId);
      if (customer) {
        order.customerName = customer.companyName;
      }
    });

    this.setBRIDGEData('salesOrders', salesOrders);
  }

  async syncBLINKData() {
    // BLINK-specific sync logic
    const salesOrders = this.getBLINKData('salesOrders');
    const invoices = this.getBLINKData('invoices');

    // Ensure invoice references are valid
    invoices.forEach(invoice => {
      const order = salesOrders.find(o => o.id === invoice.salesOrderId);
      if (order) {
        invoice.customerName = order.customerName;
      }
    });

    this.setBLINKData('invoices', invoices);
  }

  async syncBIGData() {
    // BIG-specific sync logic
    const salesOrders = this.getBIGData('salesOrders');
    const invoices = this.getBIGData('invoices');

    // Similar cross-referencing as BLINK
    invoices.forEach(invoice => {
      const order = salesOrders.find(o => o.id === invoice.salesOrderId);
      if (order) {
        invoice.customerName = order.customerName;
      }
    });

    this.setBIGData('invoices', invoices);
  }

  // Event handlers
  handleQuotationUpdate(data) {
    this.notify('quotation_updated', data);
    this.performSync();
  }

  handleInvoiceUpdate(data) {
    this.notify('invoice_updated', data);
    this.performSync();
  }

  handleOperationalCostUpdate(data) {
    this.notify('operational_cost_updated', data);
    this.performSync();
  }

  // CRUD operations for shared data
  async createCustomer(customerData) {
    const customers = this.getBRIDGEData('customers');
    const newCustomer = {
      ...customerData,
      id: `CUST-${String(customers.length + 1).padStart(3, '0')}`,
      customerId: `BRIC${new Date().getFullYear().toString().slice(-2)}${String(customers.length + 1).padStart(6, '0')}`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    customers.push(newCustomer);
    this.setBRIDGEData('customers', customers);
    return newCustomer;
  }

  async updateCustomer(id, customerData) {
    const customers = this.getBRIDGEData('customers');
    const index = customers.findIndex(c => c.id === id);
    if (index !== -1) {
      customers[index] = {
        ...customers[index],
        ...customerData,
        updatedAt: new Date().toISOString()
      };
      this.setBRIDGEData('customers', customers);
      return customers[index];
    }
    return null;
  }

  async deleteCustomer(id) {
    const customers = this.getBRIDGEData('customers');
    const filteredCustomers = customers.filter(c => c.id !== id);
    this.setBRIDGEData('customers', filteredCustomers);
    return true;
  }

  // Invoice operations
  async createInvoice(invoiceData) {
    const invoices = this.getSharedData('invoices');
    const newInvoice = {
      id: Date.now().toString(),
      invoiceNumber: `INV-${Date.now()}`,
      ...invoiceData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      status: 'draft'
    };

    invoices.push(newInvoice);
    this.setSharedData('invoices', invoices);
    return newInvoice;
  }

  async updateInvoice(id, invoiceData) {
    const invoices = this.getSharedData('invoices');
    const index = invoices.findIndex(inv => inv.id === id);
    if (index !== -1) {
      invoices[index] = {
        ...invoices[index],
        ...invoiceData,
        updatedAt: new Date().toISOString()
      };
      this.setSharedData('invoices', invoices);
      return invoices[index];
    }
    return null;
  }

  async deleteInvoice(id) {
    const invoices = this.getSharedData('invoices');
    const filteredInvoices = invoices.filter(inv => inv.id !== id);
    this.setSharedData('invoices', filteredInvoices);
    return true;
  }

  // Generate sample data for modules
  generateSampleData(module, count = 3) {
    const sampleCustomers = [
      'PT. Maju Jaya Corp',
      'CV. Sukses Mandiri',
      'PT. Nusantara Logistik',
      'CV. Prima Express',
      'PT. Global Freight'
    ];

    let salesOrders = [];
    let invoices = [];

    for (let i = 0; i < count; i++) {
      const customerName = sampleCustomers[i % sampleCustomers.length];
      const salesOrder = this.createSalesOrderTemplate(module, customerName, i);
      const invoice = this.createInvoiceTemplate(module, salesOrder, i);

      salesOrders.push(salesOrder);
      invoices.push(invoice);
    }

    return { salesOrders, invoices };
  }

  createSalesOrderTemplate(module, customerName, index = 0) {
    const baseData = {
      customerName: customerName,
      orderValue: 2500000 + (index * 300000),
      status: index === 0 ? 'Confirmed' : index === 1 ? 'Processing' : 'Pending',
      date: new Date().toISOString().split('T')[0],
      priority: index === 0 ? 'High' : 'Normal',
      module: module,
      createdAt: new Date().toISOString()
    };

    switch (module) {
      case 'BRIDGE':
        return {
          ...baseData,
          id: `BRIDGE-SO-${Date.now()}-${index}`,
          salesOrderNumber: `BRIDGE-${new Date().getFullYear().toString().slice(-2)}${String(index + 1).padStart(4, '0')}`,
          sellingPrice: 3000000 + (index * 400000),
          consignmentFees: {
            baseFreight: 0,
            documentation: 0,
            handling: 0,
            insurance: 0,
            customsClearance: 0,
            warehousing: 0,
            delivery: 0,
            fuelSurcharge: 0,
            securityFee: 0,
            equipmentFee: 0,
            temperatureControlled: 0,
            hazardousCargo: 0,
            expressService: 0,
            subtotal: 0,
            taxRate: 11,
            taxAmount: 0,
            total: 0
          }
        };
      case 'BIG':
        return {
          ...baseData,
          id: `BIG-SO-${Date.now()}-${index}`,
          orderNumber: `BIG-${new Date().getFullYear().toString().slice(-2)}${String(index + 1).padStart(4, '0')}`,
          orderValue: 2000000 + (index * 250000)
        };
      default: // BLINK
        return {
          ...baseData,
          id: `BLINK-SO-${Date.now()}-${index}`,
          orderNumber: `BLINK-${new Date().getFullYear().toString().slice(-2)}${String(index + 1).padStart(4, '0')}`
        };
    }
  }

  createInvoiceTemplate(module, salesOrder, index = 0) {
    return {
      id: `${module}-INV-${Date.now()}-${index}`,
      invoiceNumber: `${module}-INV-${new Date().getFullYear().toString().slice(-2)}${String(index + 1).padStart(4, '0')}`,
      customerName: salesOrder.customerName,
      amount: salesOrder.orderValue || salesOrder.sellingPrice,
      status: index === 0 ? 'Paid' : 'Pending',
      dueDate: new Date(Date.now() + ((index + 1) * 15 * 24 * 60 * 60 * 1000)).toISOString().split('T')[0],
      salesOrderId: salesOrder.id,
      module: module,
      createdAt: new Date().toISOString()
    };
  }

  // Initialize module data
  initializeModuleData(module) {
    const { salesOrders, invoices } = this.generateSampleData(module, 5);

    switch (module) {
      case 'BLINK':
        this.setBLINKData('salesOrders', salesOrders);
        this.setBLINKData('invoices', invoices);
        break;
      case 'BRIDGE':
        this.setBRIDGEData('salesOrders', salesOrders);
        break;
      case 'BIG':
        this.setBIGData('salesOrders', salesOrders);
        this.setBIGData('invoices', invoices);
        break;
    }
  }

  // Get module statistics
  getModuleStats(module) {
    const salesOrders = this[`get${module}Data`]('salesOrders');
    const invoices = this[`get${module}Data`]('invoices');

    return {
      totalSalesOrders: salesOrders.length,
      totalInvoices: invoices.length,
      confirmedOrders: salesOrders.filter(so => so.status === 'Confirmed').length,
      paidInvoices: invoices.filter(inv => inv.status === 'Paid').length,
      totalRevenue: invoices
        .filter(inv => inv.status === 'Paid')
        .reduce((sum, inv) => sum + (inv.amount || 0), 0),
      pendingRevenue: invoices
        .filter(inv => inv.status === 'Pending' || inv.status === 'Sent')
        .reduce((sum, inv) => sum + (inv.amount || 0), 0)
    };
  }

  // Clear all data for a specific module
  clearModuleData(module) {
    const keys = STORAGE_KEYS[module];
    if (!keys) return false;

    Object.values(keys).forEach(key => {
      safeStorage.remove(key);
    });

    return true;
  }

  // Comprehensive data clearing
  clearAllInventoryData() {
    try {
      console.log('🗑️ Starting comprehensive inventory data clearing...');

      // Clear all inventory-related localStorage keys
      const inventoryKeys = [
        'bridgeInventoryData',
        'bridgeInventory',
        'bridgeUnifiedInventory',
        'bridge_inventory_update',
        'bridgeMutations',
        'bridgePendingSync',
        'bridge_inventory_data_cache',
        'bridgeCustomers',
        'bridgeVendorData',
        'bridgePICList'
      ];

      let clearedKeys = 0;
      inventoryKeys.forEach(key => {
        const currentValue = localStorage.getItem(key);
        if (currentValue) {
          console.log(`🗑️ Clearing localStorage key: ${key}`);
          localStorage.removeItem(key);
          clearedKeys++;
        }
      });

      console.log(`✅ Cleared ${clearedKeys} localStorage keys`);
      return true;
    } catch (error) {
      console.error('❌ Error clearing inventory data:', error);
      return false;
    }
  }

  // Export data for backup
  exportModuleData(module) {
    const data = {};
    const keys = STORAGE_KEYS[module];

    if (keys) {
      Object.entries(keys).forEach(([type, key]) => {
        data[type] = safeStorage.get(key);
      });
    }

    return data;
  }

  // Import data for restore
  importModuleData(module, data) {
    const keys = STORAGE_KEYS[module];

    if (keys) {
      Object.entries(keys).forEach(([type, key]) => {
        if (data[type]) {
          safeStorage.set(key, data[type]);
        }
      });
    }

    return true;
  }

  // Cleanup
  destroy() {
    this.subscribers = [];
  }
}

// Create singleton instance
const unifiedDataSyncService = new UnifiedDataSyncService();

export default unifiedDataSyncService;