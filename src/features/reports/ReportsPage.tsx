import { useMemo, useState } from 'react';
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
  Download,
  Percent,
  Receipt,
  TrendingUp,
  Wallet,
} from 'lucide-react';
import {
  Badge,
  Button,
  DataTable,
  FoodPhoto,
  StatCard,
  type Column,
} from '../../components/ui';
import { useData } from '../../context';
import type { MenuCategory, OrderType, PaymentMethod } from '../../types';
import { exportToCsv, formatCurrency } from '../../utils';

const PAYMENT_COLORS: Record<PaymentMethod, string> = {
  Cash: '#16A34A',
  Card: '#4F46E5',
  'Raast / QR': '#FF6B4A',
  COD: '#F59E0B',
};

interface ProfitabilityRow {
  id: string;
  sku: string;
  name: string;
  imageUrl: string;
  category: MenuCategory;
  unitsSold: number;
  revenue: number;
  recipeCost: number;
  marginPercent: number;
}

export function ReportsPage() {
  const { orders, menuItems, inventory, settings } = useData();

  const [orderTypeFilter, setOrderTypeFilter] = useState<'All' | OrderType>('All');
  const [paymentFilter, setPaymentFilter] = useState<'All' | PaymentMethod>('All');

  const inventoryMap = useMemo(
    () => new Map(inventory.map((i) => [i.id, i])),
    [inventory],
  );

  const menuCostMap = useMemo(() => {
    const map = new Map<string, number>();
    for (const item of menuItems) {
      const cost = item.recipe.reduce((sum, u) => {
        const inv = inventoryMap.get(u.inventoryItemId);
        return sum + (inv ? inv.costPerUnit * u.quantityRequired : 0);
      }, 0);
      map.set(item.id, Math.round(cost));
    }
    return map;
  }, [menuItems, inventoryMap]);

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      if (o.status === 'Cancelled') return false;
      const matchType =
        orderTypeFilter === 'All' || o.orderType === orderTypeFilter;
      const matchPay =
        paymentFilter === 'All' || o.paymentMethod === paymentFilter;
      return matchType && matchPay;
    });
  }, [orders, orderTypeFilter, paymentFilter]);

  const financialSummary = useMemo(() => {
    const grossRevenue = filteredOrders.reduce((sum, o) => sum + o.total, 0);
    let totalCogs = 0;
    for (const ord of filteredOrders) {
      for (const item of ord.items) {
        totalCogs += (menuCostMap.get(item.menuItemId) ?? 0) * item.quantity;
      }
    }
    const netProfit = Math.max(0, grossRevenue - totalCogs);
    const marginPercent =
      grossRevenue > 0 ? Math.round((netProfit / grossRevenue) * 100) : 0;
    const avgOrder =
      filteredOrders.length > 0
        ? Math.round(grossRevenue / filteredOrders.length)
        : 0;

    return {
      grossRevenue,
      totalCogs,
      netProfit,
      marginPercent,
      avgOrder,
    };
  }, [filteredOrders, menuCostMap]);

  // Payment Method Donut Data
  const paymentChartData = useMemo(() => {
    const methods: PaymentMethod[] = ['Cash', 'Card', 'Raast / QR', 'COD'];
    return methods
      .map((method) => ({
        name: method,
        value: filteredOrders
          .filter((o) => o.paymentMethod === method)
          .reduce((sum, o) => sum + o.total, 0),
        color: PAYMENT_COLORS[method],
      }))
      .filter((d) => d.value > 0);
  }, [filteredOrders]);

  // Category Revenue vs Food Cost
  const categoryChartData = useMemo(() => {
    const menuMap = new Map(menuItems.map((m) => [m.id, m]));
    const catMap = new Map<
      MenuCategory,
      { category: string; revenue: number; cost: number }
    >();

    for (const ord of filteredOrders) {
      for (const item of ord.items) {
        const menu = menuMap.get(item.menuItemId);
        if (!menu) continue;
        const entry = catMap.get(menu.category) ?? {
          category: menu.category.split(' ')[0],
          revenue: 0,
          cost: 0,
        };
        entry.revenue += item.lineTotal;
        entry.cost += (menuCostMap.get(menu.id) ?? 0) * item.quantity;
        catMap.set(menu.category, entry);
      }
    }
    return Array.from(catMap.values());
  }, [filteredOrders, menuItems, menuCostMap]);

  // Menu Item Profitability Table
  const profitabilityRows: ProfitabilityRow[] = useMemo(() => {
    const salesMap = new Map<string, { units: number; revenue: number }>();
    for (const ord of filteredOrders) {
      for (const item of ord.items) {
        const prev = salesMap.get(item.menuItemId) ?? { units: 0, revenue: 0 };
        prev.units += item.quantity;
        prev.revenue += item.lineTotal;
        salesMap.set(item.menuItemId, prev);
      }
    }

    return menuItems
      .map((m) => {
        const stats = salesMap.get(m.id) ?? { units: 0, revenue: 0 };
        const unitCost = menuCostMap.get(m.id) ?? 0;
        const totalCost = unitCost * stats.units;
        const marginPercent =
          m.price > 0 ? Math.round(((m.price - unitCost) / m.price) * 100) : 0;

        return {
          id: m.id,
          sku: m.sku,
          name: m.name,
          imageUrl: m.imageUrl,
          category: m.category,
          unitsSold: stats.units,
          revenue: stats.revenue,
          recipeCost: totalCost,
          marginPercent,
        };
      })
      .sort((a, b) => b.revenue - a.revenue);
  }, [filteredOrders, menuItems, menuCostMap]);

  const handleExportOrders = () => {
    exportToCsv(
      'hotbites-orders-report.csv',
      filteredOrders.map((o) => ({
        OrderNumber: o.orderNumber,
        Date: o.createdAt.slice(0, 10),
        Type: o.orderType,
        PaymentMethod: o.paymentMethod,
        SubtotalPKR: o.subtotal,
        GSTPKR: o.taxAmount,
        DiscountPKR: o.discount,
        TotalPKR: o.total,
        Status: o.status,
      })),
    );
  };

  const handleExportProfitability = () => {
    exportToCsv(
      'hotbites-menu-profitability.csv',
      profitabilityRows.map((r) => ({
        SKU: r.sku,
        Dish: r.name,
        Category: r.category,
        UnitsSold: r.unitsSold,
        RevenuePKR: r.revenue,
        RecipeCostPKR: r.recipeCost,
        GrossMarginPercent: r.marginPercent,
      })),
    );
  };

  const columns: Column<ProfitabilityRow>[] = [
    {
      key: 'dish',
      header: 'Menu Item',
      render: (row) => (
        <div className="flex items-center gap-2.5">
          <FoodPhoto
            src={row.imageUrl}
            alt={row.name}
            className="h-9 w-9 rounded-xl shrink-0"
          />
          <div>
            <p className="font-semibold text-[#141413]">{row.name}</p>
            <p className="font-mono-num text-[11px] text-[#5C5852]">{row.sku}</p>
          </div>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      render: (row) => <Badge variant="neutral">{row.category}</Badge>,
    },
    {
      key: 'units',
      header: 'Units Sold',
      align: 'right',
      render: (row) => (
        <span className="font-mono-num font-semibold">{row.unitsSold}</span>
      ),
    },
    {
      key: 'revenue',
      header: 'Gross Revenue',
      align: 'right',
      render: (row) => (
        <span className="font-mono-num font-bold text-[#141413]">
          {formatCurrency(row.revenue, settings.currency)}
        </span>
      ),
    },
    {
      key: 'cost',
      header: 'Recipe Cost',
      align: 'right',
      render: (row) => (
        <span className="font-mono-num text-[#5C5852]">
          {formatCurrency(row.recipeCost, settings.currency)}
        </span>
      ),
    },
    {
      key: 'margin',
      header: 'Margin %',
      align: 'right',
      render: (row) => (
        <Badge variant={row.marginPercent >= 50 ? 'success' : 'warning'}>
          {row.marginPercent}%
        </Badge>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      {/* Filter & Export Header */}
      <div className="rounded-[24px] bg-white p-5 border border-[#F1EDE8] shadow-[0_8px_28px_rgba(20,20,20,0.035)] flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={orderTypeFilter}
            onChange={(e) => setOrderTypeFilter(e.target.value as 'All' | OrderType)}
            className="h-9 rounded-full border border-[#E5E2DC] bg-[#FAF8F6] px-3.5 text-xs font-semibold text-[#141413]"
          >
            <option value="All">All Order Types</option>
            <option value="Dine-In">Dine-In</option>
            <option value="Takeaway">Takeaway</option>
            <option value="Delivery">Delivery</option>
          </select>

          <select
            value={paymentFilter}
            onChange={(e) =>
              setPaymentFilter(e.target.value as 'All' | PaymentMethod)
            }
            className="h-9 rounded-full border border-[#E5E2DC] bg-[#FAF8F6] px-3.5 text-xs font-semibold text-[#141413]"
          >
            <option value="All">All Payment Methods</option>
            <option value="Cash">Cash</option>
            <option value="Card">Card</option>
            <option value="Raast / QR">Raast / QR</option>
            <option value="COD">COD</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleExportOrders}
            leftIcon={<Download className="h-3.5 w-3.5" />}
            className="rounded-full"
          >
            Export Orders CSV
          </Button>
          <Button
            size="sm"
            onClick={handleExportProfitability}
            leftIcon={<Download className="h-3.5 w-3.5" />}
            className="bg-gradient-to-r from-[#FF6B4A] to-[#FF8E53] border-none rounded-full"
          >
            Export Menu Profitability CSV
          </Button>
        </div>
      </div>

      {/* 4 Financial Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Filtered Gross Revenue"
          value={formatCurrency(financialSummary.grossRevenue, settings.currency)}
          subtext={`${filteredOrders.length} orders`}
          trend="up"
          accentGradient="from-[#FF6B4A] to-[#FF8E53]"
          icon={<Wallet className="h-5 w-5" />}
        />
        <StatCard
          label="Estimated Food Cost"
          value={formatCurrency(financialSummary.totalCogs, settings.currency)}
          subtext="Recipe COGS"
          accentGradient="from-[#141413] to-stone-700"
          icon={<Receipt className="h-5 w-5" />}
        />
        <StatCard
          label="Net Gross Profit"
          value={formatCurrency(financialSummary.netProfit, settings.currency)}
          subtext={`${financialSummary.marginPercent}% gross margin`}
          trend="up"
          accentGradient="from-[#16A34A] to-emerald-600"
          icon={<Percent className="h-5 w-5" />}
        />
        <StatCard
          label="Average Order Value"
          value={formatCurrency(financialSummary.avgOrder, settings.currency)}
          subtext="Per ticket"
          accentGradient="from-amber-500 to-orange-600"
          icon={<TrendingUp className="h-5 w-5" />}
        />
      </div>

      {/* 2 Interactive Recharts Visualizations */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="rounded-[24px] bg-white p-5 border border-[#F1EDE8] shadow-[0_8px_28px_rgba(20,20,20,0.035)]">
          <h3 className="font-display text-sm font-bold text-[#141413]">
            Revenue by Payment Method
          </h3>
          <p className="text-xs text-[#5C5852] mb-3">PKR breakdown</p>
          <div className="h-[200px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={paymentChartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={78}
                  paddingAngle={4}
                >
                  {paymentChartData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(value) =>
                    formatCurrency(Number(value ?? 0), settings.currency)
                  }
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="grid grid-cols-2 gap-2 mt-2">
            {paymentChartData.map((d) => (
              <div key={d.name} className="flex items-center gap-2 text-xs">
                <span
                  className="h-2.5 w-2.5 rounded-full shrink-0"
                  style={{ backgroundColor: d.color }}
                />
                <span className="text-[#5C5852] truncate flex-1">{d.name}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-2 rounded-[24px] bg-white p-5 border border-[#F1EDE8] shadow-[0_8px_28px_rgba(20,20,20,0.035)]">
          <h3 className="font-display text-sm font-bold text-[#141413]">
            Category Revenue vs. Food Cost
          </h3>
          <p className="text-xs text-[#5C5852] mb-3">
            Comparing gross sales against recipe ingredient cost
          </p>
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryChartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F0ECE6" vertical={false} />
                <XAxis
                  dataKey="category"
                  tick={{ fontSize: 11, fill: '#5C5852' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#5C5852' }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  formatter={(value) =>
                    formatCurrency(Number(value ?? 0), settings.currency)
                  }
                />
                <Bar
                  dataKey="revenue"
                  name="Revenue"
                  fill="#FF6B4A"
                  radius={[6, 6, 0, 0]}
                />
                <Bar
                  dataKey="cost"
                  name="Food Cost"
                  fill="#64748B"
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Menu Item Profitability Table */}
      <div className="rounded-[24px] bg-white border border-[#F1EDE8] shadow-[0_8px_28px_rgba(20,20,20,0.035)] overflow-hidden">
        <div className="px-5 py-4 border-b border-[#F1EDE8]">
          <h3 className="font-display text-sm font-bold text-[#141413]">
            Menu Item Profitability
          </h3>
        </div>
        <DataTable
          columns={columns}
          data={profitabilityRows}
          keyExtractor={(row) => row.id}
        />
      </div>
    </div>
  );
}
