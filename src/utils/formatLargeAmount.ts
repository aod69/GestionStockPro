export const formatLargeAmount = (amount: number, currency: string = 'GNF'): { value: string; textSize: string } => {
  if (currency === 'produits' || currency === 'clients' || currency === 'activités' || currency === 'alertes') {
    return { value: `${amount}`, textSize: 'text-2xl' };
  }

  const formatted = new Intl.NumberFormat('fr-GN', {
    style: 'decimal',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0
  }).format(amount);

  const fullText = `${formatted} ${currency}`;
  const length = fullText.length;

  let textSize = 'text-2xl';
  if (length > 25) {
    textSize = 'text-base';
  } else if (length > 20) {
    textSize = 'text-lg';
  } else if (length > 15) {
    textSize = 'text-xl';
  }

  return { value: fullText, textSize };
};
