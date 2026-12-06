export type UserRole = 'admin' | 'manager' | 'member';

export interface DemoUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  avatarInitials: string;
  department: 'Engineering' | 'Design' | 'Operations' | 'Marketing';
  title: string;
}

export interface CustomerNote {
  id: string;
  content: string;
  authorName: string;
  createdAt: string;
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  company: string;
  industry: string;
  city: string;
  status: 'active' | 'archived';
  notes: CustomerNote[];
  createdAt: string;
  updatedAt: string;
}

export type ProjectStatus =
  | 'Planning'
  | 'In Progress'
  | 'On Hold'
  | 'Completed'
  | 'Cancelled';

export type ProjectPriority = 'Low' | 'Medium' | 'High' | 'Urgent';

export interface Project {
  id: string;
  customerId: string;
  title: string;
  description: string;
  status: ProjectStatus;
  priority: ProjectPriority;
  budget: number; // PKR
  progress: number; // 0-100
  startDate: string;
  dueDate: string;
  assignedMemberIds: string[];
  createdAt: string;
  updatedAt: string;
}

export type TaskStatus = 'Todo' | 'In Progress' | 'Review' | 'Done';
export type TaskPriority = 'Low' | 'Medium' | 'High';

export interface Task {
  id: string;
  projectId: string;
  assigneeId: string;
  title: string;
  description: string;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface InvoiceLineItem {
  id: string;
  description: string;
  quantity: number;
  unitPrice: number;
}

export type PaymentMethod =
  | 'Bank Transfer'
  | 'Raast / IBFT'
  | 'Cheque'
  | 'Cash';

export interface InvoicePayment {
  id: string;
  date: string;
  amount: number;
  method: PaymentMethod;
  reference: string;
}

export type InvoiceStatus = 'Paid' | 'Unpaid' | 'Overdue' | 'Partially Paid';

export interface Invoice {
  id: string;
  invoiceNumber: string;
  customerId: string;
  projectId: string;
  issueDate: string;
  dueDate: string;
  lineItems: InvoiceLineItem[];
  subtotal: number;
  taxRate: number;
  taxAmount: number;
  discount: number;
  total: number;
  amountPaid: number;
  status: InvoiceStatus;
  payments: InvoicePayment[];
  notes: string;
  createdAt: string;
}

export type Department = 'Engineering' | 'Design' | 'Operations' | 'Marketing';

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  jobTitle: string;
  department: Department;
  avatarInitials: string;
  status: 'Active' | 'On Leave';
  joinedAt: string;
}

export type ActivityEntityType =
  | 'customer'
  | 'project'
  | 'task'
  | 'invoice'
  | 'team'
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

export interface AppSettings {
  businessName: string;
  tagline: string;
  businessEmail: string;
  businessPhone: string;
  businessAddress: string;
  taxId: string;
  currency: string;
  dateFormat: 'DD/MM/YYYY' | 'MM/DD/YYYY' | 'YYYY-MM-DD';
  defaultTaxRate: number;
  notifications: {
    overdueInvoices: boolean;
    taskDeadlines: boolean;
    projectUpdates: boolean;
  };
  userProfile: {
    name: string;
    email: string;
    title: string;
  };
  compactTables: boolean;
}

export interface TallyoDatabase {
  customers: Customer[];
  projects: Project[];
  tasks: Task[];
  invoices: Invoice[];
  team: TeamMember[];
  activities: ActivityLog[];
  settings: AppSettings;
}
