import type { BrandSettings } from '../types';
import { storageService, withLatency } from './storageService';

export const settingsService = {
  async update(
    updates: Partial<BrandSettings>,
    actorName: string,
  ): Promise<BrandSettings> {
    return withLatency(() => {
      const db = storageService.loadDatabase();
      const updated: BrandSettings = { ...db.settings, ...updates };
      db.settings = updated;
      storageService.appendActivity(db, {
        entityType: 'settings',
        entityId: 'brand-settings',
        action: 'updated',
        description: 'Updated brand & receipt settings',
        actorName,
      });
      storageService.saveDatabase(db);
      return updated;
    });
  },
};
