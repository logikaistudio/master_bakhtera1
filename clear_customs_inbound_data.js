// Script to clear all customs inbound (Pabean - Laporan barang masuk) data from the server
// Run with: node clear_customs_inbound_data.js

const http = require('http');
const https = require('https');

function makeRequest(options, data = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', (chunk) => {
        body += chunk;
      });
      res.on('end', () => {
        try {
          const json = JSON.parse(body);
          resolve({ statusCode: res.statusCode, data: json });
        } catch (e) {
          resolve({ statusCode: res.statusCode, data: body });
        }
      });
    });

    req.on('error', (err) => {
      reject(err);
    });

    if (data) {
      req.write(data);
    }
    req.end();
  });
}

async function clearInboundData() {
  const API_BASE = 'http://localhost:4000/api';

  try {
    console.log('🧹 Clearing customs inbound data...');

    // First, fetch all inbound movements
    const fetchOptions = {
      hostname: 'localhost',
      port: 4000,
      path: '/api/inventory/movements?type=IN',
      method: 'GET',
      headers: {
        'Content-Type': 'application/json'
      }
    };

    const response = await makeRequest(fetchOptions);
    if (response.statusCode !== 200) {
      throw new Error('Failed to fetch inbound movements');
    }

    const movements = response.data.rows || [];

    if (movements.length === 0) {
      console.log('✅ No inbound movements found to delete');
      return;
    }

    console.log(`📋 Found ${movements.length} inbound movements to delete`);

    // Delete each movement
    let deletedCount = 0;
    for (const movement of movements) {
      try {
        const deleteOptions = {
          hostname: 'localhost',
          port: 4000,
          path: `/api/inventory/movements/${movement.id}`,
          method: 'DELETE',
          headers: {
            'Content-Type': 'application/json'
          }
        };

        const deleteResponse = await makeRequest(deleteOptions);

        if (deleteResponse.statusCode === 200 || deleteResponse.statusCode === 204) {
          deletedCount++;
          console.log(`✅ Deleted movement: ${movement.doc_number} (${movement.item_code})`);
        } else {
          console.error(`❌ Failed to delete movement ${movement.id}:`, deleteResponse.statusCode);
        }
      } catch (error) {
        console.error(`❌ Error deleting movement ${movement.id}:`, error);
      }
    }

    console.log(`✅ Successfully deleted ${deletedCount} out of ${movements.length} inbound movements`);
    console.log('🔄 Data Pabean - Laporan barang masuk berhasil dibersihkan!');

  } catch (error) {
    console.error('❌ Error clearing data:', error);
    process.exit(1);
  }
}

// Execute the clearing function
clearInboundData();