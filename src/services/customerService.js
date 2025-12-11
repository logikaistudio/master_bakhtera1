// Customer API Service
// Extends CrudService for standard CRUD operations

import CrudService from './CrudService';

class CustomerService extends CrudService {
  constructor() {
    super('bridgeCustomers', 'customers');
  }

  // Override getAll to use fetchCustomers naming for backward compatibility
  async fetchCustomers() {
    return this.getAll();
  }

  // Override getById to use fetchCustomer naming for backward compatibility
  async fetchCustomer(id) {
    return this.getById(id);
  }

  // Override create to use createCustomer naming for backward compatibility
  async createCustomer(customerData) {
    return this.create(customerData);
  }

  // Override update to use updateCustomer naming for backward compatibility
  async updateCustomer(id, customerData) {
    return this.update(id, customerData);
  }

  // Override delete to use deleteCustomer naming for backward compatibility
  async deleteCustomer(id) {
    return this.delete(id);
  }

  // Additional customer-specific methods
  async findByEmail(email) {
    return this.findByField('email', email);
  }

  async findByCompanyName(companyName) {
    const customers = await this.getAll();
    return customers.filter(customer =>
      customer.companyName?.toLowerCase().includes(companyName.toLowerCase())
    );
  }

  async getActiveCustomers() {
    const customers = await this.getAll();
    return customers.filter(customer => customer.status === 'Active');
  }

  async getPreferredCustomers() {
    const customers = await this.getAll();
    return customers.filter(customer => customer.preferredCustomer);
  }
}

// Create singleton instance
const customerService = new CustomerService();

export default customerService;

// Export individual functions for backward compatibility
export const fetchCustomers = (customerService.fetchCustomers).bind(customerService);
export const fetchCustomer = (customerService.fetchCustomer).bind(customerService);
export const createCustomer = (customerService.createCustomer).bind(customerService);
export const updateCustomer = (customerService.updateCustomer).bind(customerService);
export const deleteCustomer = (customerService.deleteCustomer).bind(customerService);
