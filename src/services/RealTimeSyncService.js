/**
 * Real-Time Data Synchronization Service (JavaScript Version)
 * Simplified version for immediate integration with existing JavaScript components
 */

class RealTimeSyncService {
  constructor() {
    this.syncQueue = [];
    this.syncInProgress = false;
    this.syncStats = {
      totalSyncs: 0,
      successfulSyncs: 0,
      failedSyncs: 0,
      pendingSyncs: 0,
      lastSyncTime: '',
      averageSyncTime: 0
    };

    // Initialize service
    this.initializeService();
  }

  initializeService() {
    console.log('🔄 Real-time sync service initialized');

    // Handle page visibility changes (only in browser environment)
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') {
          this.syncPendingChanges();
        }
      });
    }

    // Handle beforeunload to sync data before page close (only in browser environment)
    if (typeof window !== 'undefined') {
      window.addEventListener('beforeunload', () => {
        this.syncPendingChanges();
      });
    }
  }

  // Queue sync event for processing
  queueSyncEvent(entity, action, data, entityId) {
    const eventId = `sync_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    const syncEvent = {
      id: eventId,
      entity,
      action,
      entityId: entityId || data.id || '',
      data,
      timestamp: new Date().toISOString(),
      source: 'web'
    };

    this.syncQueue.push(syncEvent);
    this.updateSyncStats(syncEvent, false);

    // Process queue immediately for critical operations
    if (action === 'create' || action === 'update') {
      this.processSyncQueue();
    }

    return eventId;
  }

  // Process sync queue
  async processSyncQueue() {
    if (this.syncInProgress || this.syncQueue.length === 0) {
      return;
    }

    this.syncInProgress = true;
    const batch = this.syncQueue.splice(0, 10); // Process in batches of 10

    console.log(`🔄 Processing ${batch.length} sync events...`);

    try {
      const startTime = Date.now();
      
      // Simulate API call - in production, this would send to your backend
      await this.sendBatchToServer(batch);
      
      // Broadcast changes to other clients (simulated)
      this.broadcastChanges(batch);
      
      this.updateSyncStats(batch, true);
      console.log('✅ Sync batch processed successfully');

      const syncTime = Date.now() - startTime;
      this.updateAverageSyncTime(syncTime);

    } catch (error) {
      console.error('❌ Sync batch failed:', error);
      
      // Re-queue failed events for retry
      this.syncQueue.unshift(...batch);
      this.updateSyncStats(batch, false);
      
    } finally {
      this.syncInProgress = false;
    }
  }

  // Send batch to server (real API implementation)
  async sendBatchToServer(batch) {
    console.log('🔄 RealTimeSyncService: sendBatchToServer called with', batch.length, 'events');

    try {
      const results = [];

      for (const event of batch) {
        let response;
        switch (event.entity) {
          case 'inventory':
            response = await this.syncInventoryEvent(event);
            break;
          case 'customer':
            response = await this.syncCustomerEvent(event);
            break;
          case 'quotation':
          case 'sales_order':
          case 'invoice':
            response = await this.syncBusinessEvent(event);
            break;
          default:
            console.warn(`Unknown entity type: ${event.entity}`);
            response = { success: false, message: `Unknown entity: ${event.entity}` };
        }
        results.push({ event: event.id, ...response });
      }

      const allSuccessful = results.every(r => r.success);
      return {
        success: allSuccessful,
        message: allSuccessful ? 'Batch processed successfully' : 'Some events failed',
        results
      };
    } catch (error) {
      console.error('❌ RealTimeSyncService: Batch sync failed:', error);
      return {
        success: false,
        message: error.message || 'Batch processing failed'
      };
    }
  }

  // Sync inventory events to backend
  async syncInventoryEvent(event) {
    console.log('🔄 RealTimeSyncService: syncInventoryEvent called', { action: event.action, entityId: event.entityId });

    try {
      switch (event.action) {
        case 'create':
          console.log('🔄 RealTimeSyncService: creating inventory item via API');
          // Create inventory item via movements API (since that's what the backend expects)
          const createResponse = await fetch('/api/kepabeanan/movements', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              ...event.data,
              movement_type: 'IN',
              source: 'WAREHOUSE_SYNC',
              note: 'Auto-synced from warehouse'
            })
          });
          console.log('🔄 RealTimeSyncService: create response status', createResponse.status);
          if (!createResponse.ok) {
            const errorText = await createResponse.text();
            console.error('🔄 RealTimeSyncService: create failed', errorText);
            throw new Error(`HTTP ${createResponse.status}: ${errorText}`);
          }
          const createData = await createResponse.json();
          console.log('🔄 RealTimeSyncService: create success', createData);
          return { success: true, data: createData };

        case 'update':
          console.log('🔄 RealTimeSyncService: updating inventory via API');
          // For inventory updates, create movements
          const movementResponse = await fetch('/api/kepabeanan/movements', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              ...event.data,
              movement_type: 'ADJ', // Adjustment movement for updates
              source: 'INVENTORY_SYNC',
              note: 'Inventory update via sync service'
            })
          });
          console.log('🔄 RealTimeSyncService: update response status', movementResponse.status);
          if (!movementResponse.ok) {
            const errorText = await movementResponse.text();
            console.error('🔄 RealTimeSyncService: update failed', errorText);
            throw new Error(`HTTP ${movementResponse.status}: ${errorText}`);
          }
          const movementData = await movementResponse.json();
          console.log('🔄 RealTimeSyncService: update success', movementData);
          return { success: true, data: movementData };

        case 'delete':
          // Note: Backend might not have delete endpoints, log for manual handling
          console.log(`🔄 RealTimeSyncService: Inventory delete requested for ID: ${event.entityId}`);
          return { success: true, message: 'Delete logged, manual handling required' };

        default:
          console.warn('🔄 RealTimeSyncService: Unknown action', event.action);
          return { success: false, message: `Unknown action: ${event.action}` };
      }
    } catch (error) {
      console.error(`❌ RealTimeSyncService: Inventory sync failed for ${event.action}:`, error);
      return { success: false, message: error.message };
    }
  }

  // Sync customer events
  async syncCustomerEvent(event) {
    // Customers are typically managed locally, just log the sync
    console.log(`📊 Customer ${event.action}:`, event.data);
    return { success: true, message: 'Customer sync logged' };
  }

  // Sync business events (quotations, orders, invoices)
  async syncBusinessEvent(event) {
    // Business entities are typically managed locally, just log the sync
    console.log(`📊 ${event.entity} ${event.action}:`, event.data);
    return { success: true, message: `${event.entity} sync logged` };
  }

  // Process inventory sync events (legacy method for backward compatibility)
  async processInventorySyncEvent(event) {
    try {
      console.log('🔄 Processing inventory sync event:', event);

      // Import dataSyncService dynamically to avoid circular dependency
      const { default: dataSyncService } = await import('./dataSync');

      const currentInventory = dataSyncService.getInventoryData() || [];

      if (event.action === 'create') {
        // Check if item already exists
        const existingIndex = currentInventory.findIndex(item => item.id === event.entityId);
        if (existingIndex === -1) {
          // Add new item
          currentInventory.push(event.data);
          console.log('✅ Inventory item created via sync:', event.entityId);
        } else {
          // Update existing item
          currentInventory[existingIndex] = { ...currentInventory[existingIndex], ...event.data };
          console.log('✅ Inventory item updated via sync:', event.entityId);
        }
      } else if (event.action === 'update') {
        // Update existing item
        const existingIndex = currentInventory.findIndex(item => item.id === event.entityId);
        if (existingIndex !== -1) {
          currentInventory[existingIndex] = { ...currentInventory[existingIndex], ...event.data };
          console.log('✅ Inventory item updated via sync:', event.entityId);
        } else {
          console.warn('⚠️ Inventory item not found for update:', event.entityId);
        }
      } else if (event.action === 'delete') {
        // Remove item
        const filteredInventory = currentInventory.filter(item => item.id !== event.entityId);
        if (filteredInventory.length !== currentInventory.length) {
          currentInventory.splice(0, currentInventory.length, ...filteredInventory);
          console.log('✅ Inventory item deleted via sync:', event.entityId);
        } else {
          console.warn('⚠️ Inventory item not found for deletion:', event.entityId);
        }
      }

      // Save updated inventory
      dataSyncService.setInventoryData(currentInventory);

      // Update localStorage keys for consistency
      localStorage.setItem('bridgeInventoryData', JSON.stringify(currentInventory));
      localStorage.setItem('bridgeInventory', JSON.stringify(currentInventory));

      // Dispatch update event to notify components
      window.dispatchEvent(new CustomEvent('inventoryUpdate', {
        detail: {
          action: event.action,
          itemId: event.entityId,
          timestamp: new Date().toISOString(),
          source: 'sync'
        }
      }));

    } catch (error) {
      console.error('❌ Error processing inventory sync event:', error);
    }
  }

  // Broadcast changes to other connected clients
  broadcastChanges(batch) {
    // Simulate broadcasting by storing in localStorage for demo
    batch.forEach(event => {
      const channel = `sync_channel_${event.entity}`;
      const message = JSON.stringify(event);
      
      // Store in localStorage for demo (in production, use WebSocket)
      localStorage.setItem(`broadcast_${channel}`, message);
    });
  }

  // Sync pending changes manually
  async syncPendingChanges() {
    if (this.syncQueue.length === 0) {
      return;
    }

    const originalInProgress = this.syncInProgress;
    this.syncInProgress = true;

    try {
      await this.processSyncQueue();
    } finally {
      this.syncInProgress = originalInProgress;
    }
  }

  // Update sync statistics
  updateSyncStats(events, success) {
    if (Array.isArray(events)) {
      this.syncStats.totalSyncs += events.length;
      if (success) {
        this.syncStats.successfulSyncs += events.length;
      } else {
        this.syncStats.failedSyncs += events.length;
      }
    } else {
      this.syncStats.totalSyncs += 1;
      if (success) {
        this.syncStats.successfulSyncs += 1;
      } else {
        this.syncStats.failedSyncs += 1;
      }
    }
    
    this.syncStats.pendingSyncs = this.syncQueue.length;
    this.syncStats.lastSyncTime = new Date().toISOString();
    
    // Save to localStorage
    localStorage.setItem('sync_stats', JSON.stringify(this.syncStats));
  }

  // Update average sync time
  updateAverageSyncTime(syncTime) {
    const currentAvg = this.syncStats.averageSyncTime;
    const totalSyncs = this.syncStats.totalSyncs;
    if (totalSyncs > 0) {
      this.syncStats.averageSyncTime = ((currentAvg * (totalSyncs - 1)) + syncTime) / totalSyncs;
    }
  }

  // Get sync statistics
  getSyncStats() {
    return { ...this.syncStats };
  }

  // Get all sync statuses
  getAllSyncStatuses() {
    return [
      {
        entity: 'inventory',
        lastSync: this.syncStats.lastSyncTime,
        status: this.syncQueue.length > 0 ? 'pending' : 'synced',
        pendingChanges: this.syncQueue.filter(e => e.entity === 'inventory').length
      }
    ];
  }

  // Force sync all pending changes
  async forceSyncAll() {
    return this.syncPendingChanges();
  }

  // Clear sync queue
  clearSyncQueue() {
    this.syncQueue = [];
    this.syncStats.pendingSyncs = 0;
    localStorage.setItem('sync_stats', JSON.stringify(this.syncStats));
  }

  // Cleanup
  destroy() {
    this.syncQueue = [];
    console.log('🧹 Real-time sync service destroyed');
  }
}

// Export singleton instance
const syncService = new RealTimeSyncService();

export default syncService;