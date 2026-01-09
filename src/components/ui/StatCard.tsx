import React from 'react';
import { LucideIcon } from 'lucide-react';
import { motion } from 'framer-motion';

interface StatCardProps {
  icon: LucideIcon;
  iconColor: 'blue' | 'green' | 'purple' | 'orange' | 'red';
  label: string;
  value: string | number;
  description: string;
  badge?: {
    value: string;
    type: 'success' | 'error' | 'warning';
  };
  trend?: {
    value: number;
    isPositive: boolean;
  };
  onClick?: () => void;
}

const colorMap = {
  blue: {
    bg: 'bg-blue-50',
    text: 'text-blue-600',
  },
  green: {
    bg: 'bg-green-50',
    text: 'text-green-600',
  },
  purple: {
    bg: 'bg-purple-50',
    text: 'text-purple-600',
  },
  orange: {
    bg: 'bg-orange-50',
    text: 'text-orange-600',
  },
  red: {
    bg: 'bg-red-50',
    text: 'text-red-600',
  },
};

export const StatCard: React.FC<StatCardProps> = ({
  icon: Icon,
  iconColor,
  label,
  value,
  description,
  badge,
  trend,
  onClick,
}) => {
  const colors = colorMap[iconColor];

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2 }}
      onClick={onClick}
      className={`bg-white rounded-xl border border-gray-100 p-2.5 shadow-sm hover:shadow-md transition-all duration-200 w-full overflow-hidden ${
        onClick ? 'cursor-pointer active:scale-[0.98]' : ''
      }`}
    >
      <div className="flex items-start justify-between mb-1">
        <div className="flex items-center gap-1 min-w-0 flex-1">
          <div className={`w-6 h-6 rounded-lg ${colors.bg} flex items-center justify-center flex-shrink-0`}>
            <Icon className={`w-3 h-3 ${colors.text}`} strokeWidth={2} />
          </div>
          <span className="text-[8px] font-semibold uppercase tracking-wider text-gray-500 truncate">
            {label}
          </span>
        </div>
        {badge && (
          <div
            className={`min-w-[18px] h-4 px-1 flex items-center justify-center text-white text-[9px] font-bold rounded-full ${
              badge.type === 'error'
                ? 'bg-red-500'
                : badge.type === 'warning'
                ? 'bg-orange-500'
                : 'bg-green-500'
            }`}
          >
            {badge.value}
          </div>
        )}
        {trend && (
          <div
            className={`flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[9px] font-bold ${
              trend.isPositive ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
            }`}
          >
            {trend.isPositive ? '↑' : '↓'} {Math.abs(trend.value).toFixed(1)}%
          </div>
        )}
      </div>
      <div className="space-y-0">
        <p className="text-xs font-bold text-gray-900 leading-tight">
          {value}
        </p>
        <p className="text-[9px] text-gray-600 font-normal truncate leading-tight">{description}</p>
      </div>
    </motion.div>
  );
};
