import { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Flame, LogOut, Menu, RotateCcw } from 'lucide-react';
import { useAuth, useData, useToast } from '../../context';
import type { UserRole } from '../../types';
import { Button, ConfirmDialog } from '../ui';

const ROUTE_TITLES: Record<string, string> = {
  '/dashboard': 'Brand Overview',
  '/pos': 'POS Register',
  '/orders': 'Orders & Kitchen Queue',
  '/menu': 'Menu & Recipes',
  '/inventory': 'Stock & Suppliers',
  '/staff': 'Staff & Shifts',
  '/reports': 'Sales & Food Cost Reports',
  '/settings': 'Brand & Receipt Settings',
};

export function Topbar({ onOpenMobile }: { onOpenMobile: () => void }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { role, switchRole, logout } = useAuth();
  const { resetDemoData, settings } = useData();
  const { showToast } = useToast();
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const baseRoute = `/${pathname.split('/')[1] ?? 'dashboard'}`;
  const pageTitle = ROUTE_TITLES[baseRoute] ?? settings.brandName;

  const handleRoleChange = async (nextRole: UserRole) => {
    await switchRole(nextRole);
    const cashierAllowed = ['/pos', '/orders'];
    const managerAllowed = [
      '/dashboard',
      '/pos',
      '/orders',
      '/menu',
      '/inventory',
      '/reports',
    ];

    if (nextRole === 'cashier' && !cashierAllowed.includes(baseRoute)) {
      navigate('/pos');
      showToast(
        'Switched to Cashier view',
        'info',
        'Front-of-House permissions active',
      );
    } else if (nextRole === 'manager' && !managerAllowed.includes(baseRoute)) {
      navigate('/dashboard');
      showToast(
        'Switched to Manager view',
        'info',
        'Branch & Inventory permissions active',
      );
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <>
      <header className="sticky top-0 z-30 h-14 bg-white border-b border-[#E5E2DC] px-4 lg:px-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobile}
            className="lg:hidden p-1.5 rounded-lg text-[#5C5852] hover:text-[#141413] hover:bg-[#F7F5F0] cursor-pointer"
            aria-label="Open navigation"
          >
            <Menu className="h-5 w-5" />
          </button>
          <h1 className="font-display text-base font-bold text-[#141413] truncate">
            {pageTitle}
          </h1>
          <span className="hidden md:inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-orange-50 text-[#EA580C] ring-1 ring-inset ring-orange-200">
            <Flame className="h-3 w-3" />
            QSR Demo Mode • Karachi PKR
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-1.5">
            <span className="hidden sm:inline text-xs font-medium text-[#5C5852]">
              Role:
            </span>
            <select
              aria-label="Switch simulated role"
              value={role ?? 'admin'}
              onChange={(e) => handleRoleChange(e.target.value as UserRole)}
              className="h-8 rounded-full border border-[#E5E2DC] bg-[#F7F5F0] px-3 text-xs font-semibold text-[#141413] focus:outline-none focus:ring-2 focus:ring-[#EA580C]/20 focus:border-[#EA580C] cursor-pointer"
            >
              <option value="admin">Admin (Owner)</option>
              <option value="manager">Manager</option>
              <option value="cashier">Cashier (POS)</option>
            </select>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => setConfirmResetOpen(true)}
            leftIcon={<RotateCcw className="h-3.5 w-3.5" />}
            className="hidden sm:inline-flex rounded-full"
          >
            Reset Demo
          </Button>

          <Button
            variant="ghost"
            size="sm"
            onClick={handleLogout}
            leftIcon={<LogOut className="h-3.5 w-3.5" />}
            className="rounded-full"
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
        title="Reset QSR Demo Data?"
        description="This will restore all menu items, stock levels, POS orders, and brand settings back to the original HotBites Kitchen seed data."
        confirmLabel="Reset Data"
        variant="primary"
      />
    </>
  );
}
