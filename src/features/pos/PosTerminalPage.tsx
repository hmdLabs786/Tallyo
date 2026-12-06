import { useMemo, useState } from 'react';
import {
  Clock,
  Flame,
  Minus,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
} from 'lucide-react';
import { Badge, Button, Input, Modal } from '../../components/ui';
import { useData } from '../../context';
import type {
  MenuCategory,
  MenuItem,
  MenuModifier,
  OrderItem,
  OrderType,
  PaymentMethod,
  PosOrder,
} from '../../types';
import { cn, formatCurrency } from '../../utils';
import { ReceiptModal } from './ReceiptModal';

const CATEGORIES: ('All' | MenuCategory)[] = [
  'All',
  'Burgers',
  'Wraps & Rolls',
  'Loaded Fries',
  'Wings & Sides',
  'Beverages',
  'Deals',
];

const ORDER_TYPES: OrderType[] = ['Dine-In', 'Takeaway', 'Delivery'];
const PAYMENT_METHODS: PaymentMethod[] = ['Cash', 'Card', 'Raast / QR', 'COD'];

export function PosTerminalPage() {
  const { menuItems, inventory, settings, createPosOrder, isLoading } = useData();

  const [selectedCategory, setSelectedCategory] = useState<'All' | MenuCategory>('All');
  const [searchQuery, setSearchQuery] = useState('');

  // Cart & Order State
  const [cart, setCart] = useState<OrderItem[]>([]);
  const [orderType, setOrderType] = useState<OrderType>('Dine-In');
  const [tableOrRider, setTableOrRider] = useState('Table 01');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [discountInput, setDiscountInput] = useState('0');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Cash');
  const [cashTenderedInput, setCashTenderedInput] = useState('');

  // Modifier Modal State
  const [modifierItem, setModifierItem] = useState<MenuItem | null>(null);
  const [selectedModifiers, setSelectedModifiers] = useState<MenuModifier[]>([]);
  const [itemNotes, setItemNotes] = useState('');

  // Receipt Modal State
  const [completedOrder, setCompletedOrder] = useState<PosOrder | null>(null);

  const inventoryMap = useMemo(
    () => new Map(inventory.map((i) => [i.id, i])),
    [inventory],
  );

  const isItemOutOfStock = (item: MenuItem): boolean => {
    if (!item.isAvailable) return true;
    return item.recipe.some((usage) => {
      const stockItem = inventoryMap.get(usage.inventoryItemId);
      return !stockItem || stockItem.currentStock < usage.quantityRequired;
    });
  };

  const filteredMenu = useMemo(() => {
    return menuItems.filter((item) => {
      const matchesCat =
        selectedCategory === 'All' || item.category === selectedCategory;
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.sku.toLowerCase().includes(q);
      return matchesCat && matchesSearch;
    });
  }, [menuItems, selectedCategory, searchQuery]);

  const addToCart = (
    item: MenuItem,
    modifiers: MenuModifier[] = [],
    notes = '',
  ) => {
    const modSum = modifiers.reduce((s, m) => s + m.price, 0);
    const unitTotal = item.price + modSum;

    setCart((prev) => {
      // Merge identical simple items without notes
      if (modifiers.length === 0 && !notes) {
        const existingIdx = prev.findIndex(
          (c) =>
            c.menuItemId === item.id &&
            c.selectedModifiers.length === 0 &&
            !c.notes,
        );
        if (existingIdx !== -1) {
          const next = [...prev];
          const updatedQty = next[existingIdx].quantity + 1;
          next[existingIdx] = {
            ...next[existingIdx],
            quantity: updatedQty,
            lineTotal: unitTotal * updatedQty,
          };
          return next;
        }
      }

      return [
        ...prev,
        {
          id: `ci-${crypto.randomUUID().slice(0, 8)}`,
          menuItemId: item.id,
          name: item.name,
          basePrice: item.price,
          quantity: 1,
          selectedModifiers: modifiers,
          notes: notes.trim() || undefined,
          lineTotal: unitTotal,
        },
      ];
    });
  };

  const handleMenuCardClick = (item: MenuItem) => {
    if (isItemOutOfStock(item)) return;
    if (item.availableModifiers.length > 0) {
      setModifierItem(item);
      setSelectedModifiers([]);
      setItemNotes('');
    } else {
      addToCart(item);
    }
  };

  const handleConfirmModifiers = () => {
    if (!modifierItem) return;
    addToCart(modifierItem, selectedModifiers, itemNotes);
    setModifierItem(null);
  };

  const updateCartQuantity = (cartItemId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((c) => {
          if (c.id !== cartItemId) return c;
          const nextQty = c.quantity + delta;
          if (nextQty <= 0) return null;
          const modSum = c.selectedModifiers.reduce((s, m) => s + m.price, 0);
          return {
            ...c,
            quantity: nextQty,
            lineTotal: (c.basePrice + modSum) * nextQty,
          };
        })
        .filter((c): c is OrderItem => c !== null),
    );
  };

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.lineTotal, 0),
    [cart],
  );
  const taxAmount = Math.round((subtotal * settings.defaultTaxRate) / 100);
  const discount = Math.max(0, Number.parseInt(discountInput || '0', 10) || 0);
  const total = Math.max(0, subtotal + taxAmount - discount);

  const amountTendered =
    paymentMethod === 'Cash'
      ? Number.parseInt(cashTenderedInput || '0', 10) || total
      : total;
  const changeDue = Math.max(0, amountTendered - total);

  const handleCheckout = async () => {
    if (cart.length === 0) return;
    const order = await createPosOrder({
      orderType,
      tableOrRider,
      customerName,
      customerPhone,
      items: cart,
      discount,
      paymentMethod,
      amountTendered,
    });
    setCompletedOrder(order);
    setCart([]);
    setCustomerName('');
    setCustomerPhone('');
    setDiscountInput('0');
    setCashTenderedInput('');
  };

  return (
    <div className="flex flex-col lg:flex-row gap-4 lg:h-[calc(100vh-5.5rem)]">
      {/* Left/Center Pane: Menu Grid */}
      <div className="flex-1 flex flex-col min-w-0 bg-white border border-[#E5E2DC] rounded-2xl overflow-hidden shadow-2xs">
        {/* Search & Category Pills */}
        <div className="p-4 border-b border-[#E5E2DC] space-y-3 bg-white">
          <div className="relative">
            <Search className="h-4 w-4 text-[#5C5852] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search burgers, wraps, deals, or SKU..."
              className="w-full h-10 pl-9 pr-4 rounded-xl border border-[#E5E2DC] bg-[#F7F5F0] text-sm text-[#141413] placeholder:text-[#5C5852] focus:outline-none focus:ring-2 focus:ring-[#EA580C]/20 focus:border-[#EA580C]"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={cn(
                  'px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer',
                  selectedCategory === cat
                    ? 'bg-[#141413] text-white'
                    : 'bg-[#F7F5F0] text-[#5C5852] hover:text-[#141413] hover:bg-[#EDEAE4]',
                )}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Menu Grid */}
        <div className="flex-1 overflow-y-auto p-4 bg-[#F7F5F0]/50">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
            {filteredMenu.map((item) => {
              const outOfStock = isItemOutOfStock(item);
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={outOfStock}
                  onClick={() => handleMenuCardClick(item)}
                  className={cn(
                    'text-left p-4 rounded-xl bg-white border border-[#E5E2DC] transition-all duration-150 flex flex-col justify-between gap-3',
                    outOfStock
                      ? 'opacity-50 cursor-not-allowed'
                      : 'hover:border-[#EA580C] hover:shadow-sm cursor-pointer active:scale-[0.99]',
                  )}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="font-mono-num text-[10px] font-semibold text-[#5C5852]">
                        {item.sku}
                      </span>
                      {outOfStock ? (
                        <Badge variant="danger">Out of Stock</Badge>
                      ) : item.isPopular ? (
                        <Badge variant="warning" className="gap-1">
                          <Flame className="h-3 w-3" /> Popular
                        </Badge>
                      ) : null}
                    </div>
                    <h3 className="font-display text-sm font-bold text-[#141413] leading-snug">
                      {item.name}
                    </h3>
                    <p className="text-xs text-[#5C5852] line-clamp-2 mt-1">
                      {item.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-[#E5E2DC]/70">
                    <span className="font-mono-num text-sm font-bold text-[#EA580C]">
                      {formatCurrency(item.price, settings.currency)}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] text-[#5C5852]">
                      <Clock className="h-3 w-3" />
                      {item.prepTimeMins}m
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right Pane: Live Order Ticket & Checkout */}
      <div className="w-full lg:w-[390px] shrink-0 flex flex-col bg-white border border-[#E5E2DC] rounded-2xl overflow-hidden shadow-2xs">
        {/* Order Type & Guest */}
        <div className="p-4 border-b border-[#E5E2DC] space-y-3">
          <div className="grid grid-cols-3 gap-1.5 bg-[#F7F5F0] p-1 rounded-xl">
            {ORDER_TYPES.map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setOrderType(type)}
                className={cn(
                  'py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer',
                  orderType === type
                    ? 'bg-white text-[#141413] shadow-2xs'
                    : 'text-[#5C5852] hover:text-[#141413]',
                )}
              >
                {type}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <input
              type="text"
              value={tableOrRider}
              onChange={(e) => setTableOrRider(e.target.value)}
              placeholder={orderType === 'Dine-In' ? 'Table 01' : 'Counter / Rider'}
              className="h-8 px-2.5 rounded-lg border border-[#E5E2DC] text-xs text-[#141413] focus:outline-none focus:border-[#EA580C]"
            />
            <input
              type="text"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
              placeholder="Guest Name (optional)"
              className="h-8 px-2.5 rounded-lg border border-[#E5E2DC] text-xs text-[#141413] focus:outline-none focus:border-[#EA580C]"
            />
          </div>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5 min-h-[180px]">
          {cart.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-10 text-[#5C5852]">
              <ShoppingBag className="h-8 w-8 mb-2 text-stone-300" />
              <p className="text-sm font-semibold text-[#141413]">Ticket is empty</p>
              <p className="text-xs mt-0.5">
                Tap menu items on the left to build an order.
              </p>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.id}
                className="p-2.5 rounded-xl bg-[#F7F5F0] border border-[#E5E2DC] flex items-start justify-between gap-2"
              >
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold text-[#141413] truncate">
                    {item.name}
                  </p>
                  {item.selectedModifiers.length > 0 && (
                    <p className="text-[11px] text-[#5C5852] mt-0.5">
                      + {item.selectedModifiers.map((m) => m.name).join(', ')}
                    </p>
                  )}
                  {item.notes && (
                    <p className="text-[11px] italic text-[#5C5852]">
                      Note: {item.notes}
                    </p>
                  )}
                  <p className="font-mono-num text-xs font-semibold text-[#EA580C] mt-1">
                    {formatCurrency(item.lineTotal, settings.currency)}
                  </p>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => updateCartQuantity(item.id, -1)}
                    className="h-6 w-6 rounded-md bg-white border border-[#E5E2DC] flex items-center justify-center text-[#141413] hover:bg-stone-100 cursor-pointer"
                  >
                    {item.quantity === 1 ? (
                      <Trash2 className="h-3 w-3 text-rose-600" />
                    ) : (
                      <Minus className="h-3 w-3" />
                    )}
                  </button>
                  <span className="font-mono-num text-xs font-bold w-5 text-center">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => updateCartQuantity(item.id, 1)}
                    className="h-6 w-6 rounded-md bg-white border border-[#E5E2DC] flex items-center justify-center text-[#141413] hover:bg-stone-100 cursor-pointer"
                  >
                    <Plus className="h-3 w-3" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Totals & Payment */}
        <div className="p-4 border-t border-[#E5E2DC] bg-[#F7F5F0]/70 space-y-3">
          <div className="space-y-1 text-xs">
            <div className="flex justify-between text-[#5C5852]">
              <span>Subtotal</span>
              <span className="font-mono-num">
                {formatCurrency(subtotal, settings.currency)}
              </span>
            </div>
            <div className="flex justify-between text-[#5C5852]">
              <span>GST ({settings.defaultTaxRate}%)</span>
              <span className="font-mono-num">
                {formatCurrency(taxAmount, settings.currency)}
              </span>
            </div>
            <div className="flex items-center justify-between text-[#5C5852]">
              <span>Discount (PKR)</span>
              <input
                type="number"
                min={0}
                value={discountInput}
                onChange={(e) => setDiscountInput(e.target.value)}
                className="w-20 h-6 px-2 text-right font-mono-num text-xs rounded border border-[#E5E2DC] bg-white"
              />
            </div>
            <div className="flex justify-between text-sm font-bold text-[#141413] pt-1.5 border-t border-[#E5E2DC]">
              <span>Total</span>
              <span className="font-mono-num text-base text-[#EA580C]">
                {formatCurrency(total, settings.currency)}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-1">
            {PAYMENT_METHODS.map((method) => (
              <button
                key={method}
                type="button"
                onClick={() => setPaymentMethod(method)}
                className={cn(
                  'py-1.5 px-1 rounded-lg text-[11px] font-semibold border transition-colors cursor-pointer truncate',
                  paymentMethod === method
                    ? 'bg-[#141413] text-white border-[#141413]'
                    : 'bg-white text-[#5C5852] border-[#E5E2DC] hover:text-[#141413]',
                )}
              >
                {method}
              </button>
            ))}
          </div>

          {paymentMethod === 'Cash' && (
            <div className="flex items-center justify-between gap-2 text-xs">
              <div className="flex-1">
                <label className="text-[10px] font-semibold text-[#5C5852] uppercase">
                  Cash Tendered
                </label>
                <input
                  type="number"
                  min={0}
                  value={cashTenderedInput}
                  onChange={(e) => setCashTenderedInput(e.target.value)}
                  placeholder={String(total)}
                  className="w-full h-8 px-2.5 mt-0.5 rounded-lg border border-[#E5E2DC] bg-white font-mono-num text-xs"
                />
              </div>
              <div className="text-right">
                <span className="text-[10px] font-semibold text-[#5C5852] uppercase block">
                  Change Due
                </span>
                <span className="font-mono-num text-sm font-bold text-[#16A34A]">
                  {formatCurrency(changeDue, settings.currency)}
                </span>
              </div>
            </div>
          )}

          <Button
            className="w-full"
            size="lg"
            disabled={cart.length === 0}
            isLoading={isLoading}
            onClick={handleCheckout}
          >
            Charge &amp; Print Receipt • {formatCurrency(total, settings.currency)}
          </Button>
        </div>
      </div>

      {/* Modifier Quick-Picker Modal */}
      <Modal
        isOpen={Boolean(modifierItem)}
        onClose={() => setModifierItem(null)}
        title={modifierItem?.name ?? ''}
        subtitle={
          modifierItem
            ? `Base Price: ${formatCurrency(modifierItem.price, settings.currency)}`
            : undefined
        }
        footer={
          <>
            <Button variant="outline" onClick={() => setModifierItem(null)}>
              Cancel
            </Button>
            <Button onClick={handleConfirmModifiers}>Add to Ticket</Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#141413] uppercase tracking-wider">
              Add-ons &amp; Modifiers
            </p>
            {modifierItem?.availableModifiers.map((mod) => {
              const checked = selectedModifiers.some((m) => m.id === mod.id);
              return (
                <label
                  key={mod.id}
                  className="flex items-center justify-between p-3 rounded-xl border border-[#E5E2DC] hover:bg-[#F7F5F0] cursor-pointer"
                >
                  <div className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() =>
                        setSelectedModifiers((prev) =>
                          checked
                            ? prev.filter((m) => m.id !== mod.id)
                            : [...prev, mod],
                        )
                      }
                      className="h-4 w-4 accent-[#EA580C]"
                    />
                    <span className="text-sm font-medium text-[#141413]">
                      {mod.name}
                    </span>
                  </div>
                  <span className="font-mono-num text-xs font-semibold text-[#EA580C]">
                    +{formatCurrency(mod.price, settings.currency)}
                  </span>
                </label>
              );
            })}
          </div>

          <Input
            label="Kitchen Notes (Optional)"
            value={itemNotes}
            onChange={(e) => setItemNotes(e.target.value)}
            placeholder="e.g., No pickles, extra spicy"
          />
        </div>
      </Modal>

      {/* 80mm Thermal Receipt Modal */}
      <ReceiptModal
        order={completedOrder}
        onClose={() => setCompletedOrder(null)}
      />
    </div>
  );
}
