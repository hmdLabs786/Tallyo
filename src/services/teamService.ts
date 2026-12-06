import type { TeamMember } from '../types';
import { storageService, withLatency } from './storageService';

export const teamService = {
  async getAll(): Promise<TeamMember[]> {
    return withLatency(() => storageService.loadDatabase().team);
  },

  async update(
    id: string,
    updates: Partial<Omit<TeamMember, 'id'>>,
    actorName: string,
  ): Promise<TeamMember> {
    return withLatency(() => {
      const db = storageService.loadDatabase();
      const index = db.team.findIndex((m) => m.id === id);
      if (index === -1) throw new Error(`Team member ${id} not found`);

      const updated: TeamMember = { ...db.team[index], ...updates };
      db.team[index] = updated;
      storageService.appendActivity(db, {
        entityType: 'team',
        entityId: id,
        action: 'updated',
        description: `Updated team member ${updated.name}`,
        actorName,
      });
      storageService.saveDatabase(db);
      return updated;
    });
  },
};
