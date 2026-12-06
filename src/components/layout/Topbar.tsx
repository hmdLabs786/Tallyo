import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { LogOut, Menu, RotateCcw } from 'lucide-react';
import { useAuth, useData } from '../../context';
import type { UserRole } from '../../types';
import { Badge, Button, ConfirmDialog } from '../ui';

const ROUTE_TITLES: Record<string, string> = {
  '/dashboard': 'Overview',
  '/customers': 'Customers',
  '/projects': 'Projects',
  '/tasks': 'Tasks',
  '/finance': 'Finance & Invoicing',
  '/team': 'Team Directory',
  '/reports': 'Reports & Analytics',
  '/settings': 'Workspace Settings',
};

export function Topbar({ onOpenMobile }: { onOpenMobile: () => void }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { role, switchRole, logout } = useAuth();
  const { resetDemoData } = useData();
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const baseRoute = `/${pathname.split('/')[1] ?? 'dashboard'}`;
  const pageTitle = ROUTE_TITLES[baseRoute] ?? 'Workspace';

  const handleRoleChange = async (nextRole: UserRole) => {
    await switchRole(nextRole);
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <>
      <header className="sticky top-0 z-30 h-14 bg-white border-b border-[#E2E8F0] px-4 lg:px-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobile}
            className="lg:hidden p-1.5 rounded-lg text-[#475569] hover:text-[#0F172A] hover:bg-slate-100 cursor-pointer"
            aria-label="Open navigation"
          >
            <Menu className="h-5 w-5" />
          </button>
          <h1 className="text-base font-semibold text-[#0F172A] truncate">
            {pageTitle}
          </h1>
          <Badge variant="indigo" className="hidden md:inline-flex">
            Portfolio Demo Mode • Sample PKR Data
          </Badge>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-1.5">
            <span className="hidden sm:inline text-xs text-[#475569]">Role:</span>
            <select
              aria-label="Switch simulated role"
              value={role ?? 'admin'}
              onChange={(e) => handleRoleChange(e.target.value as UserRole)}
              className="h-8 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] px-2.5 text-xs font-medium text-[#0F172A] focus:outline-none focus:ring-2 focus:ring-[#4F46E5]/20 focus:border-[#4F46E5] cursor-pointer"
            >
              <option value="admin">Admin</option>
              <option value="manager">Manager</option>
              <option value="member">Member</option>
            </select>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setConfirmResetOpen(true)}
            leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
            className="hidden sm:inline-flex"
          >
            Reset Demo
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            leftIcon={<LogOut className="h-3.5 w-3.5" />}
          >
            <span className="hidden sm:inline">Logout</span>
          </Button>
        </div>
      </header>

      <ConfirmDialog
        isOpen={confirmResetOpen}
        onClose={() => setConfirmResetOpen(false)}
        onConfirm={() => {
          resetDemoData();
          setConfirmResetOpen(false);
        }}
        title="Reset Demo Workspace?"
        description="This will restore all customers, projects, tasks, invoices, and settings back to the original PKR seed data."
        confirmLabel="Reset Data"
        variant="primary"
      />
    </>
  );
}
