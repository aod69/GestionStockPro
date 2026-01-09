import React from 'react';
import { LucideIcon, TrendingUp, TrendingDown } from 'lucide-react';
import { motion } from 'framer-motion';

interface SalesKPIRowProps {
  icon: LucideIcon;
  label: string;
  value: string;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  delay?: number;
}

export const SalesKPIRow: React.FC<SalesKPIRowProps> = ({
  icon: Icon,
  label,
  value,
  trend,
  delay = 0
}) => {
  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ duration: 0.3, delay }}
      className="flex items-center justify-between py-2.5 px-3 bg-white border border-gray-100 rounded-xl hover:border-gray-200 hover:shadow-sm transition-all"
    >
      <div className="flex items-center gap-2 min-w-0 flex-1">
        <div className="w-8 h-8 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0">
          <Icon className="w-3.5 h-3.5 text-blue-600" strokeWidth={2} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-[9px] font-semibold text-gray-500 uppercase tracking-wider mb-0.5 leading-tight">
            {label}
          </p>
          <p className="text-sm font-bold text-gray-900 leading-tight">
            {value}
          </p>
        </div>
      </div>
      {trend && (
        <div className="flex items-center gap-0.5 ml-2 flex-shrink-0">
          {trend.isPositive ? (
            <TrendingUp className="w-3 h-3 text-green-600" strokeWidth={2.5} />
          ) : (
            <TrendingDown className="w-3 h-3 text-red-600" strokeWidth={2.5} />
          )}
          <span
            className={`text-[10px] font-bold ${
              trend.isPositive ? 'text-green-600' : 'text-red-600'
            }`}
          >
            {Math.abs(trend.value).toFixed(1)}%
          </span>
        </div>
      )}
    </motion.div>
  );
};
