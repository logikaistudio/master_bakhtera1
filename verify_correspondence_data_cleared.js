// Script to verify that all correspondence data has been cleared
// Run this in the browser console after running the clear script

(function() {
  try {
    console.log('🔍 Verifying correspondence data cleanup...');

    // Define all localStorage keys that should contain correspondence data
    const correspondenceKeys = [
      // Customs-Warehouse-Inventory Correspondence Service
      'customsWarehouseInventoryCorrespondenceConfig',
      'customsWarehouseInventoryCorrespondenceHistory',

      // Warehouse-Inventory Auto Trigger Service
      'warehouseInventoryTriggerConfig',
      'warehouseInventorySyncHistory'
    ];

    let remainingData = [];
    let totalKeys = correspondenceKeys.length;

    // Check each correspondence key
    correspondenceKeys.forEach(key => {
      try {
        const data = localStorage.getItem(key);
        if (data !== null) {
          console.log(`❌ Data still exists for: ${key}`);
          remainingData.push(key);
        } else {
          console.log(`✅ No data found for: ${key}`);
        }
      } catch (error) {
        console.log(`⚠️ Could not check ${key}:`, error.message);
      }
    });

    console.log('📊 Verification Summary:');
    console.log(`   - Total correspondence keys checked: ${totalKeys}`);
    console.log(`   - Keys with remaining data: ${remainingData.length}`);

    if (remainingData.length === 0) {
      console.log('🎉 SUCCESS: All correspondence data has been cleared!');
      console.log('   - Customs-Warehouse-Inventory correspondence: ✅ Cleared');
      console.log('   - Warehouse-Inventory sync history: ✅ Cleared');
      console.log('   - All related configurations: ✅ Cleared');

      alert('✅ Verification successful! All correspondence data has been cleared.');
    } else {
      console.log('⚠️ WARNING: Some correspondence data still exists:');
      remainingData.forEach(key => console.log(`   - ${key}`));

      alert(`⚠️ Warning: ${remainingData.length} correspondence data keys still contain data.`);
    }

  } catch (error) {
    console.error('❌ Error during verification:', error);
    alert('Error during verification: ' + error.message);
  }
})();