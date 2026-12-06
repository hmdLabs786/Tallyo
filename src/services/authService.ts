import { SEED_TEAM } from '../data/seedData';
import type { DemoUser, UserRole } from '../types';
import { withLatency } from './storageService';

const SESSION_STORAGE_KEY = 'tallyo_demo_session_v1';

/**
 * NOTE FOR PRODUCTION:
 * Client-side role simulation is strictly for portfolio demonstration.
 * In production, authentication and role-based access control (RBAC)
 * must be enforced via server-side JWT/session verification.
 */
export const authService = {
  async loginAsRole(role: UserRole, memberId?: string): Promise<DemoUser> {
    return withLatency(() => {
      const matched =
        (memberId ? SEED_TEAM.find((m) => m.id === memberId) : undefined) ??
        SEED_TEAM.find((m) => m.role === role) ??
        SEED_TEAM[0];

      const demoUser: DemoUser = {
        id: matched.id,
        name: matched.name,
        email: matched.email,
        role,
        avatarInitials: matched.avatarInitials,
        department: matched.department,
        title: matched.jobTitle,
      };

      localStorage.setItem(SESSION_STORAGE_KEY, JSON.stringify(demoUser));
      return demoUser;
    });
  },

  getCurrentSession(): DemoUser | null {
    try {
      const raw = localStorage.getItem(SESSION_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as DemoUser) : null;
    } catch {
      return null;
    }
  },

  async logout(): Promise<void> {
    return withLatency(() => {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    });
  },
};
