import React from 'react';
import { LucideIcon } from 'lucide-react';

interface SlimStatCardProps {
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

export const SlimStatCard: React.FC<SlimStatCardProps> = ({
  label,
  value,
  icon: Icon,
  variant = 'default',
  currency,
  className = '',
}) => {
  const styles = variantStyles[variant];

  const formatValue = (val: string | number): { formatted: string; digits: number } => {
    if (typeof val === 'number') {
      const formatted = new Intl.NumberFormat('fr-FR', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0,
      }).format(val);
      const digitsOnly = String(val).replace(/\D/g, '');
      return { formatted, digits: digitsOnly.length };
    }
    return { formatted: val, digits: String(val).length };
  };

  const { formatted, digits } = formatValue(value);

  return (
    <div
      className={`slim-stat-card ${className}`}
      style={{ fontFamily: 'Inter, system-ui, -apple-system, sans-serif' }}
    >
      <div className="flex items-start justify-between mb-3">
        <span className="slim-stat-card-label">{label}</span>
        {Icon && (
          <div className={`${styles.iconBg} rounded-lg p-1.5 flex-shrink-0`}>
            <Icon className={`w-3.5 h-3.5 ${styles.iconColor}`} strokeWidth={2} />
          </div>
        )}
      </div>

      <div className="slim-stat-card-value">
        <span
          className={`slim-amount ${styles.valueColor}`}
          data-digits={digits}
          style={{ minWidth: 0 }}
        >
          {formatted}
        </span>
        {currency && <span className="slim-currency text-slate-400">{currency}</span>}
      </div>
    </div>
  );
};
