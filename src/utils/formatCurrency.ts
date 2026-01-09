export const formatCurrency = (amount: number, currency: string = 'GNF'): string => {
  if (currency === 'produits' || currency === 'clients' || currency === 'activités' || currency === 'alertes') {
    return `${amount}`;
  }

  const formatted = new Intl.NumberFormat('fr-GN', {
    style: 'decimal',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);

  return `${formatted} ${currency}`;
};
