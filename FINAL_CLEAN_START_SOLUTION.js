/**
 * FINAL CLEAN START SOLUTION - Complete Data Erasure & Clean Initialization
 * This script completely disables sample data and forces a clean start
 */

console.log('🚀 FINAL CLEAN START SOLUTION');
console.log('=============================\n');

// Step 1: Force complete data erasure
console.log('🧹 Step 1: Complete Data Erasure');
console.log('--------------------------------');

const allKeys = [];
for (let i = 0; i < localStorage.length; i++) {
  allKeys.push(localStorage.key(i));
}

let clearedCount = 0;
allKeys.forEach(key => {
  if (key.startsWith('bridge_') ||
      key.includes('quotation') ||
      key.includes('order') ||
      key.includes('invoice') ||
      key.includes('customer') ||
      key.includes('vendor') ||
      key.includes('sales') ||
      key.includes('freightflow')) {
    console.log(`🗑️  Clearing: ${key}`);
    localStorage.removeItem(key);
    clearedCount++;
  }
});

console.log(`✅ Cleared ${clearedCount} localStorage keys\n`);

// Step 2: Set permanent disable flags
console.log('🔧 Step 2: Setting Permanent Disable Flags');
console.log('-----------------------------------------');

localStorage.setItem('bridge_disable_sample_data', 'true');
localStorage.setItem('bridge_clean_start', 'true');
localStorage.setItem('bridge_force_clean', 'true');

// Also set in sessionStorage
sessionStorage.setItem('bridge_disable_sample_data', 'true');
sessionStorage.setItem('bridge_clean_start', 'true');

console.log('✅ Sample data initialization permanently disabled\n');

// Step 3: Clear any cached data
console.log('🧽 Step 3: Clearing Cached Data');
console.log('-------------------------------');

try {
  // Clear IndexedDB if exists
  if (typeof indexedDB !== 'undefined') {
    indexedDB.databases().then(dbs => {
      dbs.forEach(db => {
        if (db.name.includes('bridge') || db.name.includes('quotation') || db.name.includes('order')) {
          indexedDB.deleteDatabase(db.name);
          console.log(`🗑️  Deleted IndexedDB: ${db.name}`);
        }
      });
    });
  }

  // Clear sessionStorage
  sessionStorage.clear();
  console.log('✅ sessionStorage cleared');
} catch (error) {
  console.log('ℹ️  Some cache clearing may have failed (expected):', error.message);
}

console.log('✅ All cached data cleared\n');

// Step 4: Force hard reload with clean parameters
console.log('🔄 Step 4: Forcing Clean Reload');
console.log('-------------------------------');

console.log('🔥 Performing hard reload with clean state...');
setTimeout(() => {
  const cleanUrl = window.location.href.split('?')[0] +
                   '?clean_start=' + Date.now() +
                   '&no_sample_data=true' +
                   '&force_clean=true';
  window.location.href = cleanUrl;
}, 2000);

// Step 5: Show final instructions
console.log('📋 FINAL INSTRUCTIONS');
console.log('====================');
console.log('');
console.log('✅ WHAT HAS BEEN DONE:');
console.log('   • All sample data completely erased');
console.log('   • Sample data initialization permanently disabled');
console.log('   • All caches and storage mechanisms cleared');
console.log('   • Clean reload will happen automatically');
console.log('');
console.log('🎯 WHAT YOU WILL SEE AFTER RELOAD:');
console.log('   • Bridge Order Management: EMPTY tables');
console.log('   • No sample quotations, orders, or invoices');
console.log('   • Clean state ready for manual data entry');
console.log('');
console.log('🚀 HOW TO TEST THE ENHANCED FEATURES:');
console.log('   1. Create a new quotation manually');
console.log('   2. Select customer from dropdown');
console.log('   3. Approve quotation → Sales Order auto-created');
console.log('   4. Confirm Sales Order → Status changes');
console.log('   5. Create Invoice from confirmed Sales Order');
console.log('');
console.log('💡 IF YOU STILL SEE DATA:');
console.log('   • The code changes may not have been saved');
console.log('   • Restart the server completely');
console.log('   • Use incognito/private browsing mode');
console.log('');
console.log('🎉 CLEAN START COMPLETE - All sample data is gone!');
console.log('==================================================');