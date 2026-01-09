import React from 'react';

interface SaleStatusBadgeProps {
  statut: 'payee' | 'partielle' | 'impayee' | 'canceled';
}

export const SaleStatusBadge: React.FC<SaleStatusBadgeProps> = ({ statut }) => {
  const getStatusConfig = () => {
    switch (statut) {
      case 'payee':
        return { className: 'bg-green-100 text-green-700', label: 'Payée' };
      case 'partielle':
        return { className: 'bg-orange-100 text-orange-700', label: 'Partielle' };
      case 'impayee':
        return { className: 'bg-red-100 text-red-700', label: 'Impayée' };
      case 'canceled':
        return { className: 'bg-gray-100 text-gray-600', label: 'Annulée' };
      default:
        return { className: 'bg-gray-100 text-gray-700', label: 'Inconnu' };
    }
  };

  const config = getStatusConfig();

  return (
    <span className={`px-3 py-1 rounded-full text-xs font-medium ${config.className}`}>
      {config.label}
    </span>
  );
};
