// Script to clear all correspondence data between inventory, warehouse, and customs systems
// Run this in the browser console on any BRIDGE application page
// This clears all inaccurate correspondence records as requested

(function() {
  try {
    console.log('🧹 Starting correspondence data cleanup...');
    console.log('📋 Clearing all correspondence records between inventory, warehouse, and customs systems');

    // Define all localStorage keys that contain correspondence data
    const correspondenceKeys = [
      // Customs-Warehouse-Inventory Correspondence Service
      'customsWarehouseInventoryCorrespondenceConfig',
      'customsWarehouseInventoryCorrespondenceHistory',

      // Warehouse-Inventory Auto Trigger Service
      'warehouseInventoryTriggerConfig',
      'warehouseInventorySyncHistory'
    ];

    let clearedCount = 0;
    let totalKeys = correspondenceKeys.length;

    // Clear each correspondence key
    correspondenceKeys.forEach(key => {
      try {
        const hadData = localStorage.getItem(key) !== null;
        localStorage.removeItem(key);

        if (hadData) {
          console.log(`🗑️ Cleared correspondence data: ${key}`);
          clearedCount++;
        } else {
          console.log(`ℹ️ No data found for: ${key}`);
        }
      } catch (error) {
        console.log(`⚠️ Could not clear ${key}:`, error.message);
      }
    });

    console.log('🎉 Correspondence data cleanup completed!');
    console.log('📊 Summary:');
    console.log(`   - Total correspondence keys checked: ${totalKeys}`);
    console.log(`   - Keys with data cleared: ${clearedCount}`);
    console.log('   - All correspondence records between inventory, warehouse, and customs systems have been removed');

    // Optional: Show alert to user
    alert(`Correspondence data cleared! ${clearedCount} data keys removed. Please refresh the page.`);

  } catch (error) {
    console.error('❌ Error during correspondence data cleanup:', error);
    alert('Error clearing correspondence data: ' + error.message);
  }
})();