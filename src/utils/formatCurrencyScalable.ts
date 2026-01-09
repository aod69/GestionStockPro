export interface ScalableCurrencyFormat {
  number: string;
  currency: string;
  numberClasses: string;
  currencyClasses: string;
  containerClasses: string;
}

export const formatCurrencyScalable = (
  amount: number,
  currency: string = 'GNF'
): ScalableCurrencyFormat => {
  if (currency === 'produits' || currency === 'clients' || currency === 'activités' || currency === 'alertes') {
    return {
      number: `${amount}`,
      currency: '',
      numberClasses: 'text-xl tablet-sm:text-2xl font-semibold tabular-nums',
      currencyClasses: '',
      containerClasses: 'whitespace-nowrap',
    };
  }

  const formatted = new Intl.NumberFormat('fr-FR', {
    style: 'decimal',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
    useGrouping: true,
  }).format(amount);

  const digitCount = amount.toString().replace(/\D/g, '').length;

  let numberClasses = '';
  let currencyClasses = 'text-xs font-normal text-slate-400 flex-shrink-0';

  if (digitCount >= 10) {
    numberClasses = 'text-sm tablet-sm:text-base font-medium tabular-nums tracking-tight';
  } else if (digitCount >= 8) {
    numberClasses = 'text-base tablet-sm:text-lg font-medium tabular-nums tracking-tight';
  } else if (digitCount >= 7) {
    numberClasses = 'text-lg tablet-sm:text-xl font-medium tabular-nums';
  } else {
    numberClasses = 'text-xl tablet-sm:text-2xl font-semibold tabular-nums';
  }

  return {
    number: formatted,
    currency,
    numberClasses,
    currencyClasses,
    containerClasses: 'flex items-baseline gap-1.5 min-w-0 whitespace-nowrap',
  };
};

export const getCurrencyDisplayClasses = (digitCount: number): {
  numberSize: string;
  numberWeight: string;
  currencySize: string;
} => {
  if (digitCount >= 10) {
    return {
      numberSize: 'text-sm tablet-sm:text-base',
      numberWeight: 'font-medium',
      currencySize: 'text-[10px]',
    };
  } else if (digitCount >= 8) {
    return {
      numberSize: 'text-base tablet-sm:text-lg',
      numberWeight: 'font-medium',
      currencySize: 'text-xs',
    };
  } else if (digitCount >= 7) {
    return {
      numberSize: 'text-lg tablet-sm:text-xl',
      numberWeight: 'font-medium',
      currencySize: 'text-xs',
    };
  } else {
    return {
      numberSize: 'text-xl tablet-sm:text-2xl',
      numberWeight: 'font-semibold',
      currencySize: 'text-xs',
    };
  }
};
