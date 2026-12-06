import { useMemo, useState } from 'react';
import {
  Banknote,
  Clock,
  CreditCard,
  CupSoda,
  Flame,
  Gift,
  LayoutGrid,
  Minus,
  Plus,
  QrCode,
  Search,
  ShoppingBag,
  Trash2,
  Truck,
  Utensils,
  UtensilsCrossed,
} from 'lucide-react';
import { Badge, Button, FoodPhoto, Input, Modal } from '../../components/ui';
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

const CATEGORY_TILES: {
  id: 'All' | MenuCategory;
  label: string;
  icon: typeof LayoutGrid;
}[] = [
  { id: 'All', label: 'All Menu', icon: LayoutGrid },
  { id: 'Burgers', label: 'Burgers', icon: Flame },
  { id: 'Wraps & Rolls', label: 'Wraps', icon: Utensils },
  { id: 'Loaded Fries', label: 'Fries', icon: UtensilsCrossed },
  { id: 'Wings & Sides', label: 'Wings', icon: Flame },
  { id: 'Beverages', label: 'Drinks', icon: CupSoda },
  { id: 'Deals', label: 'Deals', icon: Gift },
];

const ORDER_TYPES: OrderType[] = ['Dine-In', 'Takeaway', 'Delivery'];

const PAYMENT_TILES: { id: PaymentMethod; label: string; icon: typeof Banknote }[] = [
  { id: 'Cash', label: 'Cash', icon: Banknote },
  { id: 'Card', label: 'Card', icon: CreditCard },
  { id: 'Raast / QR', label: 'Raast', icon: QrCode },
  { id: 'COD', label: 'COD', icon: Truck },
];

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

  const menuItemMap = useMemo(
    () => new Map(menuItems.map((m) => [m.id, m])),
    [menuItems],
  );

  const isItemOutOfStock = (item: MenuItem): boolean => {
    if (!item.isAvailable) return true;
    return item.recipe.some((usage) => {
      const stockItem = inventoryMap.get(usage.inventoryItemId);
      return !stockItem || stockItem.currentStock < usage.quantityRequired;
    });
  };

  const categoryCounts = useMemo(() => {
    const counts = new Map<string, number>();
    counts.set('All', menuItems.length);
    for (const item of menuItems) {
      counts.set(item.category, (counts.get(item.category) ?? 0) + 1);
    }
    return counts;
  }, [menuItems]);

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
          imageUrl: item.imageUrl,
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
      <div className="flex-1 flex flex-col min-w-0 bg-white border border-[#E5E2DC] rounded-3xl overflow-hidden shadow-[0_4px_20px_rgba(20,20,19,0.04)]">
        {/* Search & Icon-Led Category Tiles */}
        <div className="p-4 border-b border-[#E5E2DC] space-y-3 bg-white">
          <div className="relative">
            <Search className="h-4 w-4 text-[#5C5852] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search burgers, wraps, deals, or SKU..."
              className="w-full h-10 pl-10 pr-4 rounded-xl border border-[#E5E2DC] bg-[#F7F5F0] text-sm text-[#141413] placeholder:text-[#5C5852] focus:outline-none focus:ring-2 focus:ring-[#EA580C]/20 focus:border-[#EA580C]"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {CATEGORY_TILES.map((cat) => {
              const Icon = cat.icon;
              const isSelected = selectedCategory === cat.id;
              const count = categoryCounts.get(cat.id) ?? 0;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setSelectedCategory(cat.id)}
                  className={cn(
                    'flex items-center gap-2 px-3.5 py-2 rounded-2xl border text-xs font-semibold whitespace-nowrap transition-all cursor-pointer shrink-0',
                    isSelected
                      ? 'bg-[#141413] text-white border-[#141413] shadow-sm'
                      : 'bg-[#F7F5F0] text-[#5C5852] border-[#E5E2DC] hover:text-[#141413] hover:bg-[#EDEAE4]',
                  )}
                >
                  <Icon
                    className={cn(
                      'h-3.5 w-3.5',
                      isSelected ? 'text-[#EA580C]' : 'text-[#5C5852]',
                    )}
                  />
                  <span>{cat.label}</span>
                  <span
                    className={cn(
                      'font-mono-num text-[10px] px-1.5 py-0.5 rounded-full',
                      isSelected
                        ? 'bg-white/15 text-white'
                        : 'bg-white text-[#5C5852]',
                    )}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Rich Visual Menu Grid */}
        <div className="flex-1 overflow-y-auto p-4 bg-[#F7F5F0]/60">
          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3.5">
            {filteredMenu.map((item) => {
              const outOfStock = isItemOutOfStock(item);
              return (
                <div
                  key={item.id}
                  onClick={() => handleMenuCardClick(item)}
                  className={cn(
                    'group p-3.5 rounded-2xl bg-white border border-[#E5E2DC] shadow-[0_4px_20px_rgba(20,20,19,0.04)] transition-all duration-150 flex flex-col justify-between gap-3',
                    outOfStock
                      ? 'opacity-55 cursor-not-allowed'
                      : 'hover:border-[#EA580C] hover:-translate-y-0.5 hover:shadow-md cursor-pointer',
                  )}
                >
                  <div>
                    <div className="relative mb-3">
                      <FoodPhoto
                        src={item.imageUrl}
                        alt={item.name}
                        className="h-32 w-full rounded-2xl"
                      />
                      <span className="absolute top-2 left-2 font-mono-num text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white/90 text-[#141413] border border-black/5">
                        {item.sku}
                      </span>
                      {outOfStock ? (
                        <Badge variant="danger" className="absolute top-2 right-2">
                          Out of Stock
                        </Badge>
                      ) : item.isPopular ? (
                        <Badge variant="warning" className="absolute top-2 right-2 gap-1">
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

                  <div className="flex items-center justify-between pt-2.5 border-t border-[#E5E2DC]/70">
                    <div>
                      <span className="font-mono-num text-sm font-bold text-[#EA580C] block">
                        {formatCurrency(item.price, settings.currency)}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[10px] text-[#5C5852]">
                        <Clock className="h-2.5 w-2.5" />
                        {item.prepTimeMins} mins
                      </span>
                    </div>

                    <span
                      className={cn(
                        'px-3 py-1.5 rounded-xl text-xs font-semibold transition-colors',
                        outOfStock
                          ? 'bg-stone-100 text-stone-400'
                          : 'bg-[#F7F5F0] text-[#141413] group-hover:bg-[#EA580C] group-hover:text-white',
                      )}
                    >
                      {item.availableModifiers.length > 0 ? 'Customize' : '+ Add'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Right Pane: POS Register Dock */}
      <div
        id="pos-ticket-panel"
        className="w-full lg:w-[400px] shrink-0 flex flex-col bg-white border border-[#E5E2DC] rounded-3xl overflow-hidden shadow-[0_4px_20px_rgba(20,20,19,0.04)]"
      >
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
                    ? 'bg-[#141413] text-white shadow-2xs'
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
              <p className="font-display text-sm font-bold text-[#141413]">
                Active Ticket is Empty
              </p>
              <p className="text-xs mt-0.5">
                Tap menu items on the left to build an order.
              </p>
            </div>
          ) : (
            cart.map((item) => {
              const photoSrc =
                item.imageUrl ?? menuItemMap.get(item.menuItemId)?.imageUrl;
              return (
                <div
                  key={item.id}
                  className="p-2.5 rounded-2xl bg-[#F7F5F0] border border-[#E5E2DC] flex items-center gap-2.5"
                >
                  <FoodPhoto
                    src={photoSrc}
                    alt={item.name}
                    className="h-11 w-11 rounded-xl shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-bold text-[#141413] truncate">
                      {item.name}
                    </p>
                    {item.selectedModifiers.length > 0 && (
                      <p className="text-[10px] text-[#5C5852] truncate">
                        + {item.selectedModifiers.map((m) => m.name).join(', ')}
                      </p>
                    )}
                    {item.notes && (
                      <p className="text-[10px] italic text-[#5C5852] truncate">
                        Note: {item.notes}
                      </p>
                    )}
                    <p className="font-mono-num text-xs font-bold text-[#EA580C] mt-0.5">
                      {formatCurrency(item.lineTotal, settings.currency)}
                    </p>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => updateCartQuantity(item.id, -1)}
                      className="h-6 w-6 rounded-full bg-white border border-[#E5E2DC] flex items-center justify-center text-[#141413] hover:bg-stone-100 cursor-pointer"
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
                      className="h-6 w-6 rounded-full bg-white border border-[#E5E2DC] flex items-center justify-center text-[#141413] hover:bg-stone-100 cursor-pointer"
                    >
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Totals & Payment */}
        <div className="p-4 border-t border-dashed border-[#E5E2DC] bg-[#F7F5F0]/70 space-y-3">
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
                className="w-20 h-6 px-2 text-right font-mono-num text-xs rounded-lg border border-[#E5E2DC] bg-white"
              />
            </div>
            <div className="flex justify-between text-sm font-bold text-[#141413] pt-1.5 border-t border-dashed border-[#E5E2DC]">
              <span>Total</span>
              <span className="font-mono-num text-base text-[#EA580C]">
                {formatCurrency(total, settings.currency)}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-1.5">
            {PAYMENT_TILES.map((method) => {
              const Icon = method.icon;
              const active = paymentMethod === method.id;
              return (
                <button
                  key={method.id}
                  type="button"
                  onClick={() => setPaymentMethod(method.id)}
                  className={cn(
                    'py-2 px-1 rounded-xl text-[11px] font-semibold border transition-colors cursor-pointer flex flex-col items-center gap-1',
                    active
                      ? 'bg-[#141413] text-white border-[#141413]'
                      : 'bg-white text-[#5C5852] border-[#E5E2DC] hover:text-[#141413]',
                  )}
                >
                  <Icon className="h-3.5 w-3.5" />
                  <span>{method.label}</span>
                </button>
              );
            })}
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

      {/* Mobile Floating Active Ticket Bar */}
      {cart.length > 0 && (
        <div className="fixed bottom-4 left-4 right-4 z-30 lg:hidden">
          <button
            type="button"
            onClick={() =>
              document
                .getElementById('pos-ticket-panel')
                ?.scrollIntoView({ behavior: 'smooth' })
            }
            className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-[#FF6B4A] to-[#FF8E53] text-white font-semibold text-sm shadow-lg flex items-center justify-between cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <ShoppingBag className="h-4 w-4" />
              View Active Ticket ({cart.reduce((s, i) => s + i.quantity, 0)} items)
            </span>
            <span className="font-mono-num font-bold">
              {formatCurrency(total, settings.currency)}
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
