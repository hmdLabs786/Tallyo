import type { MenuItem } from '../types';
import { storageService, withLatency } from './storageService';

export type CreateMenuItemInput = Omit<MenuItem, 'id'>;

export const menuService = {
  async create(input: CreateMenuItemInput, actorName: string): Promise<MenuItem> {
    return withLatency(() => {
      const db = storageService.loadDatabase();
      const item: MenuItem = {
        ...input,
        id: `menu-${crypto.randomUUID().slice(0, 8)}`,
      };
      db.menuItems = [item, ...db.menuItems];
      storageService.appendActivity(db, {
        entityType: 'menu',
        entityId: item.id,
        action: 'created',
        description: `Added menu item "${item.name}" (${item.sku})`,
        actorName,
      });
      storageService.saveDatabase(db);
      return item;
    });
  },

  async update(
    id: string,
    updates: Partial<Omit<MenuItem, 'id'>>,
    actorName: string,
  ): Promise<MenuItem> {
    return withLatency(() => {
      const db = storageService.loadDatabase();
      const index = db.menuItems.findIndex((m) => m.id === id);
      if (index === -1) throw new Error(`Menu item ${id} not found`);

      const updated: MenuItem = { ...db.menuItems[index], ...updates };
      db.menuItems[index] = updated;
      storageService.appendActivity(db, {
        entityType: 'menu',
        entityId: id,
        action: 'updated',
        description: `Updated menu item "${updated.name}"`,
        actorName,
      });
      storageService.saveDatabase(db);
      return updated;
    });
  },

  async remove(id: string, actorName: string): Promise<void> {
    return withLatency(() => {
      const db = storageService.loadDatabase();
      const target = db.menuItems.find((m) => m.id === id);
      if (!target) throw new Error(`Menu item ${id} not found`);

      db.menuItems = db.menuItems.filter((m) => m.id !== id);
      storageService.appendActivity(db, {
        entityType: 'menu',
        entityId: id,
        action: 'deleted',
        description: `Removed menu item "${target.name}"`,
        actorName,
      });
      storageService.saveDatabase(db);
    });
  },
};
