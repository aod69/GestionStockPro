import React, { useState } from 'react';
import { AlertCircle, XCircle } from 'lucide-react';
import { Sale } from '../../types';

interface CancelSaleModalProps {
  sale: Sale;
  onConfirm: (reason?: string) => void;
  onCancel: () => void;
}

export const CancelSaleModal: React.FC<CancelSaleModalProps> = ({
  sale,
  onConfirm,
  onCancel,
}) => {
  const [reason, setReason] = useState('');

  const handleConfirm = () => {
    onConfirm(reason.trim() || undefined);
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-md w-full p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center flex-shrink-0">
            <XCircle className="w-6 h-6 text-orange-600" />
          </div>
          <div>
            <h3 className="text-lg font-bold text-gray-900">Annuler la vente</h3>
            <p className="text-sm text-gray-600">Facture {sale.numero_facture}</p>
          </div>
        </div>

        <div className="mb-6">
          <p className="text-gray-700 mb-3">
            Êtes-vous sûr de vouloir annuler cette vente ? La vente sera marquée comme annulée mais restera visible dans l'historique.
          </p>

          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
            <p className="text-sm text-blue-800">
              <strong>Cette action va :</strong>
            </p>
            <ul className="text-sm text-blue-700 mt-2 space-y-1 ml-4 list-disc">
              <li>Marquer la vente comme annulée</li>
              <li>Conserver l'enregistrement pour l'audit</li>
              <li>La vente apparaîtra grisée dans la liste</li>
            </ul>
          </div>

          <div>
            <label htmlFor="cancellation-reason" className="block text-sm font-medium text-gray-700 mb-2">
              Raison de l'annulation (optionnel)
            </label>
            <textarea
              id="cancellation-reason"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              placeholder="Ex: Erreur de saisie, demande du client, etc."
            />
          </div>
        </div>

        <div className="flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition font-medium"
          >
            Retour
          </button>
          <button
            onClick={handleConfirm}
            className="flex-1 px-4 py-2 bg-orange-500 hover:bg-orange-600 text-white rounded-lg transition font-medium"
          >
            Confirmer l'annulation
          </button>
        </div>
      </div>
    </div>
  );
};
