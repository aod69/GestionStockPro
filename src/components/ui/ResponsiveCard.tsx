import React from 'react';

interface ResponsiveCardProps {
  children: React.ReactNode;
  className?: string;
}

export const ResponsiveCard: React.FC<ResponsiveCardProps> = ({ children, className = '' }) => {
  return (
    <div className={`bg-white border border-slate-100 rounded-lg p-3 hover:shadow-sm transition min-w-0 ${className}`}>
      {children}
    </div>
  );
};

interface CardRowProps {
  label: string;
  value: React.ReactNode;
  className?: string;
}

export const CardRow: React.FC<CardRowProps> = ({ label, value, className = '' }) => {
  return (
    <div className={`flex items-center justify-between gap-3 min-w-0 ${className}`}>
      <span className="text-[10px] font-medium text-slate-500 uppercase tracking-wide flex-shrink-0">
        {label}
      </span>
      <div className="flex-1 min-w-0 text-right">
        {value}
      </div>
    </div>
  );
};

interface FinancialAmountProps {
  amount: number;
  currency?: string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const FinancialAmount: React.FC<FinancialAmountProps> = ({
  amount,
  currency = 'GNF',
  className = '',
  size = 'md'
}) => {
  const sizeClasses = {
    sm: 'text-[11px]',
    md: 'text-[13px]',
    lg: 'text-base'
  };

  const formatAmount = (num: number) => {
    return new Intl.NumberFormat('fr-FR').format(num);
  };

  return (
    <span className={`financial-amount ${sizeClasses[size]} ${className}`}>
      <span className="financial-amount-number">
        {formatAmount(amount)}
      </span>
      <span className="financial-amount-currency">
        {currency}
      </span>
    </span>
  );
};
