import type { Invoice, InvoiceLineItem, InvoicePayment, InvoiceStatus } from '../types';
import { formatCurrency, generateNextInvoiceNumber } from '../utils';
import { storageService, withLatency } from './storageService';

export interface CreateInvoiceInput {
  customerId: string;
  projectId: string;
  issueDate: string;
  dueDate: string;
  lineItems: InvoiceLineItem[];
  taxRate: number;
  discount: number;
  notes: string;
}

function computeInvoiceTotals(
  lineItems: InvoiceLineItem[],
  taxRate: number,
  discount: number,
  payments: InvoicePayment[],
  dueDate: string,
): Pick<Invoice, 'subtotal' | 'taxAmount' | 'total' | 'amountPaid' | 'status'> {
  const subtotal = lineItems.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0,
  );
  const taxAmount = Math.round((subtotal * taxRate) / 100);
  const total = Math.max(0, subtotal + taxAmount - discount);
  const amountPaid = payments.reduce((sum, p) => sum + p.amount, 0);

  let status: InvoiceStatus = 'Unpaid';
  if (amountPaid >= total && total > 0) {
    status = 'Paid';
  } else if (amountPaid > 0) {
    status = 'Partially Paid';
  } else {
    const todayIso = new Date().toISOString().slice(0, 10);
    if (dueDate < todayIso) {
      status = 'Overdue';
    }
  }

  return { subtotal, taxAmount, total, amountPaid, status };
}

export const invoiceService = {
  async getAll(): Promise<Invoice[]> {
    return withLatency(() => storageService.loadDatabase().invoices);
  },

  async create(input: CreateInvoiceInput, actorName: string): Promise<Invoice> {
    return withLatency(() => {
      const db = storageService.loadDatabase();
      const totals = computeInvoiceTotals(
        input.lineItems,
        input.taxRate,
        input.discount,
        [],
        input.dueDate,
      );

      const invoice: Invoice = {
        id: `inv-${crypto.randomUUID().slice(0, 8)}`,
        invoiceNumber: generateNextInvoiceNumber(db.invoices),
        customerId: input.customerId,
        projectId: input.projectId,
        issueDate: input.issueDate,
        dueDate: input.dueDate,
        lineItems: input.lineItems,
        taxRate: input.taxRate,
        discount: input.discount,
        ...totals,
        payments: [],
        notes: input.notes,
        createdAt: new Date().toISOString(),
      };

      db.invoices = [invoice, ...db.invoices];
      storageService.appendActivity(db, {
        entityType: 'invoice',
        entityId: invoice.id,
        action: 'created',
        description: `Issued ${invoice.invoiceNumber} (${formatCurrency(invoice.total, db.settings.currency)})`,
        actorName,
      });
      storageService.saveDatabase(db);
      return invoice;
    });
  },

  async recordPayment(
    invoiceId: string,
    paymentInput: Omit<InvoicePayment, 'id'>,
    actorName: string,
  ): Promise<Invoice> {
    return withLatency(() => {
      const db = storageService.loadDatabase();
      const index = db.invoices.findIndex((inv) => inv.id === invoiceId);
      if (index === -1) throw new Error(`Invoice ${invoiceId} not found`);

      const current = db.invoices[index];
      const payment: InvoicePayment = {
        ...paymentInput,
        id: `pay-${crypto.randomUUID().slice(0, 8)}`,
      };
      const payments = [...current.payments, payment];
      const totals = computeInvoiceTotals(
        current.lineItems,
        current.taxRate,
        current.discount,
        payments,
        current.dueDate,
      );

      const updated: Invoice = {
        ...current,
        payments,
        ...totals,
      };
      db.invoices[index] = updated;
      storageService.appendActivity(db, {
        entityType: 'invoice',
        entityId: invoiceId,
        action: 'payment_recorded',
        description: `Recorded ${formatCurrency(payment.amount, db.settings.currency)} (${payment.method}) on ${updated.invoiceNumber}`,
        actorName,
      });
      storageService.saveDatabase(db);
      return updated;
    });
  },
};
