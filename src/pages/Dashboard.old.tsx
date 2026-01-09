import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Menu,
  Package,
  Share2,
  TrendingUp,
  Calendar,
  AlertCircle,
  Plus,
  Search,
  Filter,
  ShoppingCart,
  Settings,
  X,
  Users,
  Activity
} from 'lucide-react';
import { StatCard } from '../components/features';
import { Card, Button, Badge, Table } from '../components/ui';
import { supabase } from '../lib/supabase';
import { useCompany } from '../hooks/useCompany';
import { formatCurrency } from '../utils/formatCurrency';
import { fadeInUp, staggerContainer } from '../utils/animations';

interface ActivityItem {
  id: string;
  type: 'vente' | 'ajustement';
  description: string;
  date: string;
  status: 'success' | 'warning' | 'info';
}

interface Product {
  id: string;
  name: string;
  price: number;
  stock: number;
  category: string;
  status: 'En stock' | 'Stock bas' | 'Rupture';
}

export const Dashboard: React.FC = () => {
  const { currentCompany } = useCompany();
  const [stats, setStats] = useState({
    today: 0,
    week: 0,
    month: 0,
    alerts: 0,
    productsCount: 0,
    clientsCount: 0,
    activitiesCount: 0
  });
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<string>('all');

  useEffect(() => {
    loadDashboardData();
  }, [currentCompany]);

  const loadDashboardData = async () => {
    if (!currentCompany) return;

    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const weekStart = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);

    const { data: sales } = await supabase
      .from('sales')
      .select('total_amount, created_at, status, invoice_number')
      .eq('company_id', currentCompany.id)
      .eq('status', 'completed');

    const completedSales = sales || [];

    const todaySales = completedSales
      .filter(s => new Date(s.created_at) >= todayStart)
      .reduce((sum, s) => sum + s.total_amount, 0);

    const weekSales = completedSales
      .filter(s => new Date(s.created_at) >= weekStart)
      .reduce((sum, s) => sum + s.total_amount, 0);

    const monthSales = completedSales
      .filter(s => new Date(s.created_at) >= monthStart)
      .reduce((sum, s) => sum + s.total_amount, 0);

    const { data: productsData } = await supabase
      .from('products')
      .select('*')
      .eq('company_id', currentCompany.id)
      .order('name');

    const { data: clientsData } = await supabase
      .from('customers')
      .select('id')
      .eq('company_id', currentCompany.id);

    const alerts = (productsData || []).filter(p => p.stock < p.min_stock).length;

    setStats({
      today: todaySales,
      week: weekSales,
      month: monthSales,
      alerts,
      productsCount: (productsData || []).length,
      clientsCount: (clientsData || []).length,
      activitiesCount: completedSales.length
    });

    const recentSales = completedSales.slice(0, 5).map(sale => ({
      id: sale.id,
      type: 'vente' as const,
      description: `Vente #${sale.invoice_number || 'N/A'}`,
      date: new Date(sale.created_at).toLocaleDateString('fr-FR', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      }),
      status: 'success' as const
    }));

    setActivities(recentSales);

    const mappedProducts = (productsData || []).map(p => ({
      id: p.id,
      name: p.name,
      price: p.price,
      stock: p.stock,
      category: p.category || 'Non catégorisé',
      status: p.stock === 0 ? 'Rupture' : p.stock < p.min_stock ? 'Stock bas' : 'En stock'
    }));

    setProducts(mappedProducts);
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter =
      selectedFilter === 'all' ||
      (selectedFilter === 'in_stock' && product.status === 'En stock') ||
      (selectedFilter === 'low_stock' && product.status === 'Stock bas') ||
      (selectedFilter === 'out_of_stock' && product.status === 'Rupture');
    return matchesSearch && matchesFilter;
  });

  const productColumns = [
    {
      key: 'name',
      label: 'Produit',
      render: (value: string) => (
        <span className="font-medium text-gray-900">{value}</span>
      )
    },
    {
      key: 'category',
      label: 'Catégorie',
      hideOnMobile: true,
      render: (value: string) => (
        <span className="text-gray-600">{value}</span>
      )
    },
    {
      key: 'price',
      label: 'Prix',
      className: 'text-right',
      render: (value: number) => (
        <span className="font-medium text-gray-900">{formatCurrency(value)}</span>
      )
    },
    {
      key: 'stock',
      label: 'Stock',
      className: 'text-right',
      hideOnMobile: true,
      render: (value: number) => (
        <span className="text-gray-900">{value}</span>
      )
    },
    {
      key: 'status',
      label: 'Statut',
      className: 'text-center',
      render: (value: string) => (
        <Badge
          variant={
            value === 'En stock'
              ? 'success'
              : value === 'Stock bas'
              ? 'warning'
              : 'error'
          }
          size="sm"
        >
          {value}
        </Badge>
      )
    }
  ];

  const statsData = [
    {
      icon: TrendingUp,
      iconVariant: 'blue' as const,
      label: 'Aujourd\'hui',
      amount: stats.today,
      description: 'Ventes du jour',
      trend: { value: 15, direction: 'up' as const }
    },
    {
      icon: Calendar,
      iconVariant: 'green' as const,
      label: '7 jours',
      amount: stats.week,
      description: 'Ventes hebdo',
      trend: { value: 8, direction: 'up' as const }
    },
    {
      icon: TrendingUp,
      iconVariant: 'violet' as const,
      label: '30 jours',
      amount: stats.month,
      description: 'Ventes mensuelle'
    },
    {
      icon: AlertCircle,
      iconVariant: 'orange' as const,
      label: 'Stock',
      amount: stats.alerts,
      currency: 'alertes',
      description: 'Stock bas'
    },
    {
      icon: Package,
      iconVariant: 'blue' as const,
      label: 'Total',
      amount: stats.productsCount,
      currency: 'produits',
      description: 'Produits'
    },
    {
      icon: Users,
      iconVariant: 'green' as const,
      label: 'Total',
      amount: stats.clientsCount,
      currency: 'clients',
      description: 'Clients'
    },
    {
      icon: Activity,
      iconVariant: 'violet' as const,
      label: 'Récentes',
      amount: stats.activitiesCount,
      currency: 'activités',
      description: 'Activités'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 overflow-x-hidden">
      {/* Header Sticky */}
      <header className="sticky top-0 z-50 bg-white border-b border-gray-200 shadow-sm">
        <div className="w-full px-3 sm:px-6 py-2.5">
          <div className="flex items-center justify-between">
            {/* Logo & Title */}
            <div className="flex items-center gap-2 min-w-0">
              <button
                onClick={() => setShowMobileMenu(!showMobileMenu)}
                className="p-1 hover:bg-gray-100 rounded-md transition-colors lg:hidden flex-shrink-0"
                aria-label="Menu"
              >
                {showMobileMenu ? <X size={18} /> : <Menu size={18} />}
              </button>
              <div className="flex items-center gap-1.5 min-w-0">
                <Package size={18} className="text-blue-600 flex-shrink-0" />
                <h1 className="text-xs sm:text-sm font-semibold text-gray-900 truncate">
                  Gestion Stock Pro
                </h1>
              </div>
            </div>

            {/* Actions */}
            <button
              className="p-1 hover:bg-gray-100 rounded-md transition-colors flex-shrink-0"
              aria-label="Partager"
            >
              <Share2 size={16} className="text-gray-600" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="w-full max-w-7xl mx-auto px-3 sm:px-6 py-3 sm:py-6 space-y-4 sm:space-y-6">
        {/* Page Title */}
        <motion.section
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="overflow-hidden"
        >
          <h2 className="text-lg sm:text-2xl font-bold text-gray-900 mb-0.5 break-words">
            Tableau de bord
          </h2>
          <p className="text-xs sm:text-sm text-gray-600 break-words">
            Vue d'ensemble de votre activité
          </p>
        </motion.section>

        {/* Stats Grid */}
        <motion.section
          variants={staggerContainer}
          initial="initial"
          animate="animate"
          className="overflow-hidden"
        >
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
            {statsData.map((stat, index) => (
              <motion.div
                key={index}
                variants={fadeInUp}
                transition={{ duration: 0.2, delay: index * 0.04 }}
              >
                <StatCard {...stat} />
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* Activities - Hidden on mobile */}
        <motion.section
          className="hidden lg:block"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.2 }}
        >
          <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-3">
            Activité récente
          </h3>
          <Card padding="none">
            {activities.length === 0 ? (
              <div className="px-4 py-8 text-center">
                <p className="text-sm text-gray-500">Aucune activité récente</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {activities.map((activity, index) => (
                  <motion.div
                    key={activity.id}
                    className="flex items-center justify-between px-4 py-3"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.2, delay: 0.3 + index * 0.04 }}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 ${
                        activity.type === 'vente' ? 'bg-blue-50' : 'bg-orange-50'
                      }`}>
                        {activity.type === 'vente' ? (
                          <ShoppingCart size={16} className="text-blue-600" />
                        ) : (
                          <Settings size={16} className="text-orange-600" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-gray-900 truncate">
                          {activity.description}
                        </p>
                        <p className="text-xs text-gray-500">{activity.date}</p>
                      </div>
                    </div>
                    <Badge variant={activity.status} size="sm">
                      {activity.type === 'vente' ? 'Vendu' : 'Ajusté'}
                    </Badge>
                  </motion.div>
                ))}
              </div>
            )}
          </Card>
        </motion.section>

        {/* Products - Hidden on mobile */}
        <motion.section
          className="hidden lg:block"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.4 }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-4">
            <h3 className="text-base sm:text-lg font-semibold text-gray-900">
              Produits
            </h3>
            <Button variant="primary" size="sm">
              <Plus size={14} />
              <span className="hidden sm:inline">Nouveau produit</span>
              <span className="sm:hidden">Nouveau</span>
            </Button>
          </div>

          {/* Search & Filters */}
          <div className="space-y-3 mb-4">
            <div className="relative">
              <Search
                size={16}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
              />
              <input
                type="text"
                placeholder="Rechercher..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-shadow"
              />
            </div>

            <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
              {[
                { value: 'all', label: 'Tous' },
                { value: 'in_stock', label: 'En stock' },
                { value: 'low_stock', label: 'Stock bas' },
                { value: 'out_of_stock', label: 'Rupture' }
              ].map((filter) => (
                <Button
                  key={filter.value}
                  variant={selectedFilter === filter.value ? 'secondary' : 'ghost'}
                  size="sm"
                  onClick={() => setSelectedFilter(filter.value)}
                  className="whitespace-nowrap"
                >
                  {filter.value === 'all' && <Filter size={14} />}
                  {filter.label}
                </Button>
              ))}
            </div>
          </div>

          {/* Products Table */}
          <Card padding="none">
            <Table
              columns={productColumns}
              data={filteredProducts.slice(0, 10)}
              emptyMessage={
                searchTerm
                  ? 'Aucun produit trouvé pour cette recherche'
                  : 'Aucun produit disponible'
              }
            />
          </Card>

          {filteredProducts.length > 10 && (
            <motion.div
              className="mt-4 text-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.2, delay: 0.5 }}
            >
              <Button variant="secondary" size="sm">
                Voir tous les produits ({filteredProducts.length})
              </Button>
            </motion.div>
          )}
        </motion.section>
      </main>
    </div>
  );
};
