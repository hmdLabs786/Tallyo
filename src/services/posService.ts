import type {
  OrderItem,
  OrderStatus,
  OrderType,
  PaymentMethod,
  PosOrder,
} from '../types';
import {
  formatCurrency,
  generateNextOrderNumber,
  generateNextTokenNumber,
} from '../utils';
import { storageService, withLatency } from './storageService';

export interface CreatePosOrderInput {
  orderType: OrderType;
  tableOrRider: string;
  customerName: string;
  customerPhone: string;
  items: OrderItem[];
  discount: number;
  paymentMethod: PaymentMethod;
  amountTendered: number;
}

export const posService = {
  async createOrder(
    input: CreatePosOrderInput,
    cashierName: string,
  ): Promise<PosOrder> {
    return withLatency(() => {
      const db = storageService.loadDatabase();

      const subtotal = input.items.reduce((sum, item) => sum + item.lineTotal, 0);
      const taxRate = db.settings.defaultTaxRate;
      const taxAmount = Math.round((subtotal * taxRate) / 100);
      const total = Math.max(0, subtotal + taxAmount - input.discount);
      const changeDue = Math.max(0, input.amountTendered - total);

      const order: PosOrder = {
        id: `ord-${crypto.randomUUID().slice(0, 8)}`,
        orderNumber: generateNextOrderNumber(db.orders),
        tokenNumber: generateNextTokenNumber(db.orders),
        orderType: input.orderType,
        tableOrRider: input.tableOrRider || 'Counter',
        customerName: input.customerName || 'Walk-in Guest',
        customerPhone: input.customerPhone || '',
        items: input.items,
        subtotal,
        taxRate,
        taxAmount,
        discount: input.discount,
        total,
        paymentMethod: input.paymentMethod,
        amountTendered: input.amountTendered,
        changeDue,
        status: 'Preparing',
        cashierName,
        createdAt: new Date().toISOString(),
      };

      // Automatic recipe-to-inventory stock deduction
      const menuMap = new Map(db.menuItems.map((m) => [m.id, m]));
      for (const orderItem of input.items) {
        const menuItem = menuMap.get(orderItem.menuItemId);
        if (!menuItem) continue;

        for (const usage of menuItem.recipe) {
          const invIndex = db.inventory.findIndex(
            (inv) => inv.id === usage.inventoryItemId,
          );
          if (invIndex !== -1) {
            const deduction = usage.quantityRequired * orderItem.quantity;
            const nextStock = Math.max(
              0,
              Number((db.inventory[invIndex].currentStock - deduction).toFixed(2)),
            );
            db.inventory[invIndex] = {
              ...db.inventory[invIndex],
              currentStock: nextStock,
            };
          }
        }
      }

      db.orders = [order, ...db.orders];
      storageService.appendActivity(db, {
        entityType: 'order',
        entityId: order.id,
        action: 'created',
        description: `Placed ${order.orderType} order ${order.orderNumber} (${formatCurrency(order.total, db.settings.currency)}) & deducted recipe stock`,
        actorName: cashierName,
      });
      storageService.saveDatabase(db);
      return order;
    });
  },

  async updateOrderStatus(
    orderId: string,
    status: OrderStatus,
    actorName: string,
  ): Promise<PosOrder> {
    return withLatency(() => {
      const db = storageService.loadDatabase();
      const index = db.orders.findIndex((o) => o.id === orderId);
      if (index === -1) throw new Error(`Order ${orderId} not found`);

      const updated: PosOrder = { ...db.orders[index], status };
      db.orders[index] = updated;
      storageService.appendActivity(db, {
        entityType: 'order',
        entityId: orderId,
        action: 'status_changed',
        description: `Marked ${updated.orderNumber} as ${status}`,
        actorName,
      });
      storageService.saveDatabase(db);
      return updated;
    });
  },
};
