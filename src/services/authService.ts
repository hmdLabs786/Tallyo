import { SEED_STAFF } from '../data/seedData';
import type { DemoUser, UserRole } from '../types';
import { withLatency } from './storageService';

const SESSION_STORAGE_KEY = 'tallyo_qsr_session_v1';

/**
 * NOTE FOR PRODUCTION:
 * Client-side role simulation is strictly for portfolio demonstration.
 * In production, authentication and role-based access control (RBAC)
 * must be enforced via server-side JWT/session verification.
 */
export const authService = {
  async loginAsRole(role: UserRole, staffId?: string): Promise<DemoUser> {
    return withLatency(() => {
      const matched =
        (staffId ? SEED_STAFF.find((m) => m.id === staffId) : undefined) ??
        SEED_STAFF.find((m) => m.role === role) ??
        SEED_STAFF[0];

      const initials = matched.name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .toUpperCase()
        .slice(0, 2);

      const titleMap: Record<UserRole, string> = {
        admin: 'Brand Owner',
        manager: 'Branch & Inventory Manager',
        cashier: 'POS & KDS Operator',
      };

      const demoUser: DemoUser = {
        id: matched.id,
        name: matched.name,
        email: matched.email,
        role,
        avatarInitials: initials,
        branch: matched.branch,
        title: titleMap[role],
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
