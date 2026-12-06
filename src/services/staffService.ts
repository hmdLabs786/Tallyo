import type { StaffMember } from '../types';
import { storageService, withLatency } from './storageService';

export const staffService = {
  async update(
    id: string,
    updates: Partial<Omit<StaffMember, 'id'>>,
    actorName: string,
  ): Promise<StaffMember> {
    return withLatency(() => {
      const db = storageService.loadDatabase();
      const index = db.staff.findIndex((s) => s.id === id);
      if (index === -1) throw new Error(`Staff member ${id} not found`);

      const updated: StaffMember = { ...db.staff[index], ...updates };
      db.staff[index] = updated;
      storageService.appendActivity(db, {
        entityType: 'staff',
        entityId: id,
        action: 'updated',
        description: `Updated staff member ${updated.name}`,
        actorName,
      });
      storageService.saveDatabase(db);
      return updated;
    });
  },
};
