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
  neutral: 'bg-slate-100/90 text-slate-700 ring-1 ring-inset ring-slate-200/80',
  indigo: 'bg-indigo-50/90 text-indigo-700 ring-1 ring-inset ring-indigo-200/80',
  success: 'bg-emerald-50/90 text-emerald-700 ring-1 ring-inset ring-emerald-200/80',
  warning: 'bg-amber-50/90 text-amber-700 ring-1 ring-inset ring-amber-200/80',
  danger: 'bg-rose-50/90 text-rose-700 ring-1 ring-inset ring-rose-200/80',
  info: 'bg-cyan-50/90 text-cyan-700 ring-1 ring-inset ring-cyan-200/80',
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
        'inline-flex items-center px-2.5 py-0.5 text-[11px] font-semibold rounded-full whitespace-nowrap',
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
