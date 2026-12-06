import type { AppSettings, Customer, Project, TeamMember } from '../types';

export const DEFAULT_SETTINGS: AppSettings = {
  organizationName: 'Sitely Digital Studio',
  currency: 'PKR',
  taxRatePercent: 16,
  invoicePrefix: 'TLY',
  demoMode: true,
};

export const SEED_TEAM: TeamMember[] = [
  {
    id: 'tm-1',
    name: 'Ayaan Tariq',
    email: 'ayaan@sitely.pk',
    role: 'admin',
    title: 'Managing Director',
    status: 'active',
  },
];

export const SEED_CUSTOMERS: Customer[] = [
  {
    id: 'cust-1',
    name: 'Zainab Raza',
    company: 'Indus Retail Group',
    email: 'zainab@indusretail.pk',
    phone: '+92 300 5550101',
    status: 'active',
    totalRevenuePkr: 1450000,
    createdAt: '2026-01-15T09:00:00Z',
  },
];

export const SEED_PROJECTS: Project[] = [
  {
    id: 'proj-1',
    name: 'E-Commerce Platform Revamp',
    customerId: 'cust-1',
    status: 'active',
    budgetPkr: 1200000,
    startDate: '2026-02-01',
    dueDate: '2026-05-30',
    leadId: 'tm-1',
  },
];
