import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ClipboardList,
  Printer,
  ShoppingBag,
  Truck,
  Utensils,
  XCircle,
} from 'lucide-react';
import { Badge, Button, EmptyState } from '../../components/ui';
import { useData } from '../../context';
import type { OrderStatus, OrderType, PosOrder } from '../../types';
import { cn, formatCurrency } from '../../utils';
import { ReceiptModal } from '../pos';

type FilterTab = 'All Active' | OrderStatus;

const FILTER_TABS: FilterTab[] = [
  'All Active',
  'Preparing',
  'Ready',
  'Completed',
  'Cancelled',
];

const ORDER_TYPE_ICONS: Record<OrderType, typeof Utensils> = {
  'Dine-In': Utensils,
  Takeaway: ShoppingBag,
  Delivery: Truck,
};

const STATUS_BADGE_VARIANT: Record<
  OrderStatus,
  'warning' | 'indigo' | 'success' | 'danger'
> = {
  Preparing: 'warning',
  Ready: 'indigo',
  Completed: 'success',
  Cancelled: 'danger',
};

export function OrdersKitchenPage() {
  const { orders, settings, updateOrderStatus } = useData();
  const [activeTab, setActiveTab] = useState<FilterTab>('All Active');
  const [reprintOrder, setReprintOrder] = useState<PosOrder | null>(null);

  const counts = useMemo(() => {
    const map: Record<FilterTab, number> = {
      'All Active': orders.filter(
        (o) => o.status === 'Preparing' || o.status === 'Ready',
      ).length,
      Preparing: orders.filter((o) => o.status === 'Preparing').length,
      Ready: orders.filter((o) => o.status === 'Ready').length,
      Completed: orders.filter((o) => o.status === 'Completed').length,
      Cancelled: orders.filter((o) => o.status === 'Cancelled').length,
    };
    return map;
  }, [orders]);

  const filteredOrders = useMemo(() => {
    if (activeTab === 'All Active') {
      return orders.filter(
        (o) => o.status === 'Preparing' || o.status === 'Ready',
      );
    }
    return orders.filter((o) => o.status === activeTab);
  }, [orders, activeTab]);

  return (
    <div className="space-y-5">
      {/* Top Segmented Status Filter Pills */}
      <div className="flex flex-wrap items-center gap-2 bg-white border border-[#E5E2DC] rounded-2xl p-2 shadow-2xs">
        {FILTER_TABS.map((tab) => {
          const isActive = activeTab === tab;
          return (
            <button
              key={tab}
              type="button"
              onClick={() => setActiveTab(tab)}
              className={cn(
                'flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer',
                isActive
                  ? 'bg-[#141413] text-white'
                  : 'text-[#5C5852] hover:text-[#141413] hover:bg-[#F7F5F0]',
              )}
            >
              <span>{tab}</span>
              <span
                className={cn(
                  'font-mono-num text-[11px] px-1.5 py-0.5 rounded-full',
                  isActive
                    ? 'bg-white/20 text-white'
                    : 'bg-[#F7F5F0] text-[#141413]',
                )}
              >
                {counts[tab]}
              </span>
            </button>
          );
        })}
      </div>

      {/* Order Ticket Cards Grid */}
      {filteredOrders.length === 0 ? (
        <div className="bg-white border border-[#E5E2DC] rounded-3xl">
          <EmptyState
            icon={<ClipboardList className="h-5 w-5" />}
            title={`No ${activeTab.toLowerCase()} orders`}
            description="Orders placed from the POS Register will appear here in real time."
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredOrders.map((order) => {
            const TypeIcon = ORDER_TYPE_ICONS[order.orderType];
            return (
              <div
                key={order.id}
                className="bg-white border border-[#E5E2DC] rounded-3xl p-5 shadow-2xs flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  {/* Card Header */}
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono-num text-sm font-bold text-[#141413]">
                          #{order.orderNumber}
                        </span>
                        <Badge variant="neutral" className="font-mono-num">
                          {order.tokenNumber}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-[#5C5852] mt-1">
                        <TypeIcon className="h-3.5 w-3.5 text-[#EA580C]" />
                        <span>{order.orderType}</span>
                        <span>•</span>
                        <span className="font-medium text-[#141413]">
                          {order.tableOrRider}
                        </span>
                      </div>
                    </div>
                    <Badge variant={STATUS_BADGE_VARIANT[order.status]}>
                      {order.status}
                    </Badge>
                  </div>

                  {/* Guest Info */}
                  <div className="text-xs text-[#5C5852] flex items-center justify-between border-y border-[#E5E2DC] py-2">
                    <span>Guest: <strong className="text-[#141413]">{order.customerName}</strong></span>
                    <span className="font-mono-num">
                      {new Date(order.createdAt).toLocaleTimeString('en-PK', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>

                  {/* Itemized Dishes */}
                  <div className="space-y-1.5 font-mono-num text-xs">
                    {order.items.map((item) => (
                      <div key={item.id}>
                        <div className="flex justify-between text-[#141413]">
                          <span>
                            <strong>{item.quantity}x</strong> {item.name}
                          </span>
                          <span>
                            {formatCurrency(item.lineTotal, settings.currency)}
                          </span>
                        </div>
                        {item.selectedModifiers.length > 0 && (
                          <p className="text-[10px] text-[#5C5852] pl-4">
                            + {item.selectedModifiers.map((m) => m.name).join(', ')}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Footer & Actions */}
                <div className="pt-3 border-t border-dashed border-[#E5E2DC] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-[#5C5852]">
                      {order.paymentMethod}
                    </span>
                    <span className="font-mono-num text-sm font-bold text-[#EA580C]">
                      {formatCurrency(order.total, settings.currency)}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {order.status === 'Preparing' && (
                      <Button
                        size="sm"
                        className="flex-1"
                        onClick={() => updateOrderStatus(order.id, 'Ready')}
                        leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />}
                      >
                        Mark Ready
                      </Button>
                    )}
                    {order.status === 'Ready' && (
                      <Button
                        size="sm"
                        className="flex-1 bg-[#16A34A] hover:bg-emerald-700"
                        onClick={() => updateOrderStatus(order.id, 'Completed')}
                        leftIcon={<CheckCircle2 className="h-3.5 w-3.5" />}
                      >
                        Mark Completed
                      </Button>
                    )}
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setReprintOrder(order)}
                      leftIcon={<Printer className="h-3.5 w-3.5" />}
                    >
                      Receipt
                    </Button>
                    {(order.status === 'Preparing' || order.status === 'Ready') && (
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => updateOrderStatus(order.id, 'Cancelled')}
                        className="text-rose-600 hover:text-rose-700 hover:bg-rose-50"
                        aria-label="Cancel order"
                      >
                        <XCircle className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ReceiptModal
        order={reprintOrder}
        onClose={() => setReprintOrder(null)}
      />
    </div>
  );
}
