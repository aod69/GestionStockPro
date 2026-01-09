import React from 'react';
import { LucideIcon } from 'lucide-react';

interface ModernStatCardProps {
  label: string;
  value: string | number;
  icon?: LucideIcon;
  variant?: 'default' | 'success' | 'warning' | 'danger' | 'info';
  currency?: string;
  className?: string;
}

const variantStyles = {
  default: {
    iconBg: 'bg-slate-50',
    iconColor: 'text-slate-600',
    valueColor: 'text-slate-900',
  },
  success: {
    iconBg: 'bg-emerald-50',
    iconColor: 'text-emerald-600',
    valueColor: 'text-emerald-700',
  },
  warning: {
    iconBg: 'bg-amber-50',
    iconColor: 'text-amber-600',
    valueColor: 'text-amber-700',
  },
  danger: {
    iconBg: 'bg-rose-50',
    iconColor: 'text-rose-600',
    valueColor: 'text-rose-700',
  },
  info: {
    iconBg: 'bg-blue-50',
    iconColor: 'text-blue-600',
    valueColor: 'text-blue-700',
  },
};

export const ModernStatCard: React.FC<ModernStatCardProps> = ({
  label,
  value,
  icon: Icon,
  variant = 'default',
  currency,
  className = '',
}) => {
  const styles = variantStyles[variant];

  const formatValue = (val: string | number): string => {
    if (typeof val === 'number') {
      return new Intl.NumberFormat('fr-FR', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(val);
    }
    return val;
  };

  return (
    <div
      className={`bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all p-4 tablet-sm:p-5 min-w-0 ${className}`}
    >
      <div className="flex items-start justify-between mb-3">
        <p className="text-[10px] font-medium text-slate-500 uppercase tracking-wider leading-tight">
          {label}
        </p>
        {Icon && (
          <div className={`${styles.iconBg} rounded-lg p-1.5 flex-shrink-0`}>
            <Icon className={`w-3.5 h-3.5 ${styles.iconColor}`} strokeWidth={2} />
          </div>
        )}
      </div>

      <div className="flex items-baseline gap-1.5 min-w-0">
        <p className={`text-xl tablet-sm:text-2xl font-semibold ${styles.valueColor} tabular-nums leading-none whitespace-nowrap overflow-hidden text-ellipsis`}>
          {formatValue(value)}
        </p>
        {currency && (
          <span className="text-xs font-normal text-slate-400 flex-shrink-0">
            {currency}
          </span>
        )}
      </div>
    </div>
  );
};
