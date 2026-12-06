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
        'bg-white/80 backdrop-blur-xl border border-white/70 rounded-3xl shadow-[0_8px_30px_rgb(15,23,42,0.05)]',
        className,
      )}
    >
      {(title || action) && (
        <div className="flex items-start justify-between gap-4 px-6 py-4 border-b border-slate-200/70">
          <div>
            {title && (
              <h3 className="font-display text-sm font-bold text-[#0F172A]">
                {title}
              </h3>
            )}
            {subtitle && (
              <p className="text-xs text-[#475569] mt-0.5">{subtitle}</p>
            )}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      <div className={cn(!noPadding && 'p-6')}>{children}</div>
    </div>
  );
}

export interface StatCardProps {
  label: string;
  value: string;
  subtext?: string;
  icon?: ReactNode;
  trend?: 'up' | 'down' | 'neutral';
  accentGradient?: string;
  className?: string;
}

export function StatCard({
  label,
  value,
  subtext,
  icon,
  trend = 'neutral',
  accentGradient = 'from-indigo-500 to-violet-600',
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
        'bg-white/80 backdrop-blur-xl border border-white/70 rounded-2xl p-5 shadow-[0_8px_30px_rgb(15,23,42,0.05)] hover:-translate-y-1 hover:shadow-[0_20px_40px_-15px_rgba(79,70,229,0.15)] transition-all duration-300 flex items-start justify-between gap-3',
        className,
      )}
    >
      <div className="min-w-0">
        <p className="text-[11px] font-semibold text-[#475569] uppercase tracking-wider">
          {label}
        </p>
        <p className="font-display font-mono-num text-2xl font-bold text-[#0F172A] mt-1.5 tracking-tight truncate">
          {value}
        </p>
        {subtext && (
          <p className={cn('text-xs font-medium mt-1', trendColor)}>{subtext}</p>
        )}
      </div>
      {icon && (
        <div
          className={cn(
            'h-10 w-10 rounded-xl bg-gradient-to-br text-white flex items-center justify-center shrink-0 shadow-md',
            accentGradient,
          )}
        >
          {icon}
        </div>
      )}
    </div>
  );
}
