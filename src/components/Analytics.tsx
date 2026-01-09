import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { usePermissions } from '../hooks/usePermissions';
import { TrendingUp, Users, Package, AlertTriangle, Calendar, Lock } from 'lucide-react';
import { formatCurrency } from '../types';

export const Analytics: React.FC = () => {
  const { can } = usePermissions();
  const [topCustomers, setTopCustomers] = useState<any[]>([]);
  const [topProducts, setTopProducts] = useState<any[]>([]);
  const [debtors, setDebtors] = useState<any[]>([]);
  const [monthlySales, setMonthlySales] = useState<any[]>([]);
  const [customPeriodStart, setCustomPeriodStart] = useState('');
  const [customPeriodEnd, setCustomPeriodEnd] = useState('');
  const [customPeriodTotal, setCustomPeriodTotal] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (can.viewAnalytics()) {
      loadAnalytics();
    } else {
      setLoading(false);
    }
  }, []);

  const loadAnalytics = async () => {
    setLoading(true);

    const [salesRes, customersRes, saleItemsRes] = await Promise.all([
      supabase.from('sales').select('*, customers(nom, solde_du)').neq('statut', 'canceled'),
      supabase.from('customers').select('*').gt('solde_du', 0).order('solde_du', { ascending: false }),
      supabase.from('sale_items').select('*, products(nom), sales!inner(statut)').neq('sales.statut', 'canceled'),
    ]);

    if (salesRes.data) {
      calculateMonthlySales(salesRes.data);
    }

    if (customersRes.data) {
      setDebtors(customersRes.data);
    }

    if (salesRes.data) {
      const customerStats = salesRes.data.reduce((acc: any, sale) => {
        if (sale.customer_id && sale.customers) {
          if (!acc[sale.customer_id]) {
            acc[sale.customer_id] = {
              nom: sale.customers.nom,
              total: 0,
              count: 0,
            };
          }
          acc[sale.customer_id].total += sale.total;
          acc[sale.customer_id].count += 1;
        }
        return acc;
      }, {});

      const topCust = Object.values(customerStats)
        .sort((a: any, b: any) => b.total - a.total)
        .slice(0, 10);

      setTopCustomers(topCust);
    }

    if (saleItemsRes.data) {
      const productStats = saleItemsRes.data.reduce((acc: any, item) => {
        if (item.product_id && item.products) {
          if (!acc[item.product_id]) {
            acc[item.product_id] = {
              nom: item.products.nom,
              quantite: 0,
              total: 0,
            };
          }
          acc[item.product_id].quantite += item.quantite;
          acc[item.product_id].total += item.quantite * item.prix_unitaire;
        }
        return acc;
      }, {});

      const topProd = Object.values(productStats)
        .sort((a: any, b: any) => b.quantite - a.quantite)
        .slice(0, 10);

      setTopProducts(topProd);
    }

    setLoading(false);
  };

  const calculateMonthlySales = (sales: any[]) => {
    const monthNames = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];
    const currentYear = new Date().getFullYear();

    const monthlyData = monthNames.map((name, index) => {
      const monthSales = sales.filter(sale => {
        const saleDate = new Date(sale.created_at);
        return saleDate.getFullYear() === currentYear && saleDate.getMonth() === index;
      });

      const total = monthSales.reduce((sum, sale) => sum + sale.total, 0);
      const count = monthSales.length;

      return { month: name, total, count, monthIndex: index };
    });

    setMonthlySales(monthlyData);
  };

  const calculateCustomPeriod = async () => {
    if (!customPeriodStart || !customPeriodEnd) {
      alert('Veuillez sélectionner une date de début et de fin');
      return;
    }

    const startDate = new Date(customPeriodStart);
    const endDate = new Date(customPeriodEnd);
    endDate.setHours(23, 59, 59, 999);

    if (startDate > endDate) {
      alert('La date de début doit être antérieure à la date de fin');
      return;
    }

    const { data, error } = await supabase
      .from('sales')
      .select('total')
      .gte('created_at', startDate.toISOString())
      .lte('created_at', endDate.toISOString())
      .neq('statut', 'canceled');

    if (error) {
      console.error('Erreur lors du calcul:', error);
      return;
    }

    const total = data?.reduce((sum, sale) => sum + sale.total, 0) || 0;
    setCustomPeriodTotal(total);
  };

  if (!can.viewAnalytics()) {
    return (
      <div className="text-center py-12">
        <Lock className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Accès restreint</h3>
        <p className="text-gray-600">Les analyses sont réservées aux administrateurs uniquement.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4 min-w-0">
      <div className="mb-3">
        <h2 className="text-xl font-semibold text-gray-900">Analyses & Statistiques</h2>
        <p className="text-[11px] text-slate-500 mt-0.5">Analysez les performances de votre entreprise</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 min-w-0">
        <div className="bg-white border border-slate-100 rounded-xl p-4 min-w-0">
          <div className="flex items-center gap-2 mb-3">
            <TrendingUp className="w-4 h-4 text-blue-500" />
            <h3 className="text-[10px] font-medium text-slate-500 uppercase tracking-wide">Top 10 Clients (CA)</h3>
          </div>

          {topCustomers.length === 0 ? (
            <p className="text-[11px] text-slate-400 text-center py-6">Aucune donnée disponible</p>
          ) : (
            <div className="space-y-2 min-w-0">
              {topCustomers.map((customer: any, index: number) => (
                <div
                  key={index}
                  className="flex items-start gap-2 p-2.5 bg-slate-50 rounded-lg hover:bg-slate-100 transition min-w-0"
                >
                  <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-[10px] font-semibold text-blue-600">{index + 1}</span>
                  </div>
                  <div className="flex-1 min-w-0 space-y-0.5">
                    <p className="text-[13px] font-medium text-gray-900 truncate leading-tight">{customer.nom}</p>
                    <p className="text-[10px] text-slate-400 leading-tight">{customer.count} vente(s)</p>
                    <p className="text-[13px] font-semibold text-blue-600 whitespace-nowrap leading-tight">
                      {formatCurrency(customer.total)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-white border border-slate-100 rounded-xl p-4 min-w-0">
          <div className="flex items-center gap-2 mb-3">
            <Package className="w-4 h-4 text-green-500" />
            <h3 className="text-[10px] font-medium text-slate-500 uppercase tracking-wide">Top 10 Produits (Quantité)</h3>
          </div>

          {topProducts.length === 0 ? (
            <p className="text-[11px] text-slate-400 text-center py-6">Aucune donnée disponible</p>
          ) : (
            <div className="space-y-2 min-w-0">
              {topProducts.map((product: any, index: number) => (
                <div
                  key={index}
                  className="flex items-start gap-2 p-2.5 bg-slate-50 rounded-lg hover:bg-slate-100 transition min-w-0"
                >
                  <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-[10px] font-semibold text-green-600">{index + 1}</span>
                  </div>
                  <div className="flex-1 min-w-0 space-y-0.5">
                    <p className="text-[13px] font-medium text-gray-900 truncate leading-tight">{product.nom}</p>
                    <p className="text-[13px] font-semibold text-green-600 whitespace-nowrap leading-tight">
                      {formatCurrency(product.total)}
                    </p>
                    <p className="text-[10px] text-slate-400 leading-tight">{product.quantite} unités vendues</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="bg-white border border-slate-100 rounded-xl p-4 min-w-0">
        <div className="flex items-center gap-2 mb-3">
          <Calendar className="w-4 h-4 text-blue-500" />
          <h3 className="text-[10px] font-medium text-slate-500 uppercase tracking-wide">
            Ventes mensuelles {new Date().getFullYear()}
          </h3>
        </div>

        {monthlySales.length === 0 ? (
          <p className="text-[11px] text-slate-400 text-center py-6">Aucune donnée disponible</p>
        ) : (
          <div className="overflow-x-auto -mx-4 px-4 min-w-0">
            <table className="min-w-full">
              <thead>
                <tr className="border-b border-slate-100">
                  <th className="px-3 py-2 text-left text-[10px] font-medium text-slate-500 uppercase">Mois</th>
                  <th className="px-3 py-2 text-right text-[10px] font-medium text-slate-500 uppercase">Ventes</th>
                  <th className="px-3 py-2 text-right text-[10px] font-medium text-slate-500 uppercase">Total</th>
                </tr>
              </thead>
              <tbody>
                {monthlySales.map((month) => (
                  <tr key={month.month} className="border-b border-slate-50 hover:bg-slate-50">
                    <td className="px-3 py-2 text-[12px] text-gray-900">{month.month}</td>
                    <td className="px-3 py-2 text-[12px] text-slate-600 text-right">{month.count}</td>
                    <td className="px-3 py-2 text-[12px] text-right">
                      <span className={month.total > 0 ? 'text-green-600 font-medium whitespace-nowrap' : 'text-slate-400'}>
                        {formatCurrency(month.total)}
                      </span>
                    </td>
                  </tr>
                ))}
                <tr className="bg-blue-50 font-semibold">
                  <td className="px-3 py-2.5 text-[11px] text-gray-900 uppercase">Total annuel</td>
                  <td className="px-3 py-2.5 text-[12px] text-right text-blue-600">
                    {monthlySales.reduce((sum, m) => sum + m.count, 0)}
                  </td>
                  <td className="px-3 py-2.5 text-[12px] text-right text-blue-600 whitespace-nowrap">
                    {formatCurrency(monthlySales.reduce((sum, m) => sum + m.total, 0))}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>

      <div className="bg-white border border-slate-100 rounded-xl p-4 min-w-0">
        <div className="flex items-center gap-2 mb-3">
          <Calendar className="w-4 h-4 text-green-500" />
          <h3 className="text-[10px] font-medium text-slate-500 uppercase tracking-wide">Période personnalisée</h3>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-4">
          <div className="min-w-0">
            <label className="block text-[10px] font-medium text-slate-500 mb-1.5 uppercase tracking-wide">Date de début</label>
            <input
              type="date"
              value={customPeriodStart}
              onChange={(e) => setCustomPeriodStart(e.target.value)}
              className="w-full h-9 px-2.5 text-[12px] border border-slate-200 rounded-lg focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div className="min-w-0">
            <label className="block text-[10px] font-medium text-slate-500 mb-1.5 uppercase tracking-wide">Date de fin</label>
            <input
              type="date"
              value={customPeriodEnd}
              onChange={(e) => setCustomPeriodEnd(e.target.value)}
              className="w-full h-9 px-2.5 text-[12px] border border-slate-200 rounded-lg focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>

          <div className="flex items-end">
            <button
              onClick={calculateCustomPeriod}
              className="w-full h-9 px-4 bg-green-500 text-white text-[12px] font-medium rounded-lg hover:bg-green-600 transition"
            >
              Calculer
            </button>
          </div>
        </div>

        {customPeriodTotal > 0 && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-center">
            <p className="text-[10px] text-slate-600 mb-2">
              Ventes du {new Date(customPeriodStart).toLocaleDateString('fr-FR')} au {new Date(customPeriodEnd).toLocaleDateString('fr-FR')}
            </p>
            <p className="text-base font-semibold text-green-600 whitespace-nowrap">
              {formatCurrency(customPeriodTotal)}
            </p>
          </div>
        )}
      </div>

      <div className="bg-white border border-slate-100 rounded-xl p-4 min-w-0">
        <div className="flex items-center gap-2 mb-3">
          <AlertTriangle className="w-4 h-4 text-red-500" />
          <h3 className="text-[10px] font-medium text-slate-500 uppercase tracking-wide">Clients débiteurs</h3>
        </div>

        {debtors.length === 0 ? (
          <div className="text-center py-6">
            <p className="text-[12px] text-slate-400">Aucun client débiteur</p>
            <p className="text-[10px] text-slate-300 mt-1">Tous les clients sont à jour</p>
          </div>
        ) : (
          <div className="space-y-2 min-w-0">
            {debtors.map((debtor) => {
              const priority = debtor.solde_du > 1000000 ? 'Élevée' : debtor.solde_du > 500000 ? 'Moyenne' : 'Faible';
              const priorityColor = debtor.solde_du > 1000000
                ? 'bg-red-100 text-red-700'
                : debtor.solde_du > 500000
                ? 'bg-yellow-100 text-yellow-700'
                : 'bg-slate-100 text-slate-700';

              return (
                <div
                  key={debtor.id}
                  className="flex items-start gap-2.5 p-2.5 bg-slate-50 rounded-lg hover:bg-slate-100 transition min-w-0"
                >
                  <div className="flex-1 min-w-0 space-y-0.5">
                    <p className="text-[13px] font-medium text-gray-900 truncate leading-tight">{debtor.nom}</p>
                    <p className="text-[10px] text-slate-400 truncate leading-tight">
                      {debtor.telephone || debtor.email || 'Pas de contact'}
                    </p>
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="text-[13px] font-semibold text-red-600 whitespace-nowrap leading-tight">
                        {formatCurrency(debtor.solde_du)}
                      </p>
                      <span className={`px-2 py-0.5 text-[9px] font-medium rounded-full ${priorityColor}`}>
                        {priority}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
