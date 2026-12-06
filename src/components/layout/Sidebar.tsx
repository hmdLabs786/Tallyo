import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BarChart3,
  ClipboardList,
  Flame,
  LayoutDashboard,
  LogOut,
  Package,
  Settings,
  ShoppingBag,
  UsersRound,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { useAuth } from '../../context';
import type { UserRole } from '../../types';
import { cn } from '../../utils';

export interface NavItem {
  label: string;
  shortLabel: string;
  to: string;
  icon: typeof LayoutDashboard;
  allowedRoles: UserRole[];
}

export const ALL_NAV_ITEMS: NavItem[] = [
  {
    label: 'Brand Overview',
    shortLabel: 'Home',
    to: '/dashboard',
    icon: LayoutDashboard,
    allowedRoles: ['admin', 'manager'],
  },
  {
    label: 'POS Register',
    shortLabel: 'POS',
    to: '/pos',
    icon: ShoppingBag,
    allowedRoles: ['admin', 'manager', 'cashier'],
  },
  {
    label: 'Orders & Kitchen',
    shortLabel: 'Orders',
    to: '/orders',
    icon: ClipboardList,
    allowedRoles: ['admin', 'manager', 'cashier'],
  },
  {
    label: 'Menu & Recipes',
    shortLabel: 'Menu',
    to: '/menu',
    icon: UtensilsCrossed,
    allowedRoles: ['admin', 'manager'],
  },
  {
    label: 'Stock & Suppliers',
    shortLabel: 'Stock',
    to: '/inventory',
    icon: Package,
    allowedRoles: ['admin', 'manager'],
  },
  {
    label: 'Staff & Shifts',
    shortLabel: 'Staff',
    to: '/staff',
    icon: UsersRound,
    allowedRoles: ['admin'],
  },
  {
    label: 'Sales Reports',
    shortLabel: 'Reports',
    to: '/reports',
    icon: BarChart3,
    allowedRoles: ['admin', 'manager'],
  },
  {
    label: 'Brand Settings',
    shortLabel: 'Settings',
    to: '/settings',
    icon: Settings,
    allowedRoles: ['admin'],
  },
];

export interface SidebarProps {
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({ mobileOpen, onCloseMobile }: SidebarProps) {
  const { currentUser, role, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const activeRole: UserRole = role ?? 'cashier';

  const visibleItems = ALL_NAV_ITEMS.filter((item) =>
    item.allowedRoles.includes(activeRole),
  );

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <>
      {/* Desktop Slim Icon Rail */}
      <aside className="hidden lg:block w-[78px] shrink-0">
        <div className="sticky top-0 h-screen flex flex-col items-center justify-between py-4 bg-white border-r border-[#F1EDE8]">
          {/* Brand Emblem */}
          <NavLink
            to={activeRole === 'cashier' ? '/pos' : '/dashboard'}
            title="Tallyo POS • HotBites Kitchen"
            className="h-11 w-11 rounded-2xl bg-gradient-to-br from-[#FF6B4A] to-[#FF8E53] text-white flex items-center justify-center shadow-[0_6px_16px_rgba(255,107,74,0.3)]"
          >
            <Flame className="h-5 w-5" />
          </NavLink>

          {/* Centered Icon Buttons */}
          <nav className="flex-1 flex flex-col items-center justify-center gap-2 w-full px-3">
            {visibleItems.map((item) => {
              const Icon = item.icon;
              const isActive =
                pathname === item.to || pathname.startsWith(`${item.to}/`);
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  title={item.label}
                  className={cn(
                    'relative h-11 w-11 rounded-2xl flex items-center justify-center transition-all duration-150',
                    isActive
                      ? 'text-[#FF5E3A]'
                      : 'text-[#6B6661] hover:text-[#141413] hover:bg-[#FAF8F6]',
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activeRailPill"
                      transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                      className="absolute inset-0 rounded-2xl bg-gradient-to-tr from-[#FF6B4A]/20 via-[#FF8E6E]/20 to-[#FFD1C4]/30 shadow-[0_6px_16px_rgba(255,107,74,0.18)]"
                    />
                  )}
                  <Icon className="relative z-10 h-5 w-5" />
                </NavLink>
              );
            })}
          </nav>

          {/* Bottom User & Logout */}
          <div className="flex flex-col items-center gap-2.5">
            {currentUser && (
              <div
                title={`${currentUser.name} (${currentUser.role})`}
                className="h-9 w-9 rounded-full bg-[#FAF8F6] border border-[#E5E2DC] text-[#141413] text-xs font-bold flex items-center justify-center"
              >
                {currentUser.avatarInitials}
              </div>
            )}
            <button
              type="button"
              onClick={handleLogout}
              title="Logout"
              className="h-9 w-9 rounded-xl text-[#6B6661] hover:text-rose-600 hover:bg-rose-50 flex items-center justify-center transition-colors cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              onClick={onCloseMobile}
              className="fixed inset-0 bg-black/40 backdrop-blur-xs"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="relative z-10 w-64 h-full bg-white border-r border-[#F1EDE8] flex flex-col p-4"
            >
              <div className="flex items-center justify-between pb-4 border-b border-[#F1EDE8]">
                <div className="flex items-center gap-2.5">
                  <div className="h-9 w-9 rounded-2xl bg-gradient-to-br from-[#FF6B4A] to-[#FF8E53] text-white flex items-center justify-center">
                    <Flame className="h-4 w-4" />
                  </div>
                  <div>
                    <p className="font-display text-sm font-bold text-[#141413]">
                      Tallyo POS
                    </p>
                    <p className="text-[10px] text-[#5C5852]">HotBites Kitchen</p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onCloseMobile}
                  className="p-1.5 rounded-xl text-[#5C5852] hover:bg-[#FAF8F6] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <nav className="flex-1 py-4 space-y-1">
                {visibleItems.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    pathname === item.to || pathname.startsWith(`${item.to}/`);
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={onCloseMobile}
                      className={cn(
                        'flex items-center gap-3 px-3 py-2.5 rounded-2xl text-sm font-semibold',
                        isActive
                          ? 'bg-gradient-to-r from-[#FF6B4A]/15 to-[#FF8E53]/15 text-[#E85334]'
                          : 'text-[#5C5852] hover:bg-[#FAF8F6]',
                      )}
                    >
                      <Icon className="h-4 w-4" />
                      <span>{item.label}</span>
                    </NavLink>
                  );
                })}
              </nav>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
