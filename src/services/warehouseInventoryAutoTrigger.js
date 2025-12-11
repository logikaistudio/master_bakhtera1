/**
 * Warehouse-Inventory Auto-Trigger Service
 * 
 * Automatically syncs warehouse management status changes to Bridge-Inventory Management
 * Provides seamless integration between warehouse operations and inventory tracking
 * 
 * Features:
 * - Automatic status change monitoring
 * - Configurable trigger conditions
 * - Data mapping between warehouse and inventory formats
 * - Real-time synchronization
 * - Error handling and logging
 * - User notifications for sync events
 */

import dataSyncService from './dataSync';
import syncService from './RealTimeSyncService';
import mutationTrackingService from './mutationTrackingService';
import notificationService from './notificationService';

const TRIGGER_CONFIG_KEY = 'warehouseInventoryTriggerConfig';
const SYNC_HISTORY_KEY = 'warehouseInventorySyncHistory';

// Default trigger configuration
const DEFAULT_TRIGGER_CONFIG = {
  enabled: true,
  triggerStatuses: [
    'Inventory/Warehouse',
    'Selesai BC',
    'Siap Keluar',
    'Sudah Keluar'
  ],
  autoCreateInventory: true,
  notifyOnSync: true,
  mapQuantityFromWarehouse: true,
  defaultMutationType: 'MASUK_WAREHOUSE',
  autoDispatch: false,
  dataMapping: {
    // Field mapping from warehouse to inventory
    warehouseToInventory: {
      awbNumber: 'awb',
      blNumber: 'bl',
      shipper: 'pemilik',
      keterangan: 'nama_barang',
      tanggalMasuk: 'tanggal_status',
      jamMasuk: 'jam_status',
      lokasi: 'area'
    },
    // Auto-extract HS code from keterangan
    extractHSCode: true,
    // Auto-generate item code if not available
    autoGenerateItemCode: true
  }
};

