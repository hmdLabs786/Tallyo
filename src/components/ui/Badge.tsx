import type { ReactNode } from 'react';
import { cn } from '../../utils';

export type BadgeVariant =
  | 'neutral'
  | 'indigo'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info';

const badgeVariants: Record<BadgeVariant, string> = {
  neutral: 'bg-slate-100 text-slate-700 border-slate-200',
  indigo: 'bg-indigo-50 text-indigo-700 border-indigo-200',
  success: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  warning: 'bg-amber-50 text-amber-700 border-amber-200',
  danger: 'bg-rose-50 text-rose-700 border-rose-200',
  info: 'bg-sky-50 text-sky-700 border-sky-200',
};

export interface BadgeProps {
  variant?: BadgeVariant;
  children: ReactNode;
  className?: string;
}

export function Badge({ variant = 'neutral', children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center px-2 py-0.5 text-xs font-medium rounded-full border whitespace-nowrap',
        badgeVariants[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}

const STATUS_MAP: Record<string, BadgeVariant> = {
  active: 'success',
  Active: 'success',
  archived: 'neutral',
  'On Leave': 'warning',
  Planning: 'info',
  'In Progress': 'indigo',
  'On Hold': 'warning',
  Completed: 'success',
  Cancelled: 'neutral',
  Todo: 'neutral',
  Review: 'warning',
  Done: 'success',
  Paid: 'success',
  Unpaid: 'warning',
  Overdue: 'danger',
  'Partially Paid': 'info',
};

export function StatusBadge({ status }: { status: string }) {
  const variant = STATUS_MAP[status] ?? 'neutral';
  const label = status === 'active' ? 'Active' : status === 'archived' ? 'Archived' : status;
  return <Badge variant={variant}>{label}</Badge>;
}

const PRIORITY_MAP: Record<string, BadgeVariant> = {
  Low: 'neutral',
  Medium: 'info',
  High: 'warning',
  Urgent: 'danger',
};

export function PriorityBadge({ priority }: { priority: string }) {
  return <Badge variant={PRIORITY_MAP[priority] ?? 'neutral'}>{priority}</Badge>;
}
