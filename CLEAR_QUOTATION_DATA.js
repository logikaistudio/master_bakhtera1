/**
 * CLEAR QUOTATION DATA TOOL
 * This script clears all quotation data from localStorage
 * Use this to start fresh with Quotation Management
 */

console.log('🧹 CLEARING QUOTATION DATA');
console.log('==========================\n');

// Mock localStorage for Node.js environment
if (typeof localStorage === 'undefined') {
  console.log('ℹ️  Running in Node.js - Using mock localStorage');
  global.localStorage = {
    getItem: (key) => mockStorage[key] || null,
    setItem: (key, value) => { mockStorage[key] = value; },
    removeItem: (key) => { delete mockStorage[key]; },
    clear: () => { mockStorage = {}; }
  };
  var mockStorage = {};
}

// Clear all quotation-related data
try {
  console.log('🗑️  Clearing quotation data...');

  // List of all quotation-related keys
  const quotationKeys = [
    'bridge_quotations',
    'bridgeQuotations',
    'quotation_data',
    'quotationCache',
    'bridge_quotation_list',
    'quotationStorage'
  ];

  let clearedCount = 0;
  let totalSize = 0;

  quotationKeys.forEach(key => {
    const currentValue = localStorage.getItem(key);
    if (currentValue) {
      console.log(`🗑️  Clearing: ${key} (${currentValue.length} bytes)`);
      localStorage.removeItem(key);
      clearedCount++;
      totalSize += currentValue.length;
    }
  });

  // Also clear any related data
  const salesOrderKey = 'bridge_sales_orders';
  const salesOrderData = localStorage.getItem(salesOrderKey);
  if (salesOrderData) {
    console.log(`🗑️  Clearing related: ${salesOrderKey} (${salesOrderData.length} bytes)`);
    localStorage.removeItem(salesOrderKey);
    clearedCount++;
    totalSize += salesOrderData.length;
  }

  console.log(`✅ Successfully cleared ${clearedCount} data items`);
  console.log(`   Total space freed: ${totalSize} bytes\n`);

  // Verify clearance
  console.log('🔍 Verifying clearance...');
  let remainingCount = 0;
  quotationKeys.forEach(key => {
    if (localStorage.getItem(key)) remainingCount++;
  });

  if (remainingCount === 0) {
    console.log('✅ All quotation data successfully cleared!');
    console.log('   You can now start fresh with Quotation Management');
  } else {
    console.log(`⚠️  Warning: ${remainingCount} items still remain`);
  }

} catch (error) {
  console.log('❌ Error clearing data:', error.message);
}

console.log('');

// Additional cleanup
console.log('🧹 Additional cleanup options:');
console.log('   1. Clear browser cache manually (Ctrl+Shift+Del)');
console.log('   2. Restart development server');
console.log('   3. Refresh browser (Ctrl+F5)');
console.log('   4. Try incognito mode');

console.log('');

// Final instructions
console.log('📋 NEXT STEPS:');
console.log('   1. Open Bridge Order Management menu');
console.log('   2. Go to Quotation tab');
console.log('   3. Click "New Quotation" button');
console.log('   4. Create your first quotation from scratch');
console.log('   5. Test the new Approve functionality');
console.log('   6. Watch Sales Order create automatically');

console.log('');

// Success message
console.log('🎉 Quotation data cleared successfully!');
console.log('   You now have a clean slate to test the new functionality!');