// Sync history entry structure
class SyncHistoryEntry {
  constructor(warehouseId, status, inventoryId, timestamp, success, error = null) {
    this.id = `SYNC-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
    this.warehouseId = warehouseId;
    this.warehouseStatus = status;
    this.inventoryId = inventoryId;
    this.timestamp = timestamp;
    this.success = success;
    this.error = error;
    this.processingTime = 0;
  }
}

class WarehouseInventoryAutoTrigger {
  constructor() {
    this.config = this.loadConfig();
    this.syncInProgress = new Set(); // Prevent duplicate syncs
    this.listeners = []; // Event listeners for status changes
  }

  /**
   * Load trigger configuration
   */
  loadConfig() {
    try {
      const saved = localStorage.getItem(TRIGGER_CONFIG_KEY);
      if (saved) {
        return { ...DEFAULT_TRIGGER_CONFIG, ...JSON.parse(saved) };
      }
    } catch (error) {
      console.warn('Failed to load trigger config:', error);
    }
    return { ...DEFAULT_TRIGGER_CONFIG };
  }

  /**
   * Save trigger configuration
   */
  saveConfig(newConfig) {
    try {
      this.config = { ...this.config, ...newConfig };
      localStorage.setItem(TRIGGER_CONFIG_KEY, JSON.stringify(this.config));
      return true;
    } catch (error) {
      console.error('Failed to save trigger config:', error);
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
   * Check if status change should trigger auto-sync
   */
  shouldTriggerSync(newStatus) {
    return this.config.enabled && this.config.triggerStatuses.includes(newStatus);
  }

  /**
   * Extract HS code from warehouse keterangan
   */
  extractHSCode(keterangan) {
    if (!keterangan) return '';
    
    // Try to extract HS code from format "HS: XXXX.XX.XX - Description"
    const hsMatch = keterangan.match(/HS:\s*([\d\.]+)/i);
    if (hsMatch) {
      return hsMatch[1];
    }
    
    // If no HS code found, use the first part as potential item code
    const parts = keterangan.split(' - ');
    return parts[0] || '';
  }

  /**
   * Map warehouse data to inventory format
   * All data is carried over from warehouse - No.Dokumen and AWB/BL use warehouse data (not generated new)
   */
  mapWarehouseToInventory(warehouseData) {
    const mapping = this.config.dataMapping.warehouseToInventory;
    
    // Extract quantity from warehouse data - support both nested and flat structure
    const quantityMasuk = warehouseData.quantity?.masuk || warehouseData.quantityMasuk || 0;
    const quantityKeluar = warehouseData.quantity?.keluar || warehouseData.quantityKeluar || 0;
    const quantitySisa = quantityMasuk - quantityKeluar;
    
    // Extract berat from warehouse data - support both nested and flat structure
    const beratMasuk = warehouseData.berat?.masuk || warehouseData.beratMasuk || 0;
    
    // Extract dimensi from warehouse data - support both nested and flat structure
    const dimensiMasuk = warehouseData.dimensi?.masuk || warehouseData.dimensiMasuk || '';
    
    // Parse location into area/row/rack
    const lokasiParts = (warehouseData.lokasi || '').split(',').map(part => part.trim());
    
    const mappedData = {
      // Basic identification - USE WAREHOUSE DATA DIRECTLY (not generate new)
      no_dokumen: warehouseData.noDokumen || warehouseData.id || '', // Use warehouse ID as fallback
      awb: warehouseData.awbNumber || '', // Use warehouse AWB directly
      bl: warehouseData.blNumber || '', // Use warehouse BL directly

      // Item information
      kode_barang: this.extractHSCode(warehouseData.keterangan),
      nama_barang: warehouseData.namaBarang || warehouseData.keterangan || '',
      hs_code: this.extractHSCode(warehouseData.keterangan),
      satuan: warehouseData.satuan || '', // Map satuan from warehouse
      unit: warehouseData.satuan || '', // Also set unit for compatibility

      // Ownership and shipping - from warehouse
      pemilik: warehouseData.shipper || warehouseData.consignee || '',
      shipper: warehouseData.shipper || '',
      consignee: warehouseData.shipper || warehouseData.consignee || '',
      
      // BC Information - from warehouse
      no_peijinan_bea_cukai: warehouseData.asalBC || '',
      bcInputType: warehouseData.asalBC || '',
      
      // Quantity - from warehouse (masuk/keluar/sisa)
      jumlah_masuk: this.config.mapQuantityFromWarehouse ?
        (quantityMasuk || beratMasuk || 1) : 1,
      jumlah_keluar: this.config.mapQuantityFromWarehouse ? quantityKeluar : 0,
      jumlah_sisa: this.config.mapQuantityFromWarehouse ?
        (quantitySisa >= 0 ? quantitySisa : quantityMasuk || beratMasuk || 1) : 1,
      quantity: this.config.mapQuantityFromWarehouse ?
        (quantityMasuk || beratMasuk || 1) : 1,
      
      // Status and timing - from warehouse
      status_barang: this.mapStatusToInventory(warehouseData.status),
      tanggal_status: warehouseData.tanggalMasuk || new Date().toISOString().split('T')[0],
      jam_status: warehouseData.jamMasuk || new Date().toTimeString().slice(0, 5),
      pic_status: warehouseData.pic || 'Auto-System',
      
      // Dates - from warehouse
      warehouseEntryDate: warehouseData.tanggalMasuk || '',
      tanggalMasuk: warehouseData.tanggalMasuk || '',
      jamMasuk: warehouseData.jamMasuk || '',
      tanggalKeluar: warehouseData.tanggalKeluar || '',
      jamKeluar: warehouseData.jamKeluar || '',
      
      // Location - from warehouse (parse lokasi into area/row/rack)
      lokasi: warehouseData.lokasi || '',
      area: lokasiParts[0] || '',
      row: lokasiParts[1] || warehouseData.row || '',
      rack: lokasiParts[2] || warehouseData.rack || '',
      
      // Physical info - from warehouse
      dimensi: dimensiMasuk,
      berat: beratMasuk,
      
      // Origin/Destination - from warehouse
      origin: warehouseData.asalLokasi || '',
      destinasi: warehouseData.tujuanLokasi || '',
      country_of_origin: warehouseData.asalLokasi || '',
      
      // Value information - from warehouse
      fob_value: warehouseData.nilai || 0,
      cif_value: warehouseData.nilai || 0,
      nilai: warehouseData.nilai || 0,
      kurs: warehouseData.kurs || 'IDR',
      
      // Item condition
      condition: 'baik', // Default condition for new items
      notes: warehouseData.keterangan || '',
      
      // Metadata
      createdAt: warehouseData.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      
      // Additional warehouse context - for tracking source
      warehouseId: warehouseData.id,
      sourceModule: 'WAREHOUSE',
      autoGenerated: true,
      
      // Legacy fields for backward compatibility
      item: `${this.extractHSCode(warehouseData.keterangan)} - ${warehouseData.keterangan || ''}`,
      location: warehouseData.lokasi || '',
      shippingStatus: 'Event',
      customsStatus: warehouseData.asalBC === 'BC 2.3' ? 'Import' : 'Local',
      module: 'INVENTORY',
      moduleType: 'inventory_movement'
    };

    // Apply custom field mapping (if any additional mappings needed)
    Object.entries(mapping).forEach(([warehouseField, inventoryField]) => {
      if (warehouseData[warehouseField] && !mappedData[inventoryField]) {
        mappedData[inventoryField] = warehouseData[warehouseField];
      }
    });

    console.log('📦 Warehouse to Inventory mapping complete:', {
      warehouseId: warehouseData.id,
      no_dokumen: mappedData.no_dokumen,
      awb: mappedData.awb,
      bl: mappedData.bl,
      shipper: mappedData.shipper,
      status_barang: mappedData.status_barang
    });

    return mappedData;
  }

  /**
   * Map warehouse status to inventory status_barang
   */
  mapStatusToInventory(warehouseStatus) {
    const statusMapping = {
      'Proses BC': 'event',
      'Inventory/Warehouse': 'masuk warehouse',
      'Exit': 're export',
      'Selesai BC': 'event',
      'Siap Keluar': 'event',
      'Sudah Keluar': 'penjualan dalam negeri',
      'Baru Masuk': 'event'
    };

    return statusMapping[warehouseStatus] || 'event';
  }

  /**
   * Generate unique submission number for inventory
   */
  generateNoPengajuan() {
    const year = new Date().getFullYear().toString().slice(-2);
    const month = (new Date().getMonth() + 1).toString().padStart(2, '0');
    const date = new Date().getDate().toString().padStart(2, '0');
    const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
    return `WHS-${year}${month}${date}${random}`;
  }

  /**
   * Check if warehouse data already exists in inventory
   */
  async checkExistingInventory(warehouseData) {
    try {
      const inventoryData = dataSyncService.getInventoryData();

      if (!inventoryData || inventoryData.length === 0) {
        console.log('No existing inventory data found');
        return null;
      }

      // Check for matching AWB/BL combination (most reliable identifier)
      let existing = null;
      if (warehouseData.awbNumber && warehouseData.blNumber) {
        existing = inventoryData.find(item =>
          item.awb === warehouseData.awbNumber && item.bl === warehouseData.blNumber
        );
        if (existing) {
          console.log(`Found existing inventory by AWB/BL: ${warehouseData.awbNumber}/${warehouseData.blNumber}`);
          return existing;
        }
      }

      // Check by warehouse ID (secondary check)
      if (warehouseData.id && !existing) {
        existing = inventoryData.find(item => item.warehouseId === warehouseData.id);
        if (existing) {
          console.log(`Found existing inventory by warehouse ID: ${warehouseData.id}`);
          return existing;
        }
      }

      // Check by no_dokumen if available
      if (warehouseData.noDokumen && !existing) {
        existing = inventoryData.find(item => item.no_dokumen === warehouseData.noDokumen);
        if (existing) {
          console.log(`Found existing inventory by no_dokumen: ${warehouseData.noDokumen}`);
          return existing;
        }
      }

      console.log('No existing inventory found for warehouse data');
      return null;
    } catch (error) {
      console.error('Error checking existing inventory:', error);
      return null;
    }
  }

  /**
   * Create inventory record from warehouse data
   */
  async createInventoryFromWarehouse(warehouseData) {
    const startTime = Date.now();
    
    try {
      // Check if already synced
      const existing = await this.checkExistingInventory(warehouseData);
      if (existing) {
        console.log('Warehouse data already exists in inventory:', existing.id);
        return {
          success: true,
          inventoryId: existing.id,
          action: 'updated',
          message: 'Inventory record already exists'
        };
      }

      // Map warehouse data to inventory format
      const inventoryData = this.mapWarehouseToInventory(warehouseData);
      
      // Create inventory record
      const newInventory = {
        id: `INV-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        ...inventoryData
      };

