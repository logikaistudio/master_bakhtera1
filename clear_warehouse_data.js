// Script to clear all warehouse data from browser localStorage
// Run this in the browser console on the warehouse management page

(function() {
  try {
    console.log('🧹 Clearing warehouse data...');

    // Clear warehouse data from localStorage
    localStorage.removeItem('warehouseData');

    // Also clear any related data that might be inconsistent
    localStorage.removeItem('bridgeInventoryData');
    localStorage.removeItem('bridgeData');

    console.log('✅ All warehouse and related data cleared from localStorage');
    console.log('🔄 Please refresh the page to see the changes');

    // Optional: Show alert to user
    alert('Data warehouse berhasil dibersihkan! Silakan refresh halaman.');

  } catch (error) {
    console.error('❌ Error clearing data:', error);
    alert('Error clearing data: ' + error.message);
  }
})();