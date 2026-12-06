import { useEffect, useState } from 'react';
import { Button, Input, Modal, Select } from '../../components/ui';
import { useData } from '../../context';
import type {
  InventoryCategory,
  InventoryItem,
  InventoryUnit,
} from '../../types';

const INV_CATEGORIES: InventoryCategory[] = [
  'Proteins',
  'Buns & Breads',
  'Produce',
  'Dairy & Sauces',
  'Packaging',
  'Beverages',
];

const INV_UNITS: InventoryUnit[] = ['pcs', 'kg', 'liters', 'packs'];

export interface InventoryFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingItem: InventoryItem | null;
}

export function InventoryFormModal({
  isOpen,
  onClose,
  editingItem,
}: InventoryFormModalProps) {
  const { createInventoryItem, updateInventoryItem } = useData();

  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [category, setCategory] = useState<InventoryCategory>('Proteins');
  const [unit, setUnit] = useState<InventoryUnit>('pcs');
  const [currentStock, setCurrentStock] = useState('50');
  const [minThreshold, setMinThreshold] = useState('20');
  const [costPerUnit, setCostPerUnit] = useState('150');
  const [supplierName, setSupplierName] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (editingItem) {
      setName(editingItem.name);
      setSku(editingItem.sku);
      setCategory(editingItem.category);
      setUnit(editingItem.unit);
      setCurrentStock(String(editingItem.currentStock));
      setMinThreshold(String(editingItem.minThreshold));
      setCostPerUnit(String(editingItem.costPerUnit));
      setSupplierName(editingItem.supplierName);
    } else {
      setName('');
      setSku(`STK-${Math.floor(100 + Math.random() * 900)}`);
      setCategory('Proteins');
      setUnit('pcs');
      setCurrentStock('50');
      setMinThreshold('20');
      setCostPerUnit('150');
      setSupplierName('');
    }
  }, [isOpen, editingItem]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !sku.trim()) return;
    setIsSaving(true);
    try {
      const payload = {
        name: name.trim(),
        sku: sku.trim(),
        category,
        unit,
        currentStock: Math.max(0, Number.parseFloat(currentStock) || 0),
        minThreshold: Math.max(0, Number.parseFloat(minThreshold) || 0),
        costPerUnit: Math.max(0, Number.parseFloat(costPerUnit) || 0),
        supplierName: supplierName.trim() || 'Direct Supplier',
        lastRestocked: new Date().toISOString().slice(0, 10),
      };
      if (editingItem) {
        await updateInventoryItem(editingItem.id, payload);
      } else {
        await createInventoryItem(payload);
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
      title={editingItem ? `Edit ${editingItem.name}` : 'Add Ingredient'}
      subtitle="Configure stock thresholds, unit cost, and supplier"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={isSaving}>
            Cancel
          </Button>
          <Button type="submit" form="inv-form" isLoading={isSaving}>
            {editingItem ? 'Save Changes' : 'Add Ingredient'}
          </Button>
        </>
      }
    >
      <form id="inv-form" onSubmit={handleSubmit} className="space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            label="Ingredient Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="e.g., Crispy Chicken Fillets"
            required
          />
          <Input
            label="SKU Code"
            value={sku}
            onChange={(e) => setSku(e.target.value)}
            required
          />
          <Select
            label="Category"
            value={category}
            onChange={(e) => setCategory(e.target.value as InventoryCategory)}
            options={INV_CATEGORIES.map((c) => ({ label: c, value: c }))}
          />
          <Select
            label="Unit"
            value={unit}
            onChange={(e) => setUnit(e.target.value as InventoryUnit)}
            options={INV_UNITS.map((u) => ({ label: u, value: u }))}
          />
          <Input
            label="Current Stock"
            type="number"
            step="0.1"
            min={0}
            value={currentStock}
            onChange={(e) => setCurrentStock(e.target.value)}
            required
          />
          <Input
            label="Min Threshold"
            type="number"
            step="0.1"
            min={0}
            value={minThreshold}
            onChange={(e) => setMinThreshold(e.target.value)}
            required
          />
          <Input
            label="Cost Per Unit (PKR)"
            type="number"
            min={0}
            value={costPerUnit}
            onChange={(e) => setCostPerUnit(e.target.value)}
            required
          />
          <Input
            label="Supplier Name"
            value={supplierName}
            onChange={(e) => setSupplierName(e.target.value)}
            placeholder="e.g., K&Ns Foodservice"
          />
        </div>
      </form>
    </Modal>
  );
}
