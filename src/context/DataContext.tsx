import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  inventoryService,
  menuService,
  posService,
  settingsService,
  staffService,
  storageService,
  type CreateInventoryItemInput,
  type CreateMenuItemInput,
  type CreatePosOrderInput,
  type CreateStaffInput,
} from '../services';
import type {
  ActivityLog,
  BrandSettings,
  InventoryItem,
  MenuItem,
  OrderStatus,
  PosOrder,
  StaffMember,
} from '../types';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

interface DataContextValue {
  menuItems: MenuItem[];
  inventory: InventoryItem[];
  orders: PosOrder[];
  staff: StaffMember[];
  activities: ActivityLog[];
  settings: BrandSettings;
  isLoading: boolean;
  refreshData: () => void;
  createPosOrder: (input: CreatePosOrderInput) => Promise<PosOrder>;
  updateOrderStatus: (orderId: string, status: OrderStatus) => Promise<PosOrder>;
  restockInventoryItem: (id: string, quantityAdded: number) => Promise<InventoryItem>;
  createInventoryItem: (input: CreateInventoryItemInput) => Promise<InventoryItem>;
  updateInventoryItem: (
    id: string,
    updates: Partial<InventoryItem>,
  ) => Promise<InventoryItem>;
  createMenuItem: (input: CreateMenuItemInput) => Promise<MenuItem>;
  updateMenuItem: (id: string, updates: Partial<MenuItem>) => Promise<MenuItem>;
  deleteMenuItem: (id: string) => Promise<void>;
  createStaffMember: (input: CreateStaffInput) => Promise<StaffMember>;
  updateStaffMember: (
    id: string,
    updates: Partial<StaffMember>,
  ) => Promise<StaffMember>;
  deleteStaffMember: (id: string) => Promise<void>;
  updateSettings: (updates: Partial<BrandSettings>) => Promise<BrandSettings>;
  resetDemoData: () => void;
}

const DataContext = createContext<DataContextValue | undefined>(undefined);

export function DataProvider({ children }: { children: ReactNode }) {
  const { currentUser } = useAuth();
  const { showToast } = useToast();
  const actorName = currentUser?.name ?? 'System';

  const [db, setDb] = useState(() => storageService.loadDatabase());
  const [isLoading, setIsLoading] = useState(false);

  const refreshData = useCallback(() => {
    setDb(storageService.loadDatabase());
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const createPosOrder = useCallback(
    async (input: CreatePosOrderInput) => {
      setIsLoading(true);
      try {
        const order = await posService.createOrder(input, actorName);
        refreshData();
        showToast(
          `Order ${order.orderNumber} placed`,
          'success',
          `Token ${order.tokenNumber} • Stock deducted`,
        );
        return order;
      } finally {
        setIsLoading(false);
      }
    },
    [actorName, refreshData, showToast],
  );

  const updateOrderStatus = useCallback(
    async (orderId: string, status: OrderStatus) => {
      const updated = await posService.updateOrderStatus(orderId, status, actorName);
      refreshData();
      showToast(`Order ${updated.orderNumber} → ${status}`, 'info');
      return updated;
    },
    [actorName, refreshData, showToast],
  );

  const restockInventoryItem = useCallback(
    async (id: string, quantityAdded: number) => {
      const updated = await inventoryService.restock(id, quantityAdded, actorName);
      refreshData();
      showToast('Stock updated', 'success', `${updated.name} (+${quantityAdded} ${updated.unit})`);
      return updated;
    },
    [actorName, refreshData, showToast],
  );

  const createInventoryItem = useCallback(
    async (input: CreateInventoryItemInput) => {
      const created = await inventoryService.create(input, actorName);
      refreshData();
      showToast('Inventory item added', 'success', created.name);
      return created;
    },
    [actorName, refreshData, showToast],
  );

  const updateInventoryItem = useCallback(
    async (id: string, updates: Partial<InventoryItem>) => {
      const updated = await inventoryService.update(id, updates, actorName);
      refreshData();
      showToast('Inventory item updated', 'success');
      return updated;
    },
    [actorName, refreshData, showToast],
  );

  const createMenuItem = useCallback(
    async (input: CreateMenuItemInput) => {
      const created = await menuService.create(input, actorName);
      refreshData();
      showToast('Menu item added', 'success', created.name);
      return created;
    },
    [actorName, refreshData, showToast],
  );

  const updateMenuItem = useCallback(
    async (id: string, updates: Partial<MenuItem>) => {
      const updated = await menuService.update(id, updates, actorName);
      refreshData();
      showToast('Menu item updated', 'success');
      return updated;
    },
    [actorName, refreshData, showToast],
  );

  const deleteMenuItem = useCallback(
    async (id: string) => {
      await menuService.remove(id, actorName);
      refreshData();
      showToast('Menu item removed', 'info');
    },
    [actorName, refreshData, showToast],
  );

  const createStaffMember = useCallback(
    async (input: CreateStaffInput) => {
      const created = await staffService.create(input, actorName);
      refreshData();
      showToast('Staff member added', 'success', created.name);
      return created;
    },
    [actorName, refreshData, showToast],
  );

  const updateStaffMember = useCallback(
    async (id: string, updates: Partial<StaffMember>) => {
      const updated = await staffService.update(id, updates, actorName);
      refreshData();
      showToast('Staff member updated', 'success');
      return updated;
    },
    [actorName, refreshData, showToast],
  );

  const deleteStaffMember = useCallback(
    async (id: string) => {
      await staffService.remove(id, actorName);
      refreshData();
      showToast('Staff member removed', 'info');
    },
    [actorName, refreshData, showToast],
  );

  const updateSettings = useCallback(
    async (updates: Partial<BrandSettings>) => {
      const updated = await settingsService.update(updates, actorName);
      refreshData();
      showToast('Brand settings saved', 'success');
      return updated;
    },
    [actorName, refreshData, showToast],
  );

  const resetDemoData = useCallback(() => {
    const fresh = storageService.resetDemoDatabase();
    setDb(fresh);
    showToast('Demo workspace reset', 'info', 'Restored HotBites Kitchen PKR seed data');
  }, [showToast]);

  return (
    <DataContext.Provider
      value={{
        menuItems: db.menuItems,
        inventory: db.inventory,
        orders: db.orders,
        staff: db.staff,
        activities: db.activities,
        settings: db.settings,
        isLoading,
        refreshData,
        createPosOrder,
        updateOrderStatus,
        restockInventoryItem,
        createInventoryItem,
        updateInventoryItem,
        createMenuItem,
        updateMenuItem,
        deleteMenuItem,
        createStaffMember,
        updateStaffMember,
        deleteStaffMember,
        updateSettings,
        resetDemoData,
      }}
    >
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}
