import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  AlertTriangle,
  BarChart3,
  ClipboardList,
  Flame,
  Package,
  Plus,
  Receipt,
  ShoppingBag,
  Wallet,
} from 'lucide-react';
import { Badge, Button, Card, FoodArtwork, StatCard } from '../../components/ui';
import { useAuth, useData } from '../../context';
import { formatCurrency, formatDate } from '../../utils';

export function DashboardPage() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const {
    menuItems,
    inventory,
    orders,
    activities,
    settings,
    restockInventoryItem,
  } = useData();

  const metrics = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== 'Cancelled');
    const grossRevenue = validOrders.reduce((sum, o) => sum + o.total, 0);
    const avgTicket =
      validOrders.length > 0 ? Math.round(grossRevenue / validOrders.length) : 0;
    const lowStockItems = inventory.filter(
      (i) => i.currentStock <= i.minThreshold,
    );

    return {
      grossRevenue,
      totalOrders: validOrders.length,
      avgTicket,
      lowStockCount: lowStockItems.length,
      lowStockItems,
    };
  }, [orders, inventory]);

  // Daily Revenue Chart
  const revenueChartData = useMemo(() => {
    const dayMap = new Map<string, { day: string; revenue: number; orders: number }>();
    for (const ord of orders) {
      if (ord.status === 'Cancelled') continue;
      const dayKey = ord.createdAt.slice(0, 10);
      const label = new Date(ord.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
      });
      const existing = dayMap.get(dayKey) ?? { day: label, revenue: 0, orders: 0 };
      existing.revenue += ord.total;
      existing.orders += 1;
      dayMap.set(dayKey, existing);
    }
    return Array.from(dayMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([, v]) => v);
  }, [orders]);

  // Top Selling Menu Items
  const topSelling = useMemo(() => {
    const menuMap = new Map(menuItems.map((m) => [m.id, m]));
    const countMap = new Map<string, number>();

    for (const ord of orders) {
      if (ord.status === 'Cancelled') continue;
      for (const item of ord.items) {
        countMap.set(
          item.menuItemId,
          (countMap.get(item.menuItemId) ?? 0) + item.quantity,
        );
      }
    }

    const sorted = Array.from(countMap.entries())
      .map(([menuItemId, qty]) => ({
        item: menuMap.get(menuItemId),
        qty,
      }))
      .filter((x): x is { item: NonNullable<typeof x.item>; qty: number } =>
        Boolean(x.item),
      )
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5);

    const maxQty = sorted[0]?.qty ?? 1;
    return sorted.map((entry) => ({
      ...entry,
      percent: Math.round((entry.qty / maxQty) * 100),
    }));
  }, [orders, menuItems]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white border border-[#E5E2DC] rounded-3xl p-5 shadow-2xs">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="warning" className="gap-1">
              <Flame className="h-3 w-3" /> {settings.brandName}
            </Badge>
            <span className="text-xs text-[#5C5852]">{settings.branchName}</span>
          </div>
          <h2 className="font-display text-2xl font-bold text-[#141413]">
            Welcome back, {currentUser?.name ?? 'Team'}
          </h2>
          <p className="text-xs text-[#5C5852] mt-0.5 capitalize">
            Role: {currentUser?.role ?? 'admin'} • Live QSR metrics from local
            prototype records
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            onClick={() => navigate('/pos')}
            leftIcon={<ShoppingBag className="h-3.5 w-3.5" />}
          >
            Open POS Register
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => navigate('/orders')}
            leftIcon={<ClipboardList className="h-3.5 w-3.5" />}
          >
            Kitchen Queue
          </Button>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/reports')}
            leftIcon={<BarChart3 className="h-3.5 w-3.5" />}
          >
            Sales Reports
          </Button>
        </div>
      </div>

      {/* 4 Vibrant KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Gross Revenue"
          value={formatCurrency(metrics.grossRevenue, settings.currency)}
          subtext="+14.2% vs. yesterday"
          trend="up"
          accentGradient="from-[#EA580C] to-[#C2410C]"
          icon={<Wallet className="h-5 w-5" />}
        />
        <StatCard
          label="Total Orders"
          value={String(metrics.totalOrders)}
          subtext="Dine-In, Takeaway & Delivery"
          trend="up"
          accentGradient="from-[#16A34A] to-emerald-600"
          icon={<ShoppingBag className="h-5 w-5" />}
        />
        <StatCard
          label="Average Ticket Value"
          value={formatCurrency(metrics.avgTicket, settings.currency)}
          subtext="Per non-cancelled order"
          accentGradient="from-indigo-600 to-violet-600"
          icon={<Receipt className="h-5 w-5" />}
        />
        <StatCard
          label="Low Stock Alerts"
          value={String(metrics.lowStockCount)}
          subtext={
            metrics.lowStockCount > 0
              ? 'Ingredients below threshold'
              : 'All stock healthy'
          }
          trend={metrics.lowStockCount > 0 ? 'down' : 'up'}
          accentGradient="from-[#D97706] to-amber-600"
          icon={<AlertTriangle className="h-5 w-5" />}
        />
      </div>

      {/* 2-Column Analytics Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card
          title="Revenue & Order Analytics"
          subtitle="Daily gross sales (PKR)"
          className="lg:col-span-2 rounded-3xl"
        >
          <div className="h-[270px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={revenueChartData}
                margin={{ top: 8, right: 12, left: 0, bottom: 0 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E5E2DC" vertical={false} />
                <XAxis
                  dataKey="day"
                  tick={{ fontSize: 12, fill: '#5C5852' }}
                  axisLine={{ stroke: '#E5E2DC' }}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: '#5C5852' }}
                  axisLine={false}
                  tickLine={false}
                  tickFormatter={(v: number) =>
                    v >= 1000 ? `PKR ${Math.round(v / 1000)}k` : `PKR ${v}`
                  }
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#141413',
                    borderColor: '#292524',
                    borderRadius: '0.75rem',
                    color: '#FFFFFF',
                    fontSize: '12px',
                  }}
                  itemStyle={{ color: '#FFFFFF' }}
                  formatter={(value) =>
                    formatCurrency(Number(value ?? 0), settings.currency)
                  }
                />
                <Bar
                  dataKey="revenue"
                  name="Gross Sales"
                  fill="#EA580C"
                  radius={[8, 8, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card
          title="Top Selling Menu Items"
          subtitle="Most ordered dishes"
          className="rounded-3xl"
        >
          <div className="space-y-4">
            {topSelling.map(({ item, qty, percent }) => (
              <div key={item.id} className="space-y-1.5">
                <div className="flex items-center gap-2.5">
                  <FoodArtwork category={item.category} size="sm" />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-[#141413] truncate">
                      {item.name}
                    </p>
                    <p className="text-[11px] text-[#5C5852]">{item.category}</p>
                  </div>
                  <span className="font-mono-num text-xs font-bold text-[#141413]">
                    {qty}x
                  </span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-[#F7F5F0] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[#EA580C]"
                    style={{ width: `${percent}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>

      {/* Lower Operational Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card
          title="Low Stock Ingredients"
          subtitle="Quick restock directly from dashboard"
          className="rounded-3xl"
          noPadding
        >
          {metrics.lowStockItems.length === 0 ? (
            <div className="p-6 text-center text-xs text-[#5C5852]">
              All inventory items are above minimum threshold.
            </div>
          ) : (
            <div className="divide-y divide-[#E5E2DC]">
              {metrics.lowStockItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 px-5 py-3.5"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-[#141413] truncate">
                      {item.name}
                    </p>
                    <p className="text-xs text-[#5C5852]">
                      <span className="font-mono-num">
                        {item.currentStock} / {item.minThreshold} {item.unit}
                      </span>{' '}
                      • {item.supplierName}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => restockInventoryItem(item.id, 20)}
                    leftIcon={<Plus className="h-3.5 w-3.5" />}
                  >
                    Restock +20
                  </Button>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card
          title="Live Kitchen & POS Activity"
          subtitle="Latest workspace mutations"
          className="rounded-3xl"
          noPadding
        >
          <div className="divide-y divide-[#E5E2DC]">
            {activities.slice(0, 6).map((act) => (
              <div key={act.id} className="flex items-start gap-3 px-5 py-3.5">
                <div className="h-8 w-8 rounded-lg bg-[#F7F5F0] text-[#EA580C] flex items-center justify-center shrink-0">
                  <Package className="h-4 w-4" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm text-[#141413]">{act.description}</p>
                  <p className="text-xs text-[#5C5852] mt-0.5">
                    {act.actorName} •{' '}
                    <span className="font-mono-num">
                      {formatDate(act.timestamp, settings.dateFormat)}
                    </span>
                  </p>
                </div>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
}
