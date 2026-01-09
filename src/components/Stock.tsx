import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { AlertCircle, TrendingUp, TrendingDown, RefreshCw, History, User } from 'lucide-react';
import { Product, StockMovement, formatDate, getStockStatus, getStockBadgeColor, getStockColor } from '../types';

export const Stock: React.FC = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [movements, setMovements] = useState<StockMovement[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);

    const [productsRes, movementsRes] = await Promise.all([
      supabase.from('products').select('*, categories(nom)').order('stock_actuel', { ascending: true }),
      supabase.from('stock_movements').select('*, products(nom), profiles(full_name)').order('created_at', { ascending: false }).limit(50)
    ]);

    if (productsRes.data) setProducts(productsRes.data);
    if (movementsRes.data) setMovements(movementsRes.data);
    setLoading(false);
  };

  const getStatusCounts = () => {
    const counts = {
      rupture: 0,
      critique: 0,
      faible: 0,
      bon: 0,
    };

    products.forEach(p => {
      const status = getStockStatus(p);
      counts[status]++;
    });

    return counts;
  };

  const statusCounts = getStatusCounts();
  const alertCount = statusCounts.rupture + statusCounts.critique;

  const filteredProducts = filterStatus
    ? products.filter(p => getStockStatus(p) === filterStatus)
    : products;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-5 tablet-sm:space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4">
        <div>
          <h2 className="text-lg sm:text-xl tablet-sm:text-2xl font-bold text-gray-900">Suivi des stocks</h2>
          <p className="text-sm tablet-sm:text-base text-gray-600">Surveillez l'état de vos stocks en temps réel</p>
        </div>
        <button
          onClick={() => setShowHistory(!showHistory)}
          className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 tablet-sm:px-5 tablet-sm:py-2.5 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition min-h-[44px] tablet-sm:min-h-[48px] text-sm tablet-sm:text-base touch-manipulation"
        >
          <History className="w-4 h-4 tablet-sm:w-5 tablet-sm:h-5" />
          {showHistory ? 'Masquer historique' : 'Voir historique'}
        </button>
      </div>

      {alertCount > 0 && (
        <div className="bg-red-50 border border-red-200 rounded-xl p-3 tablet-sm:p-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="w-5 h-5 tablet-sm:w-6 tablet-sm:h-6 text-red-600 flex-shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm tablet-sm:text-base font-semibold text-red-900 mb-1">Alertes stock</h3>
              <p className="text-red-700 text-xs tablet-sm:text-sm">
                {alertCount} produit(s) nécessitent votre attention ({statusCounts.rupture} en rupture, {statusCounts.critique} critiques)
              </p>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-2 tablet-sm:grid-cols-4 gap-3">
        {[
          { status: 'rupture', label: 'Rupture', iconBg: 'bg-rose-50', iconColor: 'text-rose-600', valueColor: 'text-rose-700', borderActive: 'border-rose-400', count: statusCounts.rupture },
          { status: 'critique', label: 'Critique', iconBg: 'bg-amber-50', iconColor: 'text-amber-600', valueColor: 'text-amber-700', borderActive: 'border-amber-400', count: statusCounts.critique },
          { status: 'faible', label: 'Faible', iconBg: 'bg-yellow-50', iconColor: 'text-yellow-600', valueColor: 'text-yellow-700', borderActive: 'border-yellow-400', count: statusCounts.faible },
          { status: 'bon', label: 'Bon', iconBg: 'bg-emerald-50', iconColor: 'text-emerald-600', valueColor: 'text-emerald-700', borderActive: 'border-emerald-400', count: statusCounts.bon },
        ].map((item) => (
          <button
            key={item.status}
            onClick={() => setFilterStatus(filterStatus === item.status ? '' : item.status)}
            className={`bg-white rounded-2xl border-2 shadow-sm hover:shadow-md transition-all p-3 tablet-sm:p-4 touch-manipulation min-h-[80px] tablet-sm:min-h-[90px] text-left ${
              filterStatus === item.status ? `${item.borderActive} shadow-md` : 'border-slate-100 hover:border-slate-200'
            }`}
          >
            <div className="flex items-start justify-between mb-2">
              <p className="text-[10px] font-medium text-slate-500 uppercase tracking-wider leading-tight">
                {item.label}
              </p>
              <div className={`${item.iconBg} rounded-lg p-1 flex-shrink-0`}>
                <div className={`w-2 h-2 rounded-full ${item.iconColor.replace('text-', 'bg-')}`}></div>
              </div>
            </div>
            <div className="flex items-baseline gap-1 min-w-0">
              <p className={`text-xl tablet-sm:text-2xl font-semibold ${item.valueColor} tabular-nums leading-none`}>
                {item.count}
              </p>
            </div>
          </button>
        ))}
      </div>

      <div className="hidden tablet-sm:block bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="p-3 tablet-sm:p-4 border-b border-gray-200 flex items-center justify-between">
          <h3 className="text-sm tablet-sm:text-base font-semibold text-gray-900">
            {filterStatus ? `Produits - ${filterStatus}` : 'Tous les produits'}
          </h3>
          {filterStatus && (
            <button
              onClick={() => setFilterStatus('')}
              className="text-xs tablet-sm:text-sm text-blue-600 hover:text-blue-700 touch-manipulation min-h-[44px]"
            >
              Réinitialiser filtre
            </button>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-3.5 text-left text-xs tablet-sm:text-sm font-medium text-gray-500 uppercase">Produit</th>
                <th className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-3.5 text-left text-xs tablet-sm:text-sm font-medium text-gray-500 uppercase">Catégorie</th>
                <th className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-3.5 text-left text-xs tablet-sm:text-sm font-medium text-gray-500 uppercase">Stock Actuel</th>
                <th className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-3.5 text-left text-xs tablet-sm:text-sm font-medium text-gray-500 uppercase">Min / Max</th>
                <th className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-3.5 text-left text-xs tablet-sm:text-sm font-medium text-gray-500 uppercase">Statut</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredProducts.map((product) => {
                const status = getStockStatus(product);
                const percentage = (product.stock_actuel / product.stock_maximum) * 100;

                return (
                  <tr key={product.id} className="hover:bg-gray-50 touch-manipulation">
                    <td className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-4">
                      <div className="min-w-0">
                        <p className="text-sm tablet-sm:text-base font-medium text-gray-900 truncate">{product.nom}</p>
                        <p className="text-xs tablet-sm:text-sm text-gray-500">{product.code}</p>
                      </div>
                    </td>
                    <td className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-4 text-sm tablet-sm:text-base text-gray-600">
                      <span className="truncate">{product.categories?.nom || '-'}</span>
                    </td>
                    <td className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-4">
                      <div className="flex items-center gap-2">
                        <span className="text-base tablet-sm:text-lg font-bold text-gray-900">{product.stock_actuel}</span>
                        <span className={`w-2 h-2 rounded-full ${getStockBadgeColor(status)}`}></span>
                      </div>
                      <div className="w-20 tablet-sm:w-24 bg-gray-200 rounded-full h-1.5 mt-2">
                        <div
                          className={`h-1.5 rounded-full ${getStockBadgeColor(status)}`}
                          style={{ width: `${Math.min(percentage, 100)}%` }}
                        ></div>
                      </div>
                    </td>
                    <td className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-4 text-sm tablet-sm:text-base text-gray-600">
                      {product.stock_minimum} / {product.stock_maximum}
                    </td>
                    <td className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-4">
                      <span className={`px-2.5 tablet-sm:px-3 py-1 rounded-full text-xs tablet-sm:text-sm font-medium capitalize ${getStockColor(status)}`}>
                        {status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="tablet-sm:hidden">
        <div className="flex items-center justify-between mb-3 px-1">
          <h3 className="text-sm font-semibold text-gray-900">
            {filterStatus ? `${filterStatus.charAt(0).toUpperCase() + filterStatus.slice(1)}` : 'Tous les produits'}
          </h3>
          {filterStatus && (
            <button
              onClick={() => setFilterStatus('')}
              className="text-xs text-blue-600 hover:text-blue-700 font-medium"
            >
              Réinitialiser
            </button>
          )}
        </div>

        <div className="space-y-3">
          {filteredProducts.map((product) => {
            const status = getStockStatus(product);
            const percentage = (product.stock_actuel / product.stock_maximum) * 100;

            return (
              <div key={product.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-base font-semibold text-gray-900 truncate">{product.nom}</h3>
                    <p className="text-xs text-gray-500 font-mono mt-0.5">{product.code}</p>
                  </div>
                  <span className={`ml-2 px-2 py-1 rounded-md text-xs font-medium capitalize flex-shrink-0 ${getStockColor(status)}`}>
                    {status}
                  </span>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-3">
                  <div>
                    <p className="text-[10px] text-gray-500 uppercase mb-0.5">Catégorie</p>
                    <p className="text-sm text-gray-900 truncate">{product.categories?.nom || '-'}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] text-gray-500 uppercase mb-0.5">Stock Actuel</p>
                    <div className="flex items-center justify-end gap-1.5">
                      <span className="text-base font-bold text-gray-900">{product.stock_actuel}</span>
                      <span className={`w-2 h-2 rounded-full ${getStockBadgeColor(status)}`}></span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2 pt-2 border-t border-gray-100">
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${getStockBadgeColor(status)}`}
                      style={{ width: `${Math.min(percentage, 100)}%` }}
                    ></div>
                  </div>
                  <div className="flex items-center justify-between text-xs text-gray-600">
                    <span>Min: <span className="font-medium text-gray-900">{product.stock_minimum}</span></span>
                    <span>Max: <span className="font-medium text-gray-900">{product.stock_maximum}</span></span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {showHistory && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200">
          <div className="p-4 border-b border-gray-200">
            <h3 className="font-semibold text-gray-900">Historique des mouvements</h3>
          </div>

          <div className="divide-y divide-gray-200">
            {movements.map((movement) => (
              <div key={movement.id} className="p-4 hover:bg-gray-50">
                <div className="flex items-start justify-between">
                  <div className="flex items-start gap-3">
                    <div className={`p-2 rounded-lg ${
                      movement.type === 'approvisionnement' ? 'bg-green-100' :
                      movement.type === 'vente' ? 'bg-blue-100' :
                      'bg-gray-100'
                    }`}>
                      {movement.type === 'approvisionnement' ? (
                        <TrendingUp className="w-5 h-5 text-green-600" />
                      ) : movement.type === 'vente' ? (
                        <TrendingDown className="w-5 h-5 text-blue-600" />
                      ) : (
                        <RefreshCw className="w-5 h-5 text-gray-600" />
                      )}
                    </div>
                    <div>
                      <p className="font-medium text-gray-900">{movement.products?.nom}</p>
                      <p className="text-sm text-gray-600 capitalize">{movement.type}</p>
                      {movement.commentaire && (
                        <p className="text-xs text-gray-500 mt-1">{movement.commentaire}</p>
                      )}
                      {movement.profiles?.full_name && (
                        <div className="flex items-center gap-1 mt-1">
                          <User className="w-3 h-3 text-gray-400" />
                          <p className="text-xs text-gray-500">{movement.profiles.full_name}</p>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="text-right">
                    <p className={`text-lg font-bold ${
                      movement.type === 'approvisionnement' ? 'text-green-600' :
                      movement.type === 'vente' ? 'text-red-600' :
                      'text-gray-600'
                    }`}>
                      {movement.type === 'approvisionnement' ? '+' : movement.type === 'vente' ? '-' : ''}{movement.quantite}
                    </p>
                    <p className="text-xs text-gray-500">
                      {movement.stock_avant} → {movement.stock_apres}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">{formatDate(movement.created_at)}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
