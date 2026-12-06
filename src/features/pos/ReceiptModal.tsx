import { Printer } from 'lucide-react';
import { Button, Modal } from '../../components/ui';
import { useData } from '../../context';
import type { PosOrder } from '../../types';
import { formatCurrency } from '../../utils';

export interface ReceiptModalProps {
  order: PosOrder | null;
  onClose: () => void;
}

export function ReceiptModal({ order, onClose }: ReceiptModalProps) {
  const { settings } = useData();

  if (!order) return null;

  const formattedTime = new Date(order.createdAt).toLocaleString('en-PK', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  return (
    <Modal
      isOpen={Boolean(order)}
      onClose={onClose}
      title={`Receipt • ${order.orderNumber}`}
      subtitle={`Token ${order.tokenNumber} • ${order.orderType}`}
      maxWidthClass="max-w-md"
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
          <Button
            onClick={() => window.print()}
            leftIcon={<Printer className="h-4 w-4" />}
          >
            Print Thermal Receipt
          </Button>
        </>
      }
    >
      <div className="flex justify-center bg-[#F7F5F0] p-4 rounded-xl border border-[#E5E2DC]">
        <div className="thermal-receipt-print w-[302px] bg-white text-black p-4 font-mono-num text-[11px] leading-relaxed shadow-sm border border-stone-200">
          {/* Brand Header */}
          <div className="text-center border-b border-dashed border-stone-400 pb-2.5 mb-2.5">
            <p className="text-sm font-bold uppercase tracking-wide">
              {settings.brandName}
            </p>
            <p className="text-[10px] text-stone-700">{settings.branchName}</p>
            <p className="text-[10px] text-stone-600">{settings.businessAddress}</p>
            <p className="text-[10px] text-stone-600">Tel: {settings.businessPhone}</p>
            <p className="text-[9px] text-stone-500 mt-0.5">{settings.taxId}</p>
          </div>

          {/* Order Meta */}
          <div className="border-b border-dashed border-stone-400 pb-2 mb-2 space-y-0.5 text-[10px]">
            <div className="flex justify-between">
              <span>Order: <strong>{order.orderNumber}</strong></span>
              <span>Token: <strong>{order.tokenNumber}</strong></span>
            </div>
            <div className="flex justify-between">
              <span>Type: {order.orderType}</span>
              <span>{order.tableOrRider}</span>
            </div>
            <div className="flex justify-between">
              <span>Guest: {order.customerName}</span>
              <span>Cashier: {order.cashierName}</span>
            </div>
            <p className="text-stone-600">{formattedTime}</p>
          </div>

          {/* Line Items */}
          <div className="border-b border-dashed border-stone-400 pb-2 mb-2 space-y-1.5">
            <div className="flex justify-between font-bold text-[10px] border-b border-stone-200 pb-1">
              <span>ITEM</span>
              <span>TOTAL</span>
            </div>
            {order.items.map((item) => (
              <div key={item.id}>
                <div className="flex justify-between">
                  <span className="font-semibold">
                    {item.quantity}x {item.name}
                  </span>
                  <span>{formatCurrency(item.lineTotal, settings.currency)}</span>
                </div>
                {item.selectedModifiers.length > 0 && (
                  <p className="text-[9px] text-stone-600 pl-3">
                    + {item.selectedModifiers.map((m) => m.name).join(', ')}
                  </p>
                )}
                {item.notes && (
                  <p className="text-[9px] italic text-stone-600 pl-3">
                    Note: {item.notes}
                  </p>
                )}
              </div>
            ))}
          </div>

          {/* Totals */}
          <div className="space-y-0.5 text-[10px] border-b border-dashed border-stone-400 pb-2 mb-2">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span>{formatCurrency(order.subtotal, settings.currency)}</span>
            </div>
            <div className="flex justify-between">
              <span>GST ({order.taxRate}%)</span>
              <span>{formatCurrency(order.taxAmount, settings.currency)}</span>
            </div>
            {order.discount > 0 && (
              <div className="flex justify-between">
                <span>Discount</span>
                <span>-{formatCurrency(order.discount, settings.currency)}</span>
              </div>
            )}
            <div className="flex justify-between text-xs font-bold pt-1 border-t border-stone-200">
              <span>TOTAL</span>
              <span>{formatCurrency(order.total, settings.currency)}</span>
            </div>
          </div>

          {/* Payment */}
          <div className="space-y-0.5 text-[10px] border-b border-dashed border-stone-400 pb-2.5 mb-2.5">
            <div className="flex justify-between">
              <span>Payment Method</span>
              <span className="font-semibold">{order.paymentMethod}</span>
            </div>
            <div className="flex justify-between">
              <span>Tendered</span>
              <span>{formatCurrency(order.amountTendered, settings.currency)}</span>
            </div>
            <div className="flex justify-between">
              <span>Change Due</span>
              <span>{formatCurrency(order.changeDue, settings.currency)}</span>
            </div>
          </div>

          {/* Barcode & Footer */}
          <div className="text-center space-y-1.5">
            <div className="mx-auto flex justify-center gap-[2px] h-7 items-end">
              {[2, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2, 3, 1, 2, 1, 2, 3, 1, 2].map(
                (w, idx) => (
                  <div
                    key={idx}
                    className="bg-black h-full"
                    style={{ width: `${w}px` }}
                  />
                ),
              )}
            </div>
            <p className="text-[9px] text-stone-600">{order.orderNumber}</p>
            <p className="text-[10px] font-medium pt-1">{settings.receiptFooter}</p>
          </div>
        </div>
      </div>
    </Modal>
  );
}
