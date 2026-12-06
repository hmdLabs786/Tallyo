import type { StaffMember } from '../types';
import { storageService, withLatency } from './storageService';

export type CreateStaffInput = Omit<StaffMember, 'id' | 'ordersHandled'>;

export const staffService = {
  async create(input: CreateStaffInput, actorName: string): Promise<StaffMember> {
    return withLatency(() => {
      const db = storageService.loadDatabase();
      const member: StaffMember = {
        ...input,
        id: `stf-${crypto.randomUUID().slice(0, 8)}`,
        ordersHandled: 0,
      };
      db.staff = [member, ...db.staff];
      storageService.appendActivity(db, {
        entityType: 'staff',
        entityId: member.id,
        action: 'created',
        description: `Added staff member ${member.name} (${member.role})`,
        actorName,
      });
      storageService.saveDatabase(db);
      return member;
    });
  },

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

  async remove(id: string, actorName: string): Promise<void> {
    return withLatency(() => {
      const db = storageService.loadDatabase();
      const target = db.staff.find((s) => s.id === id);
      if (!target) throw new Error(`Staff member ${id} not found`);

      db.staff = db.staff.filter((s) => s.id !== id);
      storageService.appendActivity(db, {
        entityType: 'staff',
        entityId: id,
        action: 'deleted',
        description: `Removed staff member ${target.name}`,
        actorName,
      });
      storageService.saveDatabase(db);
    });
  },
};
