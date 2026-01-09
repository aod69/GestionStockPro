import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import {
  TrendingUp,
  Package,
  AlertCircle,
  Users,
  Activity,
  Plus
} from 'lucide-react';
import { formatCurrency, formatDate, getStockStatus } from '../types';
import { StatCard } from './ui/StatCard';
import { SalesKPIRow } from './ui/SalesKPIRow';
import { LoadingSpinner, SkeletonCard } from './ui/LoadingSpinner';
import { EmptyState } from './ui/EmptyState';
import { motion } from 'framer-motion';

interface DashboardStats {
  ventesJour: number;
  ventesSemaine: number;
  ventesMois: number;
  totalProduits: number;
  alertesStock: number;
  totalClients: number;
  variationSemaine: number;
  variationMois: number;
}

interface RecentActivity {
  type: string;
  description: string;
  montant?: number;
  date: string;
}

export const Dashboard: React.FC = () => {
  const [stats, setStats] = useState<DashboardStats>({
    ventesJour: 0,
    ventesSemaine: 0,
    ventesMois: 0,
    totalProduits: 0,
    alertesStock: 0,
    totalClients: 0,
    variationSemaine: 0,
    variationMois: 0,
  });
  const [recentActivity, setRecentActivity] = useState<RecentActivity[]>([]);
  const [criticalProducts, setCriticalProducts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    setLoading(true);

    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate()).toISOString();
    const startOfWeek = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000).toISOString();
    const startOfMonth = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000).toISOString();
    const startOfPrevWeek = new Date(now.getTime() - 14 * 24 * 60 * 60 * 1000).toISOString();
    const endOfPrevWeek = startOfWeek;
    const startOfPrevMonth = new Date(now.getTime() - 60 * 24 * 60 * 60 * 1000).toISOString();
    const endOfPrevMonth = startOfMonth;

    const [
      salesDay,
      salesWeek,
      salesMonth,
      salesPrevWeek,
      salesPrevMonth,
      products,
      customers,
      movements
    ] = await Promise.all([
      supabase.from('sales').select('total').gte('created_at', startOfDay).neq('statut', 'canceled'),
      supabase.from('sales').select('total').gte('created_at', startOfWeek).neq('statut', 'canceled'),
      supabase.from('sales').select('total').gte('created_at', startOfMonth).neq('statut', 'canceled'),
      supabase.from('sales').select('total').gte('created_at', startOfPrevWeek).lt('created_at', endOfPrevWeek).neq('statut', 'canceled'),
      supabase.from('sales').select('total').gte('created_at', startOfPrevMonth).lt('created_at', endOfPrevMonth).neq('statut', 'canceled'),
      supabase.from('products').select('*, categories(nom)'),
      supabase.from('customers').select('id'),
      supabase.from('stock_movements').select('*, products(nom), profiles(full_name)').order('created_at', { ascending: false }).limit(5)
    ]);

    const ventesJour = salesDay.data?.reduce((sum, s) => sum + Number(s.total), 0) || 0;
    const ventesSemaine = salesWeek.data?.reduce((sum, s) => sum + Number(s.total), 0) || 0;
    const ventesMois = salesMonth.data?.reduce((sum, s) => sum + Number(s.total), 0) || 0;
    const ventesPrevWeek = salesPrevWeek.data?.reduce((sum, s) => sum + Number(s.total), 0) || 0;
    const ventesPrevMonth = salesPrevMonth.data?.reduce((sum, s) => sum + Number(s.total), 0) || 0;

    const productsData = products.data || [];
    const alertProducts = productsData.filter(p => {
      const status = getStockStatus(p);
      return status === 'rupture' || status === 'critique';
    });

    setCriticalProducts(alertProducts.slice(0, 5));

    const calculateVariation = (current: number, previous: number): number => {
      if (previous === 0) {
        return current > 0 ? 100 : 0;
      }
      return ((current - previous) / previous) * 100;
    };

    setStats({
      ventesJour,
      ventesSemaine,
      ventesMois,
      totalProduits: productsData.length,
      alertesStock: alertProducts.length,
      totalClients: customers.data?.length || 0,
      variationSemaine: calculateVariation(ventesSemaine, ventesPrevWeek),
      variationMois: calculateVariation(ventesMois, ventesPrevMonth),
    });

    const activities: RecentActivity[] = (movements.data || []).map(m => ({
      type: m.type,
      description: `${m.type === 'approvisionnement' ? 'Appro.' : m.type === 'vente' ? 'Vente' : 'Ajust.'} - ${m.products?.nom} (${m.quantite})`,
      date: m.created_at,
    }));

    setRecentActivity(activities);
    setLoading(false);
  };

  const handleNewSale = () => {
    const event = new CustomEvent('navigate', { detail: { page: 'sales' } });
    window.dispatchEvent(event);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-white overflow-x-hidden w-full">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
          <div className="space-y-1">
            <div className="h-8 w-48 bg-gray-200 rounded animate-pulse" />
            <div className="h-4 w-64 bg-gray-200 rounded animate-pulse" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
            <SkeletonCard />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white overflow-x-hidden w-full">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Header with Nouvelle vente button */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="flex items-start justify-between gap-4"
        >
          <div className="space-y-0.5">
            <h1 className="slim-heading text-slate-900">
              Tableau de bord
            </h1>
            <p className="slim-caption text-slate-600">
              Vue d'ensemble
            </p>
          </div>
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={handleNewSale}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-gradient-to-r from-blue-600 to-blue-700 text-white slim-label font-semibold rounded-lg shadow-sm hover:shadow-md transition-all"
          >
            <Plus className="w-3.5 h-3.5" strokeWidth={2.5} />
            <span className="hidden sm:inline">Nouvelle vente</span>
            <span className="sm:hidden">Vente</span>
          </motion.button>
        </motion.div>

        {/* Mobile Layout - KPI Lines (< 768px) */}
        <div className="md:hidden space-y-2">
          <SalesKPIRow
            icon={TrendingUp}
            label="Aujourd'hui"
            value={formatCurrency(stats.ventesJour)}
            delay={0}
          />
          <SalesKPIRow
            icon={TrendingUp}
            label="7 jours"
            value={formatCurrency(stats.ventesSemaine)}
            delay={0.05}
          />
          <SalesKPIRow
            icon={TrendingUp}
            label="30 jours"
            value={formatCurrency(stats.ventesMois)}
            delay={0.1}
          />

          {/* Stock Alert - Mobile */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.15 }}
            className="bg-white border border-gray-100 rounded-xl p-2.5 shadow-sm"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-orange-50 flex items-center justify-center flex-shrink-0">
                  <AlertCircle className="w-3.5 h-3.5 text-orange-600" strokeWidth={2} />
                </div>
                <div>
                  <p className="slim-caption font-semibold text-slate-500 uppercase tracking-wider leading-tight">
                    Stock
                  </p>
                  <p className="slim-value-large font-semibold text-slate-900 leading-tight">
                    {stats.alertesStock}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1 px-2 py-0.5 bg-orange-50 rounded-full">
                <div className="w-1.5 h-1.5 rounded-full bg-orange-500" />
                <span className="slim-caption font-semibold text-orange-700">
                  {stats.alertesStock > 0 ? 'Alertes' : 'OK'}
                </span>
              </div>
            </div>
          </motion.div>

          {/* Other stats - Mobile */}
          <div className="grid grid-cols-3 gap-2 pt-2">
            <StatCard
              icon={Package}
              iconColor="blue"
              label="Total"
              value={stats.totalProduits}
              description="Produits"
            />
            <StatCard
              icon={Users}
              iconColor="green"
              label="Total"
              value={stats.totalClients}
              description="Clients"
            />
            <StatCard
              icon={Activity}
              iconColor="purple"
              label="Récents"
              value={recentActivity.length}
              description="Activités"
            />
          </div>
        </div>

        {/* Desktop/Tablet Layout - Cards Grid (>= 768px) */}
        <div className="hidden md:block">
          <div className="grid grid-cols-2 gap-3">
            <StatCard
              icon={TrendingUp}
              iconColor="blue"
              label="Aujourd'hui"
              value={formatCurrency(stats.ventesJour)}
              description="Ventes du jour"
            />
            <StatCard
              icon={TrendingUp}
              iconColor="green"
              label="7 jours"
              value={formatCurrency(stats.ventesSemaine)}
              description="Ventes hebdo"
              trend={
                stats.variationSemaine !== 0 && Math.abs(stats.variationSemaine) < 1000
                  ? {
                      value: Math.abs(stats.variationSemaine),
                      isPositive: stats.variationSemaine >= 0,
                    }
                  : undefined
              }
            />
            <StatCard
              icon={TrendingUp}
              iconColor="purple"
              label="30 jours"
              value={formatCurrency(stats.ventesMois)}
              description="Ventes mensuelle"
              trend={
                stats.variationMois !== 0 && Math.abs(stats.variationMois) < 1000
                  ? {
                      value: Math.abs(stats.variationMois),
                      isPositive: stats.variationMois >= 0,
                    }
                  : undefined
              }
            />
            <StatCard
              icon={AlertCircle}
              iconColor="orange"
              label="Stock"
              value={stats.alertesStock}
              description="Alertes stock"
              badge={
                stats.alertesStock > 0
                  ? { value: String(stats.alertesStock), type: 'error' }
                  : undefined
              }
            />
          </div>

          <div className="grid grid-cols-3 gap-3 mt-3">
            <StatCard
              icon={Package}
              iconColor="blue"
              label="Total"
              value={stats.totalProduits}
              description="Produits"
            />
            <StatCard
              icon={Users}
              iconColor="green"
              label="Total"
              value={stats.totalClients}
              description="Clients"
            />
            <StatCard
              icon={Activity}
              iconColor="purple"
              label="Récents"
              value={recentActivity.length}
              description="Activités"
            />
          </div>
        </div>

        {/* Critical Products - Desktop only */}
        {criticalProducts.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: 0.2 }}
            className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm hidden lg:block"
          >
            <div className="flex items-center gap-2.5 mb-4">
              <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center flex-shrink-0">
                <AlertCircle className="w-5 h-5 text-red-600" strokeWidth={2} />
              </div>
              <h3 className="text-base font-semibold text-gray-900">
                Produits en alerte
              </h3>
            </div>
            <div className="space-y-2">
              {criticalProducts.map((product, index) => {
                const status = getStockStatus(product);
                return (
                  <motion.div
                    key={product.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    className="flex items-center justify-between p-3 bg-gray-50 hover:bg-gray-100 rounded-xl transition-colors"
                  >
                    <div className="flex-1 min-w-0 pr-3">
                      <p className="slim-body font-medium text-slate-900 mb-0.5">
                        {product.nom}
                      </p>
                      <p className="slim-caption text-slate-600 font-normal">
                        Stock actuel: {product.stock_actuel} unités
                      </p>
                    </div>
                    <div
                      className={`slim-badge ${
                        status === 'rupture'
                          ? 'slim-badge-danger'
                          : 'slim-badge-warning'
                      }`}
                    >
                      <div
                        className={`w-1.5 h-1.5 rounded-full ${
                          status === 'rupture' ? 'bg-red-500' : 'bg-orange-500'
                        }`}
                      />
                      {status === 'rupture' ? 'Rupture' : 'Critique'}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* Recent Activity - Desktop only */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.3 }}
          className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm hidden lg:block"
        >
          <div className="flex items-center gap-2.5 mb-4">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center flex-shrink-0">
              <Activity className="w-5 h-5 text-blue-600" strokeWidth={2} />
            </div>
            <h3 className="slim-title font-semibold text-slate-900">
              Activité récente
            </h3>
          </div>

          {recentActivity.length === 0 ? (
            <EmptyState
              icon={Activity}
              title="Aucune activité"
              description="Les mouvements de stock apparaîtront ici"
            />
          ) : (
            <div className="space-y-1">
              {recentActivity.map((activity, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.05 }}
                  className="flex items-center justify-between py-2.5 px-3 hover:bg-gray-50 rounded-xl transition-colors"
                >
                  <div className="flex-1 min-w-0 pr-3">
                    <p className="slim-body font-medium text-slate-900 mb-0.5">
                      {activity.description}
                    </p>
                    <p className="slim-caption text-slate-600 font-normal">
                      {formatDate(activity.date)}
                    </p>
                  </div>
                  <div
                    className={`slim-badge ${
                      activity.type === 'approvisionnement'
                        ? 'slim-badge-success'
                        : activity.type === 'vente'
                        ? 'slim-badge-info'
                        : 'slim-badge-neutral'
                    }`}
                  >
                    {activity.type === 'approvisionnement'
                      ? 'Appro'
                      : activity.type === 'vente'
                      ? 'Vente'
                      : 'Ajust'}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};
