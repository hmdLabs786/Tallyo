import type { ReactNode } from 'react';
import { cn } from '../../utils';

export interface CardProps {
  title?: string;
  subtitle?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
  noPadding?: boolean;
}

export function Card({
  title,
  subtitle,
  action,
  children,
  className,
  noPadding = false,
}: CardProps) {
  return (
    <div
      className={cn(
        'bg-white border border-[#E2E8F0] rounded-xl shadow-2xs',
        className,
      )}
    >
      {(title || action) && (
        <div className="flex items-start justify-between gap-4 px-5 py-4 border-b border-[#E2E8F0]">
          <div>
            {title && (
              <h3 className="text-sm font-semibold text-[#0F172A]">{title}</h3>
            )}
            {subtitle && (
              <p className="text-xs text-[#475569] mt-0.5">{subtitle}</p>
            )}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      <div className={cn(!noPadding && 'p-5')}>{children}</div>
    </div>
  );
}

export interface StatCardProps {
  label: string;
  value: string;
  subtext?: string;
  icon?: ReactNode;
  trend?: 'up' | 'down' | 'neutral';
  className?: string;
}

export function StatCard({
  label,
  value,
  subtext,
  icon,
  trend = 'neutral',
  className,
}: StatCardProps) {
  const trendColor =
    trend === 'up'
      ? 'text-emerald-600'
      : trend === 'down'
        ? 'text-rose-600'
        : 'text-[#475569]';

  return (
    <div
      className={cn(
        'bg-white border border-[#E2E8F0] rounded-xl p-5 shadow-2xs flex items-start justify-between gap-4',
        className,
      )}
    >
      <div className="min-w-0">
        <p className="text-xs font-medium text-[#475569] uppercase tracking-wider">
          {label}
        </p>
        <p className="text-2xl font-semibold text-[#0F172A] mt-1.5 tracking-tight truncate">
          {value}
        </p>
        {subtext && <p className={cn('text-xs mt-1', trendColor)}>{subtext}</p>}
      </div>
      {icon && (
        <div className="h-10 w-10 rounded-lg bg-indigo-50 text-[#4F46E5] flex items-center justify-center shrink-0">
          {icon}
        </div>
      )}
    </div>
  );
}
