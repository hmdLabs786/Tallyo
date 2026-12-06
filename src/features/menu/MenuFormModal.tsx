import { useEffect, useMemo, useState } from 'react';
import { Plus, Trash2 } from 'lucide-react';
import { Button, Input, Modal, Select, Textarea } from '../../components/ui';
import { useData } from '../../context';
import type {
  MenuCategory,
  MenuItem,
  MenuModifier,
  RecipeIngredientUsage,
} from '../../types';
import { formatCurrency } from '../../utils';

const CATEGORIES: MenuCategory[] = [
  'Burgers',
  'Wraps & Rolls',
  'Loaded Fries',
  'Wings & Sides',
  'Beverages',
  'Deals',
];

const PRESET_PHOTOS = [
  {
    label: 'Burger',
    url: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?auto=format&fit=crop&w=600&q=85',
  },
  {
    label: 'Wrap / Roll',
    url: 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?auto=format&fit=crop&w=600&q=85',
  },
  {
    label: 'Loaded Fries',
    url: 'https://images.unsplash.com/photo-1585109649139-366815a0d713?auto=format&fit=crop&w=600&q=85',
  },
  {
    label: 'Wings',
    url: 'https://images.unsplash.com/photo-1567620832903-9fc6debc209f?auto=format&fit=crop&w=600&q=85',
  },
  {
    label: 'Drink',
    url: 'https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?auto=format&fit=crop&w=600&q=85',
  },
  {
    label: 'Combo Box',
    url: 'https://images.unsplash.com/photo-1594212699903-ec8a3eca50f5?auto=format&fit=crop&w=600&q=85',
  },
];

export interface MenuFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingItem: MenuItem | null;
}

