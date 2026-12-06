import { useState } from 'react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Menu, RotateCcw, ShoppingBag } from 'lucide-react';
import { useAuth, useData, useToast } from '../../context';
import type { UserRole } from '../../types';
import { cn } from '../../utils';
import { Button, ConfirmDialog } from '../ui';
import { ALL_NAV_ITEMS } from './Sidebar';

export function Topbar({ onOpenMobile }: { onOpenMobile: () => void }) {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { currentUser, role, switchRole } = useAuth();
  const { resetDemoData } = useData();
  const { showToast } = useToast();
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const activeRole: UserRole = role ?? 'cashier';
  const baseRoute = `/${pathname.split('/')[1] ?? 'dashboard'}`;

  const visibleTabs = ALL_NAV_ITEMS.filter((item) =>
    item.allowedRoles.includes(activeRole),
  );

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

  return (
    <>
      <header className="sticky top-0 z-30 h-16 bg-[#FAF8F6]/90 backdrop-blur-md border-b border-[#F1EDE8] px-4 lg:px-6 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={onOpenMobile}
            className="p-2 rounded-xl bg-white border border-[#E5E2DC] text-[#141413] cursor-pointer"
            aria-label="Open navigation"
          >
            <Menu className="h-5 w-5" />
          </button>
          <span className="font-display text-sm font-bold text-[#141413]">
            Tallyo POS
          </span>
        </div>

        {/* Horizontal Role-Filtered Pill Navigation Bar */}
        <nav className="hidden lg:flex items-center gap-1 bg-white/80 p-1 rounded-full border border-[#F1EDE8] shadow-2xs overflow-x-auto">
          {visibleTabs.map((tab) => {
            const isActive =
              pathname === tab.to || pathname.startsWith(`${tab.to}/`);
            return (
              <NavLink
                key={tab.to}
                to={tab.to}
                className={cn(
                  'px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all whitespace-nowrap',
                  isActive
                    ? 'bg-gradient-to-r from-[#FF6B4A] to-[#FF9A7B] text-white shadow-sm'
                    : 'text-[#5C5852] hover:text-[#141413] hover:bg-[#FAF8F6]',
                )}
              >
                {tab.shortLabel}
              </NavLink>
            );
          })}
        </nav>

        {/* Right Controls */}
        <div className="flex items-center gap-2 shrink-0 ml-auto">
          <Button
            size="sm"
            variant="outline"
            onClick={() => navigate('/pos')}
            leftIcon={<ShoppingBag className="h-3.5 w-3.5 text-[#FF6B4A]" />}
            className="hidden sm:inline-flex rounded-full bg-white border-[#E5E2DC]"
          >
            POS
          </Button>

          <select
            aria-label="Switch simulated role"
            value={activeRole}
            onChange={(e) => handleRoleChange(e.target.value as UserRole)}
            className="h-8 rounded-full border border-[#E5E2DC] bg-white px-3 text-xs font-semibold text-[#141413] focus:outline-none focus:ring-2 focus:ring-[#FF6B4A]/20 cursor-pointer"
          >
            <option value="admin">Admin</option>
            <option value="manager">Manager</option>
            <option value="cashier">Cashier</option>
          </select>

          <button
            type="button"
            onClick={() => setConfirmResetOpen(true)}
            title="Reset Demo Data"
            className="h-8 w-8 rounded-full bg-white border border-[#E5E2DC] text-[#5C5852] hover:text-[#141413] flex items-center justify-center cursor-pointer"
          >
            <RotateCcw className="h-3.5 w-3.5" />
          </button>

          {currentUser && (
            <div
              title={`${currentUser.name} • ${currentUser.role}`}
              className="h-8 w-8 rounded-full bg-gradient-to-br from-[#FF6B4A] to-[#FF8E53] text-white text-xs font-bold flex items-center justify-center shadow-xs"
            >
              {currentUser.avatarInitials}
            </div>
          )}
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
