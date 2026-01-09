import React from 'react';
import { LucideIcon } from 'lucide-react';
import { Card } from '../ui/Card';
import { IconContainer } from '../ui/IconContainer';
import { formatCurrency } from '../../utils/formatCurrency';

interface StatCardProps {
  icon: LucideIcon;
  iconVariant: 'blue' | 'green' | 'violet' | 'orange';
  label: string;
  amount: number;
  currency?: string;
  description: string;
  trend?: {
    value: number;
    direction: 'up' | 'down';
  };
  onClick?: () => void;
}

export const StatCard: React.FC<StatCardProps> = ({
  icon,
  iconVariant,
  label,
  amount,
  currency = 'GNF',
  description,
  trend,
  onClick
}) => {
  return (
    <Card onClick={onClick} padding="sm" className="overflow-hidden w-full touch-manipulation">
      <div className="flex items-center gap-1 tablet-sm:gap-1.5 mb-1 tablet-sm:mb-1.5">
        <IconContainer variant={iconVariant} icon={icon} size="sm" />
        <span className="text-[10px] tablet-sm:text-xs font-medium text-gray-500 uppercase tracking-wide truncate">
          {label}
        </span>
      </div>

      <div className="w-full">
        <p className="text-sm tablet-sm:text-base tablet:text-lg font-bold text-gray-900 mb-0.5 break-all leading-tight">
          {formatCurrency(amount, currency)}
        </p>
        <div className="flex items-center gap-1 tablet-sm:gap-1.5 flex-wrap">
          <p className="text-[10px] tablet-sm:text-xs font-medium text-gray-600 truncate">
            {description}
          </p>
          {trend && (
            <span
              className={`inline-flex items-center text-[10px] tablet-sm:text-xs font-semibold flex-shrink-0 ${
                trend.direction === 'up' ? 'text-green-600' : 'text-red-600'
              }`}
            >
              {trend.direction === 'up' ? '↑' : '↓'} {trend.value}%
            </span>
          )}
        </div>
      </div>
    </Card>
  );
};
