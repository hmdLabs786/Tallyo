import { useState } from 'react';
import { RotateCcw, Save } from 'lucide-react';
import {
  Button,
  ConfirmDialog,
  Input,
  Select,
  Textarea,
} from '../../components/ui';
import { useData } from '../../context';
import type { BrandSettings } from '../../types';
import { formatCurrency } from '../../utils';

export function SettingsPage() {
  const { settings, updateSettings, resetDemoData } = useData();

  const [form, setForm] = useState<BrandSettings>(settings);
  const [lowStockAlerts, setLowStockAlerts] = useState(true);
  const [kitchenDelayAlerts, setKitchenDelayAlerts] = useState(true);
  const [dailyShiftSummary, setDailyShiftSummary] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    try {
      await updateSettings(form);
    } finally {
      setIsSaving(false);
    }
  };

  const sampleSubtotal = 1180;
  const sampleTax = Math.round((sampleSubtotal * form.defaultTaxRate) / 100);
  const sampleTotal = sampleSubtotal + sampleTax;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
      {/* Left Column: Settings Form */}
      <form onSubmit={handleSave} className="xl:col-span-7 space-y-5">
        <div className="rounded-[24px] bg-white p-6 border border-[#F1EDE8] shadow-[0_8px_28px_rgba(20,20,20,0.035)] space-y-4">
          <h2 className="font-display text-base font-bold text-[#141413]">
            Brand &amp; Branch Identity
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              label="Brand Name"
              value={form.brandName}
              onChange={(e) => setForm({ ...form, brandName: e.target.value })}
              required
            />
            <Input
              label="Branch Hub Name"
              value={form.branchName}
              onChange={(e) => setForm({ ...form, branchName: e.target.value })}
              required
            />
            <Input
              label="Business Email"
              type="email"
              value={form.businessEmail}
              onChange={(e) => setForm({ ...form, businessEmail: e.target.value })}
            />
            <Input
              label="Support Phone"
              value={form.businessPhone}
              onChange={(e) => setForm({ ...form, businessPhone: e.target.value })}
            />
            <Input
              label="Branch Address"
              value={form.businessAddress}
              onChange={(e) =>
                setForm({ ...form, businessAddress: e.target.value })
              }
            />
            <Input
              label="NTN / STRN Tax Number"
              value={form.taxId}
              onChange={(e) => setForm({ ...form, taxId: e.target.value })}
            />
          </div>
        </div>

        <div className="rounded-[24px] bg-white p-6 border border-[#F1EDE8] shadow-[0_8px_28px_rgba(20,20,20,0.035)] space-y-4">
          <h2 className="font-display text-base font-bold text-[#141413]">
            POS &amp; Tax Rules
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Input label="Currency" value={form.currency} disabled />
            <Input
              label="Default GST (%)"
              type="number"
              min={0}
              max={30}
              value={String(form.defaultTaxRate)}
              onChange={(e) =>
                setForm({
                  ...form,
                  defaultTaxRate: Number.parseInt(e.target.value, 10) || 0,
                })
              }
            />
            <Select
              label="Date Format"
              value={form.dateFormat}
              onChange={(e) =>
                setForm({
                  ...form,
                  dateFormat: e.target.value as BrandSettings['dateFormat'],
                })
              }
              options={[
                { label: 'DD/MM/YYYY', value: 'DD/MM/YYYY' },
                { label: 'MM/DD/YYYY', value: 'MM/DD/YYYY' },
                { label: 'YYYY-MM-DD', value: 'YYYY-MM-DD' },
              ]}
            />
          </div>
          <Textarea
            label="Thermal Receipt Footer Message"
            value={form.receiptFooter}
            onChange={(e) => setForm({ ...form, receiptFooter: e.target.value })}
          />
        </div>

        <div className="rounded-[24px] bg-white p-6 border border-[#F1EDE8] shadow-[0_8px_28px_rgba(20,20,20,0.035)] space-y-3">
          <h2 className="font-display text-base font-bold text-[#141413]">
            Operational Alerts
          </h2>
          <label className="flex items-center justify-between text-sm text-[#141413] cursor-pointer">
            <span>Low-Stock Ingredient Alerts</span>
            <input
              type="checkbox"
              checked={lowStockAlerts}
              onChange={(e) => setLowStockAlerts(e.target.checked)}
              className="h-4 w-4 accent-[#FF6B4A]"
            />
          </label>
          <label className="flex items-center justify-between text-sm text-[#141413] cursor-pointer">
            <span>Kitchen Delay Warnings (&gt;15 mins)</span>
            <input
              type="checkbox"
              checked={kitchenDelayAlerts}
              onChange={(e) => setKitchenDelayAlerts(e.target.checked)}
              className="h-4 w-4 accent-[#FF6B4A]"
            />
          </label>
          <label className="flex items-center justify-between text-sm text-[#141413] cursor-pointer">
            <span>Daily Shift Summary</span>
            <input
              type="checkbox"
              checked={dailyShiftSummary}
              onChange={(e) => setDailyShiftSummary(e.target.checked)}
              className="h-4 w-4 accent-[#FF6B4A]"
            />
          </label>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={() => setConfirmResetOpen(true)}
            leftIcon={<RotateCcw className="h-4 w-4 text-rose-600" />}
            className="text-rose-600 border-rose-200 hover:bg-rose-50"
          >
            Reset All Demo Data
          </Button>
          <Button
            type="submit"
            isLoading={isSaving}
            leftIcon={<Save className="h-4 w-4" />}
            className="bg-gradient-to-r from-[#FF6B4A] to-[#FF8E53] border-none rounded-full px-6"
          >
            Save Settings
          </Button>
        </div>
      </form>

      {/* Right Column: Live 80mm Thermal Receipt Preview */}
      <div className="xl:col-span-5">
        <div className="rounded-[24px] bg-white p-6 border border-[#F1EDE8] shadow-[0_8px_28px_rgba(20,20,20,0.035)] sticky top-20">
          <h3 className="font-display text-sm font-bold text-[#141413] mb-1">
            Live 80mm Thermal Receipt Preview
          </h3>
          <p className="text-xs text-[#5C5852] mb-4">
            Updates in real time as you edit brand &amp; tax settings
          </p>

          <div className="flex justify-center bg-[#FAF8F6] p-4 rounded-2xl border border-[#F1EDE8]">
            <div className="w-[302px] bg-white text-black p-4 font-mono-num text-[11px] leading-relaxed shadow-sm border border-stone-200">
              <div className="text-center border-b border-dashed border-stone-400 pb-2.5 mb-2.5">
                <p className="text-sm font-bold uppercase tracking-wide">
                  {form.brandName || 'Brand Name'}
                </p>
                <p className="text-[10px] text-stone-700">{form.branchName}</p>
                <p className="text-[10px] text-stone-600">{form.businessAddress}</p>
                <p className="text-[10px] text-stone-600">
                  Tel: {form.businessPhone}
                </p>
                <p className="text-[9px] text-stone-500 mt-0.5">{form.taxId}</p>
              </div>

              <div className="border-b border-dashed border-stone-400 pb-2 mb-2 text-[10px]">
                <div className="flex justify-between">
                  <span>Order: <strong>#ORD-1099</strong></span>
                  <span>Token: <strong>T-55</strong></span>
                </div>
                <div className="flex justify-between">
                  <span>Type: Dine-In</span>
                  <span>Table 04</span>
                </div>
              </div>

              <div className="border-b border-dashed border-stone-400 pb-2 mb-2 space-y-1 text-[10px]">
                <div className="flex justify-between">
                  <span>2x Zinger Crunch Burger</span>
                  <span>{formatCurrency(1180, form.currency)}</span>
                </div>
              </div>

              <div className="space-y-0.5 text-[10px] border-b border-dashed border-stone-400 pb-2 mb-2">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>{formatCurrency(sampleSubtotal, form.currency)}</span>
                </div>
                <div className="flex justify-between">
                  <span>GST ({form.defaultTaxRate}%)</span>
                  <span>{formatCurrency(sampleTax, form.currency)}</span>
                </div>
                <div className="flex justify-between text-xs font-bold pt-1 border-t border-stone-200">
                  <span>TOTAL</span>
                  <span>{formatCurrency(sampleTotal, form.currency)}</span>
                </div>
              </div>

              <p className="text-center text-[10px] font-medium pt-1">
                {form.receiptFooter}
              </p>
            </div>
          </div>
        </div>
      </div>

      <ConfirmDialog
        isOpen={confirmResetOpen}
        onClose={() => setConfirmResetOpen(false)}
        onConfirm={() => {
          resetDemoData();
          setConfirmResetOpen(false);
        }}
        title="Reset All Demo Data?"
        description="This will restore all menu items, stock levels, POS orders, staff, and brand settings back to the initial HotBites Kitchen seed data."
        confirmLabel="Reset Data"
        variant="danger"
      />
    </div>
  );
}
