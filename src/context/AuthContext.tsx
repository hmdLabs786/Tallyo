import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from 'react';
import { authService } from '../services';
import type { DemoUser, UserRole } from '../types';

interface AuthContextValue {
  currentUser: DemoUser | null;
  role: UserRole | null;
  isAuthenticated: boolean;
  canAccessAdmin: boolean;
  canEditRecords: boolean;
  loginDemo: (role?: UserRole, memberId?: string) => Promise<DemoUser>;
  switchRole: (role: UserRole, memberId?: string) => Promise<DemoUser>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [currentUser, setCurrentUser] = useState<DemoUser | null>(() =>
    authService.getCurrentSession(),
  );

  const loginDemo = useCallback(async (role: UserRole = 'admin', memberId?: string) => {
    const user = await authService.loginAsRole(role, memberId);
    setCurrentUser(user);
    return user;
  }, []);

  const switchRole = useCallback(
    async (role: UserRole, memberId?: string) => loginDemo(role, memberId),
    [loginDemo],
  );

  const logout = useCallback(async () => {
    await authService.logout();
    setCurrentUser(null);
  }, []);

  const role = currentUser?.role ?? null;
  const isAuthenticated = currentUser !== null;
  const canAccessAdmin = role === 'admin';
  const canEditRecords = role === 'admin' || role === 'manager';

  return (
    <AuthContext.Provider
      value={{
        currentUser,
        role,
        isAuthenticated,
        canAccessAdmin,
        canEditRecords,
        loginDemo,
        switchRole,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
