export type UserRole = 'admin' | 'manager' | 'cashier';

export interface DemoUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarInitials: string;
  branch: string;
  title: string;
}

export type MenuCategory =
  | 'Burgers'
  | 'Wraps & Rolls'
  | 'Loaded Fries'
  | 'Wings & Sides'
  | 'Beverages'
  | 'Deals';

export interface MenuModifier {
  id: string;
  name: string;
  price: number; // PKR
}

export interface RecipeIngredientUsage {
  inventoryItemId: string;
  quantityRequired: number;
}

export interface MenuItem {
  id: string;
  sku: string;
  name: string;
  category: MenuCategory;
  description: string;
  price: number; // PKR
  prepTimeMins: number;
  isAvailable: boolean;
  isPopular: boolean;
  imageUrl: string;
  recipe: RecipeIngredientUsage[];
  availableModifiers: MenuModifier[];
}

export type InventoryCategory =
  | 'Proteins'
  | 'Buns & Breads'
  | 'Produce'
  | 'Dairy & Sauces'
  | 'Packaging'
  | 'Beverages';

export type InventoryUnit = 'kg' | 'pcs' | 'liters' | 'packs';

export interface InventoryItem {
  id: string;
  sku: string;
  name: string;
  category: InventoryCategory;
  unit: InventoryUnit;
  currentStock: number;
  minThreshold: number;
  costPerUnit: number; // PKR
  supplierName: string;
  lastRestocked: string;
}

export type OrderType = 'Dine-In' | 'Takeaway' | 'Delivery';
export type OrderStatus = 'Preparing' | 'Ready' | 'Completed' | 'Cancelled';
export type PaymentMethod = 'Cash' | 'Card' | 'Raast / QR' | 'COD';

export interface OrderItem {
  id: string;
  menuItemId: string;
  name: string;
  imageUrl?: string;
  basePrice: number;
  quantity: number;
  selectedModifiers: MenuModifier[];
  notes?: string;
  lineTotal: number;
}

export interface PosOrder {
  id: string;
  orderNumber: string; // e.g., ORD-1001
  tokenNumber: string; // e.g., T-42
  orderType: OrderType;
  tableOrRider: string;
  customerName: string;
  customerPhone: string;
  items: OrderItem[];
  subtotal: number;
  taxRate: number;
  taxAmount: number;
  discount: number;
  total: number;
  paymentMethod: PaymentMethod;
  amountTendered: number;
  changeDue: number;
  status: OrderStatus;
  cashierName: string;
  createdAt: string;
}

export type StaffShift = 'Morning' | 'Evening' | 'Night';

export interface StaffMember {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  shift: StaffShift;
  branch: string;
  pinCode: string;
  status: 'On Shift' | 'Off Duty';
  ordersHandled: number;
}

export type ActivityEntityType =
  | 'order'
  | 'menu'
  | 'inventory'
  | 'staff'
  | 'settings';

export interface ActivityLog {
  id: string;
  entityType: ActivityEntityType;
  entityId: string;
  action: string;
  description: string;
  actorName: string;
  timestamp: string;
}

export interface BrandSettings {
  brandName: string;
  branchName: string;
  businessEmail: string;
  businessPhone: string;
  businessAddress: string;
  taxId: string;
  receiptFooter: string;
  currency: 'PKR';
  defaultTaxRate: number;
  dateFormat: 'DD/MM/YYYY' | 'MM/DD/YYYY' | 'YYYY-MM-DD';
}

export interface TallyoQsrDatabase {
  menuItems: MenuItem[];
  inventory: InventoryItem[];
  orders: PosOrder[];
  staff: StaffMember[];
  activities: ActivityLog[];
  settings: BrandSettings;
}
