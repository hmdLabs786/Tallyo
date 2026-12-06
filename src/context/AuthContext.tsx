import { createContext, useContext, useState, type ReactNode } from 'react';
import type { TeamMember } from '../types';
import { authService } from '../services';

interface AuthContextValue {
  user: TeamMember | null;
  setUser: (user: TeamMember | null) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<TeamMember | null>(() => authService.getCurrentUser());

  const setUser = (nextUser: TeamMember | null) => {
    authService.setCurrentUser(nextUser);
    setUserState(nextUser);
  };

  return <AuthContext.Provider value={{ user, setUser }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
