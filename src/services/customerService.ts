import type { Customer } from '../types';
import { storageService } from './storageService';

const CUSTOMERS_KEY = 'tallyo_customers';

export const customerService = {
  getAll(): Customer[] {
    return storageService.get<Customer[]>(CUSTOMERS_KEY, []);
  },

  saveAll(customers: Customer[]): void {
    storageService.set(CUSTOMERS_KEY, customers);
  },
};
