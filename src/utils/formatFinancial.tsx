import React from 'react';

export const formatNumber = (amount: number): string => {
  return new Intl.NumberFormat('fr-FR').format(amount);
};

export const formatFinancialDisplay = (
  amount: number,
  currency: string = 'GNF',
  options: {
    size?: 'sm' | 'md' | 'lg';
    color?: string;
  } = {}
): JSX.Element => {
  const { size = 'md', color = 'text-gray-900' } = options;

  const sizeClasses = {
    sm: 'text-[11px]',
    md: 'text-[13px]',
    lg: 'text-base'
  };

  return (
    <span className={`financial-amount ${sizeClasses[size]} ${color}`}>
      <span className="financial-amount-number">
        {formatNumber(amount)}
      </span>
      <span className="financial-amount-currency">
        {currency}
      </span>
    </span>
  );
};

export const formatCurrencyPlain = (amount: number, currency: string = 'GNF'): string => {
  return `${formatNumber(amount)} ${currency}`;
};
