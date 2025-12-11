/**
 * Unified Inventory Service
 * Extends CrudService for standard CRUD operations with additional inventory-specific methods
 */

import CrudService from './CrudService';

const UNIFIED_INVENTORY_KEY = 'bridgeUnifiedInventory';

// Status transition workflow
const STATUS_TRANSITIONS = {
  'masuk warehouse': ['event', 'mutasi antar tppB', 'import'],
  'event': ['mutasi antar tppB', 'penjualan dalam negeri', 're export'],
  'mutasi antar tppB': ['event', 'penjualan dalam negeri', 're export'],
  'penjualan dalam negeri': [], // Terminal state
  're export': [], // Terminal state
  'import': ['event', 'mutasi antar tppB']
};

const STATUS_LABELS = {
  'masuk warehouse': 'Masuk Gudang',
  'event': 'Event',
  'mutasi antar tppB': 'Mutasi Antar TPPB',
  'penjualan dalam negeri': 'Penjualan Dalam Negeri',
  're export': 'Re-Export',
  'import': 'Import'
};

const CONDITIONS = ['baik', 'rusak', 'cacat'];

// Default PIC list
const DEFAULT_PIC_LIST = [
  'Ahmad Rahman',
  'Siti Nurhaliza',
  'Budi Santoso',
  'Dewi Sartika',
  'Joko Widodo',
  'Megan Suri',
  'Rudi Hartono',
  'Sari Indrawati'
];

class UnifiedInventoryService extends CrudService {
  constructor() {
    super(UNIFIED_INVENTORY_KEY);
    // Constants
    this.STATUS_TRANSITIONS = STATUS_TRANSITIONS;
    this.STATUS_LABELS = STATUS_LABELS;
    this.CONDITIONS = CONDITIONS;
    this.DEFAULT_PIC_LIST = DEFAULT_PIC_LIST;
  }

  // Constants (for backward compatibility)
  get STATUS_TRANSITIONS() { return STATUS_TRANSITIONS; }
  get STATUS_LABELS() { return STATUS_LABELS; }
  get CONDITIONS() { return CONDITIONS; }
  get DEFAULT_PIC_LIST() { return DEFAULT_PIC_LIST; }

  // Storage operations (using base class methods)
  _getAllData() {
    return this._getFromStorage();
  },

  _saveAllData(data) {
    return this._saveToStorage(data);
  },

  // Generate unique document number
  generateNoDokumen() {
    const existing = this._getAllData();
    const year = new Date().getFullYear().toString().slice(-2);
    const month = (new Date().getMonth() + 1).toString().padStart(2, '0');
    const date = new Date().getDate().toString().padStart(2, '0');

    let sequence = 1;
    const todayPrefix = `BBR-${year}${month}${date}`;

    // Find highest sequence for today
    const todayEntries = existing.filter(item =>
      item.no_dokumen && item.no_dokumen.startsWith(todayPrefix)
    );

    if (todayEntries.length > 0) {
      const sequences = todayEntries.map(item => {
        const parts = item.no_dokumen.split('-');
        return parts.length > 2 ? parseInt(parts[2]) || 0 : 0;
      });
      sequence = Math.max(...sequences) + 1;
    }

    return `${todayPrefix}${sequence.toString().padStart(4, '0')}`;
  },

  // CRUD operations
  getAllItems(filters = {}) {
    let items = this._getAllData();
    
    // Apply filters
    if (filters.searchTerm) {
      const term = filters.searchTerm.toLowerCase();
      items = items.filter(item =>
        item.awb?.toLowerCase().includes(term) ||
        item.bl?.toLowerCase().includes(term) ||
        item.nama_barang?.toLowerCase().includes(term) ||
        item.kode_barang?.toLowerCase().includes(term) ||
        item.pemilik?.toLowerCase().includes(term)
      );
    }
    
    if (filters.status_barang && filters.status_barang !== 'all') {
      items = items.filter(item => item.status_barang === filters.status_barang);
    }
    
    if (filters.area && filters.area !== 'all') {
      items = items.filter(item => item.area === filters.area);
    }
    
    if (filters.pic_status && filters.pic_status !== 'all') {
      items = items.filter(item => item.pic_status === filters.pic_status);
    }
    
    return items.sort((a, b) => new Date(b.updatedAt || b.createdAt) - new Date(a.updatedAt || a.createdAt));
  },

