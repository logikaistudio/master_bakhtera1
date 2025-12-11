/**
 * Customs Portal - Warehouse - Inventory Correspondence Service
 *
 * Ensures seamless data flow and monitoring between:
 * 1. Customs Portal (Laporan Pemasukan Barang)
 * 2. Warehouse Management
 * 3. Inventory Management
 *
 * Features:
 * - Real-time data synchronization across all systems
 * - Automatic data correspondence and validation
 * - Comprehensive monitoring and tracking
 * - Data consistency checks
 * - Unified reporting across systems
 */

import dataSyncService from './dataSync';
import warehouseInventoryAutoTrigger from './warehouseInventoryAutoTrigger';
import notificationService from './notificationService';

const CORRESPONDENCE_CONFIG_KEY = 'customsWarehouseInventoryCorrespondenceConfig';
const CORRESPONDENCE_HISTORY_KEY = 'customsWarehouseInventoryCorrespondenceHistory';

// Default configuration
const DEFAULT_CONFIG = {
  enabled: true,
  autoSyncEnabled: true,
  realTimeUpdates: true,
  dataValidationEnabled: true,
  crossSystemNotifications: true,
  autoCreateMissingRecords: true,
  syncDirections: {
    warehouseToInventory: true,
    warehouseToCustoms: true,
    inventoryToCustoms: true,
    customsToWarehouse: false, // Customs is typically read-only
    customsToInventory: false  // Customs is typically read-only
  },
  dataMapping: {
    // Customs Portal field mappings
    customsFields: {
      doc_type: 'jenisDokumenPabean',
      doc_number: 'noPabean',
      doc_date: 'tanggalDokumen',
      receipt_number: 'awb',
      receipt_date: 'tanggal_status',
      sender_name: 'shipper',
      item_code: 'kode_barang',
      item_name: 'nama_barang',
      qty: 'jumlah_masuk',
      unit: 'satuan',
      value_amount: 'nilai',
      value_currency: 'kurs'
    },
    // Warehouse field mappings
    warehouseFields: {
      id: 'warehouseId',
      awbNumber: 'awb',
      blNumber: 'bl',
      shipper: 'shipper',
      namaBarang: 'nama_barang',
      quantity: 'quantity',
      dimensi: 'dimensi',
      berat: 'berat',
      status: 'status',
      tanggalMasuk: 'tanggalMasuk',
      lokasi: 'lokasi'
    },
    // Inventory field mappings
    inventoryFields: {
      id: 'inventoryId',
      no_dokumen: 'no_dokumen',
      awb: 'awb',
      bl: 'bl',
      kode_barang: 'kode_barang',
      nama_barang: 'nama_barang',
      jumlah_masuk: 'jumlah_masuk',
      dimensi: 'dimensi',
      berat: 'berat',
      status_barang: 'status_barang',
      tanggal_status: 'tanggal_status'
    }
  }
};