      // Save to local storage (both keys for compatibility)
      const currentInventory = dataSyncService.getInventoryData() || [];
      currentInventory.push(newInventory);
      dataSyncService.setInventoryData(currentInventory);
      
      // Also save to legacy key for backward compatibility
      localStorage.setItem('bridgeInventory', JSON.stringify(currentInventory));
      
      // Trigger storage event for cross-tab updates
      window.dispatchEvent(new StorageEvent('storage', {
        key: 'bridgeInventoryData',
        newValue: JSON.stringify(currentInventory),
        oldValue: null
      }));
      
      // Dispatch custom event for immediate cross-component communication
      window.dispatchEvent(new CustomEvent('warehouseInventorySync', {
        detail: {
          type: 'inventory_updated',
          inventoryId: newInventory.id,
          warehouseId: warehouseData.id,
          action: 'created',
          timestamp: new Date().toISOString(),
          data: newInventory
        }
      }));

      // Also trigger storage event for broader compatibility
      window.dispatchEvent(new StorageEvent('storage', {
        key: 'bridgeInventory',
        newValue: JSON.stringify(currentInventory),
        oldValue: null
      }));

      // Create mutation tracking record
      const mutationData = {
        mutationType: this.config.defaultMutationType,
        awb: newInventory.awb,
        bl: newInventory.bl,
        itemCode: newInventory.kode_barang,
        itemName: newInventory.nama_barang,
        quantity: newInventory.jumlah_masuk,
        pic: 'Auto-System',
        condition: 'baik',
        notes: `Auto-synced from warehouse ID: ${warehouseData.id}`,
        location: newInventory.area,
        previousQuantity: 0,
        newQuantity: newInventory.jumlah_masuk
      };

