// Vendor API Service
// Extends CrudService for standard CRUD operations

import CrudService from './CrudService';

class VendorService extends CrudService {
  constructor() {
    super('bridgeVendors', 'vendors');
  }

  // Override getAll to use fetchVendors naming for backward compatibility
  async fetchVendors() {
    return this.getAll();
  }

  // Override getById to use fetchVendor naming for backward compatibility
  async fetchVendor(id) {
    return this.getById(id);
  }

  // Override create to use createVendor naming for backward compatibility
  async createVendor(vendorData) {
    return this.create(vendorData);
  }

  // Override update to use updateVendor naming for backward compatibility
  async updateVendor(id, vendorData) {
    return this.update(id, vendorData);
  }

  // Override delete to use deleteVendor naming for backward compatibility
  async deleteVendor(id) {
    return this.delete(id);
  }

  // Additional vendor-specific methods
  async findByEmail(email) {
    return this.findByField('email', email);
  }

  async findByCompanyName(companyName) {
    const vendors = await this.getAll();
    return vendors.filter(vendor =>
      vendor.companyName?.toLowerCase().includes(companyName.toLowerCase())
    );
  }

  async getActiveVendors() {
    const vendors = await this.getAll();
    return vendors.filter(vendor => vendor.status === 'Active');
  }

  async getVendorsByServiceType(serviceType) {
    const vendors = await this.getAll();
    return vendors.filter(vendor => vendor.serviceType === serviceType);
  }

  async getTopRatedVendors() {
    const vendors = await this.getAll();
    return vendors
      .filter(vendor => vendor.rating >= 4.0)
      .sort((a, b) => (b.rating || 0) - (a.rating || 0));
  }
}

// Create singleton instance
const vendorService = new VendorService();

export default vendorService;

// Export individual functions for backward compatibility
export const fetchVendors = (vendorService.fetchVendors).bind(vendorService);
export const fetchVendor = (vendorService.fetchVendor).bind(vendorService);
export const createVendor = (vendorService.createVendor).bind(vendorService);
export const updateVendor = (vendorService.updateVendor).bind(vendorService);
export const deleteVendor = (vendorService.deleteVendor).bind(vendorService);
