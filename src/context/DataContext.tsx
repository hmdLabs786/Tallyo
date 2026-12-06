import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import {
  customerService,
  invoiceService,
  projectService,
  settingsService,
  storageService,
  taskService,
  teamService,
  type CreateCustomerInput,
  type CreateInvoiceInput,
  type CreateProjectInput,
  type CreateTaskInput,
} from '../services';
import type {
  ActivityLog,
  AppSettings,
  Customer,
  Invoice,
  InvoicePayment,
  Project,
  Task,
  TeamMember,
} from '../types';
import { useAuth } from './AuthContext';
import { useToast } from './ToastContext';

interface DataContextValue {
  customers: Customer[];
  projects: Project[];
  tasks: Task[];
  invoices: Invoice[];
  team: TeamMember[];
  activities: ActivityLog[];
  settings: AppSettings;
  isLoading: boolean;
  refreshData: () => void;
  createCustomer: (input: CreateCustomerInput) => Promise<Customer>;
  updateCustomer: (id: string, updates: Partial<Customer>) => Promise<Customer>;
  archiveCustomer: (id: string) => Promise<Customer>;
  createProject: (input: CreateProjectInput) => Promise<Project>;
  updateProject: (id: string, updates: Partial<Project>) => Promise<Project>;
  deleteProject: (id: string) => Promise<void>;
  createTask: (input: CreateTaskInput) => Promise<Task>;
  updateTask: (id: string, updates: Partial<Task>) => Promise<Task>;
  deleteTask: (id: string) => Promise<void>;
  createInvoice: (input: CreateInvoiceInput) => Promise<Invoice>;
  recordPayment: (
    invoiceId: string,
    payment: Omit<InvoicePayment, 'id'>,
  ) => Promise<Invoice>;
  updateTeamMember: (id: string, updates: Partial<TeamMember>) => Promise<TeamMember>;
  updateSettings: (updates: Partial<AppSettings>) => Promise<AppSettings>;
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

  const createCustomer = useCallback(
    async (input: CreateCustomerInput) => {
      setIsLoading(true);
      try {
        const created = await customerService.create(input, actorName);
        refreshData();
        showToast('Customer added', 'success', created.company);
        return created;
      } finally {
        setIsLoading(false);
      }
    },
    [actorName, refreshData, showToast],
  );

  const updateCustomer = useCallback(
    async (id: string, updates: Partial<Customer>) => {
      const updated = await customerService.update(id, updates, actorName);
      refreshData();
      showToast('Customer updated', 'success');
      return updated;
    },
    [actorName, refreshData, showToast],
  );

  const archiveCustomer = useCallback(
    async (id: string) => {
      const archived = await customerService.archive(id, actorName);
      refreshData();
      showToast('Customer archived', 'info', archived.company);
      return archived;
    },
    [actorName, refreshData, showToast],
  );

  const createProject = useCallback(
    async (input: CreateProjectInput) => {
      const created = await projectService.create(input, actorName);
      refreshData();
      showToast('Project created', 'success', created.title);
      return created;
    },
    [actorName, refreshData, showToast],
  );

  const updateProject = useCallback(
    async (id: string, updates: Partial<Project>) => {
      const updated = await projectService.update(id, updates, actorName);
      refreshData();
      showToast('Project updated', 'success');
      return updated;
    },
    [actorName, refreshData, showToast],
  );

  const deleteProject = useCallback(
    async (id: string) => {
      await projectService.remove(id, actorName);
      refreshData();
      showToast('Project deleted', 'info');
    },
    [actorName, refreshData, showToast],
  );

  const createTask = useCallback(
    async (input: CreateTaskInput) => {
      const created = await taskService.create(input, actorName);
      refreshData();
      showToast('Task created', 'success', created.title);
      return created;
    },
    [actorName, refreshData, showToast],
  );

  const updateTask = useCallback(
    async (id: string, updates: Partial<Task>) => {
      const updated = await taskService.update(id, updates, actorName);
      refreshData();
      return updated;
    },
    [actorName, refreshData],
  );

  const deleteTask = useCallback(
    async (id: string) => {
      await taskService.remove(id, actorName);
      refreshData();
      showToast('Task deleted', 'info');
    },
    [actorName, refreshData, showToast],
  );

  const createInvoice = useCallback(
    async (input: CreateInvoiceInput) => {
      const created = await invoiceService.create(input, actorName);
      refreshData();
      showToast('Invoice issued', 'success', created.invoiceNumber);
      return created;
    },
    [actorName, refreshData, showToast],
  );

  const recordPayment = useCallback(
    async (invoiceId: string, payment: Omit<InvoicePayment, 'id'>) => {
      const updated = await invoiceService.recordPayment(invoiceId, payment, actorName);
      refreshData();
      showToast('Payment recorded', 'success', updated.invoiceNumber);
      return updated;
    },
    [actorName, refreshData, showToast],
  );

  const updateTeamMember = useCallback(
    async (id: string, updates: Partial<TeamMember>) => {
      const updated = await teamService.update(id, updates, actorName);
      refreshData();
      showToast('Team member updated', 'success');
      return updated;
    },
    [actorName, refreshData, showToast],
  );

  const updateSettings = useCallback(
    async (updates: Partial<AppSettings>) => {
      const updated = await settingsService.update(updates, actorName);
      refreshData();
      showToast('Settings saved', 'success');
      return updated;
    },
    [actorName, refreshData, showToast],
  );

  const resetDemoData = useCallback(() => {
    const fresh = storageService.resetDemoDatabase();
    setDb(fresh);
    showToast('Demo workspace reset', 'info', 'Restored initial PKR seed data');
  }, [showToast]);

  return (
    <DataContext.Provider
      value={{
        customers: db.customers,
        projects: db.projects,
        tasks: db.tasks,
        invoices: db.invoices,
        team: db.team,
        activities: db.activities,
        settings: db.settings,
        isLoading,
        refreshData,
        createCustomer,
        updateCustomer,
        archiveCustomer,
        createProject,
        updateProject,
        deleteProject,
        createTask,
        updateTask,
        deleteTask,
        createInvoice,
        recordPayment,
        updateTeamMember,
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
