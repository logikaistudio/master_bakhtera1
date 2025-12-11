/**
 * FORCE CLEAR ALL DATA - Browser Console Script
 * 
 * INSTRUCTIONS:
 * 1. Open browser DevTools (F12 or Cmd+Option+I)
 * 2. Go to Console tab
 * 3. Copy and paste this ENTIRE script
 * 4. Press Enter
 * 5. Script will show current data and clear everything
 * 6. Refresh page after completion
 */

(function () {
    console.log('%c🧹 FORCE CLEAR ALL DATA', 'background: #f56565; color: white; font-size: 20px; padding: 10px; border-radius: 5px;');
    console.log('');

    // Step 1: Display current localStorage data
    console.log('%c📊 CURRENT DATA IN LOCALSTORAGE:', 'background: #4299e1; color: white; font-size: 16px; padding: 5px;');
    const keys = Object.keys(localStorage);

    if (keys.length === 0) {
        console.log('%c✅ localStorage is already EMPTY', 'color: green; font-weight: bold;');
    } else {
        console.log(`Found ${keys.length} items in localStorage:`);
        console.table(
            keys.map(key => {
                const value = localStorage.getItem(key);
                const size = new Blob([value]).size;
                const sizeStr = size < 1024 ? size + ' B' : (size / 1024).toFixed(2) + ' KB';

                // Try to parse and show count
                let itemCount = '-';
                try {
                    const parsed = JSON.parse(value);
                    if (Array.isArray(parsed)) {
                        itemCount = parsed.length;
                    } else if (typeof parsed === 'object' && parsed !== null) {
                        // Check common data structure patterns
                        if (parsed.warehouses) itemCount = parsed.warehouses.length;
                        else if (parsed.consignments) itemCount = parsed.consignments.length;
                        else if (parsed.items) itemCount = parsed.items.length;
                        else itemCount = Object.keys(parsed).length;
                    }
                } catch (e) {
                    // Not JSON or parsing failed
                }

                return {
                    Key: key,
                    Size: sizeStr,
                    'Item Count': itemCount,
                    'Preview': value.substring(0, 50) + (value.length > 50 ? '...' : '')
                };
            })
        );
    }

    console.log('');

    // Step 2: Confirm deletion
    const confirmed = confirm(
        '⚠️ WARNING ⚠️\n\n' +
        `This will DELETE ${keys.length} items from localStorage.\n\n` +
        'Are you sure you want to proceed?'
    );

    if (!confirmed) {
        console.log('%c❌ Operation CANCELLED by user', 'color: orange; font-weight: bold;');
        return;
    }

    // Step 3: Clear everything
    console.log('%c🗑️ CLEARING ALL DATA...', 'background: #f56565; color: white; font-size: 16px; padding: 5px;');

    const deletedKeys = [...keys];

    // Clear localStorage completely
    localStorage.clear();

    // Set flag to disable sample data
    localStorage.setItem('bridge_disable_sample_data', 'true');

    console.log(`✅ Deleted ${deletedKeys.length} items from localStorage`);
    console.log('');

    // Step 4: Verify clearing
    console.log('%c✔️ VERIFICATION:', 'background: #48bb78; color: white; font-size: 16px; padding: 5px;');
    const remainingKeys = Object.keys(localStorage);
    console.log(`Remaining items in localStorage: ${remainingKeys.length}`);

    if (remainingKeys.length === 1 && remainingKeys[0] === 'bridge_disable_sample_data') {
        console.log('%c✅ SUCCESS! localStorage is now CLEAN', 'color: green; font-weight: bold; font-size: 14px;');
        console.log('%cOnly flag "bridge_disable_sample_data" remains (this is correct)', 'color: green;');
    } else if (remainingKeys.length === 0) {
        console.log('%c✅ SUCCESS! localStorage is COMPLETELY EMPTY', 'color: green; font-weight: bold; font-size: 14px;');
    } else {
        console.log('%c⚠️ WARNING: Some items still remain:', 'color: orange; font-weight: bold;');
        console.log(remainingKeys);
    }

    console.log('');

    // Step 5: Instructions
    console.log('%c📋 NEXT STEPS:', 'background: #4299e1; color: white; font-size: 16px; padding: 5px;');
    console.log('1. Close this DevTools window');
    console.log('2. Refresh the page (Cmd+R or Ctrl+R)');
    console.log('3. Navigate to any module (Customer, Vendor, Warehouse, etc.)');
    console.log('4. Verify that all show "No data available"');
    console.log('');
    console.log('%c⚡ Refreshing page in 3 seconds...', 'color: blue; font-weight: bold;');

    // Auto-refresh after 3 seconds
    setTimeout(() => {
        location.reload();
    }, 3000);

})();

// Alternative: If you want to check data without clearing, run this instead:
// Object.keys(localStorage).forEach(key => console.log(key, localStorage.getItem(key).length + ' bytes'));
