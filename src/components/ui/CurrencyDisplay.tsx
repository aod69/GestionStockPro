import React from 'react';
import { formatCurrencyScalable } from '../../utils/formatCurrencyScalable';

interface CurrencyDisplayProps {
  amount: number;
  currency?: string;
  className?: string;
  colorClass?: string;
}

export const CurrencyDisplay: React.FC<CurrencyDisplayProps> = ({
  amount,
  currency = 'GNF',
  className = '',
  colorClass = 'text-slate-900',
}) => {
  const formatted = formatCurrencyScalable(amount, currency);

  return (
    <div className={`${formatted.containerClasses} ${className}`}>
      <span
        className={`${formatted.numberClasses} ${colorClass} overflow-hidden text-ellipsis leading-none`}
        title={`${formatted.number} ${formatted.currency}`}
      >
        {formatted.number}
      </span>
      {formatted.currency && (
        <span className={formatted.currencyClasses}>
          {formatted.currency}
        </span>
      )}
    </div>
  );
};
