import { NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BarChart3,
  ChevronLeft,
  ChevronRight,
  ClipboardList,
  Flame,
  LayoutDashboard,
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
import { Badge } from '../ui';

interface NavItem {
  label: string;
  to: string;
  icon: typeof LayoutDashboard;
  allowedRoles: UserRole[];
  adminOnly?: boolean;
}

const NAV_GROUPS: { title: string; items: NavItem[] }[] = [
  {
    title: 'Front of House',
    items: [
      {
        label: 'Brand Overview',
        to: '/dashboard',
        icon: LayoutDashboard,
        allowedRoles: ['admin', 'manager'],
      },
      {
        label: 'POS Register',
        to: '/pos',
        icon: ShoppingBag,
        allowedRoles: ['admin', 'manager', 'cashier'],
      },
      {
        label: 'Orders & Kitchen',
        to: '/orders',
        icon: ClipboardList,
        allowedRoles: ['admin', 'manager', 'cashier'],
      },
    ],
  },
  {
    title: 'Back of House',
    items: [
      {
        label: 'Menu & Recipes',
        to: '/menu',
        icon: UtensilsCrossed,
        allowedRoles: ['admin', 'manager'],
      },
      {
        label: 'Stock & Suppliers',
        to: '/inventory',
        icon: Package,
        allowedRoles: ['admin', 'manager'],
      },
      {
        label: 'Staff & Shifts',
        to: '/staff',
        icon: UsersRound,
        allowedRoles: ['admin'],
      },
      {
        label: 'Sales Reports',
        to: '/reports',
        icon: BarChart3,
        allowedRoles: ['admin', 'manager'],
      },
      {
        label: 'Brand Settings',
        to: '/settings',
        icon: Settings,
        allowedRoles: ['admin'],
        adminOnly: true,
      },
    ],
  },
];

function TallyoQsrLogo({ collapsed }: { collapsed: boolean }) {
  return (
    <div className="flex items-center gap-2.5 min-w-0">
      <div className="h-8 w-8 rounded-lg bg-[#EA580C] text-white flex items-center justify-center shrink-0 shadow-sm">
        <Flame className="h-4 w-4" />
      </div>
      {!collapsed && (
        <div className="min-w-0">
          <p className="font-display text-base font-bold tracking-tight text-white leading-none">
            Tallyo POS
          </p>
          <p className="text-[10px] text-stone-400 truncate mt-0.5">
            HotBites Kitchen
          </p>
        </div>
      )}
    </div>
  );
}

export interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export function Sidebar({
  collapsed,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const { currentUser, role } = useAuth();
  const { pathname } = useLocation();
  const activeRole: UserRole = role ?? 'cashier';

  const visibleGroups = NAV_GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) => item.allowedRoles.includes(activeRole)),
  })).filter((group) => group.items.length > 0);

  const renderNavContent = (isMobile: boolean) => {
    const isCollapsed = isMobile ? false : collapsed;
    return (
      <div className="flex flex-col h-full bg-[#141413] text-stone-200 border-r border-stone-800">
        <div className="h-14 px-4 flex items-center justify-between border-b border-stone-800 shrink-0">
          <TallyoQsrLogo collapsed={isCollapsed} />
          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              className="p-1.5 rounded-lg text-stone-400 hover:text-white hover:bg-stone-800 cursor-pointer"
              aria-label="Close navigation"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleCollapse}
              className="p-1.5 rounded-lg text-stone-400 hover:text-white hover:bg-stone-800 cursor-pointer"
              aria-label={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {isCollapsed ? (
                <ChevronRight className="h-4 w-4" />
              ) : (
                <ChevronLeft className="h-4 w-4" />
              )}
            </button>
          )}
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
          {visibleGroups.map((group) => (
            <div key={group.title}>
              {!isCollapsed && (
                <p className="px-2.5 mb-1.5 text-[10px] font-bold uppercase tracking-wider text-stone-500">
                  {group.title}
                </p>
              )}
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive =
                    pathname === item.to || pathname.startsWith(`${item.to}/`);

                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={isMobile ? onCloseMobile : undefined}
                      title={isCollapsed ? item.label : undefined}
                      className={cn(
                        'relative flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium transition-colors duration-150',
                        isActive
                          ? 'text-white'
                          : 'text-stone-400 hover:text-white hover:bg-stone-800/60',
                        isCollapsed && 'justify-center px-2',
                      )}
                    >
                      {isActive && (
                        <motion.span
                          layoutId={isMobile ? 'activeNavPillMobile' : 'activeNavPill'}
                          transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                          className="absolute inset-0 rounded-xl bg-[#EA580C] shadow-sm"
                        />
                      )}
                      <Icon className="relative z-10 h-4 w-4 shrink-0" />
                      {!isCollapsed && (
                        <>
                          <span className="relative z-10 flex-1 truncate">
                            {item.label}
                          </span>
                          {item.adminOnly && (
                            <Badge
                              variant="neutral"
                              className={cn(
                                'relative z-10 text-[10px] px-1.5 py-0',
                                isActive
                                  ? 'bg-white/20 text-white ring-white/30'
                                  : 'bg-stone-800 text-stone-300 ring-stone-700',
                              )}
                            >
                              Admin
                            </Badge>
                          )}
                        </>
                      )}
                    </NavLink>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {currentUser && (
          <div className="p-3 border-t border-stone-800 shrink-0">
            <div
              className={cn(
                'flex items-center gap-2.5 rounded-xl bg-stone-900 p-2.5 border border-stone-800',
                isCollapsed && 'justify-center p-1.5',
              )}
            >
              <div className="h-8 w-8 rounded-full bg-[#EA580C] text-white text-xs font-bold flex items-center justify-center shrink-0">
                {currentUser.avatarInitials}
              </div>
              {!isCollapsed && (
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-white truncate">
                    {currentUser.name}
                  </p>
                  <p className="text-[11px] text-stone-400 capitalize truncate">
                    {currentUser.role} • {currentUser.branch}
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      <aside
        className={cn(
          'hidden lg:block shrink-0 transition-all duration-200',
          collapsed ? 'w-[72px]' : 'w-64',
        )}
      >
        <div className="sticky top-0 h-screen">{renderNavContent(false)}</div>
      </aside>

      <AnimatePresence>
        {mobileOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.15 }}
              onClick={onCloseMobile}
              className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="relative z-10 w-64 h-full"
            >
              {renderNavContent(true)}
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
