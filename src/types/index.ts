export type UserRole = 'admin' | 'manager' | 'member' | 'viewer';

export interface Customer {
  id: string;
  name: string;
  company: string;
  email: string;
  phone: string;
  status: 'active' | 'inactive' | 'lead';
  totalRevenuePkr: number;
  createdAt: string;
}

export interface Project {
  id: string;
  name: string;
  customerId: string;
  status: 'planning' | 'active' | 'on_hold' | 'completed';
  budgetPkr: number;
  startDate: string;
  dueDate: string;
  leadId: string;
}

export interface Task {
  id: string;
  projectId: string;
  title: string;
  description?: string;
  status: 'todo' | 'in_progress' | 'review' | 'done';
  priority: 'low' | 'medium' | 'high' | 'urgent';
  assigneeId?: string;
  dueDate?: string;
}

export interface InvoiceLineItem {
  description: string;
  quantity: number;
  unitPricePkr: number;
}

export interface Invoice {
  id: string;
  invoiceNumber: string;
  customerId: string;
  projectId?: string;
  status: 'draft' | 'sent' | 'paid' | 'overdue';
  issueDate: string;
  dueDate: string;
  items: InvoiceLineItem[];
  totalPkr: number;
}

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  title: string;
  avatarUrl?: string;
  status: 'active' | 'invited';
}

export interface ActivityLog {
  id: string;
  actorId: string;
  action: string;
  entityType: 'customer' | 'project' | 'task' | 'invoice' | 'team' | 'settings';
  entityId: string;
  timestamp: string;
  details?: string;
}

export interface AppSettings {
  organizationName: string;
  currency: 'PKR';
  taxRatePercent: number;
  invoicePrefix: string;
  demoMode: boolean;
}
