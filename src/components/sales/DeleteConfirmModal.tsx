import React from 'react';
import { AlertCircle } from 'lucide-react';
import { Sale } from '../../types';

interface DeleteConfirmModalProps {
  sale: Sale;
  onConfirm: () => void;
  onCancel: () => void;
}

export const DeleteConfirmModal: React.FC<DeleteConfirmModalProps> = ({
  sale,
  onConfirm,
  onCancel,
}) => {
  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-full bg-red-100 flex items-center justify-center flex-shrink-0">
            <AlertCircle className="w-6 h-6 text-red-600" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">Confirmer la suppression</h3>
            <p className="text-sm text-gray-600">Facture {sale.numero_facture}</p>
          </div>
        </div>

        <div className="mb-6">
          <p className="text-gray-700 mb-3">
            Êtes-vous sûr de vouloir supprimer cette vente ? Cette action ne peut pas être annulée.
          </p>
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-3">
            <p className="text-sm text-amber-800">
              <strong>Cette action va :</strong>
            </p>
            <ul className="text-sm text-amber-700 mt-2 space-y-1 ml-4 list-disc">
              <li>Supprimer définitivement la vente</li>
              <li>Restaurer le stock des produits vendus</li>
              <li>Ajuster le solde dû du client si applicable</li>
            </ul>
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium"
          >
            Annuler
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg transition font-medium"
          >
            Supprimer
          </button>
        </div>
      </div>
    </div>
  );
};
