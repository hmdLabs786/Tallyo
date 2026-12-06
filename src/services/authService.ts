import type { TeamMember } from '../types';
import { storageService } from './storageService';

const AUTH_STORAGE_KEY = 'tallyo_auth_user';

export const authService = {
  getCurrentUser(): TeamMember | null {
    return storageService.get<TeamMember | null>(AUTH_STORAGE_KEY, null);
  },

  setCurrentUser(user: TeamMember | null): void {
    if (user) {
      storageService.set(AUTH_STORAGE_KEY, user);
    } else {
      storageService.remove(AUTH_STORAGE_KEY);
    }
  },
};
