const API_BASE = process.env.REACT_APP_API_BASE || 'http://localhost:4000/api';

export async function fetchInbound(filters = {}) {
  const qs = new URLSearchParams();
  qs.set('type', 'IN'); // Filter for inbound movements
  if (filters.startDate) qs.set('start', filters.startDate);
  if (filters.endDate) qs.set('end', filters.endDate);
  if (filters.item) qs.set('item', filters.item);
  const url = `${API_BASE}/inventory/movements?${qs.toString()}`;
  const res = await fetch(url);
  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Fetch inbound failed: ${res.status} ${res.statusText} - ${errorText}`);
  }
  const data = await res.json();
  
  // Calculate summary if not provided
  if (data.rows && !data.summary) {
    const totalValue = data.rows.reduce((sum, row) => sum + (parseFloat(row.value_amount) || 0), 0);
    const totalQtyIn = data.rows.reduce((sum, row) => sum + (parseInt(row.qty) || 0), 0);
    
    data.summary = {
      totalRows: data.rows.length,
      totalValue: totalValue,
      totalValueIDR: totalValue,
      totalQtyIn: totalQtyIn
    };
  }
  
  return data;
}

export async function fetchOutbound(filters = {}) {
  const qs = new URLSearchParams();
  qs.set('type', 'OUT'); // Filter for outbound movements
  if (filters.startDate) qs.set('start', filters.startDate);
  if (filters.endDate) qs.set('end', filters.endDate);
  if (filters.item) qs.set('item', filters.item);
  const url = `${API_BASE}/inventory/movements?${qs.toString()}`;
  const res = await fetch(url);
  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Fetch outbound failed: ${res.status} ${res.statusText} - ${errorText}`);
  }
  const data = await res.json();
  
  // Calculate summary if not provided
  if (data.rows && !data.summary) {
    const totalValue = data.rows.reduce((sum, row) => sum + (parseFloat(row.value_amount) || 0), 0);
    const totalQtyOut = data.rows.reduce((sum, row) => sum + (parseInt(row.qty) || 0), 0);
    
    data.summary = {
      totalRows: data.rows.length,
      totalValue: totalValue,
      totalValueIDR: totalValue,
      totalQtyOut: totalQtyOut
    };
  }
  
  return data;
}

export async function createItem(payload) {
  const res = await fetch(`${API_BASE}/inventory/items`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
  if (!res.ok) throw new Error('Create item failed');
  return res.json();
}

export async function fetchItems() {
  const res = await fetch(`${API_BASE}/inventory/items`);
  if (!res.ok) throw new Error('Fetch items failed');
  return res.json();
}

export async function createMovement(payload) {
  const url = `${API_BASE}/inventory/movements`;
  const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
  if (!res.ok) throw new Error('Create movement failed');
  return res.json();
}

export async function updateMovement(id, payload) {
  const url = `${API_BASE}/inventory/movements/${id}`;
  const res = await fetch(url, { 
    method: 'PUT', 
    headers: { 'Content-Type': 'application/json' }, 
    body: JSON.stringify(payload) 
  });
  if (!res.ok) throw new Error('Update movement failed');
  return res.json();
}

export async function deleteMovement(id) {
  const url = `${API_BASE}/inventory/movements/${id}`;
  const res = await fetch(url, { method: 'DELETE' });
  if (!res.ok) throw new Error('Delete movement failed');
  return res.json();
}

export async function fetchInventoryMovements(filters = {}) {
  const qs = new URLSearchParams();
  if (filters.startDate) qs.set('start', filters.startDate);
  if (filters.endDate) qs.set('end', filters.endDate);
  if (filters.item) qs.set('item', filters.item);
  if (filters.type) qs.set('type', filters.type);
  const res = await fetch(`${API_BASE}/inventory/movements?${qs.toString()}`);
  if (!res.ok) throw new Error('Fetch inventory movements failed');
  return res.json();
}

export async function fetchLocations() {
  const res = await fetch(`${API_BASE}/inventory/locations`);
  if (!res.ok) throw new Error('Fetch locations failed');
  return res.json();
}

export async function createLocation(payload) {
  const res = await fetch(`${API_BASE}/inventory/locations`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
  if (!res.ok) throw new Error('Create location failed');
  return res.json();
}

export async function fetchMutasiAggregation(type, filters = {}) {
  const qs = new URLSearchParams();
  if (filters.startDate) qs.set('start', filters.startDate);
  if (filters.endDate) qs.set('end', filters.endDate);
  if (filters.item) qs.set('item', filters.item);
  // Include type filter so backend narrows by item_group
  if (type) qs.set('type', type);
  // Unified endpoint: fetch from inventory aggregations
  const url = `${API_BASE}/inventory/aggregations/mutasi?${qs.toString()}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Fetch failed');
  return res.json();
}

export async function fetchWip(filters = {}) {
  const qs = new URLSearchParams();
  if (filters.date) qs.set('date', filters.date);
  const url = `${API_BASE}/kepabeanan/reports/wip?${qs.toString()}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Fetch failed');
  return res.json();
}

export async function fetchMutasiBahan(filters = {}) {
  // Use unified aggregation endpoint with type=bahan
  return fetchMutasiAggregation('bahan', filters);
}

export async function migrateBridgeInventory(payload = []) {
  const url = `${API_BASE}/inventory/migrate_bridge`;
  const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
  if (!res.ok) throw new Error('Migration failed');
  return res.json();
}

export async function fetchRejectData(filters = {}) {
  const qs = new URLSearchParams();
  if (filters.startDate) qs.set('start', filters.startDate);
  if (filters.endDate) qs.set('end', filters.endDate);
  if (filters.rejectType) qs.set('type', filters.rejectType);
  const url = `${API_BASE}/kepabeanan/reports/reject?${qs.toString()}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error('Fetch reject data failed');
  return res.json();
}

export default {
  fetchInbound,
  fetchOutbound,
  fetchItems,
  createItem,
  createMovement,
  updateMovement,
  deleteMovement,
  fetchInventoryMovements,
  fetchLocations,
  createLocation,
  fetchMutasiAggregation,
  fetchWip,
  fetchMutasiBahan,
  migrateBridgeInventory,
  fetchRejectData
};
