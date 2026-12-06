import { useMemo, useState } from 'react';
import { Clock, Edit2, Plus, Search, Star, Trash2 } from 'lucide-react';
import {
  Badge,
  Button,
  ConfirmDialog,
  EmptyState,
  FoodPhoto,
} from '../../components/ui';
import { useData } from '../../context';
import type { MenuCategory, MenuItem } from '../../types';
import { cn, formatCurrency } from '../../utils';
import { MenuFormModal } from './MenuFormModal';

const CATEGORIES: ('All' | MenuCategory)[] = [
  'All',
  'Burgers',
  'Wraps & Rolls',
  'Loaded Fries',
  'Wings & Sides',
  'Beverages',
  'Deals',
];

export function MenuManagementPage() {
  const {
    menuItems,
    inventory,
    settings,
    updateMenuItem,
    deleteMenuItem,
  } = useData();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | MenuCategory>('All');
  const [availabilityFilter, setAvailabilityFilter] = useState<
    'All' | 'Available' | 'Unavailable'
  >('All');

  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<MenuItem | null>(null);
  const [deletingItem, setDeletingItem] = useState<MenuItem | null>(null);

  const inventoryMap = useMemo(
    () => new Map(inventory.map((i) => [i.id, i])),
    [inventory],
  );

  const getFoodCost = (item: MenuItem): number => {
    return item.recipe.reduce((sum, usage) => {
      const inv = inventoryMap.get(usage.inventoryItemId);
      return sum + (inv ? inv.costPerUnit * usage.quantityRequired : 0);
    }, 0);
  };

  const filteredMenu = useMemo(() => {
    return menuItems.filter((item) => {
      const matchesCat =
        selectedCategory === 'All' || item.category === selectedCategory;
      const matchesAvail =
        availabilityFilter === 'All' ||
        (availabilityFilter === 'Available' ? item.isAvailable : !item.isAvailable);
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.sku.toLowerCase().includes(q);
      return matchesCat && matchesAvail && matchesSearch;
    });
  }, [menuItems, selectedCategory, availabilityFilter, searchQuery]);

  return (
    <div className="space-y-5">
      {/* Header & Filter Bar */}
      <div className="rounded-[24px] bg-white p-5 border border-[#F1EDE8] shadow-[0_8px_28px_rgba(20,20,20,0.035)] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="font-display text-xl font-bold text-[#141413]">
              Menu &amp; Recipe Engineering
            </h2>
            <p className="text-xs text-[#5C5852] mt-0.5">
              Manage PKR pricing, recipe ingredients, and live food cost margins
            </p>
          </div>
          <Button
            onClick={() => {
              setEditingItem(null);
              setFormOpen(true);
            }}
            leftIcon={<Plus className="h-4 w-4" />}
            className="bg-gradient-to-r from-[#FF6B4A] to-[#FF8E53] border-none rounded-full"
          >
            Add Menu Item
          </Button>
        </div>

        <div className="flex flex-col md:flex-row md:items-center gap-3">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-[#6B6661] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search dish name or SKU..."
              className="w-full h-10 pl-10 pr-4 rounded-full bg-[#FAF8F6] border border-[#F1EDE8] text-sm text-[#141413] focus:outline-none focus:ring-2 focus:ring-[#FF6B4A]/20"
            />
          </div>

          <div className="flex items-center gap-1.5 bg-[#FAF8F6] p-1 rounded-full border border-[#F1EDE8]">
            {(['All', 'Available', 'Unavailable'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setAvailabilityFilter(tab)}
                className={cn(
                  'px-3 py-1 rounded-full text-xs font-semibold cursor-pointer transition-colors',
                  availabilityFilter === tab
                    ? 'bg-[#141413] text-white'
                    : 'text-[#5C5852] hover:text-[#141413]',
                )}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={cn(
                'px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors',
                selectedCategory === cat
                  ? 'bg-gradient-to-r from-[#FF6B4A] to-[#FF8E53] text-white shadow-xs'
                  : 'bg-[#FAF8F6] text-[#5C5852] hover:text-[#141413]',
              )}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Menu Cards Grid */}
      {filteredMenu.length === 0 ? (
        <div className="rounded-[24px] bg-white border border-[#F1EDE8]">
          <EmptyState
            title="No menu items match"
            description="Try adjusting your search or category filter."
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filteredMenu.map((item) => {
            const foodCost = Math.round(getFoodCost(item));
            const margin =
              item.price > 0
                ? Math.round(((item.price - foodCost) / item.price) * 100)
                : 0;

            return (
              <div
                key={item.id}
                className="group rounded-[24px] bg-white p-4 border border-[#F1EDE8] shadow-[0_8px_28px_rgba(20,20,20,0.035)] flex flex-col justify-between gap-4"
              >
                <div className="space-y-3">
                  <div className="relative">
                    <FoodPhoto
                      src={item.imageUrl}
                      alt={item.name}
                      className="h-36 w-full rounded-2xl"
                    />
                    <span className="absolute top-2.5 left-2.5 font-mono-num text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-white/95 text-[#141413]">
                      {item.sku}
                    </span>
                    {item.isPopular && (
                      <span className="absolute top-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-400 text-[#141413]">
                        <Star className="h-2.5 w-2.5 fill-current" /> Popular
                      </span>
                    )}
                  </div>

                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display text-base font-bold text-[#141413]">
                        {item.name}
                      </h3>
                      <span className="font-mono-num text-sm font-bold text-[#FF5E3A] shrink-0">
                        {formatCurrency(item.price, settings.currency)}
                      </span>
                    </div>
                    <p className="text-xs text-[#5C5852] line-clamp-2 mt-1">
                      {item.description}
                    </p>
                  </div>

                  {/* Cost & Margin Row */}
                  <div className="grid grid-cols-3 gap-2 p-2.5 rounded-2xl bg-[#FAF8F6] text-center">
                    <div>
                      <p className="text-[10px] text-[#5C5852]">Food Cost</p>
                      <p className="font-mono-num text-xs font-bold text-[#141413]">
                        {formatCurrency(foodCost, settings.currency)}
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-[#5C5852]">Margin</p>
                      <p
                        className={cn(
                          'font-mono-num text-xs font-bold',
                          margin >= 50 ? 'text-[#16A34A]' : 'text-[#D97706]',
                        )}
                      >
                        {margin}%
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-[#5C5852]">Prep Time</p>
                      <p className="font-mono-num text-xs font-bold text-[#141413] inline-flex items-center gap-0.5">
                        <Clock className="h-3 w-3" /> {item.prepTimeMins}m
                      </p>
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center justify-between pt-3 border-t border-[#F1EDE8]">
                  <button
                    type="button"
                    onClick={() =>
                      updateMenuItem(item.id, { isAvailable: !item.isAvailable })
                    }
                    className="cursor-pointer"
                  >
                    <Badge variant={item.isAvailable ? 'success' : 'neutral'}>
                      {item.isAvailable ? 'Available' : 'Paused'}
                    </Badge>
                  </button>

                  <div className="flex items-center gap-1.5">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setEditingItem(item);
                        setFormOpen(true);
                      }}
                      leftIcon={<Edit2 className="h-3.5 w-3.5" />}
                    >
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setDeletingItem(item)}
                      className="text-rose-600 hover:bg-rose-50"
                      aria-label="Delete dish"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <MenuFormModal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        editingItem={editingItem}
      />

      <ConfirmDialog
        isOpen={Boolean(deletingItem)}
        onClose={() => setDeletingItem(null)}
        onConfirm={async () => {
          if (deletingItem) {
            await deleteMenuItem(deletingItem.id);
            setDeletingItem(null);
          }
        }}
        title="Delete Menu Item?"
        description={`Are you sure you want to remove "${deletingItem?.name}" from the menu?`}
        confirmLabel="Delete Dish"
        variant="danger"
      />
    </div>
  );
}
