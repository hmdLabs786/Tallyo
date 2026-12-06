import type { AppSettings } from '../types';
import { storageService, withLatency } from './storageService';

export const settingsService = {
  async get(): Promise<AppSettings> {
    return withLatency(() => storageService.loadDatabase().settings);
  },

  async update(
    updates: Partial<AppSettings>,
    actorName: string,
  ): Promise<AppSettings> {
    return withLatency(() => {
      const db = storageService.loadDatabase();
      const updated: AppSettings = { ...db.settings, ...updates };
      db.settings = updated;
      storageService.appendActivity(db, {
        entityType: 'settings',
        entityId: 'app-settings',
        action: 'updated',
        description: 'Updated workspace settings',
        actorName,
      });
      storageService.saveDatabase(db);
      return updated;
    });
  },
};
