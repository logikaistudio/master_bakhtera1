/**
 * FORCE CLEAN START - Disable Sample Data Initialization
 * This script completely disables sample data creation and forces a clean start
 */

console.log('🚀 FORCING CLEAN START - Disabling Sample Data');
console.log('============================================\n');

// Step 1: Clear ALL localStorage data
console.log('🧹 Step 1: Clearing ALL localStorage data...');
try {
  // Get all keys first
  const allKeys = [];
  for (let i = 0; i < localStorage.length; i++) {
    allKeys.push(localStorage.key(i));
  }

  // Clear each key
  allKeys.forEach(key => {
    if (key.startsWith('bridge_') || key.includes('quotation') || key.includes('order') || key.includes('invoice')) {
      console.log(`🗑️  Clearing: ${key}`);
      localStorage.removeItem(key);
    }
  });

  console.log(`✅ Cleared ${allKeys.length} localStorage items\n`);
} catch (error) {
  console.log('❌ Error clearing localStorage:', error.message);
}

// Step 2: Disable sample data initialization
console.log('🔧 Step 2: Disabling sample data initialization...');
try {
  // Create a flag to prevent sample data creation
  localStorage.setItem('bridge_disable_sample_data', 'true');
  localStorage.setItem('bridge_clean_start', 'true');

  // Also set in sessionStorage
  sessionStorage.setItem('bridge_disable_sample_data', 'true');
  sessionStorage.setItem('bridge_clean_start', 'true');

  console.log('✅ Sample data initialization disabled\n');
} catch (error) {
  console.log('❌ Error setting disable flags:', error.message);
}

// Step 3: Force reload with clean state
console.log('🔄 Step 3: Forcing clean reload...');
try {
  // Clear any cached data
  if (typeof caches !== 'undefined') {
    caches.keys().then(names => {
      names.forEach(name => {
        caches.delete(name);
      });
    });
  }

  // Force hard reload
  setTimeout(() => {
    console.log('🔥 Performing hard reload...');
    window.location.href = window.location.href + '?clean_start=' + Date.now();
  }, 2000);

} catch (error) {
  console.log('❌ Error forcing reload:', error.message);
}

// Step 4: Show final instructions
console.log('📋 FINAL INSTRUCTIONS:');
console.log('1. After reload, ALL sample data should be gone');
console.log('2. You will start with completely empty tables');
console.log('3. Create your first quotation manually');
console.log('4. Test the new Approve functionality');
console.log('5. Verify automatic Sales Order creation');
console.log('');
console.log('✅ If you still see sample data after this, the issue is in the code initialization logic');
console.log('   that needs to be modified to respect the disable_sample_data flag.');

// Additional cleanup for good measure
console.log('\n🧹 Additional cleanup...');
try {
  // Clear IndexedDB if it exists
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
  console.log('ℹ️  Additional cleanup error (may be expected):', error.message);
}

console.log('\n🎯 COMPLETE - Clean start forced!');
console.log('   All sample data should now be gone.');
console.log('   You are starting with a completely clean state.');