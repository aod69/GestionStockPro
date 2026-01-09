import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Menu,
  Package,
  Share2,
  TrendingUp,
  Calendar,
  AlertCircle,
  Users,
  Activity,
  X
} from 'lucide-react';
import { StatCard } from '../components/features';
import { Card, Badge } from '../components/ui';
import { supabase } from '../lib/supabase';
import { useCompany } from '../hooks/useCompany';
import { fadeInUp, staggerContainer } from '../utils/animations';

interface ActivityItem {
  id: string;
  type: 'vente' | 'ajustement';
  description: string;
  date: string;
  status: 'success' | 'warning' | 'info';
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
  const [showMobileMenu, setShowMobileMenu] = useState(false);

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
  };

  const statsData = [
    {
      icon: TrendingUp,
      iconVariant: 'blue' as const,
      label: 'Aujourd\'hui',
      amount: stats.today,
      description: 'Ventes jour'
    },
    {
      icon: Calendar,
      iconVariant: 'green' as const,
      label: '7 jours',
      amount: stats.week,
      description: 'Ventes hebdo'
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
      label: 'R�centes',
      amount: stats.activitiesCount,
      currency: 'activit�s',
      description: 'Activit�s'
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 overflow-x-hidden w-full max-w-full">
      {/* Main */}
      <main className="w-full max-w-full
        px-2.5 sm:px-4 tablet-sm:px-6 tablet:px-8
        py-3 sm:py-4 tablet-sm:py-6
        space-y-3 sm:space-y-4 tablet-sm:space-y-6
        overflow-x-hidden">

        <motion.section
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="w-full"
        >
          <h2 className="text-base sm:text-lg tablet-sm:text-xl tablet:text-2xl font-bold text-gray-900
            mb-0.5 tablet-sm:mb-1">
            Tableau de bord
          </h2>
          <p className="text-[11px] sm:text-xs tablet-sm:text-sm text-gray-600">
            Vue d'ensemble de votre activité
          </p>
        </motion.section>

        <motion.section
          variants={staggerContainer}
          initial="initial"
          animate="animate"
          className="w-full"
        >
          <div className="grid
            grid-cols-2
            sm:grid-cols-2
            tablet-sm:grid-cols-3
            tablet:grid-cols-4
            tablet-lg:grid-cols-4
            gap-2 sm:gap-3 tablet-sm:gap-4 tablet:gap-4
            w-full">
            {statsData.map((stat, index) => (
              <motion.div
                key={index}
                variants={fadeInUp}
                transition={{ duration: 0.2, delay: index * 0.03 }}
                className="w-full"
              >
                <StatCard {...stat} />
              </motion.div>
            ))}
          </div>
        </motion.section>

        {/* Activities - Tablet and Desktop */}
        <motion.section className="hidden tablet-sm:block">
          <h3 className="text-base tablet-sm:text-lg tablet:text-xl font-semibold text-gray-900
            mb-3 tablet-sm:mb-4">
            Activité récente
          </h3>
          <Card padding="none">
            {activities.length === 0 ? (
              <div className="px-4 tablet-sm:px-6 py-8 tablet-sm:py-12 text-center">
                <p className="text-sm tablet-sm:text-base text-gray-500">Aucune activité récente</p>
              </div>
            ) : (
              <div className="divide-y divide-gray-100">
                {activities.map((activity) => (
                  <div key={activity.id}
                    className="flex items-center justify-between
                      px-4 tablet-sm:px-6
                      py-3 tablet-sm:py-4
                      hover:bg-gray-50 transition-colors touch-manipulation">
                    <div className="flex items-center gap-3 tablet-sm:gap-4 min-w-0">
                      <div className="w-8 h-8 tablet-sm:w-10 tablet-sm:h-10
                        rounded-lg flex items-center justify-center flex-shrink-0 bg-blue-50">
                        <Activity size={16} className="tablet-sm:w-5 tablet-sm:h-5 text-blue-600" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm tablet-sm:text-base font-medium text-gray-900 truncate">
                          {activity.description}
                        </p>
                        <p className="text-xs tablet-sm:text-sm text-gray-500">{activity.date}</p>
                      </div>
                    </div>
                    <Badge variant="success" size="sm" className="tablet-sm:text-sm">Vente</Badge>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </motion.section>
      </main>
    </div>
  );
};