export function MenuFormModal({
  isOpen,
  onClose,
  editingItem,
}: MenuFormModalProps) {
  const { inventory, settings, createMenuItem, updateMenuItem } = useData();

  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [category, setCategory] = useState<MenuCategory>('Burgers');
  const [price, setPrice] = useState('590');
  const [prepTimeMins, setPrepTimeMins] = useState('8');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState(PRESET_PHOTOS[0].url);
  const [isAvailable, setIsAvailable] = useState(true);
  const [isPopular, setIsPopular] = useState(false);
  const [recipe, setRecipe] = useState<RecipeIngredientUsage[]>([]);
  const [modifiers, setModifiers] = useState<MenuModifier[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (editingItem) {
      setName(editingItem.name);
      setSku(editingItem.sku);
      setCategory(editingItem.category);
      setPrice(String(editingItem.price));
      setPrepTimeMins(String(editingItem.prepTimeMins));
      setDescription(editingItem.description);
      setImageUrl(editingItem.imageUrl);
      setIsAvailable(editingItem.isAvailable);
      setIsPopular(editingItem.isPopular);
      setRecipe(editingItem.recipe);
      setModifiers(editingItem.availableModifiers);
    } else {
      setName('');
      setSku(`HB-${Math.floor(100 + Math.random() * 900)}`);
      setCategory('Burgers');
      setPrice('590');
      setPrepTimeMins('8');
      setDescription('');
      setImageUrl(PRESET_PHOTOS[0].url);
      setIsAvailable(true);
      setIsPopular(false);
      setRecipe([]);
      setModifiers([]);
    }
  }, [isOpen, editingItem]);

  const inventoryMap = useMemo(
    () => new Map(inventory.map((i) => [i.id, i])),
    [inventory],
  );

  const sellingPrice = Math.max(0, Number.parseFloat(price) || 0);
  const recipeCost = useMemo(() => {
    return recipe.reduce((sum, usage) => {
      const inv = inventoryMap.get(usage.inventoryItemId);
      return sum + (inv ? inv.costPerUnit * usage.quantityRequired : 0);
    }, 0);
  }, [recipe, inventoryMap]);

  const marginPercent =
    sellingPrice > 0
      ? Math.round(((sellingPrice - recipeCost) / sellingPrice) * 100)
      : 0;

  const handleAddIngredient = () => {
    if (inventory.length === 0) return;
    setRecipe((prev) => [
      ...prev,
      { inventoryItemId: inventory[0].id, quantityRequired: 1 },
    ]);
  };

  const handleAddModifier = () => {
    setModifiers((prev) => [
      ...prev,
      { id: `mod-${crypto.randomUUID().slice(0, 6)}`, name: '', price: 100 },
    ]);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !sku.trim()) return;
    setIsSaving(true);
    try {
      const payload = {
        name: name.trim(),
        sku: sku.trim(),
        category,
        price: sellingPrice,
        prepTimeMins: Math.max(1, Number.parseInt(prepTimeMins, 10) || 5),
        description: description.trim(),
        imageUrl: imageUrl.trim() || PRESET_PHOTOS[0].url,
        isAvailable,
        isPopular,
        recipe,
        availableModifiers: modifiers.filter((m) => m.name.trim() !== ''),
      };
      if (editingItem) {
        await updateMenuItem(editingItem.id, payload);
      } else {
        await createMenuItem(payload);
      }
      onClose();
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingItem ? `Edit ${editingItem.name}` : 'Add Menu Item'}
      subtitle="Configure pricing, photography, and recipe ingredients"
      maxWidthClass="max-w-2xl"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isSaving}>
            Cancel
          </Button>
          <Button type="submit" form="menu-form" isLoading={isSaving}>
            {editingItem ? 'Save Changes' : 'Create Dish'}
          </Button>
        </>
      }
    >
      <form id="menu-form" onSubmit={handleSubmit} className="space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Dish Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Zinger Crunch Burger"
            required
          />
          <Input
            label="SKU Code"
            value={sku}
            onChange={(e) => setSku(e.target.value)}
            placeholder="HB-BRG-01"
            required
          />
          <Select
            label="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value as MenuCategory)}
            options={CATEGORIES.map((c) => ({ label: c, value: c }))}
          />
          <div className="grid grid-cols-2 gap-2">
            <Input
              label="Price (PKR)"
              type="number"
              min={0}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              required
            />
            <Input
              label="Prep (mins)"
              type="number"
              min={1}
              value={prepTimeMins}
              onChange={(e) => setPrepTimeMins(e.target.value)}
              required
            />
          </div>
        </div>

        <Textarea
          label="Description"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Crispy fried chicken thigh, iceberg lettuce, and signature garlic mayo..."
        />

        {/* Photo URL & Preset Picker */}
        <div className="space-y-2">
          <Input
            label="Food Photo URL"
            value={imageUrl}
            onChange={(e) => setImageUrl(e.target.value)}
            placeholder="https://images.unsplash.com/..."
          />
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] text-[#5C5852] mr-1">Presets:</span>
            {PRESET_PHOTOS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => setImageUrl(preset.url)}
                className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#FAF8F6] border border-[#E5E2DC] hover:border-[#FF6B4A] text-[#141413] cursor-pointer"
              >
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        {/* Toggles */}
        <div className="flex flex-wrap gap-6">
          <label className="flex items-center gap-2 text-xs font-semibold text-[#141413] cursor-pointer">
            <input
              type="checkbox"
              checked={isAvailable}
              onChange={(e) => setIsAvailable(e.target.checked)}
              className="h-4 w-4 accent-[#FF6B4A]"
            />
            Available on POS
          </label>
          <label className="flex items-center gap-2 text-xs font-semibold text-[#141413] cursor-pointer">
            <input
              type="checkbox"
              checked={isPopular}
              onChange={(e) => setIsPopular(e.target.checked)}
              className="h-4 w-4 accent-[#FF6B4A]"
            />
            Mark as Popular Dish
          </label>
        </div>

        {/* Interactive Recipe Ingredient Mapper */}
        <div className="p-4 rounded-2xl bg-[#FAF8F6] border border-[#E5E2DC] space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-display text-xs font-bold text-[#141413] uppercase tracking-wider">
                Recipe Ingredients (Auto-Deducted on Sale)
              </h4>
              <p className="text-[11px] text-[#5C5852]">
                Est. Cost:{' '}
                <strong className="font-mono-num text-[#141413]">
                  {formatCurrency(Math.round(recipeCost), settings.currency)}
                </strong>{' '}
                • Gross Margin:{' '}
                <strong
                  className={
                    marginPercent >= 50 ? 'text-[#16A34A]' : 'text-[#D97706]'
                  }
                >
                  {marginPercent}%
                </strong>
              </p>
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleAddIngredient}
              leftIcon={<Plus className="h-3.5 w-3.5" />}
            >
              Add Ingredient
            </Button>
          </div>

          {recipe.length === 0 ? (
            <p className="text-xs text-[#5C5852]">No ingredients mapped yet.</p>
          ) : (
            <div className="space-y-2">
              {recipe.map((usage, idx) => {
                const invItem = inventoryMap.get(usage.inventoryItemId);
                return (
                  <div key={idx} className="flex items-center gap-2">
                    <select
                      value={usage.inventoryItemId}
                      onChange={(e) => {
                        const next = [...recipe];
                        next[idx] = { ...next[idx], inventoryItemId: e.target.value };
                        setRecipe(next);
                      }}
                      className="flex-1 h-9 rounded-lg border border-[#E5E2DC] bg-white px-2.5 text-xs"
                    >
                      {inventory.map((inv) => (
                        <option key={inv.id} value={inv.id}>
                          {inv.name} ({inv.unit})
                        </option>
                      ))}
                    </select>
                    <input
                      type="number"
                      step="0.05"
                      min="0.05"
                      value={usage.quantityRequired}
                      onChange={(e) => {
                        const next = [...recipe];
                        next[idx] = {
                          ...next[idx],
                          quantityRequired: Number.parseFloat(e.target.value) || 0,
                        };
                        setRecipe(next);
                      }}
                      className="w-20 h-9 rounded-lg border border-[#E5E2DC] bg-white px-2 text-xs font-mono-num"
                    />
                    <span className="text-xs text-[#5C5852] w-10">
                      {invItem?.unit ?? 'pcs'}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setRecipe((prev) => prev.filter((_, i) => i !== idx))
                      }
                      className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Modifiers */}
        <div className="p-4 rounded-2xl bg-[#FAF8F6] border border-[#E5E2DC] space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-display text-xs font-bold text-[#141413] uppercase tracking-wider">
              Optional Add-ons / Modifiers
            </h4>
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleAddModifier}
              leftIcon={<Plus className="h-3.5 w-3.5" />}
            >
              Add Modifier
            </Button>
          </div>
          {modifiers.map((mod, idx) => (
            <div key={mod.id} className="flex items-center gap-2">
              <input
                type="text"
                value={mod.name}
                onChange={(e) => {
                  const next = [...modifiers];
                  next[idx] = { ...next[idx], name: e.target.value };
                  setModifiers(next);
                }}
                placeholder="e.g., Extra Cheese"
                className="flex-1 h-9 rounded-lg border border-[#E5E2DC] bg-white px-2.5 text-xs"
              />
              <input
                type="number"
                min={0}
                value={mod.price}
                onChange={(e) => {
                  const next = [...modifiers];
                  next[idx] = {
                    ...next[idx],
                    price: Number.parseInt(e.target.value, 10) || 0,
                  };
                  setModifiers(next);
                }}
                className="w-24 h-9 rounded-lg border border-[#E5E2DC] bg-white px-2 text-xs font-mono-num"
              />
              <button
                type="button"
                onClick={() =>
                  setModifiers((prev) => prev.filter((_, i) => i !== idx))
                }
                className="p-1.5 text-rose-600 hover:bg-rose-50 rounded-lg cursor-pointer"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>
      </form>
    </Modal>
  );
}
