import type { InventoryItem } from '../types';
import { storageService, withLatency } from './storageService';

export type CreateInventoryItemInput = Omit<InventoryItem, 'id'>;

export const inventoryService = {
  async restock(
    id: string,
    quantityAdded: number,
    actorName: string,
  ): Promise<InventoryItem> {
    return withLatency(() => {
      const db = storageService.loadDatabase();
      const index = db.inventory.findIndex((i) => i.id === id);
      if (index === -1) throw new Error(`Inventory item ${id} not found`);

      const current = db.inventory[index];
      const updated: InventoryItem = {
        ...current,
        currentStock: Number((current.currentStock + quantityAdded).toFixed(2)),
        lastRestocked: new Date().toISOString().slice(0, 10),
      };
      db.inventory[index] = updated;
      storageService.appendActivity(db, {
        entityType: 'inventory',
        entityId: id,
        action: 'restocked',
        description: `Restocked ${updated.name} (+${quantityAdded} ${updated.unit})`,
        actorName,
      });
      storageService.saveDatabase(db);
      return updated;
    });
  },

  async create(
    input: CreateInventoryItemInput,
    actorName: string,
  ): Promise<InventoryItem> {
    return withLatency(() => {
      const db = storageService.loadDatabase();
      const item: InventoryItem = {
        ...input,
        id: `inv-${crypto.randomUUID().slice(0, 8)}`,
      };
      db.inventory = [item, ...db.inventory];
      storageService.appendActivity(db, {
        entityType: 'inventory',
        entityId: item.id,
        action: 'created',
        description: `Added stock item "${item.name}" (${item.sku})`,
        actorName,
      });
      storageService.saveDatabase(db);
      return item;
    });
  },

  async update(
    id: string,
    updates: Partial<Omit<InventoryItem, 'id'>>,
    actorName: string,
  ): Promise<InventoryItem> {
    return withLatency(() => {
      const db = storageService.loadDatabase();
      const index = db.inventory.findIndex((i) => i.id === id);
      if (index === -1) throw new Error(`Inventory item ${id} not found`);

      const updated: InventoryItem = { ...db.inventory[index], ...updates };
      db.inventory[index] = updated;
      storageService.appendActivity(db, {
        entityType: 'inventory',
        entityId: id,
        action: 'updated',
        description: `Updated stock item "${updated.name}"`,
        actorName,
      });
      storageService.saveDatabase(db);
      return updated;
    });
  },
};
