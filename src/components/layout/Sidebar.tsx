import { NavLink, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  BarChart3,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  FolderKanban,
  LayoutDashboard,
  Receipt,
  Settings,
  Users,
  UsersRound,
  X,
} from 'lucide-react';
import { useAuth } from '../../context';
import { cn } from '../../utils';
import { Badge } from '../ui';

interface NavItem {
  label: string;
  to: string;
  icon: typeof LayoutDashboard;
  adminOnly?: boolean;
}

const NAV_GROUPS: { title: string; items: NavItem[] }[] = [
  {
    title: 'Workspace',
    items: [
      { label: 'Overview', to: '/dashboard', icon: LayoutDashboard },
      { label: 'Customers', to: '/customers', icon: Users },
      { label: 'Projects', to: '/projects', icon: FolderKanban },
      { label: 'Tasks', to: '/tasks', icon: CheckSquare },
    ],
  },
  {
    title: 'Operations',
    items: [
      { label: 'Finance', to: '/finance', icon: Receipt },
      { label: 'Team', to: '/team', icon: UsersRound },
      { label: 'Reports', to: '/reports', icon: BarChart3 },
      { label: 'Settings', to: '/settings', icon: Settings, adminOnly: true },
    ],
  },
];

function TallyoLogo({ collapsed }: { collapsed: boolean }) {
  return (
    <div className="flex items-center gap-2.5 min-w-0">
      <svg
        width="30"
        height="30"
        viewBox="0 0 28 28"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 shadow-sm rounded-lg"
      >
        <rect width="28" height="28" rx="7" fill="url(#tallyoNavGrad)" />
        <path
          d="M8 9.5H20M14 9.5V19.5M9.5 14.5H14"
          stroke="white"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <defs>
          <linearGradient id="tallyoNavGrad" x1="0" y1="0" x2="28" y2="28">
            <stop stopColor="#4F46E5" />
            <stop offset="1" stopColor="#C026D3" />
          </linearGradient>
        </defs>
      </svg>
      {!collapsed && (
        <div className="min-w-0">
          <p className="font-display text-base font-bold tracking-tight text-[#0F172A] leading-none">
            Tallyo
          </p>
          <p className="text-[10px] text-[#475569] truncate mt-0.5">
            by Sitely Digital Studio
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
  const { currentUser } = useAuth();
  const { pathname } = useLocation();

  const renderNavContent = (isMobile: boolean) => {
    const isCollapsed = isMobile ? false : collapsed;
    return (
      <div className="flex flex-col h-full bg-white/75 backdrop-blur-2xl border-r border-white/70 shadow-[4px_0_24px_rgba(15,23,42,0.03)]">
        <div className="h-14 px-4 flex items-center justify-between border-b border-slate-200/60 shrink-0">
          <TallyoLogo collapsed={isCollapsed} />
          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              className="p-1.5 rounded-lg text-[#475569] hover:text-[#0F172A] hover:bg-white/80 cursor-pointer"
              aria-label="Close navigation"
            >
              <X className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleCollapse}
              className="p-1.5 rounded-lg text-[#475569] hover:text-[#0F172A] hover:bg-white/80 cursor-pointer"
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
          {NAV_GROUPS.map((group) => (
            <div key={group.title}>
              {!isCollapsed && (
                <p className="px-2.5 mb-1.5 text-[10px] font-bold uppercase tracking-wider text-slate-400">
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
                        'relative flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-semibold transition-all duration-150',
                        isActive
                          ? 'text-white'
                          : 'text-[#475569] hover:text-[#0F172A] hover:translate-x-0.5',
                        isCollapsed && 'justify-center px-2',
                      )}
                    >
                      {isActive && (
                        <motion.span
                          layoutId={isMobile ? 'activeNavPillMobile' : 'activeNavPill'}
                          transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                          className="absolute inset-0 rounded-xl bg-gradient-to-r from-indigo-600 via-violet-600 to-fuchsia-600 shadow-[0_6px_16px_-4px_rgba(79,70,229,0.45)]"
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
                              variant={isActive ? 'neutral' : 'indigo'}
                              className={cn(
                                'relative z-10 text-[10px] px-1.5 py-0',
                                isActive && 'bg-white/20 text-white ring-white/30',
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
          <div className="p-3 border-t border-slate-200/60 shrink-0">
            <div
              className={cn(
                'flex items-center gap-2.5 rounded-2xl bg-white/80 p-2.5 border border-white/80 shadow-xs',
                isCollapsed && 'justify-center p-1.5',
              )}
            >
              <div className="h-8 w-8 rounded-full bg-gradient-to-br from-indigo-600 to-fuchsia-600 text-white text-xs font-bold flex items-center justify-center shrink-0 shadow-xs">
                {currentUser.avatarInitials}
              </div>
              {!isCollapsed && (
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-[#0F172A] truncate">
                    {currentUser.name}
                  </p>
                  <p className="text-[11px] text-[#475569] capitalize truncate">
                    {currentUser.role} • {currentUser.department}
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
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-xs"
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
