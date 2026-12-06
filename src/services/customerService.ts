import type { Customer, CustomerNote } from '../types';
import { storageService, withLatency } from './storageService';

export type CreateCustomerInput = Omit<
  Customer,
  'id' | 'notes' | 'createdAt' | 'updatedAt'
>;

export const customerService = {
  async getAll(): Promise<Customer[]> {
    return withLatency(() => storageService.loadDatabase().customers);
  },

  async create(input: CreateCustomerInput, actorName: string): Promise<Customer> {
    return withLatency(() => {
      const db = storageService.loadDatabase();
      const now = new Date().toISOString();
      const customer: Customer = {
        ...input,
        id: `cust-${crypto.randomUUID().slice(0, 8)}`,
        notes: [],
        createdAt: now,
        updatedAt: now,
      };
      db.customers = [customer, ...db.customers];
      storageService.appendActivity(db, {
        entityType: 'customer',
        entityId: customer.id,
        action: 'created',
        description: `Added customer ${customer.company} (${customer.name})`,
        actorName,
      });
      storageService.saveDatabase(db);
      return customer;
    });
  },

  async update(
    id: string,
    updates: Partial<Omit<Customer, 'id' | 'createdAt'>>,
    actorName: string,
  ): Promise<Customer> {
    return withLatency(() => {
      const db = storageService.loadDatabase();
      const index = db.customers.findIndex((c) => c.id === id);
      if (index === -1) throw new Error(`Customer ${id} not found`);

      const updated: Customer = {
        ...db.customers[index],
        ...updates,
        updatedAt: new Date().toISOString(),
      };
      db.customers[index] = updated;
      storageService.appendActivity(db, {
        entityType: 'customer',
        entityId: id,
        action: 'updated',
        description: `Updated customer ${updated.company}`,
        actorName,
      });
      storageService.saveDatabase(db);
      return updated;
    });
  },

  async addNote(
    customerId: string,
    content: string,
    authorName: string,
  ): Promise<Customer> {
    return withLatency(() => {
      const db = storageService.loadDatabase();
      const index = db.customers.findIndex((c) => c.id === customerId);
      if (index === -1) throw new Error(`Customer ${customerId} not found`);

      const note: CustomerNote = {
        id: `note-${crypto.randomUUID().slice(0, 8)}`,
        content,
        authorName,
        createdAt: new Date().toISOString(),
      };

      const updated: Customer = {
        ...db.customers[index],
        notes: [note, ...db.customers[index].notes],
        updatedAt: new Date().toISOString(),
      };
      db.customers[index] = updated;
      storageService.appendActivity(db, {
        entityType: 'customer',
        entityId: customerId,
        action: 'note_added',
        description: `Added note to ${updated.company}`,
        actorName: authorName,
      });
      storageService.saveDatabase(db);
      return updated;
    });
  },

  async archive(id: string, actorName: string): Promise<Customer> {
    return this.update(id, { status: 'archived' }, actorName);
  },
};