// Correspondence history entry
class CorrespondenceEntry {
  constructor(sourceSystem, targetSystem, sourceId, targetId, action, timestamp, success, data = null, error = null) {
    this.id = `CORR-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    this.sourceSystem = sourceSystem; // 'warehouse', 'inventory', 'customs'
    this.targetSystem = targetSystem; // 'warehouse', 'inventory', 'customs'
    this.sourceId = sourceId;
    this.targetId = targetId;
    this.action = action; // 'create', 'update', 'sync', 'validate'
    this.timestamp = timestamp;
    this.success = success;
    this.data = data;
    this.error = error;
    this.processingTime = 0;
  }
}

class CustomsWarehouseInventoryCorrespondence {
  constructor() {
    this.config = this.loadConfig();
    this.activeOperations = new Set();
    this.listeners = [];
    this.initialized = false;
  }

  /**
   * Initialize the correspondence service
   */
  initialize() {
    if (this.initialized) return;

    console.log('🚀 Initializing Customs-Warehouse-Inventory Correspondence Service');

    // Set up real-time listeners
    this.setupRealTimeListeners();

    // Perform initial data validation
    this.performInitialValidation();

    this.initialized = true;
    console.log('✅ Correspondence service initialized');
  }

  /**
   * Load configuration
   */
  loadConfig() {
    try {
      const saved = localStorage.getItem(CORRESPONDENCE_CONFIG_KEY);
      if (saved) {
        return { ...DEFAULT_CONFIG, ...JSON.parse(saved) };
      }
    } catch (error) {
      console.warn('Failed to load correspondence config:', error);
    }
    return { ...DEFAULT_CONFIG };
  }

  /**
   * Save configuration
   */
  saveConfig(newConfig) {
    try {
      this.config = { ...this.config, ...newConfig };
      localStorage.setItem(CORRESPONDENCE_CONFIG_KEY, JSON.stringify(this.config));
      return true;
    } catch (error) {
      console.error('Failed to save correspondence config:', error);
      return false;
    }
  }

  /**
   * Get current configuration
   */
  getConfig() {
    return { ...this.config };
  }

  /**
   * Set up real-time listeners for cross-system updates
   */
  setupRealTimeListeners() {
    if (!this.config.realTimeUpdates) return;

    // Listen for warehouse updates
    window.addEventListener('warehouseUpdate', (event) => {
      this.handleWarehouseUpdate(event.detail);
    });

    // Listen for inventory updates
    window.addEventListener('inventoryUpdate', (event) => {
      this.handleInventoryUpdate(event.detail);
    });

    // Listen for warehouse-inventory sync events
    window.addEventListener('warehouseInventorySync', (event) => {
      this.handleWarehouseInventorySync(event.detail);
    });

    // Listen for storage changes
    window.addEventListener('storage', (event) => {
      this.handleStorageChange(event);
    });

    console.log('📡 Real-time listeners established');
  }

  /**
   * Handle warehouse updates
   */
  async handleWarehouseUpdate(detail) {
    if (!this.config.autoSyncEnabled) return;

    console.log('🏭 Warehouse update detected:', detail);

    try {
      const warehouseData = await this.getWarehouseDataById(detail.itemId || detail.id);

      if (!warehouseData) {
        console.warn('Warehouse data not found for update:', detail);
        return;
      }

      // Sync to inventory if enabled
      if (this.config.syncDirections.warehouseToInventory) {
        await this.syncWarehouseToInventory(warehouseData);
      }

      // Sync to customs if enabled
      if (this.config.syncDirections.warehouseToCustoms) {
        await this.syncWarehouseToCustoms(warehouseData);
      }

      // Validate data consistency
      if (this.config.dataValidationEnabled) {
        await this.validateDataConsistency(warehouseData.id, 'warehouse');
      }

    } catch (error) {
      console.error('Error handling warehouse update:', error);
      this.recordCorrespondence('warehouse', 'error', detail.itemId, null, 'update', false, null, error.message);
    }
  }

  /**
   * Handle inventory updates
   */
  async handleInventoryUpdate(detail) {
    if (!this.config.autoSyncEnabled) return;

    console.log('📦 Inventory update detected:', detail);

    try {
      const inventoryData = await this.getInventoryDataById(detail.itemId || detail.id);

      if (!inventoryData) {
        console.warn('Inventory data not found for update:', detail);
        return;
      }

      // Sync to customs if enabled
      if (this.config.syncDirections.inventoryToCustoms) {
        await this.syncInventoryToCustoms(inventoryData);
      }

      // Validate data consistency
      if (this.config.dataValidationEnabled) {
        await this.validateDataConsistency(inventoryData.id, 'inventory');
      }

    } catch (error) {
      console.error('Error handling inventory update:', error);
      this.recordCorrespondence('inventory', 'error', detail.itemId, null, 'update', false, null, error.message);
    }
  }

  /**
   * Handle warehouse-inventory sync events
   */
  async handleWarehouseInventorySync(detail) {
    console.log('🔄 Warehouse-Inventory sync detected:', detail);

    // Ensure customs data is updated when warehouse-inventory sync occurs
    if (this.config.syncDirections.warehouseToCustoms) {
      try {
        const warehouseData = await this.getWarehouseDataById(detail.warehouseId);
        if (warehouseData) {
          await this.syncWarehouseToCustoms(warehouseData);
        }
      } catch (error) {
        console.error('Error syncing warehouse to customs after warehouse-inventory sync:', error);
      }
    }
  }

  /**
   * Handle storage changes
   */
  handleStorageChange(event) {
    const relevantKeys = ['warehouseData', 'bridgeInventoryData', 'bridgeInventory'];

    if (relevantKeys.includes(event.key)) {
      console.log('💾 Storage change detected for:', event.key);

      // Trigger validation after a short delay to allow data to settle
      setTimeout(() => {
        this.performDataValidation();
      }, 500);
    }
  }

  /**
   * Sync warehouse data to inventory
   */
  async syncWarehouseToInventory(warehouseData) {
    if (this.activeOperations.has(`warehouse-inventory-${warehouseData.id}`)) {
      return; // Already processing
    }

    this.activeOperations.add(`warehouse-inventory-${warehouseData.id}`);

    try {
      console.log('🔄 Syncing warehouse to inventory:', warehouseData.id);

      const result = await warehouseInventoryAutoTrigger.handleWarehouseStatusChange(warehouseData, warehouseData.status);

      this.recordCorrespondence('warehouse', 'inventory', warehouseData.id, result.inventoryId, 'sync',
        true, { action: result.action, status: warehouseData.status });

      if (this.config.crossSystemNotifications && result.success) {
        notificationService.showSuccess(`Warehouse ${warehouseData.id} synced to inventory`);
      }

    } catch (error) {
      console.error('Warehouse to inventory sync failed:', error);
      this.recordCorrespondence('warehouse', 'inventory', warehouseData.id, null, 'sync',
        false, null, error.message);
    } finally {
      this.activeOperations.delete(`warehouse-inventory-${warehouseData.id}`);
    }
  }

  /**
   * Sync warehouse data to customs portal
   */
  async syncWarehouseToCustoms(warehouseData) {
    if (this.activeOperations.has(`warehouse-customs-${warehouseData.id}`)) {
      return; // Already processing
    }

    this.activeOperations.add(`warehouse-customs-${warehouseData.id}`);

    try {
      console.log('🔄 Syncing warehouse to customs:', warehouseData.id);

      // For customs portal, we mainly ensure the data is available for reporting
      // The InboundReport component will automatically pick up warehouse data
      // We just need to ensure data consistency and trigger updates

      // Validate that customs-relevant fields are present
      const customsData = this.mapWarehouseToCustoms(warehouseData);

      // Trigger customs portal refresh
      window.dispatchEvent(new CustomEvent('customsDataUpdate', {
        detail: {
          type: 'warehouse_sync',
          warehouseId: warehouseData.id,
          customsData: customsData,
          timestamp: new Date().toISOString()
        }
      }));

      this.recordCorrespondence('warehouse', 'customs', warehouseData.id, null, 'sync', true, customsData);

    } catch (error) {
      console.error('Warehouse to customs sync failed:', error);
      this.recordCorrespondence('warehouse', 'customs', warehouseData.id, null, 'sync', false, null, error.message);
    } finally {
      this.activeOperations.delete(`warehouse-customs-${warehouseData.id}`);
    }
  }

  /**
   * Sync inventory data to customs portal
   */
  async syncInventoryToCustoms(inventoryData) {
    if (this.activeOperations.has(`inventory-customs-${inventoryData.id}`)) {
      return; // Already processing
    }

    this.activeOperations.add(`inventory-customs-${inventoryData.id}`);

    try {
      console.log('🔄 Syncing inventory to customs:', inventoryData.id);

      // For customs portal, inventory data is used for reporting
      // The InboundReport component will automatically pick up inventory data

      // Trigger customs portal refresh
      window.dispatchEvent(new CustomEvent('customsDataUpdate', {
        detail: {
          type: 'inventory_sync',
          inventoryId: inventoryData.id,
          customsData: inventoryData,
          timestamp: new Date().toISOString()
        }
      }));

      this.recordCorrespondence('inventory', 'customs', inventoryData.id, null, 'sync', true, inventoryData);

    } catch (error) {
      console.error('Inventory to customs sync failed:', error);
      this.recordCorrespondence('inventory', 'customs', inventoryData.id, null, 'sync', false, null, error.message);
    } finally {
      this.activeOperations.delete(`inventory-customs-${inventoryData.id}`);
    }
  }

  /**
   * Map warehouse data to customs format
   */
  mapWarehouseToCustoms(warehouseData) {
    return {
      doc_type: warehouseData.asalBC || 'BRIDGE',
      doc_number: warehouseData.noPabean || warehouseData.id,
      doc_date: warehouseData.tanggalMasuk,
      receipt_number: warehouseData.awbNumber || warehouseData.blNumber,
      receipt_date: warehouseData.tanggalMasuk,
      sender_name: warehouseData.shipper,
      item_code: this.extractHSCode(warehouseData.keterangan),
      item_name: warehouseData.namaBarang || warehouseData.keterangan,
      qty: warehouseData.quantity?.masuk || warehouseData.berat?.masuk || 1,
      unit: warehouseData.satuan || 'PCS',
      value_amount: warehouseData.nilai || 0,
      value_currency: warehouseData.kurs || 'IDR',
      source: 'warehouse'
    };
  }

  /**
   * Extract HS code from text
   */
  extractHSCode(text) {
    if (!text) return '';
    const hsMatch = text.match(/HS:\s*([\d\.]+)/i);
    return hsMatch ? hsMatch[1] : '';
  }

  /**
   * Get warehouse data by ID
   */
  async getWarehouseDataById(id) {
    try {
      const warehouseData = localStorage.getItem('warehouseData');
      if (warehouseData) {
        const parsed = JSON.parse(warehouseData);
        const consignments = parsed.consignments || [];
        return consignments.find(c => c.id === id);
      }
    } catch (error) {
      console.error('Error getting warehouse data:', error);
    }
    return null;
  }

  /**
   * Get inventory data by ID
   */
  async getInventoryDataById(id) {
    try {
      const inventoryData = dataSyncService.getInventoryData() || [];
      return inventoryData.find(item => item.id === id);
    } catch (error) {
      console.error('Error getting inventory data:', error);
    }
    return null;
  }

  /**
   * Validate data consistency across all systems
   */
  async validateDataConsistency(recordId, sourceSystem) {
    if (!this.config.dataValidationEnabled) return;

    try {
      console.log(`🔍 Validating data consistency for ${sourceSystem}:`, recordId);

      const validationResult = {
        isConsistent: true,
        issues: [],
        systems: {
          warehouse: null,
          inventory: null,
          customs: null
        }
      };

      // Get data from all systems
      let warehouseData = null;
      let inventoryData = null;

      if (sourceSystem === 'warehouse') {
        warehouseData = await this.getWarehouseDataById(recordId);
        if (warehouseData) {
          // Find related inventory
          inventoryData = await this.findRelatedInventory(warehouseData);
        }
      } else if (sourceSystem === 'inventory') {
        inventoryData = await this.getInventoryDataById(recordId);
        if (inventoryData) {
          // Find related warehouse
          warehouseData = await this.findRelatedWarehouse(inventoryData);
        }
      }

      // Store system data
      validationResult.systems.warehouse = warehouseData;
      validationResult.systems.inventory = inventoryData;

      // Perform cross-system validation
      if (warehouseData && inventoryData) {
        // Validate warehouse-inventory consistency
        const warehouseIssues = this.validateWarehouseInventoryConsistency(warehouseData, inventoryData);
        validationResult.issues.push(...warehouseIssues);
      }

      // Check for missing records
      if (this.config.autoCreateMissingRecords) {
        if (warehouseData && !inventoryData && this.config.syncDirections.warehouseToInventory) {
          console.log('Auto-creating missing inventory record for warehouse:', warehouseData.id);
          await this.syncWarehouseToInventory(warehouseData);
        }
      }

      validationResult.isConsistent = validationResult.issues.length === 0;

      // Record validation result
      this.recordCorrespondence(sourceSystem, 'validation', recordId, null, 'validate',
        validationResult.isConsistent, validationResult, validationResult.issues.join('; '));

      if (!validationResult.isConsistent) {
        console.warn('⚠️ Data consistency issues found:', validationResult.issues);
        if (this.config.crossSystemNotifications) {
          notificationService.showWarning(`Data consistency issues detected for ${recordId}`);
        }
      }

      return validationResult;

    } catch (error) {
      console.error('Data consistency validation failed:', error);
      this.recordCorrespondence(sourceSystem, 'validation', recordId, null, 'validate',
        false, null, error.message);
      return { isConsistent: false, issues: [error.message] };
    }
  }

  /**
   * Find related inventory data for warehouse
   */
  async findRelatedInventory(warehouseData) {
    try {
      const inventoryData = dataSyncService.getInventoryData() || [];
      return inventoryData.find(item =>
        item.warehouseId === warehouseData.id ||
        (item.awb === warehouseData.awbNumber && item.bl === warehouseData.blNumber) ||
        item.no_dokumen === warehouseData.noDokumen
      );
    } catch (error) {
      console.error('Error finding related inventory:', error);
      return null;
    }
  }

  /**
   * Find related warehouse data for inventory
   */
  async findRelatedWarehouse(inventoryData) {
    try {
      const warehouseData = localStorage.getItem('warehouseData');
      if (warehouseData) {
        const parsed = JSON.parse(warehouseData);
        const consignments = parsed.consignments || [];
        return consignments.find(c =>
          c.id === inventoryData.warehouseId ||
          (c.awbNumber === inventoryData.awb && c.blNumber === inventoryData.bl)
        );
      }
    } catch (error) {
      console.error('Error finding related warehouse:', error);
      return null;
    }
    return null;
  }

  /**
   * Validate warehouse-inventory consistency
   */
  validateWarehouseInventoryConsistency(warehouseData, inventoryData) {
    const issues = [];

    // Check AWB/BL consistency
    if (warehouseData.awbNumber && inventoryData.awb && warehouseData.awbNumber !== inventoryData.awb) {
      issues.push('AWB number mismatch between warehouse and inventory');
    }

    if (warehouseData.blNumber && inventoryData.bl && warehouseData.blNumber !== inventoryData.bl) {
      issues.push('BL number mismatch between warehouse and inventory');
    }

    // Check quantity consistency
    const warehouseQty = warehouseData.quantity?.masuk || warehouseData.berat?.masuk || 0;
    const inventoryQty = inventoryData.jumlah_masuk || 0;

    if (warehouseQty > 0 && inventoryQty > 0 && warehouseQty !== inventoryQty) {
      issues.push(`Quantity mismatch: warehouse=${warehouseQty}, inventory=${inventoryQty}`);
    }

    // Check item name consistency
    if (warehouseData.namaBarang && inventoryData.nama_barang &&
        warehouseData.namaBarang !== inventoryData.nama_barang) {
      issues.push('Item name mismatch between warehouse and inventory');
    }

    return issues;
  }

  /**
   * Perform initial validation on startup
   */
  async performInitialValidation() {
    if (!this.config.dataValidationEnabled) return;

    console.log('🔍 Performing initial data validation...');

    try {
      // Get all warehouse data
      const warehouseData = localStorage.getItem('warehouseData');
      if (warehouseData) {
        const parsed = JSON.parse(warehouseData);
        const consignments = parsed.consignments || [];

        // Validate each warehouse record
        for (const consignment of consignments) {
          if (consignment.status === 'Inventory/Warehouse') {
            await this.validateDataConsistency(consignment.id, 'warehouse');
          }
        }
      }

      console.log('✅ Initial data validation completed');

    } catch (error) {
      console.error('Initial data validation failed:', error);
    }
  }

  /**
   * Perform ongoing data validation
   */
  async performDataValidation() {
    // Throttled validation to prevent excessive checks
    if (this.validationInProgress) return;

    this.validationInProgress = true;

    try {
      await this.performInitialValidation();
    } finally {
      setTimeout(() => {
        this.validationInProgress = false;
      }, 5000); // Prevent validation more often than every 5 seconds
    }
  }

  /**
   * Record correspondence history
   */
  recordCorrespondence(sourceSystem, targetSystem, sourceId, targetId, action, success, data = null, error = null) {
    try {
      const history = this.getCorrespondenceHistory();
      const entry = new CorrespondenceEntry(
        sourceSystem,
        targetSystem,
        sourceId,
        targetId,
        action,
        new Date().toISOString(),
        success,
        data,
        error
      );

      history.unshift(entry);

      // Keep only last 200 entries
      const trimmedHistory = history.slice(0, 200);

      localStorage.setItem(CORRESPONDENCE_HISTORY_KEY, JSON.stringify(trimmedHistory));
    } catch (error) {
      console.error('Failed to record correspondence:', error);
    }
  }

  /**
   * Get correspondence history
   */
  getCorrespondenceHistory() {
    try {
      const history = localStorage.getItem(CORRESPONDENCE_HISTORY_KEY);
      return history ? JSON.parse(history) : [];
    } catch (error) {
      console.error('Error getting correspondence history:', error);
      return [];
    }
  }

  /**
   * Get correspondence statistics
   */
  getCorrespondenceStats() {
    try {
      const history = this.getCorrespondenceHistory();
      const total = history.length;
      const successful = history.filter(h => h.success).length;
      const failed = total - successful;

      // Group by system pairs
      const systemPairs = {};
      history.forEach(entry => {
        const pair = `${entry.sourceSystem}->${entry.targetSystem}`;
        if (!systemPairs[pair]) {
          systemPairs[pair] = { total: 0, successful: 0, failed: 0 };
        }
        systemPairs[pair].total++;
        if (entry.success) {
          systemPairs[pair].successful++;
        } else {
          systemPairs[pair].failed++;
        }
      });

      return {
        total,
        successful,
        failed,
        successRate: total > 0 ? (successful / total) * 100 : 0,
        systemPairs,
        lastCorrespondence: total > 0 ? history[0].timestamp : null
      };
    } catch (error) {
      console.error('Error getting correspondence stats:', error);
      return {
        total: 0,
        successful: 0,
        failed: 0,
        successRate: 0,
        systemPairs: {},
        lastCorrespondence: null
      };
    }
  }

  /**
   * Get unified data view across all systems
   */
  async getUnifiedDataView(filters = {}) {
    try {
      const unifiedData = {
        warehouse: [],
        inventory: [],
        customs: [],
        correspondences: []
      };

      // Get warehouse data
      const warehouseRaw = localStorage.getItem('warehouseData');
      if (warehouseRaw) {
        const warehouseParsed = JSON.parse(warehouseRaw);
        unifiedData.warehouse = warehouseParsed.consignments || [];
      }

      // Get inventory data
      unifiedData.inventory = dataSyncService.getInventoryData() || [];

      // Get customs data (simulated - would come from customs API)
      unifiedData.customs = this.generateCustomsDataFromSystems(unifiedData.warehouse, unifiedData.inventory);

      // Get correspondence history
      unifiedData.correspondences = this.getCorrespondenceHistory();

      // Apply filters
      if (filters.dateRange) {
        const { startDate, endDate } = filters.dateRange;
        unifiedData.warehouse = unifiedData.warehouse.filter(item =>
          (!startDate || new Date(item.tanggalMasuk) >= new Date(startDate)) &&
          (!endDate || new Date(item.tanggalMasuk) <= new Date(endDate))
        );
        unifiedData.inventory = unifiedData.inventory.filter(item =>
          (!startDate || new Date(item.tanggal_status) >= new Date(startDate)) &&
          (!endDate || new Date(item.tanggal_status) <= new Date(endDate))
        );
      }

      if (filters.awb) {
        unifiedData.warehouse = unifiedData.warehouse.filter(item =>
          item.awbNumber?.toLowerCase().includes(filters.awb.toLowerCase())
        );
        unifiedData.inventory = unifiedData.inventory.filter(item =>
          item.awb?.toLowerCase().includes(filters.awb.toLowerCase())
        );
      }

      return unifiedData;

    } catch (error) {
      console.error('Error getting unified data view:', error);
      return {
        warehouse: [],
        inventory: [],
        customs: [],
        correspondences: []
      };
    }
  }

  /**
   * Generate customs data from warehouse and inventory systems
   */
  generateCustomsDataFromSystems(warehouseData, inventoryData) {
    const customsData = [];

    // Add warehouse data to customs
    warehouseData.forEach(warehouse => {
      if (warehouse.status === 'Inventory/Warehouse') {
        customsData.push({
          ...this.mapWarehouseToCustoms(warehouse),
          sourceSystem: 'warehouse',
          recordId: warehouse.id
        });
      }
    });

    // Add inventory data to customs (if not already covered by warehouse)
    inventoryData.forEach(inventory => {
      const existsInWarehouse = customsData.some(c =>
        c.recordId === inventory.warehouseId ||
        (c.receipt_number === inventory.awb || c.receipt_number === inventory.bl)
      );

      if (!existsInWarehouse) {
        customsData.push({
          doc_type: inventory.jenisDokumenPabean || 'BRIDGE',
          doc_number: inventory.noPabean || inventory.no_dokumen,
          doc_date: inventory.tanggal_status,
          receipt_number: inventory.awb || inventory.bl,
          receipt_date: inventory.tanggal_status,
          sender_name: inventory.shipper,
          item_code: inventory.kode_barang,
          item_name: inventory.nama_barang,
          qty: inventory.jumlah_masuk,
          unit: inventory.satuan || inventory.unit,
          value_amount: inventory.nilai || inventory.fob_value,
          value_currency: inventory.kurs || 'IDR',
          sourceSystem: 'inventory',
          recordId: inventory.id
        });
      }
    });

    return customsData;
  }

  /**
   * Manual trigger for data synchronization
   */
  async manualSync(sourceSystem, recordId) {
    console.log(`🔄 Manual sync triggered for ${sourceSystem}:`, recordId);

    try {
      if (sourceSystem === 'warehouse') {
        const warehouseData = await this.getWarehouseDataById(recordId);
        if (warehouseData) {
          if (this.config.syncDirections.warehouseToInventory) {
            await this.syncWarehouseToInventory(warehouseData);
          }
          if (this.config.syncDirections.warehouseToCustoms) {
            await this.syncWarehouseToCustoms(warehouseData);
          }
        }
      } else if (sourceSystem === 'inventory') {
        const inventoryData = await this.getInventoryDataById(recordId);
        if (inventoryData) {
          if (this.config.syncDirections.inventoryToCustoms) {
            await this.syncInventoryToCustoms(inventoryData);
          }
        }
      }

      return { success: true, message: 'Manual sync completed' };

    } catch (error) {
      console.error('Manual sync failed:', error);
      return { success: false, error: error.message };
    }
  }

  /**
   * Reset configuration to defaults
   */
  resetConfig() {
    try {
      localStorage.removeItem(CORRESPONDENCE_CONFIG_KEY);
      this.config = { ...DEFAULT_CONFIG };
      console.log('Correspondence configuration reset to defaults');
      return true;
    } catch (error) {
      console.error('Failed to reset correspondence config:', error);
      return false;
    }
  }

  /**
   * Clear correspondence history
   */
  clearHistory() {
    try {
      localStorage.removeItem(CORRESPONDENCE_HISTORY_KEY);
      console.log('Correspondence history cleared');
      return true;
    } catch (error) {
      console.error('Failed to clear correspondence history:', error);
      return false;
    }
  }
}

// Export singleton instance
const customsWarehouseInventoryCorrespondence = new CustomsWarehouseInventoryCorrespondence();

// Initialize on import
customsWarehouseInventoryCorrespondence.initialize();

export default customsWarehouseInventoryCorrespondence;

// Export class for testing
export { CustomsWarehouseInventoryCorrespondence, CorrespondenceEntry };