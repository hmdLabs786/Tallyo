import { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  BarChart3,
  CheckCircle2,
  CheckSquare,
  Clock,
  FolderKanban,
  Plus,
  Receipt,
  Settings,
  Sparkles,
  Users,
  UsersRound,
  Wallet,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  PriorityBadge,
  Skeleton,
  StatCard,
} from '../../components/ui';
import { useAuth, useData } from '../../context';
import type { ActivityEntityType, ProjectStatus } from '../../types';
import { formatCurrency, formatDate } from '../../utils';

const PROJECT_STATUS_COLORS: Record<ProjectStatus, string> = {
  Planning: '#06B6D4',
  'In Progress': '#4F46E5',
  'On Hold': '#F59E0B',
  Completed: '#10B981',
  Cancelled: '#F43F5E',
};

const ACTIVITY_ICONS: Record<ActivityEntityType, typeof Users> = {
  customer: Users,
  project: FolderKanban,
  task: CheckSquare,
  invoice: Receipt,
  team: UsersRound,
  settings: Settings,
};

export function DashboardPage() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const {
    customers,
    projects,
    tasks,
    invoices,
    activities,
    settings,
    isLoading,
  } = useData();

  const todayIso = new Date().toISOString().slice(0, 10);

  const kpis = useMemo(() => {
    const activeCustomers = customers.filter((c) => c.status === 'active').length;
    const archivedCustomers = customers.length - activeCustomers;

    const activeProjects = projects.filter(
      (p) => p.status === 'In Progress' || p.status === 'Planning',
    ).length;
    const completedProjects = projects.filter((p) => p.status === 'Completed').length;
    const completionRate =
      projects.length > 0
        ? Math.round((completedProjects / projects.length) * 100)
        : 0;

    const pendingTasks = tasks.filter((t) => t.status !== 'Done');
    const overdueTasks = pendingTasks.filter((t) => t.dueDate < todayIso).length;

    const collectedRevenue = invoices.reduce((sum, inv) => sum + inv.amountPaid, 0);
    const outstandingReceivables = invoices.reduce(
      (sum, inv) => sum + Math.max(0, inv.total - inv.amountPaid),
      0,
    );

    return {
      activeCustomers,
      archivedCustomers,
      activeProjects,
      completedProjects,
      completionRate,
      pendingTasksCount: pendingTasks.length,
      overdueTasks,
      collectedRevenue,
      outstandingReceivables,
    };
  }, [customers, projects, tasks, invoices, todayIso]);

  const revenueChartData = useMemo(() => {
    const monthMap = new Map<
      string,
      { monthKey: string; label: string; invoiced: number; collected: number }
    >();

    for (const inv of invoices) {
      const monthKey = inv.issueDate.slice(0, 7);
      const dateObj = new Date(inv.issueDate);
      const label = Number.isNaN(dateObj.getTime())
        ? monthKey
        : dateObj.toLocaleDateString('en-US', { month: 'short', year: '2-digit' });

      const existing = monthMap.get(monthKey) ?? {
        monthKey,
        label,
        invoiced: 0,
        collected: 0,
      };
      existing.invoiced += inv.total;
      existing.collected += inv.amountPaid;
      monthMap.set(monthKey, existing);
    }

    return Array.from(monthMap.values()).sort((a, b) =>
      a.monthKey.localeCompare(b.monthKey),
    );
  }, [invoices]);

  const projectStatusData = useMemo(() => {
    const statuses: ProjectStatus[] = [
      'Planning',
      'In Progress',
      'On Hold',
      'Completed',
      'Cancelled',
    ];
    return statuses
      .map((status) => ({
        name: status,
        value: projects.filter((p) => p.status === status).length,
        color: PROJECT_STATUS_COLORS[status],
      }))
      .filter((item) => item.value > 0);
  }, [projects]);

  const deadlines = useMemo(() => {
    const projectMap = new Map(projects.map((p) => [p.id, p]));
    const customerMap = new Map(customers.map((c) => [c.id, c]));

    const taskItems = tasks
      .filter((t) => t.status !== 'Done')
      .map((t) => {
        const proj = projectMap.get(t.projectId);
        return {
          id: t.id,
          type: 'Task' as const,
          title: t.title,
          subtitle: proj?.title ?? 'Unassigned Project',
          dueDate: t.dueDate,
          priority: t.priority,
          isOverdue: t.dueDate < todayIso,
          to: '/tasks',
        };
      });

    const projectItems = projects
      .filter((p) => p.status === 'In Progress' || p.status === 'Planning')
      .map((p) => {
        const cust = customerMap.get(p.customerId);
        return {
          id: p.id,
          type: 'Project' as const,
          title: p.title,
          subtitle: cust?.company ?? 'Internal',
          dueDate: p.dueDate,
          priority: p.priority,
          isOverdue: p.dueDate < todayIso,
          to: `/projects/${p.id}`,
        };
      });

    return [...taskItems, ...projectItems]
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate))
      .slice(0, 7);
  }, [tasks, projects, customers, todayIso]);

  const recentActivities = useMemo(() => activities.slice(0, 8), [activities]);

  if (isLoading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-32 rounded-3xl" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Skeleton className="h-80 lg:col-span-2 rounded-3xl" />
          <Skeleton className="h-80 rounded-3xl" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Hero Welcome Bento Banner */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25 }}
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0F172A] via-[#1E1B4B] to-[#312E81] text-white p-6 lg:p-7 shadow-[0_20px_45px_-15px_rgba(49,46,129,0.45)]"
      >
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-fuchsia-500/20 blur-3xl" />
        <div className="pointer-events-none absolute right-1/4 -bottom-20 h-56 w-56 rounded-full bg-cyan-400/20 blur-3xl" />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/10 border border-white/15 text-indigo-200 backdrop-blur-md mb-2.5">
              <Sparkles className="h-3 w-3 text-cyan-300" />
              Live Workspace Pulse
            </span>
            <h2 className="font-display text-2xl lg:text-3xl font-bold tracking-tight">
              Welcome back, {currentUser?.name ?? 'Team'}
            </h2>
            <p className="text-xs text-slate-300 mt-1 capitalize">
              Role: <strong className="text-white">{currentUser?.role ?? 'admin'}</strong>{' '}
              • Demo Workspace • Metrics calculated live from local prototype records
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              size="sm"
              onClick={() => navigate('/projects')}
              leftIcon={<Plus className="h-3.5 w-3.5" />}
            >
              New Project
            </Button>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => navigate('/finance')}
              leftIcon={<Receipt className="h-3.5 w-3.5" />}
            >
              New Invoice
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigate('/reports')}
              leftIcon={<BarChart3 className="h-3.5 w-3.5" />}
              className="text-slate-200 hover:text-white hover:bg-white/10"
            >
              View Reports
            </Button>
          </div>
        </div>
      </motion.div>

      {/* Primary KPI Bento Row */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.25, delay: 0.05 }}
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4"
      >
        <StatCard
          label="Total Customers"
          value={String(kpis.activeCustomers)}
          subtext={`${kpis.archivedCustomers} archived`}
          accentGradient="from-cyan-500 to-blue-600"
          icon={<Users className="h-5 w-5" />}
        />
        <StatCard
          label="Active Projects"
          value={String(kpis.activeProjects)}
          subtext={`${projects.length} total projects`}
          accentGradient="from-indigo-500 to-violet-600"
          icon={<FolderKanban className="h-5 w-5" />}
        />
        <StatCard
          label="Pending Tasks"
          value={String(kpis.pendingTasksCount)}
          subtext={
            kpis.overdueTasks > 0
              ? `${kpis.overdueTasks} overdue`
              : 'All on schedule'
          }
          trend={kpis.overdueTasks > 0 ? 'down' : 'up'}
          accentGradient="from-amber-500 to-orange-600"
          icon={<CheckSquare className="h-5 w-5" />}
        />
        <StatCard
          label="Completed Projects"
          value={String(kpis.completedProjects)}
          subtext={`${kpis.completionRate}% completion rate`}
          trend="up"
          accentGradient="from-emerald-500 to-teal-600"
          icon={<CheckCircle2 className="h-5 w-5" />}
        />
        <StatCard
          label="Collected Revenue"
          value={formatCurrency(kpis.collectedRevenue, settings.currency)}
          subtext={`${formatCurrency(kpis.outstandingReceivables, settings.currency)} outstanding`}
          trend="up"
          accentGradient="from-fuchsia-500 to-pink-600"
          icon={<Wallet className="h-5 w-5" />}
        />
      </motion.div>

      {/* Asymmetric Charts Bento Grid */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.25 }}
        className="grid grid-cols-1 lg:grid-cols-3 gap-4"
      >
        <Card
          title="Revenue & Invoicing Trend"
          subtitle="Monthly invoiced total vs. collected amount (PKR)"
          className="lg:col-span-2"
        >
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={revenueChartData}
                margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="collectedBarGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#4F46E5" />
                    <stop offset="100%" stopColor="#9333EA" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 12, fill: '#475569' }}
                  axisLine={{ stroke: '#E2E8F0' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: '#475569' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v: number) =>
                    v >= 1000 ? `PKR ${Math.round(v / 1000)}k` : `PKR ${v}`
                  }
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E2E8F0',
                    borderRadius: '1rem',
                    fontSize: '12px',
                    boxShadow: '0 10px 25px -5px rgba(15, 23, 42, 0.1)',
                  }}
                  formatter={(value) =>
                    formatCurrency(Number(value ?? 0), settings.currency)
                  }
                />
                <Bar
                  dataKey="invoiced"
                  name="Invoiced"
                  fill="#CBD5E1"
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  dataKey="collected"
                  name="Collected"
                  fill="url(#collectedBarGrad)"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card
          title="Project Status Breakdown"
          subtitle="Distribution across delivery stages"
        >
          <div className="h-[210px] w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={projectStatusData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={84}
                  paddingAngle={4}
                >
                  {projectStatusData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderColor: '#E2E8F0',
                    borderRadius: '1rem',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="font-display text-2xl font-bold text-[#0F172A]">
                {projects.length}
              </span>
              <span className="text-[11px] font-medium text-[#475569]">Projects</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 mt-2">
            {projectStatusData.map((item) => (
              <div key={item.name} className="flex items-center gap-2 text-xs">
                <span
                  className="h-2.5 w-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: item.color }}
                />
                <span className="text-[#475569] truncate flex-1">{item.name}</span>
                <span className="font-mono-num font-semibold text-[#0F172A]">
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </Card>
      </motion.div>

      {/* Operational Bento Widgets */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.25 }}
        className="grid grid-cols-1 lg:grid-cols-2 gap-4"
      >
        <Card
          title="Upcoming & Overdue Deadlines"
          subtitle="Open tasks and active projects sorted by due date"
          noPadding
        >
          {deadlines.length === 0 ? (
            <EmptyState
              icon={<Clock className="h-5 w-5" />}
              title="No upcoming deadlines"
              description="All tasks and active projects are caught up."
            />
          ) : (
            <div className="divide-y divide-slate-200/70">
              {deadlines.map((item) => (
                <Link
                  key={`${item.type}-${item.id}`}
                  to={item.to}
                  className="flex items-center justify-between gap-3 px-6 py-3.5 hover:bg-white/60 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <Badge variant="neutral" className="text-[10px] px-2 py-0">
                        {item.type}
                      </Badge>
                      <p className="text-sm font-semibold text-[#0F172A] truncate">
                        {item.title}
                      </p>
                    </div>
                    <p className="text-xs text-[#475569] mt-0.5 truncate">
                      {item.subtitle}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <PriorityBadge priority={item.priority} />
                    {item.isOverdue ? (
                      <Badge variant="danger">Overdue</Badge>
                    ) : (
                      <span className="font-mono-num text-xs text-[#475569] whitespace-nowrap">
                        {formatDate(item.dueDate, settings.dateFormat)}
                      </span>
                    )}
                  </div>
                </Link>
              ))}
            </div>
          )}
        </Card>

        <Card
          title="Recent Activity Feed"
          subtitle="Latest 8 workspace mutations"
          noPadding
        >
          {recentActivities.length === 0 ? (
            <EmptyState
              icon={<Activity className="h-5 w-5" />}
              title="No recent activity"
              description="Actions taken across the workspace will appear here."
            />
          ) : (
            <div className="divide-y divide-slate-200/70">
              {recentActivities.map((act) => {
                const Icon = ACTIVITY_ICONS[act.entityType] ?? Activity;
                return (
                  <div
                    key={act.id}
                    className="flex items-start gap-3 px-6 py-3.5"
                  >
                    <div className="h-8 w-8 rounded-xl bg-indigo-50 text-[#4F46E5] flex items-center justify-center shrink-0 mt-0.5">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm text-[#0F172A]">{act.description}</p>
                      <p className="text-xs text-[#475569] mt-0.5">
                        {act.actorName} •{' '}
                        <span className="font-mono-num">
                          {formatDate(act.timestamp, settings.dateFormat)}
                        </span>
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </motion.div>
    </div>
  );
}