      mutationTrackingService.createMutationWithDashboard(mutationData, true);

      // Queue for real-time sync
      syncService.queueSyncEvent('inventory', 'create', newInventory, newInventory.id);

      // Record sync history
      const processingTime = Date.now() - startTime;
      this.recordSyncHistory(warehouseData.id, warehouseData.status, newInventory.id, true, null, processingTime);

      console.log('✅ Successfully created inventory from warehouse data:', newInventory.id);
      
      return {
        success: true,
        inventoryId: newInventory.id,
        action: 'created',
        data: newInventory,
        message: 'Inventory record created successfully'
      };

    } catch (error) {
      const processingTime = Date.now() - startTime;
      console.error('❌ Failed to create inventory from warehouse:', error);
      
      // Record failed sync
      this.recordSyncHistory(warehouseData.id, warehouseData.status, null, false, error.message, processingTime);
      
      return {
        success: false,
        error: error.message,
        message: 'Failed to create inventory record'
      };
    }
  }

  /**
   * Record sync history
   */
  recordSyncHistory(warehouseId, status, inventoryId, success, error, processingTime) {
    try {
      const history = this.getSyncHistory();
      const entry = new SyncHistoryEntry(warehouseId, status, inventoryId, new Date().toISOString(), success, error);
      entry.processingTime = processingTime;
      
      history.unshift(entry);
      
      // Keep only last 100 entries
      const trimmedHistory = history.slice(0, 100);
      
      localStorage.setItem(SYNC_HISTORY_KEY, JSON.stringify(trimmedHistory));
    } catch (error) {
      console.error('Failed to record sync history:', error);
    }
  }

  /**
   * Get sync history
   */
  getSyncHistory() {
    try {
      const history = localStorage.getItem(SYNC_HISTORY_KEY);
      return history ? JSON.parse(history) : [];
    } catch (error) {
      console.error('Error getting sync history:', error);
      return [];
    }
  }

  /**
   * Get sync statistics
   */
  getSyncStats() {
    try {
      const history = this.getSyncHistory();
      const total = history.length;
      const successful = history.filter(h => h.success).length;
      const failed = total - successful;
      const averageProcessingTime = total > 0 ? 
        history.reduce((sum, h) => sum + h.processingTime, 0) / total : 0;

      return {
        total,
        successful,
        failed,
        successRate: total > 0 ? (successful / total) * 100 : 0,
        averageProcessingTime: Math.round(averageProcessingTime),
        lastSync: total > 0 ? history[0].timestamp : null
      };
    } catch (error) {
      console.error('Error getting sync stats:', error);
      return {
        total: 0,
        successful: 0,
        failed: 0,
        successRate: 0,
        averageProcessingTime: 0,
        lastSync: null
      };
    }
  }

  /**
   * Handle warehouse status change
   */
  async handleWarehouseStatusChange(warehouseData, newStatus) {
    // Check if sync is already in progress for this warehouse
    if (this.syncInProgress.has(warehouseData.id)) {
      console.log('Sync already in progress for warehouse:', warehouseData.id);
      return { skipped: true, reason: 'Sync in progress' };
    }

    // Check if this status should trigger sync
    if (!this.shouldTriggerSync(newStatus)) {
      console.log('Status change does not trigger sync:', newStatus);
      return { skipped: true, reason: 'Status not in trigger list' };
    }

    console.log(`🔄 Processing warehouse status change: ${warehouseData.id} -> ${newStatus}`);

    // Mark sync as in progress
    this.syncInProgress.add(warehouseData.id);

    try {
      // Create inventory from warehouse data
      const result = await this.createInventoryFromWarehouse(warehouseData);

      // Send notification if enabled
      if (this.config.notifyOnSync) {
        const notification = {
          type: result.success ? 'success' : 'error',
          title: 'Warehouse-Inventory Sync',
          message: result.success ? 
            `Auto-synced warehouse ${warehouseData.id} to inventory` :
            `Failed to sync warehouse ${warehouseData.id}: ${result.error}`,
          timestamp: new Date().toISOString(),
          data: {
            warehouseId: warehouseData.id,
            inventoryId: result.inventoryId,
            action: result.action,
            status: newStatus
          }
        };

        // Use the appropriate notification method based on type
        if (notification.type === 'success') {
          notificationService.showSuccess(notification.message);
        } else if (notification.type === 'error') {
          notificationService.showError(notification.message);
        } else if (notification.type === 'warning') {
          notificationService.showWarning(notification.message);
        } else {
          notificationService.showInfo(notification.message);
        }
      }

      return result;

    } finally {
      // Remove from in-progress set
      this.syncInProgress.delete(warehouseData.id);
    }
  }

  /**
   * Manual sync trigger for testing or admin operations
   */
  async manualSync(warehouseData) {
    console.log('Manual sync triggered for warehouse:', warehouseData.id);
    return this.handleWarehouseStatusChange(warehouseData, warehouseData.status || 'Manual Sync');
  }

  /**
   * Bulk sync all warehouse data
   */
  async bulkSync(warehouseDataList) {
    const results = [];
    
    console.log(`Starting bulk sync for ${warehouseDataList.length} warehouse records`);
    
    for (const warehouseData of warehouseDataList) {
      try {
        const result = await this.handleWarehouseStatusChange(warehouseData, warehouseData.status);
        results.push({
          warehouseId: warehouseData.id,
          ...result
        });
        
        // Small delay to prevent overwhelming the system
        await new Promise(resolve => setTimeout(resolve, 100));
        
      } catch (error) {
        console.error('Bulk sync error for warehouse:', warehouseData.id, error);
        results.push({
          warehouseId: warehouseData.id,
          success: false,
          error: error.message
        });
      }
    }

    return results;
  }

  /**
   * Get sync status for a specific warehouse
   */
  getWarehouseSyncStatus(warehouseId) {
    try {
      const history = this.getSyncHistory();
      return history.find(h => h.warehouseId === warehouseId) || null;
    } catch (error) {
      console.error('Error getting warehouse sync status:', error);
      return null;
    }
  }

  /**
   * Clear sync history (admin function)
   */
  clearSyncHistory() {
    try {
      localStorage.removeItem(SYNC_HISTORY_KEY);
      console.log('Sync history cleared');
      return true;
    } catch (error) {
      console.error('Failed to clear sync history:', error);
      return false;
    }
  }

  /**
   * Data consistency validation
   */
  async validateDataConsistency(warehouseId) {
    try {
      const warehouseData = await this.getWarehouseDataById(warehouseId);
      if (!warehouseData) {
        return { isConsistent: false, issues: ['Warehouse data not found'] };
      }

      const inventoryData = dataSyncService.getInventoryData() || [];
      const relatedInventory = inventoryData.filter(item => item.warehouseId === warehouseId);

      const issues = [];

      // Check if inventory records exist for warehouse
      if (this.shouldTriggerSync(warehouseData.status) && relatedInventory.length === 0) {
        issues.push('Expected inventory records not found for warehouse status');
      }

      // Check data mapping consistency
      if (relatedInventory.length > 0) {
        const inventory = relatedInventory[0];
        if (inventory.awb !== warehouseData.awbNumber) {
          issues.push('AWB number mismatch between warehouse and inventory');
        }
        if (inventory.bl !== warehouseData.blNumber) {
          issues.push('BL number mismatch between warehouse and inventory');
        }
        if (inventory.jumlah_masuk !== (warehouseData.quantity?.masuk || warehouseData.berat?.masuk)) {
          issues.push('Quantity mismatch between warehouse and inventory');
        }
      }

      // Check customs portal accessibility
      const movements = await this.getMovementsForWarehouse(warehouseId);
      if (movements.length === 0 && relatedInventory.length > 0) {
        issues.push('Inventory exists but no movements found in customs portal');
      }

      return {
        isConsistent: issues.length === 0,
        issues,
        warehouseData,
        inventoryCount: relatedInventory.length,
        movementCount: movements.length
      };
    } catch (error) {
      console.error('Data consistency validation failed:', error);
      return { isConsistent: false, issues: [`Validation error: ${error.message}`] };
    }
  }

  /**
   * Get warehouse data by ID (helper method)
   */
  async getWarehouseDataById(warehouseId) {
    // This would typically fetch from the warehouse API
    // For now, return mock data structure
    return {
      id: warehouseId,
      status: 'Inventory/Warehouse',
      awbNumber: 'TEST-AWB',
      blNumber: 'TEST-BL',
      quantity: { masuk: 100 },
      berat: { masuk: 50 }
    };
  }

  /**
   * Get movements for warehouse (helper method)
   */
  async getMovementsForWarehouse(warehouseId) {
    // This would query the movements database
    // For now, return empty array
    return [];
  }

  /**
   * Reset to default configuration
   */
  resetConfig() {
    try {
      localStorage.removeItem(TRIGGER_CONFIG_KEY);
      this.config = { ...DEFAULT_TRIGGER_CONFIG };
      console.log('Trigger configuration reset to defaults');
      return true;
    } catch (error) {
      console.error('Failed to reset config:', error);
      return false;
    }
  }
}

// Export singleton instance
const warehouseInventoryAutoTrigger = new WarehouseInventoryAutoTrigger();

export default warehouseInventoryAutoTrigger;

// Export class for testing
export { WarehouseInventoryAutoTrigger, SyncHistoryEntry };