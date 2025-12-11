/**
 * Base CRUD Service Class
 * Provides standard CRUD operations that can be extended by specific services
 */
class CrudService {
  constructor(storageKey, apiEndpoint = null) {
    this.storageKey = storageKey;
    this.apiEndpoint = apiEndpoint;
    this.apiBase = process.env.REACT_APP_API_BASE || 'http://localhost:4000/api';
  }

  // Storage operations
  _getFromStorage() {
    try {
      const data = localStorage.getItem(this.storageKey);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error(`Error reading from localStorage (${this.storageKey}):`, error);
      return [];
    }
  }

  _saveToStorage(data) {
    try {
      localStorage.setItem(this.storageKey, JSON.stringify(data));
      return true;
    } catch (error) {
      console.error(`Error saving to localStorage (${this.storageKey}):`, error);
      return false;
    }
  }

  // API operations
  async _apiRequest(endpoint, options = {}) {
    try {
      const url = `${this.apiBase}${endpoint}`;
      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers
        },
        ...options
      });

      if (!response.ok) {
        throw new Error(`API request failed: ${response.status} ${response.statusText}`);
      }

      return await response.json();
    } catch (error) {
      console.error(`API request failed for ${endpoint}:`, error);
      throw error;
    }
  }

  // Standard CRUD methods
  async getAll() {
    try {
      // Try API first
      if (this.apiEndpoint) {
        try {
          const response = await this._apiRequest(`/${this.apiEndpoint}`);
          const data = response[this.apiEndpoint] || response.data || [];
          // Cache in localStorage
          this._saveToStorage(data);
          return data;
        } catch (apiError) {
          console.warn(`API not available for ${this.apiEndpoint}, falling back to localStorage:`, apiError.message);
        }
      }

      // Fallback to localStorage
      return this._getFromStorage();
    } catch (error) {
      console.error(`Error in getAll for ${this.storageKey}:`, error);
      return [];
    }
  }

  async getById(id) {
    try {
      // Try API first
      if (this.apiEndpoint) {
        try {
          const response = await this._apiRequest(`/${this.apiEndpoint}/${id}`);
          return response[this.apiEndpoint.slice(0, -1)] || response.data; // Remove 's' from endpoint
        } catch (apiError) {
          console.warn(`API not available for ${this.apiEndpoint}/${id}, falling back to localStorage:`, apiError.message);
        }
      }

      // Fallback to localStorage
      const items = this._getFromStorage();
      return items.find(item => item.id === id);
    } catch (error) {
      console.error(`Error in getById for ${this.storageKey}:`, error);
      return null;
    }
  }

  async create(data) {
    try {
      const newItem = {
        ...data,
        id: data.id || `${this.storageKey.slice(0, -1)}_${Date.now()}`, // Remove 's' and add timestamp
        createdAt: data.createdAt || new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };

      // Try API first
      if (this.apiEndpoint) {
        try {
          const response = await this._apiRequest(`/${this.apiEndpoint}`, {
            method: 'POST',
            body: JSON.stringify(newItem)
          });
          const createdItem = response[this.apiEndpoint.slice(0, -1)] || response.data;

          // Update localStorage cache
          const items = this._getFromStorage();
          items.push(createdItem);
          this._saveToStorage(items);

          return createdItem;
        } catch (apiError) {
          console.warn(`API creation failed for ${this.apiEndpoint}, using localStorage fallback:`, apiError.message);
        }
      }

      // Fallback to localStorage
      const items = this._getFromStorage();
      items.push(newItem);
      this._saveToStorage(items);

      return newItem;
    } catch (error) {
      console.error(`Error in create for ${this.storageKey}:`, error);
      throw error;
    }
  }

  async update(id, data) {
    try {
      const updateData = {
        ...data,
        updatedAt: new Date().toISOString()
      };

      // Try API first
      if (this.apiEndpoint) {
        try {
          const response = await this._apiRequest(`/${this.apiEndpoint}/${id}`, {
            method: 'PUT',
            body: JSON.stringify(updateData)
          });
          const updatedItem = response[this.apiEndpoint.slice(0, -1)] || response.data;

          // Update localStorage cache
          const items = this._getFromStorage();
          const index = items.findIndex(item => item.id === id);
          if (index !== -1) {
            items[index] = updatedItem;
            this._saveToStorage(items);
          }

          return updatedItem;
        } catch (apiError) {
          console.warn(`API update failed for ${this.apiEndpoint}/${id}, using localStorage fallback:`, apiError.message);
        }
      }

      // Fallback to localStorage
      const items = this._getFromStorage();
      const index = items.findIndex(item => item.id === id);
      if (index === -1) {
        throw new Error('Item not found');
      }

      items[index] = { ...items[index], ...updateData };
      this._saveToStorage(items);

      return items[index];
    } catch (error) {
      console.error(`Error in update for ${this.storageKey}:`, error);
      throw error;
    }
  }

  async delete(id) {
    try {
      // Try API first
      if (this.apiEndpoint) {
        try {
          await this._apiRequest(`/${this.apiEndpoint}/${id}`, {
            method: 'DELETE'
          });

          // Update localStorage cache
          const items = this._getFromStorage();
          const filteredItems = items.filter(item => item.id !== id);
          this._saveToStorage(filteredItems);

          return true;
        } catch (apiError) {
          console.warn(`API delete failed for ${this.apiEndpoint}/${id}, using localStorage fallback:`, apiError.message);
        }
      }

      // Fallback to localStorage
      const items = this._getFromStorage();
      const filteredItems = items.filter(item => item.id !== id);
      this._saveToStorage(filteredItems);

      return true;
    } catch (error) {
      console.error(`Error in delete for ${this.storageKey}:`, error);
      throw error;
    }
  }

  // Utility methods
  async findByField(field, value) {
    const items = await this.getAll();
    return items.filter(item => item[field] === value);
  }

  async count() {
    const items = await this.getAll();
    return items.length;
  }

  async exists(id) {
    const item = await this.getById(id);
    return !!item;
  }

  // Bulk operations
  async bulkCreate(items) {
    const results = [];
    for (const item of items) {
      try {
        const result = await this.create(item);
        results.push({ success: true, data: result });
      } catch (error) {
        results.push({ success: false, error: error.message, data: item });
      }
    }
    return results;
  }

  async bulkUpdate(updates) {
    const results = [];
    for (const { id, data } of updates) {
      try {
        const result = await this.update(id, data);
        results.push({ success: true, data: result });
      } catch (error) {
        results.push({ success: false, error: error.message, id, data });
      }
    }
    return results;
  }

  async bulkDelete(ids) {
    const results = [];
    for (const id of ids) {
      try {
        await this.delete(id);
        results.push({ success: true, id });
      } catch (error) {
        results.push({ success: false, error: error.message, id });
      }
    }
    return results;
  }

  // Clear all data
  clearAll() {
    try {
      localStorage.removeItem(this.storageKey);
      return true;
    } catch (error) {
      console.error(`Error clearing data for ${this.storageKey}:`, error);
      return false;
    }
  }
}

export default CrudService;