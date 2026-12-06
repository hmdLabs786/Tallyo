import type { ReactNode } from 'react';
import { Navigate } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { Card } from '../../components/ui';
import { useAuth } from '../../context';
import type { UserRole } from '../../types';

export function ProtectedRoute({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
}

export function RoleGuard({
  allowedRoles,
  children,
}: {
  allowedRoles: UserRole[];
  children: ReactNode;
}) {
  const { role } = useAuth();

  if (!role || !allowedRoles.includes(role)) {
    return (
      <Card className="max-w-xl mx-auto mt-8">
        <div className="flex items-start gap-3.5">
          <div className="h-10 w-10 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-[#0F172A]">
              Restricted in Current Role
            </h3>
            <p className="text-xs text-[#475569] mt-1 leading-relaxed">
              Your current simulated role (<strong className="capitalize">{role}</strong>)
              does not have permission to access this view. Use the{' '}
              <strong>Role Switcher</strong> in the top bar to switch to{' '}
              <strong>Admin</strong>.
            </p>
            <p className="text-[11px] text-slate-400 mt-2">
              Note: Client-side RBAC is for portfolio demonstration; production
              deployments enforce permissions via server-side JWT/session checks.
            </p>
          </div>
        </div>
      </Card>
    );
  }

  return <>{children}</>;
}