  getItemById(id) {
    const items = this._getAllData();
    return items.find(item => item.id === id);
  },

  createItem(itemData) {
    try {
      const items = this._getAllData();
      const now = new Date().toISOString();
      
      const newItem = {
        id: `UNI-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
        no_dokumen: this.generateNoDokumen(),
        createdAt: now,
        updatedAt: now,
        
        // Fixed data (set once)
        awb: itemData.awb || '',
        bl: itemData.bl || '',
        kode_barang: itemData.kode_barang || '',
        nama_barang: itemData.nama_barang || '',
        pemilik: itemData.pemilik || '',
        shipper: itemData.shipper || '',
        hs_code: itemData.hs_code || '',
        country_of_origin: itemData.country_of_origin || '',
        fob_value: Number(itemData.fob_value || 0),
        cif_value: Number(itemData.cif_value || 0),
        no_peijinan_bea_cukai: itemData.no_peijinan_bea_cukai || '',
        
        // Dynamic mutation data (changes with activities)
        jumlah_masuk: Number(itemData.jumlah_masuk || 0),
        jumlah_keluar: Number(itemData.jumlah_keluar || 0),
        jumlah_sisa: Number(itemData.jumlah_masuk || 0) - Number(itemData.jumlah_keluar || 0),
        status_barang: itemData.status_barang || 'masuk warehouse',
        tanggal_status: itemData.tanggal_status || new Date().toISOString().slice(0, 10),
        jam_status: itemData.jam_status || new Date().toTimeString().slice(0, 5),
        pic_status: itemData.pic_status || '',
        condition: itemData.condition || 'baik',
        notes: itemData.notes || '',
        
        // Location data
        area: itemData.area || '',
        row: itemData.row || '',
        rack: itemData.rack || '',
        dimensi: itemData.dimensi || '',
        berat: Number(itemData.berat || 0),
        
        // Document data
        nomor_dokumen_pendukung: itemData.nomor_dokumen_pendukung || '',
        jenis_dokumen_pendukung: itemData.jenis_dokumen_pendukung || '',
        documents: itemData.documents || [],
        
        // Origin & destination
        origin: itemData.origin || '',
        destinasi: itemData.destinasi || '',
        custom_location: itemData.custom_location || '',
        
        // Activity history
        activity_history: [{
          id: `ACT-${Date.now()}`,
          timestamp: now,
          action: 'CREATED',
          status_from: null,
          status_to: 'masuk warehouse',
          quantity_masuk: Number(itemData.jumlah_masuk || 0),
          quantity_keluar: 0,
          pic: itemData.pic_status || '',
          notes: itemData.notes || 'Initial entry'
        }]
      };
      
      items.push(newItem);
      this._saveAllData(items);
      return newItem;
      
    } catch (error) {
      console.error('Error creating unified inventory item:', error);
      throw new Error('Failed to create inventory item');
    }
  },

  updateItem(id, updateData) {
    try {
      const items = this._getAllData();
      const index = items.findIndex(item => item.id === id);
      
      if (index === -1) {
        throw new Error('Item not found');
      }
      
      const existingItem = items[index];
      const now = new Date().toISOString();
      
      // Handle status transition validation
      if (updateData.status_barang && updateData.status_barang !== existingItem.status_barang) {
        const validTransitions = STATUS_TRANSITIONS[existingItem.status_barang] || [];
        if (!validTransitions.includes(updateData.status_barang)) {
          throw new Error(`Invalid status transition from "${existingItem.status_barang}" to "${updateData.status_barang}"`);
        }
        
        // Add activity history entry for status change
        if (!existingItem.activity_history) existingItem.activity_history = [];
        existingItem.activity_history.push({
          id: `ACT-${Date.now()}`,
          timestamp: now,
          action: 'STATUS_CHANGE',
          status_from: existingItem.status_barang,
          status_to: updateData.status_barang,
          quantity_masuk: Number(updateData.jumlah_masuk || existingItem.jumlah_masuk),
          quantity_keluar: Number(updateData.jumlah_keluar || existingItem.jumlah_keluar),
          pic: updateData.pic_status || existingItem.pic_status,
          notes: updateData.notes || 'Status updated'
        });
      }
      
      // Handle quantity updates
      const newJumlahMasuk = Number(updateData.jumlah_masuk ?? existingItem.jumlah_masuk);
      const newJumlahKeluar = Number(updateData.jumlah_keluar ?? existingItem.jumlah_keluar);
      const newJumlahSisa = newJumlahMasuk - newJumlahKeluar;
      
      // Validate quantity
      if (newJumlahSisa < 0) {
        throw new Error('Jumlah Sisa cannot be negative');
      }
      
      // Add quantity change activity
      if (updateData.jumlah_masuk !== undefined || updateData.jumlah_keluar !== undefined) {
        if (!existingItem.activity_history) existingItem.activity_history = [];
        existingItem.activity_history.push({
          id: `ACT-${Date.now()}`,
          timestamp: now,
          action: 'QUANTITY_CHANGE',
          status_from: existingItem.status_barang,
          status_to: updateData.status_barang || existingItem.status_barang,
          quantity_masuk: newJumlahMasuk,
          quantity_keluar: newJumlahKeluar,
          pic: updateData.pic_status || existingItem.pic_status,
          notes: updateData.notes || 'Quantity updated'
        });
      }
      
      // Update item data
      items[index] = {
        ...existingItem,
        ...updateData,
        jumlah_masuk: newJumlahMasuk,
        jumlah_keluar: newJumlahKeluar,
        jumlah_sisa: newJumlahSisa,
        updatedAt: now
      };
      
      this._saveAllData(items);
      return items[index];
      
    } catch (error) {
      console.error('Error updating unified inventory item:', error);
      throw error;
    }
  },

  deleteItem(id) {
    try {
      const items = this._getAllData();
      const filteredItems = items.filter(item => item.id !== id);
      this._saveAllData(filteredItems);
      return true;
    } catch (error) {
      console.error('Error deleting unified inventory item:', error);
      throw new Error('Failed to delete inventory item');
    }
  },

  // Quantity movement operations
  recordMovement(id, movementData) {
    try {
      const item = this.getItemById(id);
      if (!item) {
        throw new Error('Item not found');
      }
      
      const { type, quantity, pic, notes, documents } = movementData;
      const now = new Date().toISOString();
      
      let newJumlahMasuk = item.jumlah_masuk;
      let newJumlahKeluar = item.jumlah_keluar;
      
      switch (type) {
        case 'masuk':
          newJumlahMasuk += Number(quantity);
          break;
        case 'keluar':
          newJumlahKeluar += Number(quantity);
          if (newJumlahMasuk - newJumlahKeluar < 0) {
            throw new Error('Insufficient stock for outbound quantity');
          }
          break;
        default:
          throw new Error('Invalid movement type');
      }
      
      // Add movement activity
      if (!item.activity_history) item.activity_history = [];
      item.activity_history.push({
        id: `ACT-${Date.now()}`,
        timestamp: now,
        action: 'MOVEMENT',
        movement_type: type,
        quantity: Number(quantity),
        pic: pic || item.pic_status,
        notes: notes || '',
        documents: documents || []
      });
      
      return this.updateItem(id, {
        jumlah_masuk: newJumlahMasuk,
        jumlah_keluar: newJumlahKeluar,
        pic_status: pic || item.pic_status,
        notes: notes || item.notes,
        documents: documents || item.documents
      });
      
    } catch (error) {
      console.error('Error recording movement:', error);
      throw error;
    }
  },

  // Status transition with validation
  transitionStatus(id, newStatus, pic, notes) {
    try {
      const item = this.getItemById(id);
      if (!item) {
        throw new Error('Item not found');
      }
      
      const validTransitions = STATUS_TRANSITIONS[item.status_barang] || [];
      if (!validTransitions.includes(newStatus)) {
        throw new Error(`Cannot transition from "${item.status_barang}" to "${newStatus}"`);
      }
      
      const now = new Date().toISOString();
      
      return this.updateItem(id, {
        status_barang: newStatus,
        tanggal_status: now.slice(0, 10),
        jam_status: now.slice(11, 16),
        pic_status: pic || item.pic_status,
        notes: notes || item.notes
      });
      
    } catch (error) {
      console.error('Error transitioning status:', error);
      throw error;
    }
  },

  // Statistics and reporting
  getStatistics() {
    const items = this._getAllData();
    
    const stats = {
      totalItems: items.length,
      totalQuantity: items.reduce((sum, item) => sum + (item.jumlah_sisa || 0), 0),
      totalMasuk: items.reduce((sum, item) => sum + (item.jumlah_masuk || 0), 0),
      totalKeluar: items.reduce((sum, item) => sum + (item.jumlah_keluar || 0), 0),
      statusBreakdown: {},
      conditionBreakdown: {},
      picActivity: {},
      areaBreakdown: {},
      recentActivity: []
    };
    
    // Status breakdown
    items.forEach(item => {
      const status = item.status_barang || 'unknown';
      stats.statusBreakdown[status] = (stats.statusBreakdown[status] || 0) + 1;
      
      const condition = item.condition || 'unknown';
      stats.conditionBreakdown[condition] = (stats.conditionBreakdown[condition] || 0) + 1;
      
      const pic = item.pic_status || 'unassigned';
      stats.picActivity[pic] = (stats.picActivity[pic] || 0) + 1;
      
      const area = item.area || 'unassigned';
      stats.areaBreakdown[area] = (stats.areaBreakdown[area] || 0) + 1;
    });
    
    // Recent activity (last 10 items with activity history)
    stats.recentActivity = items
      .filter(item => item.activity_history && item.activity_history.length > 0)
      .sort((a, b) => {
        const lastActivityA = a.activity_history[a.activity_history.length - 1];
        const lastActivityB = b.activity_history[b.activity_history.length - 1];
        return new Date(lastActivityB.timestamp) - new Date(lastActivityA.timestamp);
      })
      .slice(0, 10)
      .map(item => ({
        id: item.id,
        no_dokumen: item.no_dokumen,
        nama_barang: item.nama_barang,
        lastActivity: item.activity_history[item.activity_history.length - 1]
      }));
    
    return stats;
  },

  // Data migration from old systems
  migrateFromLegacyData() {
    try {
      const migratedItems = [];
      
      // Migrate warehouse data
      try {
        const warehouseData = localStorage.getItem('warehouseData');
        if (warehouseData) {
          const warehouse = JSON.parse(warehouseData);
          if (warehouse.consignments) {
            warehouse.consignments.forEach(consignment => {
              const migratedItem = {
                awb: consignment.awbNumber,
                bl: consignment.blNumber,
                kode_barang: consignment.keterangan?.split(' - ')[0]?.replace('HS: ', '') || '',
                nama_barang: consignment.keterangan?.split(' - ')[1] || consignment.consignee,
                pemilik: consignment.consignee,
                jumlah_masuk: 100, // Default quantity
                status_barang: 'masuk warehouse',
                tanggal_status: consignment.tanggalMasuk || new Date().toISOString().slice(0, 10),
                pic_status: 'System Migration',
                area: consignment.lokasi?.split(',')[0]?.replace('Gudang ', '') || 'A',
                row: consignment.lokasi?.split(',')[1]?.trim()?.replace('Zona ', '') || '01',
                rack: consignment.lokasi?.split(',')[2]?.trim()?.replace('Rack ', '') || '01',
                notes: `Migrated from warehouse: ${consignment.status}`
              };
              
              try {
                const created = this.createItem(migratedItem);
                migratedItems.push(created);
              } catch (error) {
                console.warn('Failed to migrate warehouse item:', error);
              }
            });
          }
        }
      } catch (error) {
        console.warn('Error migrating warehouse data:', error);
      }
      
      // Migrate bridge inventory data
      try {
        const bridgeInventory = localStorage.getItem('bridgeInventory');
        if (bridgeInventory) {
          const inventory = JSON.parse(bridgeInventory);
          if (Array.isArray(inventory)) {
            inventory.forEach(item => {
              // Check if already migrated
              const existing = this._getAllData().find(existing => 
                existing.awb === item.awb && existing.bl === item.bl
              );
              
              if (!existing) {
                const migratedItem = {
                  awb: item.awb,
                  bl: item.bl,
                  kode_barang: item.kode_barang,
                  nama_barang: item.nama_barang,
                  pemilik: item.pemilik || item.consignee,
                  jumlah_masuk: item.jumlah_masuk || item.quantity || 0,
                  jumlah_keluar: item.jumlah_keluar || 0,
                  status_barang: item.status_barang || 'masuk warehouse',
                  tanggal_status: item.tanggal_status || new Date().toISOString().slice(0, 10),
                  pic_status: item.pic_status || 'System Migration',
                  area: item.area || 'A',
                  row: item.row || '01',
                  rack: item.rack || '01',
                  notes: 'Migrated from bridge inventory'
                };
                
                try {
                  const created = this.createItem(migratedItem);
                  migratedItems.push(created);
                } catch (error) {
                  console.warn('Failed to migrate inventory item:', error);
                }
              }
            });
          }
        }
      } catch (error) {
        console.warn('Error migrating bridge inventory data:', error);
      }
      
      return {
        success: true,
        migratedCount: migratedItems.length,
        items: migratedItems
      };
      
    } catch (error) {
      console.error('Error during data migration:', error);
      return {
        success: false,
        error: error.message,
        migratedCount: 0,
        items: []
      };
    }
  },

  // PIC management
  getPICList() {
    try {
      const savedPICs = localStorage.getItem('bridgePICList');
      const customPICs = savedPICs ? JSON.parse(savedPICs) : [];
      
      // Combine default and custom PICs, removing duplicates
      const allPICs = [...DEFAULT_PIC_LIST];
      customPICs.forEach(pic => {
        if (!allPICs.includes(pic)) {
          allPICs.push(pic);
        }
      });
      
      return allPICs;
    } catch (error) {
      console.error('Error getting PIC list:', error);
      return DEFAULT_PIC_LIST;
    }
  },

  addPIC(picName) {
    try {
      const savedPICs = localStorage.getItem('bridgePICList');
      const customPICs = savedPICs ? JSON.parse(savedPICs) : [];
      
      if (!customPICs.includes(picName)) {
        customPICs.push(picName);
        localStorage.setItem('bridgePICList', JSON.stringify(customPICs));
      }
      
      return true;
    } catch (error) {
      console.error('Error adding PIC:', error);
      return false;
    }
  },

  // Comprehensive data clearing
  clearAllData() {
    try {
      console.log('🗑️ Clearing all unified inventory data...');
      
      // Clear the main unified inventory storage
      localStorage.removeItem(UNIFIED_INVENTORY_KEY);
      
      // Clear related inventory storage keys
      const inventoryKeys = [
        'bridgeInventoryData',
        'bridgeInventory', 
        'bridge_inventory_update',
        'bridgeMutations',
        'bridgePendingSync',
        'bridge_inventory_data_cache'
      ];
      
      inventoryKeys.forEach(key => {
        const currentValue = localStorage.getItem(key);
        if (currentValue) {
          console.log(`🗑️ Clearing localStorage key: ${key}`);
          localStorage.removeItem(key);
        }
      });
      
      console.log('✅ All unified inventory data cleared successfully');
      return true;
    } catch (error) {
      console.error('❌ Error clearing unified inventory data:', error);
      return false;
    }
  }
};

// Create singleton instance
const unifiedInventoryService = new UnifiedInventoryService();

export default unifiedInventoryService;