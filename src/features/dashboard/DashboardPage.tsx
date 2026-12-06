import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Bar,
  BarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from 'recharts';
import {
  Bike,
  MapPin,
  Plus,
  Printer,
  Search,
  Star,
} from 'lucide-react';
import { FoodPhoto } from '../../components/ui';
import { useData } from '../../context';
import type { PosOrder } from '../../types';
import { formatCurrency } from '../../utils';
import { ReceiptModal } from '../pos';

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function DashboardPage() {
  const navigate = useNavigate();
  const { menuItems, orders, settings } = useData();

  const [searchQuery, setSearchQuery] = useState('');
  const [receiptOrder, setReceiptOrder] = useState<PosOrder | null>(null);

  const menuMap = useMemo(
    () => new Map(menuItems.map((m) => [m.id, m])),
    [menuItems],
  );

  const metrics = useMemo(() => {
    const preparingCount = orders.filter((o) => o.status === 'Preparing').length;
    const deliveryCount = orders.filter(
      (o) => o.orderType === 'Delivery' && o.status !== 'Cancelled',
    ).length;
    const deliveredRevenue = orders
      .filter((o) => o.status === 'Completed')
      .reduce((sum, o) => sum + o.total, 0);

    return {
      preparingCount: String(preparingCount).padStart(2, '0'),
      deliveryCount: String(deliveryCount).padStart(2, '0'),
      deliveredRevenue,
    };
  }, [orders]);

  // 12-Month Order Trends (Jan - Dec)
  const monthlyTrendData = useMemo(() => {
    const counts = new Array<number>(12).fill(0);
    for (const ord of orders) {
      if (ord.status === 'Cancelled') continue;
      const monthIdx = Number.parseInt(ord.createdAt.slice(5, 7), 10) - 1;
      if (monthIdx >= 0 && monthIdx < 12) {
        counts[monthIdx] += 1;
      }
    }
    return MONTHS.map((month, idx) => ({
      month,
      orders: counts[idx],
      track: 10,
    }));
  }, [orders]);

  const popularDishes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const base = q
      ? menuItems.filter(
          (m) =>
            m.name.toLowerCase().includes(q) ||
            m.category.toLowerCase().includes(q) ||
            m.sku.toLowerCase().includes(q),
        )
      : menuItems.filter((m) => m.isPopular);
    return base.slice(0, 4);
  }, [menuItems, searchQuery]);

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
      {/* Main Left/Center 8-Column Workspace */}
      <div className="xl:col-span-8 space-y-5">
        {/* Top Pill Search Bar */}
        <div className="relative">
          <Search className="h-4 w-4 text-[#6B6661] absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search menu dishes, orders, or SKUs..."
            className="w-full h-11 pl-11 pr-4 rounded-full bg-white border border-[#F1EDE8] text-sm text-[#141413] placeholder:text-[#6B6661] shadow-[0_4px_16px_rgba(20,20,20,0.03)] focus:outline-none focus:ring-2 focus:ring-[#FF6B4A]/20"
          />
        </div>

        {/* 3 Hero Visual KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Card 1: Preparing */}
          <div className="rounded-[24px] bg-white p-5 shadow-[0_8px_28px_rgba(20,20,20,0.035)] border border-[#F1EDE8] flex items-center justify-between gap-3">
            <div>
              <p className="font-display text-3xl font-bold text-[#141413]">
                {metrics.preparingCount}
              </p>
              <p className="text-xs font-semibold text-[#5C5852] mt-1">Preparing</p>
              <p className="text-[11px] font-bold text-[#16A34A] mt-1.5">
                +12.5%
              </p>
            </div>
            <svg viewBox="0 0 64 64" className="h-14 w-14 shrink-0">
              <rect x="10" y="18" width="44" height="36" rx="10" fill="#FFF1EC" />
              <path d="M18 46C18 36 24 30 32 30C40 30 46 36 46 46H18Z" fill="#FF6B4A" />
              <circle cx="32" cy="24" r="6" fill="#F59E0B" />
            </svg>
          </div>

          {/* Card 2: Out for Delivery */}
          <div className="rounded-[24px] bg-white p-5 shadow-[0_8px_28px_rgba(20,20,20,0.035)] border border-[#F1EDE8] flex items-center justify-between gap-3">
            <div>
              <p className="font-display text-3xl font-bold text-[#141413]">
                {metrics.deliveryCount}
              </p>
              <p className="text-xs font-semibold text-[#5C5852] mt-1">
                Out for Delivery
              </p>
              <p className="text-[11px] font-bold text-[#16A34A] mt-1.5">
                +8.2%
              </p>
            </div>
            <svg viewBox="0 0 64 64" className="h-14 w-14 shrink-0">
              <rect x="10" y="14" width="44" height="36" rx="10" fill="#ECFEFF" />
              <circle cx="22" cy="42" r="6" fill="#141413" />
              <circle cx="44" cy="42" r="6" fill="#141413" />
              <path d="M22 42L30 28H42L44 42" stroke="#06B6D4" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>

          {/* Card 3: Delivered & Paid */}
          <div className="rounded-[24px] bg-white p-5 shadow-[0_8px_28px_rgba(20,20,20,0.035)] border border-[#F1EDE8] flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="font-display font-mono-num text-xl font-bold text-[#141413] truncate">
                {formatCurrency(metrics.deliveredRevenue, settings.currency)}
              </p>
              <p className="text-xs font-semibold text-[#5C5852] mt-1">
                Delivered &amp; Paid
              </p>
              <p className="text-[11px] font-bold text-[#16A34A] mt-1.5">
                +38.1%
              </p>
            </div>
            <svg viewBox="0 0 64 64" className="h-14 w-14 shrink-0">
              <rect x="16" y="20" width="32" height="32" rx="8" fill="#ECFDF5" />
              <path d="M24 20C24 14 40 14 40 20" stroke="#16A34A" strokeWidth="3" strokeLinecap="round" />
              <circle cx="32" cy="36" r="7" fill="#16A34A" />
            </svg>
          </div>
        </div>

        {/* Middle Row: Delivery Tracking Map + 12-Month Order Trends */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {/* Delivery Tracking Karachi Vector Map */}
          <div className="rounded-[24px] bg-white p-5 shadow-[0_8px_28px_rgba(20,20,20,0.035)] border border-[#F1EDE8] flex flex-col justify-between gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 rounded-full bg-[#FF6B4A] animate-pulse" />
                <h3 className="font-display text-sm font-bold text-[#141413]">
                  Delivery Tracking
                </h3>
              </div>
              <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#FAF8F6] text-[#141413] border border-[#F1EDE8]">
                Estimated Time : 18 mins
              </span>
            </div>

            <div className="relative h-44 rounded-2xl bg-[#FAF8F6] border border-[#F1EDE8] overflow-hidden p-3">
              {/* Stylized Street Grid */}
              <svg viewBox="0 0 320 150" className="absolute inset-0 h-full w-full opacity-70">
                <path d="M0 40H320M0 95H320M70 0V150M180 0V150M260 0V150" stroke="#E5E2DC" strokeWidth="2" />
                <path
                  d="M45 115 Q 130 35, 255 55"
                  fill="none"
                  stroke="#FF6B4A"
                  strokeWidth="3"
                  strokeDasharray="6 6"
                />
              </svg>
              <div className="relative z-10 flex items-center justify-between h-full">
                <div className="px-2.5 py-1 rounded-full bg-white shadow-sm border border-[#F1EDE8] text-[10px] font-bold text-[#141413] flex items-center gap-1 self-end mb-3">
                  <MapPin className="h-3 w-3 text-[#FF6B4A]" /> Gulshan Hub
                </div>
                <div className="h-9 w-9 rounded-full bg-gradient-to-br from-[#FF6B4A] to-[#FF8E53] text-white flex items-center justify-center shadow-md">
                  <Bike className="h-4 w-4" />
                </div>
                <div className="px-2.5 py-1 rounded-full bg-[#141413] text-white text-[10px] font-bold self-start mt-3">
                  Nazimabad Drop
                </div>
              </div>
            </div>
          </div>

          {/* Order Trends 12-Month Capsule Bar Chart */}
          <div className="rounded-[24px] bg-white p-5 shadow-[0_8px_28px_rgba(20,20,20,0.035)] border border-[#F1EDE8] flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <div>
                <h3 className="font-display text-sm font-bold text-[#141413]">
                  Order Trends
                </h3>
                <p className="text-[11px] font-semibold text-[#16A34A]">
                  +12.5% this month
                </p>
              </div>
              <span className="font-mono-num text-xs font-bold px-2.5 py-1 rounded-full bg-[#FAF8F6] text-[#141413] border border-[#F1EDE8]">
                {orders.length} Orders
              </span>
            </div>

            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={monthlyTrendData} margin={{ top: 6, right: 4, left: 4, bottom: 0 }}>
                  <defs>
                    <linearGradient id="coralCapsule" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#FF6B4A" />
                      <stop offset="100%" stopColor="#FFA085" />
                    </linearGradient>
                  </defs>
                  <XAxis
                    dataKey="month"
                    tick={{ fontSize: 10, fill: '#6B6661' }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    cursor={{ fill: 'transparent' }}
                    contentStyle={{
                      backgroundColor: '#141413',
                      border: 'none',
                      borderRadius: '9999px',
                      padding: '4px 12px',
                      color: '#FFFFFF',
                      fontSize: '11px',
                    }}
                    itemStyle={{ color: '#FFFFFF' }}
                  />
                  <Bar
                    dataKey="orders"
                    name="Orders"
                    fill="url(#coralCapsule)"
                    background={{ fill: '#F1F0EE', radius: 10 }}
                    radius={[10, 10, 10, 10]}
                    maxBarSize={14}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Popular Items Photo Grid */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-[#141413]">
              Popular Items
            </h3>
            <button
              type="button"
              onClick={() => navigate('/menu')}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-semibold bg-gradient-to-r from-[#FF6B4A] to-[#FF8E53] text-white shadow-xs cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" /> Add to Menu
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {popularDishes.map((dish) => (
              <div
                key={dish.id}
                className="group rounded-[22px] bg-white p-3.5 shadow-[0_6px_24px_rgba(20,20,20,0.035)] border border-[#F1EDE8] flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="relative mb-2.5">
                    <FoodPhoto
                      src={dish.imageUrl}
                      alt={dish.name}
                      className="h-28 w-full rounded-2xl"
                    />
                    <span className="absolute top-2 left-2 inline-flex items-center gap-0.5 px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/95 text-[#141413] shadow-xs">
                      <Star className="h-2.5 w-2.5 fill-amber-400 text-amber-400" />
                      4.8
                    </span>
                  </div>
                  <h4 className="font-display text-sm font-bold text-[#141413] truncate">
                    {dish.name}
                  </h4>
                  <p className="text-[11px] text-[#5C5852] line-clamp-2 mt-0.5">
                    {dish.description}
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-[#F1EDE8]">
                  <span className="font-mono-num text-xs font-bold text-[#141413]">
                    {formatCurrency(dish.price, settings.currency)}
                  </span>
                  <button
                    type="button"
                    onClick={() => navigate('/pos')}
                    className="px-3 py-1 rounded-full text-[11px] font-semibold bg-gradient-to-r from-[#FF6B4A] to-[#FF8E53] text-white hover:brightness-105 transition-all cursor-pointer"
                  >
                    + Add
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Right Full-Height Column: Recent Orders Feed */}
      <div className="xl:col-span-4">
        <div className="rounded-[28px] bg-white p-5 shadow-[0_8px_28px_rgba(20,20,20,0.035)] border border-[#F1EDE8] h-full flex flex-col">
          <div className="flex items-center justify-between pb-4 border-b border-[#F1EDE8]">
            <div>
              <h3 className="font-display text-base font-bold text-[#141413]">
                Recent Orders
              </h3>
              <p className="text-xs text-[#5C5852]">Live POS &amp; delivery feed</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/orders')}
              className="text-xs font-semibold text-[#FF5E3A] hover:underline cursor-pointer"
            >
              Kitchen Queue
            </button>
          </div>

          <div className="divide-y divide-[#F1EDE8] flex-1 overflow-y-auto">
            {orders.slice(0, 5).map((ord) => (
              <div key={ord.id} className="py-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-full bg-[#141413] text-white font-mono-num text-[10px] font-bold">
                        #{ord.orderNumber}
                      </span>
                      <span className="text-xs font-bold text-[#141413] truncate">
                        {ord.customerName}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#5C5852] mt-0.5">
                      {ord.orderType} • {ord.tableOrRider}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => setReceiptOrder(ord)}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#FF6B4A]/15 text-[#E85334] hover:bg-[#FF6B4A] hover:text-white transition-colors cursor-pointer shrink-0"
                  >
                    <Printer className="h-3 w-3" />
                    Order Again
                  </button>
                </div>

                <div className="space-y-1.5">
                  {ord.items.slice(0, 2).map((item) => {
                    const photoSrc =
                      item.imageUrl ?? menuMap.get(item.menuItemId)?.imageUrl;
                    return (
                      <div
                        key={item.id}
                        className="flex items-center justify-between gap-2 text-xs"
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <FoodPhoto
                            src={photoSrc}
                            alt={item.name}
                            className="h-8 w-8 rounded-full shrink-0"
                          />
                          <span className="text-[#141413] truncate">
                            <strong className="font-mono-num">{item.quantity}x</strong>{' '}
                            {item.name}
                          </span>
                        </div>
                        <span className="font-mono-num font-semibold text-[#5C5852] shrink-0">
                          {formatCurrency(item.lineTotal, settings.currency)}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <ReceiptModal
        order={receiptOrder}
        onClose={() => setReceiptOrder(null)}
      />
    </div>
  );
}
