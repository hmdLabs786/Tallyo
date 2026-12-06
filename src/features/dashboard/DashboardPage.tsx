import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  AlertTriangle,
  BarChart3,
  ClipboardList,
  Flame,
  Package,
  ShoppingBag,
  UtensilsCrossed,
  Wallet,
} from 'lucide-react';
import { Badge, Button, Card, StatCard } from '../../components/ui';
import { useAuth, useData } from '../../context';
import { formatCurrency, formatDate } from '../../utils';

export function DashboardPage() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { menuItems, inventory, orders, activities, settings } = useData();

  const metrics = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== 'Cancelled');
    const grossSales = validOrders.reduce((sum, o) => sum + o.total, 0);
    const activeKitchen = orders.filter(
      (o) => o.status === 'Preparing' || o.status === 'Ready',
    ).length;
    const lowStockItems = inventory.filter(
      (i) => i.currentStock <= i.minThreshold,
    );

    return {
      grossSales,
      totalOrders: validOrders.length,
      activeKitchen,
      lowStockCount: lowStockItems.length,
      lowStockItems,
      activeMenuCount: menuItems.filter((m) => m.isAvailable).length,
    };
  }, [orders, inventory, menuItems]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white border border-[#E5E2DC] rounded-2xl p-5 shadow-2xs">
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

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Gross Sales (PKR)"
          value={formatCurrency(metrics.grossSales, settings.currency)}
          subtext={`${metrics.totalOrders} completed/active orders`}
          trend="up"
          accentGradient="from-[#EA580C] to-[#C2410C]"
          icon={<Wallet className="h-5 w-5" />}
        />
        <StatCard
          label="Active Kitchen Queue"
          value={String(metrics.activeKitchen)}
          subtext="Preparing or Ready for pickup"
          accentGradient="from-[#141413] to-stone-700"
          icon={<ClipboardList className="h-5 w-5" />}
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
        <StatCard
          label="Active Menu Items"
          value={String(metrics.activeMenuCount)}
          subtext={`${menuItems.length} total SKUs`}
          accentGradient="from-[#16A34A] to-emerald-600"
          icon={<UtensilsCrossed className="h-5 w-5" />}
        />
      </div>

      {/* Lower Grid: Low Stock Alerts & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card
          title="Low Stock Alerts"
          subtitle="Ingredients at or below minimum threshold"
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
                  className="flex items-center justify-between px-5 py-3.5"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#141413]">
                      {item.name}
                    </p>
                    <p className="text-xs text-[#5C5852]">
                      {item.sku} • {item.supplierName}
                    </p>
                  </div>
                  <div className="text-right">
                    <Badge variant="warning" className="font-mono-num">
                      {item.currentStock} / {item.minThreshold} {item.unit}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>

        <Card
          title="Recent Kitchen & POS Activity"
          subtitle="Latest workspace mutations"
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
