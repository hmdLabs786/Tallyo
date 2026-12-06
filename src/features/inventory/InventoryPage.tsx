import { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Download,
  Edit2,
  Package,
  Plus,
  Search,
  Wallet,
  XCircle,
} from 'lucide-react';
import {
  Badge,
  Button,
  DataTable,
  Modal,
  StatCard,
  type Column,
} from '../../components/ui';
import { useData } from '../../context';
import type { InventoryCategory, InventoryItem } from '../../types';
import { cn, exportToCsv, formatCurrency, formatDate } from '../../utils';
import { InventoryFormModal } from './InventoryFormModal';

const CATEGORIES: ('All' | InventoryCategory)[] = [
  'All',
  'Proteins',
  'Buns & Breads',
  'Produce',
  'Dairy & Sauces',
  'Packaging',
  'Beverages',
];

export function InventoryPage() {
  const { inventory, settings, restockInventoryItem } = useData();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'All' | InventoryCategory>('All');
  const [healthFilter, setHealthFilter] = useState<
    'All' | 'Low / Out of Stock' | 'Healthy'
  >('All');

  const [formOpen, setFormOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);

  const [restockItem, setRestockItem] = useState<InventoryItem | null>(null);
  const [restockQty, setRestockQty] = useState('25');

  const kpis = useMemo(() => {
    const valuation = inventory.reduce(
      (sum, i) => sum + i.currentStock * i.costPerUnit,
      0,
    );
    const lowStock = inventory.filter(
      (i) => i.currentStock > 0 && i.currentStock <= i.minThreshold,
    ).length;
    const outOfStock = inventory.filter((i) => i.currentStock === 0).length;

    return {
      valuation: Math.round(valuation),
      totalSkus: inventory.length,
      lowStock,
      outOfStock,
    };
  }, [inventory]);

  const filteredInventory = useMemo(() => {
    return inventory.filter((item) => {
      const matchesCat =
        selectedCategory === 'All' || item.category === selectedCategory;
      const isLow = item.currentStock <= item.minThreshold;
      const matchesHealth =
        healthFilter === 'All' ||
        (healthFilter === 'Low / Out of Stock' ? isLow : !isLow);
      const q = searchQuery.trim().toLowerCase();
      const matchesSearch =
        !q ||
        item.name.toLowerCase().includes(q) ||
        item.sku.toLowerCase().includes(q) ||
        item.supplierName.toLowerCase().includes(q);
      return matchesCat && matchesHealth && matchesSearch;
    });
  }, [inventory, selectedCategory, healthFilter, searchQuery]);

  const handleExportCsv = () => {
    exportToCsv(
      'hotbites-inventory.csv',
      filteredInventory.map((i) => ({
        SKU: i.sku,
        Name: i.name,
        Category: i.category,
        Supplier: i.supplierName,
        CurrentStock: i.currentStock,
        Unit: i.unit,
        MinThreshold: i.minThreshold,
        UnitCostPKR: i.costPerUnit,
        TotalValuePKR: Math.round(i.currentStock * i.costPerUnit),
        LastRestocked: i.lastRestocked,
      })),
    );
  };

  const columns: Column<InventoryItem>[] = [
    {
      key: 'name',
      header: 'Ingredient',
      render: (row) => (
        <div>
          <p className="font-semibold text-[#141413]">{row.name}</p>
          <p className="font-mono-num text-[11px] text-[#5C5852]">
            {row.sku} • {row.supplierName}
          </p>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      render: (row) => <Badge variant="neutral">{row.category}</Badge>,
    },
    {
      key: 'stock',
      header: 'Stock Level',
      render: (row) => {
        const ratio =
          row.minThreshold > 0
            ? Math.min(100, Math.round((row.currentStock / (row.minThreshold * 2)) * 100))
            : 100;
        const barColor =
          row.currentStock === 0
            ? 'bg-rose-500'
            : row.currentStock <= row.minThreshold
              ? 'bg-amber-500'
              : 'bg-[#16A34A]';

        return (
          <div className="w-36 space-y-1">
            <div className="flex justify-between font-mono-num text-xs">
              <span className="font-bold text-[#141413]">
                {row.currentStock} {row.unit}
              </span>
              <span className="text-[#5C5852]">min {row.minThreshold}</span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-[#FAF8F6] overflow-hidden">
              <div
                className={cn('h-full rounded-full', barColor)}
                style={{ width: `${ratio}%` }}
              />
            </div>
          </div>
        );
      },
    },
    {
      key: 'cost',
      header: 'Unit Cost',
      align: 'right',
      render: (row) => (
        <span className="font-mono-num text-xs">
          {formatCurrency(row.costPerUnit, settings.currency)}
        </span>
      ),
    },
    {
      key: 'value',
      header: 'Total Value',
      align: 'right',
      render: (row) => (
        <span className="font-mono-num text-xs font-bold text-[#141413]">
          {formatCurrency(
            Math.round(row.currentStock * row.costPerUnit),
            settings.currency,
          )}
        </span>
      ),
    },
    {
      key: 'restocked',
      header: 'Last Restocked',
      render: (row) => (
        <span className="font-mono-num text-xs text-[#5C5852]">
          {formatDate(row.lastRestocked, settings.dateFormat)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: '',
      align: 'right',
      render: (row) => (
        <div className="flex items-center justify-end gap-1.5">
          <Button
            size="sm"
            variant="outline"
            onClick={() => {
              setRestockItem(row);
              setRestockQty('25');
            }}
            leftIcon={<Plus className="h-3 w-3" />}
          >
            Restock
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              setEditingItem(row);
              setFormOpen(true);
            }}
            aria-label="Edit ingredient"
          >
            <Edit2 className="h-3.5 w-3.5" />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      {/* Top 4 KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Stock Valuation"
          value={formatCurrency(kpis.valuation, settings.currency)}
          subtext="Current inventory value"
          accentGradient="from-[#FF6B4A] to-[#FF8E53]"
          icon={<Wallet className="h-5 w-5" />}
        />
        <StatCard
          label="Total Tracked SKUs"
          value={String(kpis.totalSkus)}
          subtext="Active raw ingredients"
          accentGradient="from-[#141413] to-stone-700"
          icon={<Package className="h-5 w-5" />}
        />
        <StatCard
          label="Low Stock Warnings"
          value={String(kpis.lowStock)}
          subtext="At or below threshold"
          trend={kpis.lowStock > 0 ? 'down' : 'up'}
          accentGradient="from-[#D97706] to-amber-600"
          icon={<AlertTriangle className="h-5 w-5" />}
        />
        <StatCard
          label="Out of Stock"
          value={String(kpis.outOfStock)}
          subtext="Depleted ingredients"
          trend={kpis.outOfStock > 0 ? 'down' : 'up'}
          accentGradient="from-rose-500 to-pink-600"
          icon={<XCircle className="h-5 w-5" />}
        />
      </div>

      {/* Filters & Actions */}
      <div className="rounded-[24px] bg-white p-5 border border-[#F1EDE8] shadow-[0_8px_28px_rgba(20,20,20,0.035)] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div className="relative flex-1">
            <Search className="h-4 w-4 text-[#6B6661] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search ingredient, SKU, or supplier..."
              className="w-full h-10 pl-10 pr-4 rounded-full bg-[#FAF8F6] border border-[#F1EDE8] text-sm text-[#141413] focus:outline-none focus:ring-2 focus:ring-[#FF6B4A]/20"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleExportCsv}
              leftIcon={<Download className="h-3.5 w-3.5" />}
              className="rounded-full"
            >
              Export Stock CSV
            </Button>
            <Button
              size="sm"
              onClick={() => {
                setEditingItem(null);
                setFormOpen(true);
              }}
              leftIcon={<Plus className="h-3.5 w-3.5" />}
              className="bg-gradient-to-r from-[#FF6B4A] to-[#FF8E53] border-none rounded-full"
            >
              Add Ingredient
            </Button>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={cn(
                  'px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors',
                  selectedCategory === cat
                    ? 'bg-[#141413] text-white'
                    : 'bg-[#FAF8F6] text-[#5C5852] hover:text-[#141413]',
                )}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1 bg-[#FAF8F6] p-1 rounded-full border border-[#F1EDE8]">
            {(['All', 'Low / Out of Stock', 'Healthy'] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                onClick={() => setHealthFilter(tab)}
                className={cn(
                  'px-3 py-1 rounded-full text-xs font-semibold cursor-pointer transition-colors',
                  healthFilter === tab
                    ? 'bg-gradient-to-r from-[#FF6B4A] to-[#FF8E53] text-white'
                    : 'text-[#5C5852] hover:text-[#141413]',
                )}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Stock Table */}
      <div className="rounded-[24px] bg-white border border-[#F1EDE8] shadow-[0_8px_28px_rgba(20,20,20,0.035)] overflow-hidden">
        <DataTable
          columns={columns}
          data={filteredInventory}
          keyExtractor={(row) => row.id}
        />
      </div>

      {/* Quick Restock Modal */}
      <Modal
        isOpen={Boolean(restockItem)}
        onClose={() => setRestockItem(null)}
        title={`Restock ${restockItem?.name ?? ''}`}
        subtitle={
          restockItem
            ? `Current: ${restockItem.currentStock} ${restockItem.unit}`
            : undefined
        }
        maxWidthClass="max-w-sm"
        footer={
          <>
            <Button variant="outline" onClick={() => setRestockItem(null)}>
              Cancel
            </Button>
            <Button
              onClick={async () => {
                if (!restockItem) return;
                const qty = Math.max(0.1, Number.parseFloat(restockQty) || 0);
                await restockInventoryItem(restockItem.id, qty);
                setRestockItem(null);
              }}
            >
              Confirm Restock
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            {['10', '25', '50'].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setRestockQty(preset)}
                className={cn(
                  'flex-1 py-2 rounded-xl text-xs font-bold border cursor-pointer',
                  restockQty === preset
                    ? 'bg-[#141413] text-white border-[#141413]'
                    : 'bg-[#FAF8F6] text-[#141413] border-[#E5E2DC]',
                )}
              >
                +{preset} {restockItem?.unit}
              </button>
            ))}
          </div>

          <input
            type="number"
            min={1}
            step="0.5"
            value={restockQty}
            onChange={(e) => setRestockQty(e.target.value)}
            className="w-full h-10 px-3 rounded-xl border border-[#E5E2DC] font-mono-num text-sm"
          />
        </div>
      </Modal>

      <InventoryFormModal
        isOpen={formOpen}
        onClose={() => setFormOpen(false)}
        editingItem={editingItem}
      />
    </div>
  );
}
