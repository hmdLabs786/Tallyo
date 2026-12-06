import type { ReactNode } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { Button, Card } from '../../components/ui';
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
  const navigate = useNavigate();

  if (!role || !allowedRoles.includes(role)) {
    const homeRoute = role === 'cashier' ? '/pos' : '/dashboard';
    const homeLabel =
      role === 'cashier' ? 'Go to POS Register' : 'Go to Brand Overview';

    return (
      <Card className="max-w-xl mx-auto mt-8">
        <div className="flex items-start gap-3.5">
          <div className="h-10 w-10 rounded-xl bg-amber-50 text-[#D97706] flex items-center justify-center shrink-0">
            <ShieldAlert className="h-5 w-5" />
          </div>
          <div className="space-y-3">
            <div>
              <h3 className="font-display text-base font-bold text-[#141413]">
                Access Restricted for <span className="capitalize">{role}</span> Role
              </h3>
              <p className="text-xs text-[#5C5852] mt-1 leading-relaxed">
                Your current simulated role (<strong className="capitalize">{role}</strong>)
                does not have permission to view this route. Use the{' '}
                <strong>Role Switcher</strong> in the top bar to switch roles, or
                return to your workspace home.
              </p>
              <p className="text-[11px] text-stone-400 mt-2">
                Note: Client-side RBAC is for portfolio demonstration; production
                deployments enforce permissions via server-side JWT/session checks.
              </p>
            </div>
            <Button size="sm" onClick={() => navigate(homeRoute)}>
              {homeLabel}
            </Button>
          </div>
        </div>
      </Card>
    );
  }

  return <>{children}</>;
}
