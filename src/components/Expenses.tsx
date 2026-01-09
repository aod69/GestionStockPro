import React, { useEffect, useState, useMemo } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { usePermissions } from '../hooks/usePermissions';
import {
  Plus,
  Search,
  Calendar,
  X,
  Trash2,
  TrendingDown,
  Receipt,
  Filter,
  ChevronDown,
  BarChart3,
  DollarSign,
  Wallet,
} from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { formatCurrencyScalable } from '../utils/formatCurrencyScalable';

interface Expense {
  id: string;
  nom: string;
  montant: number;
  date_depense: string;
  categorie: string;
  methode_paiement: string;
  description?: string;
  created_by?: string;
  created_at: string;
  profiles?: {
    full_name: string;
  };
}

const CATEGORIES = [
  { value: 'achat_marchandise', label: 'Achat Marchandise', description: 'Pour remplir le stock' },
  { value: 'transport', label: 'Transport & Déplacement', description: 'Taxi, Moto, Essence' },
  { value: 'loyer', label: 'Loyer Magasin', description: 'Loyer du magasin' },
  { value: 'factures', label: 'Factures', description: 'Courant, Eau, Internet' },
  { value: 'salaires', label: 'Salaires', description: 'Paye des employés' },
  { value: 'reparations', label: 'Réparations', description: 'Si quelque chose est cassé' },
  { value: 'repas', label: 'Manger / Repas', description: 'Pour le personnel' },
  { value: 'credit_telephone', label: 'Crédit Téléphone', description: 'Recharge téléphone' },
  { value: 'emballage', label: 'Emballage', description: 'Sacs, cartons' },
  { value: 'autre', label: 'Autre', description: 'Pour tout le reste' },
];

const METHODES_PAIEMENT = [
  { value: 'especes', label: 'Espèces' },
  { value: 'mobile_money', label: 'Mobile Money' },
  { value: 'virement', label: 'Virement' },
];

const formatCurrency = (amount: number): string => {
  return new Intl.NumberFormat('fr-FR', {
    style: 'decimal',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount) + ' GNF';
};

const formatCurrencyForCard = (amount: number): { number: string; currency: string } => {
  const formatted = new Intl.NumberFormat('fr-FR', {
    style: 'decimal',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
  return { number: formatted, currency: 'GNF' };
};

const formatDate = (dateString: string): string => {
  return new Date(dateString).toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
};

export const Expenses: React.FC = () => {
  const { profile } = useAuth();
  const { can } = usePermissions();
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showNewExpense, setShowNewExpense] = useState(false);
  const [dateFilter, setDateFilter] = useState({ start: '', end: '' });
  const [showFilters, setShowFilters] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [newExpense, setNewExpense] = useState({
    nom: '',
    montant: '',
    date_depense: new Date().toISOString().split('T')[0],
    categorie: 'autre',
    methode_paiement: 'especes',
    description: '',
  });

  useEffect(() => {
    loadExpenses();
  }, []);

  const loadExpenses = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('expenses')
      .select(`
        *,
        profiles:created_by(full_name)
      `)
      .order('date_depense', { ascending: false });

    if (error) {
      console.error('Erreur chargement dépenses:', error);
    } else if (data) {
      setExpenses(data);
    }
    setLoading(false);
  };

  const handleCreateExpense = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isSubmitting) return;

    const montant = parseFloat(newExpense.montant);
    if (montant <= 0) {
      alert('Le montant doit être supérieur à 0');
      return;
    }

    setIsSubmitting(true);

    const { error } = await supabase.from('expenses').insert({
      nom: newExpense.nom,
      montant,
      date_depense: newExpense.date_depense,
      categorie: newExpense.categorie,
      methode_paiement: newExpense.methode_paiement,
      description: newExpense.description || null,
      company_id: profile?.company_id,
      created_by: profile?.id,
    });

    if (error) {
      console.error('Erreur création dépense:', error);
      alert('Erreur lors de la création de la dépense');
    } else {
      setNewExpense({
        nom: '',
        montant: '',
        date_depense: new Date().toISOString().split('T')[0],
        categorie: 'autre',
        methode_paiement: 'especes',
        description: '',
      });
      setShowNewExpense(false);
      loadExpenses();
    }

    setIsSubmitting(false);
  };

  const handleDeleteExpense = async (id: string) => {
    if (!confirm('Êtes-vous sûr de vouloir supprimer cette dépense ?')) {
      return;
    }

    const { error } = await supabase.from('expenses').delete().eq('id', id);

    if (error) {
      console.error('Erreur suppression dépense:', error);
      alert('Erreur lors de la suppression');
    } else {
      loadExpenses();
    }
  };

  const filteredExpenses = useMemo(() => {
    return expenses.filter((expense) => {
      const matchesSearch =
        expense.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
        expense.description?.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesCategory =
        categoryFilter === 'all' ? true : expense.categorie === categoryFilter;

      if (!dateFilter.start && !dateFilter.end) {
        return matchesSearch && matchesCategory;
      }

      const expenseDate = new Date(expense.date_depense);
      expenseDate.setHours(0, 0, 0, 0);

      let matchesDate = true;

      if (dateFilter.start) {
        const startDate = new Date(dateFilter.start);
        startDate.setHours(0, 0, 0, 0);
        matchesDate = matchesDate && expenseDate >= startDate;
      }

      if (dateFilter.end) {
        const endDate = new Date(dateFilter.end);
        endDate.setHours(23, 59, 59, 999);
        matchesDate = matchesDate && expenseDate <= endDate;
      }

      return matchesSearch && matchesDate && matchesCategory;
    });
  }, [expenses, searchTerm, dateFilter, categoryFilter]);

  const todayTotal = useMemo(() => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return expenses
      .filter((expense) => {
        const expenseDate = new Date(expense.date_depense);
        expenseDate.setHours(0, 0, 0, 0);
        return expenseDate.getTime() === today.getTime();
      })
      .reduce((sum, expense) => sum + parseFloat(expense.montant.toString()), 0);
  }, [expenses]);

  const weekTotal = useMemo(() => {
    const now = new Date();
    const startOfWeek = new Date(now);
    startOfWeek.setDate(now.getDate() - now.getDay());
    startOfWeek.setHours(0, 0, 0, 0);

    return expenses
      .filter((expense) => {
        const expenseDate = new Date(expense.date_depense);
        return expenseDate >= startOfWeek;
      })
      .reduce((sum, expense) => sum + parseFloat(expense.montant.toString()), 0);
  }, [expenses]);

  const monthTotal = useMemo(() => {
    const now = new Date();
    const currentMonth = now.getMonth();
    const currentYear = now.getFullYear();

    return expenses
      .filter((expense) => {
        const expenseDate = new Date(expense.date_depense);
        return (
          expenseDate.getMonth() === currentMonth &&
          expenseDate.getFullYear() === currentYear
        );
      })
      .reduce((sum, expense) => sum + parseFloat(expense.montant.toString()), 0);
  }, [expenses]);

  const yearTotal = useMemo(() => {
    const currentYear = new Date().getFullYear();

    return expenses
      .filter((expense) => {
        const expenseDate = new Date(expense.date_depense);
        return expenseDate.getFullYear() === currentYear;
      })
      .reduce((sum, expense) => sum + parseFloat(expense.montant.toString()), 0);
  }, [expenses]);

  const totalFiltered = useMemo(() => {
    return filteredExpenses.reduce(
      (sum, expense) => sum + parseFloat(expense.montant.toString()),
      0
    );
  }, [filteredExpenses]);

  const chartData = useMemo(() => {
    const monthlyData: { [key: string]: number } = {};
    const currentDate = new Date();

    for (let i = 11; i >= 0; i--) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
      const monthKey = date.toLocaleDateString('fr-FR', { month: 'short', year: '2-digit' });
      monthlyData[monthKey] = 0;
    }

    expenses.forEach((expense) => {
      const expenseDate = new Date(expense.date_depense);
      const monthsDiff =
        (currentDate.getFullYear() - expenseDate.getFullYear()) * 12 +
        (currentDate.getMonth() - expenseDate.getMonth());

      if (monthsDiff >= 0 && monthsDiff < 12) {
        const monthKey = expenseDate.toLocaleDateString('fr-FR', { month: 'short', year: '2-digit' });
        monthlyData[monthKey] += parseFloat(expense.montant.toString());
      }
    });

    return Object.entries(monthlyData).map(([name, total]) => ({
      name,
      total: Math.round(total),
    }));
  }, [expenses]);

  const clearFilters = () => {
    setDateFilter({ start: '', end: '' });
    setCategoryFilter('all');
    setSearchTerm('');
  };

  const hasActiveFilter = dateFilter.start || dateFilter.end || categoryFilter !== 'all' || searchTerm;

  const getCategoryLabel = (value: string) => {
    return CATEGORIES.find((c) => c.value === value)?.label || value;
  };

  const getPaymentMethodLabel = (value: string) => {
    return METHODES_PAIEMENT.find((m) => m.value === value)?.label || value;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-5 tablet-sm:space-y-6 pb-6 overflow-x-hidden" style={{ WebkitTextSizeAdjust: '100%' }}>
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sm:gap-4">
        <div>
          <h2 className="text-lg sm:text-xl tablet-sm:text-2xl font-bold text-gray-900">Gestion des Dépenses</h2>
          <p className="text-sm tablet-sm:text-base text-gray-600">Analysez et suivez vos dépenses en temps réel</p>
        </div>
        {can.createSale() && (
          <button
            onClick={() => setShowNewExpense(true)}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2 tablet-sm:px-5 tablet-sm:py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition shadow-sm min-h-[44px] tablet-sm:min-h-[48px] text-sm tablet-sm:text-base touch-manipulation"
          >
            <Plus className="w-4 h-4 tablet-sm:w-5 tablet-sm:h-5" />
            Nouvelle dépense
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 tablet-sm:grid-cols-4 gap-3">
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all p-3 sm:p-4 min-w-0">
          <p className="text-[10px] font-medium text-slate-500 uppercase tracking-wider leading-tight mb-2">
            Aujourd'hui
          </p>
          {(() => {
            const formatted = formatCurrencyScalable(todayTotal);
            return (
              <div className={formatted.containerClasses}>
                <p className={`${formatted.numberClasses} text-blue-700 leading-none overflow-hidden text-ellipsis`}>
                  {formatted.number}
                </p>
                <span className={formatted.currencyClasses}>{formatted.currency}</span>
              </div>
            );
          })()}
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all p-3 sm:p-4 min-w-0">
          <p className="text-[10px] font-medium text-slate-500 uppercase tracking-wider leading-tight mb-2">
            Cette Semaine
          </p>
          {(() => {
            const formatted = formatCurrencyScalable(weekTotal);
            return (
              <div className={formatted.containerClasses}>
                <p className={`${formatted.numberClasses} text-teal-700 leading-none overflow-hidden text-ellipsis`}>
                  {formatted.number}
                </p>
                <span className={formatted.currencyClasses}>{formatted.currency}</span>
              </div>
            );
          })()}
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all p-3 sm:p-4 min-w-0">
          <p className="text-[10px] font-medium text-slate-500 uppercase tracking-wider leading-tight mb-2">
            Ce Mois-Ci
          </p>
          {(() => {
            const formatted = formatCurrencyScalable(monthTotal);
            return (
              <div className={formatted.containerClasses}>
                <p className={`${formatted.numberClasses} text-amber-700 leading-none overflow-hidden text-ellipsis`}>
                  {formatted.number}
                </p>
                <span className={formatted.currencyClasses}>{formatted.currency}</span>
              </div>
            );
          })()}
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all p-3 sm:p-4 min-w-0">
          <p className="text-[10px] font-medium text-slate-500 uppercase tracking-wider leading-tight mb-2">
            Total Annuel
          </p>
          {(() => {
            const formatted = formatCurrencyScalable(yearTotal);
            return (
              <div className={formatted.containerClasses}>
                <p className={`${formatted.numberClasses} text-emerald-700 leading-none overflow-hidden text-ellipsis`}>
                  {formatted.number}
                </p>
                <span className={formatted.currencyClasses}>{formatted.currency}</span>
              </div>
            );
          })()}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Évolution des dépenses</h3>
            <p className="text-sm text-gray-500">12 derniers mois</p>
          </div>
          <div className="p-2 bg-blue-50 rounded-lg">
            <TrendingDown className="w-5 h-5 text-blue-600" />
          </div>
        </div>
        <ResponsiveContainer width="100%" height={300}>
          <AreaChart data={chartData}>
            <defs>
              <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
            <XAxis
              dataKey="name"
              stroke="#6b7280"
              style={{ fontSize: '12px' }}
            />
            <YAxis
              stroke="#6b7280"
              style={{ fontSize: '12px' }}
              tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: 'white',
                border: '1px solid #e5e7eb',
                borderRadius: '8px',
                boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)',
              }}
              formatter={(value: number) => [formatCurrency(value), 'Dépenses']}
            />
            <Area
              type="monotone"
              dataKey="total"
              stroke="#3b82f6"
              strokeWidth={2}
              fill="url(#colorTotal)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 sm:p-6">
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          <div className="flex-1">
            <input
              type="text"
              placeholder="Rechercher une dépense..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-4 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
            />
          </div>

          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg transition-all whitespace-nowrap ${
              hasActiveFilter
                ? 'bg-blue-600 text-white hover:bg-blue-700'
                : 'bg-gray-50 text-gray-700 border border-gray-200 hover:bg-gray-100'
            }`}
          >
            <Calendar className="w-4 h-4 flex-shrink-0" />
            <span>Filtrer par période</span>
            {hasActiveFilter && (
              <span className="inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 text-xs font-bold bg-white text-blue-600 rounded-full">
                {[categoryFilter !== 'all', dateFilter.start, dateFilter.end, searchTerm].filter(Boolean).length}
              </span>
            )}
          </button>
        </div>

        {showFilters && (
          <div className="pt-4 border-t border-gray-200 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-normal text-gray-700 mb-2">Type de dépense</label>
                <div className="relative">
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="w-full appearance-none px-3 py-2.5 pr-10 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  >
                    <option value="all">Toutes les catégories</option>
                    {CATEGORIES.map((cat) => (
                      <option key={cat.value} value={cat.value}>
                        {cat.label}
                      </option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-normal text-gray-700 mb-2">Date début</label>
                <input
                  type="date"
                  value={dateFilter.start}
                  onChange={(e) => setDateFilter({ ...dateFilter, start: e.target.value })}
                  className="w-full px-3 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
              </div>

              <div>
                <label className="block text-xs font-normal text-gray-700 mb-2">Date fin</label>
                <input
                  type="date"
                  value={dateFilter.end}
                  onChange={(e) => setDateFilter({ ...dateFilter, end: e.target.value })}
                  className="w-full px-3 py-2.5 text-sm bg-gray-50 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
              </div>
            </div>

            {hasActiveFilter && (
              <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                <p className="text-sm text-gray-600">
                  <span className="font-semibold text-gray-900">{filteredExpenses.length}</span> résultat(s) • <span className="font-semibold text-blue-600">{formatCurrency(totalFiltered)}</span>
                </p>
                <button
                  onClick={clearFilters}
                  className="inline-flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-gray-700 hover:text-gray-900 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-lg transition-colors"
                >
                  <X className="w-3.5 h-3.5" />
                  Réinitialiser
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Premium Tablet Cards - iPad optimized (768px-1279px) */}
      <div className="hidden tablet-sm:block tablet-lg:hidden">
        <div className="grid grid-cols-1 tablet:grid-cols-2 gap-4">
          {filteredExpenses.map((expense) => {
            return (
              <div
                key={expense.id}
                className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 hover:shadow-md transition-all min-w-0"
              >
                {/* Nom de la dépense */}
                <div className="mb-3">
                  <h3 className="text-base font-semibold text-gray-900 truncate">{expense.nom}</h3>
                  <div className="flex items-center gap-2 mt-2">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-slate-100 text-slate-700">
                      {getCategoryLabel(expense.categorie)}
                    </span>
                  </div>
                </div>

                {/* Montant - Ligne propre */}
                <div className="py-4 border-y border-slate-100 flex justify-center">
                  <span className="financial-amount text-base text-gray-900">
                    <span className="financial-amount-number">{new Intl.NumberFormat('fr-FR').format(parseFloat(expense.montant.toString()))}</span>
                    <span className="financial-amount-currency">GNF</span>
                  </span>
                </div>

                {/* Date en bas */}
                <div className="mt-3 flex items-center justify-between">
                  <div>
                    <p className="text-xs text-slate-500">Date</p>
                    <p className="text-sm text-slate-900 font-medium mt-0.5">{formatDate(expense.date_depense)}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs text-slate-500">Paiement</p>
                    <p className="text-sm text-slate-900 font-medium mt-0.5">{getPaymentMethodLabel(expense.methode_paiement)}</p>
                  </div>
                </div>

                {expense.profiles?.full_name && (
                  <p className="text-xs text-slate-400 mt-3 pt-3 border-t border-slate-100 truncate">
                    Par: {expense.profiles.full_name}
                  </p>
                )}

                {/* Actions */}
                {expense.created_by === profile?.id && (
                  <button
                    onClick={() => handleDeleteExpense(expense.id)}
                    className="w-full mt-3 flex items-center justify-center gap-2 px-3 py-2 text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition touch-manipulation min-h-[44px]"
                    title="Supprimer"
                  >
                    <Trash2 className="w-4 h-4" />
                    <span className="text-sm font-medium">Supprimer</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Desktop Table - Large screens only (1280px+) */}
      <div className="hidden tablet-lg:block bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-3.5 text-left text-xs tablet-sm:text-sm font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-3.5 text-left text-xs tablet-sm:text-sm font-medium text-gray-500 uppercase tracking-wider">
                  Dépense
                </th>
                <th className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-3.5 text-left text-xs tablet-sm:text-sm font-medium text-gray-500 uppercase tracking-wider">
                  Catégorie
                </th>
                <th className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-3.5 text-right text-xs tablet-sm:text-sm font-medium text-gray-500 uppercase tracking-wider">
                  Montant
                </th>
                <th className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-3.5 text-left text-xs tablet-sm:text-sm font-medium text-gray-500 uppercase tracking-wider">
                  Paiement
                </th>
                <th className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-3.5 text-right text-xs tablet-sm:text-sm font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {filteredExpenses.map((expense) => (
                <tr key={expense.id} className="hover:bg-gray-50 transition touch-manipulation">
                  <td className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-4">
                    <div className="min-w-0">
                      <p className="text-sm tablet-sm:text-base font-medium text-gray-900">{formatDate(expense.date_depense)}</p>
                      {expense.profiles?.full_name && (
                        <p className="text-xs tablet-sm:text-sm text-gray-500">{expense.profiles.full_name}</p>
                      )}
                    </div>
                  </td>
                  <td className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-4">
                    <p className="text-sm tablet-sm:text-base font-medium text-gray-900 truncate">{expense.nom}</p>
                    {expense.description && (
                      <p className="text-xs tablet-sm:text-sm text-gray-500 mt-0.5 line-clamp-1">{expense.description}</p>
                    )}
                  </td>
                  <td className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-4">
                    <span className="inline-flex items-center px-2 tablet-sm:px-2.5 py-1 rounded-md text-xs tablet-sm:text-sm font-medium bg-gray-100 text-gray-700">
                      {getCategoryLabel(expense.categorie)}
                    </span>
                  </td>
                  <td className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-4 text-right">
                    <span className="financial-amount text-[13px] text-gray-900">
                      <span className="financial-amount-number">{new Intl.NumberFormat('fr-FR').format(parseFloat(expense.montant.toString()))}</span>
                      <span className="financial-amount-currency">GNF</span>
                    </span>
                  </td>
                  <td className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-4">
                    <p className="text-sm tablet-sm:text-base text-gray-600">{getPaymentMethodLabel(expense.methode_paiement)}</p>
                  </td>
                  <td className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-4 text-right">
                    {expense.created_by === profile?.id && (
                      <button
                        onClick={() => handleDeleteExpense(expense.id)}
                        className="inline-flex items-center justify-center text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all touch-manipulation min-w-[44px] min-h-[44px] tablet-sm:min-w-[48px] tablet-sm:min-h-[48px]"
                        title="Supprimer"
                      >
                        <Trash2 className="w-4 h-4 tablet-sm:w-5 tablet-sm:h-5" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="tablet-sm:hidden space-y-3">
        {filteredExpenses.map((expense) => {
          return (
            <div
              key={expense.id}
              className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4 hover:shadow-md transition-all min-w-0"
            >
              {/* Nom de la dépense */}
              <div className="mb-3">
                <h3 className="text-sm font-semibold text-gray-900 truncate">{expense.nom}</h3>
                <div className="flex items-center gap-2 mt-2">
                  <span className="inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium bg-slate-100 text-slate-700">
                    {getCategoryLabel(expense.categorie)}
                  </span>
                </div>
              </div>

              {/* Montant - Ligne propre */}
              <div className="py-3 border-y border-slate-100 flex justify-center">
                <span className="financial-amount text-[13px] text-gray-900">
                  <span className="financial-amount-number">{new Intl.NumberFormat('fr-FR').format(parseFloat(expense.montant.toString()))}</span>
                  <span className="financial-amount-currency">GNF</span>
                </span>
              </div>

              {/* Date en bas */}
              <div className="mt-3 flex items-center justify-between">
                <div>
                  <p className="text-xs text-slate-500">Date</p>
                  <p className="text-sm text-slate-900 font-medium mt-0.5">{formatDate(expense.date_depense)}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-slate-500">Paiement</p>
                  <p className="text-sm text-slate-900 font-medium mt-0.5">{getPaymentMethodLabel(expense.methode_paiement)}</p>
                </div>
              </div>

              {expense.profiles?.full_name && (
                <p className="text-xs text-slate-400 mt-3 pt-3 border-t border-slate-100 truncate">
                  Par: {expense.profiles.full_name}
                </p>
              )}

              {/* Actions */}
              {expense.created_by === profile?.id && (
                <button
                  onClick={() => handleDeleteExpense(expense.id)}
                  className="w-full mt-3 flex items-center justify-center gap-2 px-3 py-2 text-sm font-medium text-red-600 bg-red-50 hover:bg-red-100 rounded-lg transition-colors touch-manipulation min-h-[44px]"
                >
                  <Trash2 className="w-4 h-4" />
                  Supprimer
                </button>
              )}
            </div>
          );
        })}
      </div>

      {filteredExpenses.length === 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-100 text-gray-400 mb-4">
            <Receipt className="w-8 h-8" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">Aucune dépense trouvée</h3>
          <p className="text-sm text-gray-500 mb-6 max-w-sm mx-auto">
            {hasActiveFilter
              ? 'Aucun résultat ne correspond à vos critères de recherche'
              : 'Commencez par enregistrer votre première dépense'}
          </p>
          {hasActiveFilter && (
            <button
              onClick={clearFilters}
              className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 hover:text-gray-900 bg-gray-50 hover:bg-gray-100 border border-gray-200 rounded-lg transition-colors"
            >
              <X className="w-4 h-4" />
              Effacer les filtres
            </button>
          )}
        </div>
      )}

      {showNewExpense && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-h-[90vh] flex flex-col overflow-hidden" style={{ maxWidth: 'min(600px, 100%)' }}>
            <div className="flex items-center justify-between px-6 py-5 border-b border-gray-200 flex-shrink-0">
              <div>
                <h2 className="text-xl font-bold text-gray-900">Nouvelle dépense</h2>
                <p className="text-sm text-gray-500 mt-0.5">Enregistrer une sortie d'argent</p>
              </div>
              <button
                onClick={() => {
                  setShowNewExpense(false);
                  setNewExpense({
                    nom: '',
                    montant: '',
                    date_depense: new Date().toISOString().split('T')[0],
                    categorie: 'autre',
                    methode_paiement: 'especes',
                    description: '',
                  });
                }}
                className="flex items-center justify-center w-9 h-9 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateExpense} className="flex flex-col flex-1 min-h-0">
              <div className="flex-1 overflow-y-auto overflow-x-hidden px-6 py-6 space-y-4">
                <div className="w-full">
                  <label className="block text-xs font-medium text-gray-700 mb-1.5">
                    Nom de la dépense <span className="text-red-500">*</span>
                  </label>
                  <div className="w-full overflow-hidden">
                    <input
                      type="text"
                      value={newExpense.nom}
                      onChange={(e) => setNewExpense({ ...newExpense, nom: e.target.value })}
                      placeholder="Ex: Achat riz, facture CIE, essence..."
                      required
                      className="w-full px-3 py-2 text-sm bg-gray-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all min-h-[40px]"
                    />
                  </div>
                </div>

                <div className="w-full">
                  <label className="block text-xs font-medium text-gray-700 mb-1.5">
                    Montant <span className="text-red-500">*</span>
                  </label>
                  <div className="w-full overflow-hidden">
                    <input
                      type="number"
                      value={newExpense.montant}
                      onChange={(e) => setNewExpense({ ...newExpense, montant: e.target.value })}
                      placeholder="0"
                      required
                      min="1"
                      step="1"
                      className="w-full px-3 py-2 text-sm bg-gray-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all min-h-[40px]"
                    />
                  </div>
                </div>

                <div className="w-full">
                  <label className="block text-xs font-medium text-gray-700 mb-1.5">
                    Date <span className="text-red-500">*</span>
                  </label>
                  <div className="w-full overflow-hidden">
                    <input
                      type="date"
                      value={newExpense.date_depense}
                      onChange={(e) => setNewExpense({ ...newExpense, date_depense: e.target.value })}
                      required
                      className="w-full px-3 py-2 text-sm bg-gray-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all min-h-[40px] [&::-webkit-calendar-picker-indicator]:opacity-70 [&::-webkit-calendar-picker-indicator]:cursor-pointer [&::-webkit-datetime-edit-fields-wrapper]:py-0 [&::-webkit-datetime-edit]:leading-[1.2]"
                      style={{ WebkitAppearance: 'none', colorScheme: 'light' }}
                    />
                  </div>
                </div>

                <div className="w-full">
                  <label className="block text-xs font-medium text-gray-700 mb-1.5">
                    Type de dépense <span className="text-red-500">*</span>
                  </label>
                  <div className="w-full overflow-hidden">
                    <div className="relative">
                      <select
                        value={newExpense.categorie}
                        onChange={(e) => setNewExpense({ ...newExpense, categorie: e.target.value })}
                        required
                        className="w-full appearance-none px-3 py-2 pr-10 text-sm bg-gray-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all min-h-[40px]"
                      >
                        {CATEGORIES.map((cat) => (
                          <option key={cat.value} value={cat.value}>
                            {cat.label} - {cat.description}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                    </div>
                  </div>
                </div>

                <div className="w-full">
                  <label className="block text-xs font-medium text-gray-700 mb-1.5">
                    Paiement <span className="text-red-500">*</span>
                  </label>
                  <div className="w-full overflow-hidden">
                    <div className="relative">
                      <select
                        value={newExpense.methode_paiement}
                        onChange={(e) => setNewExpense({ ...newExpense, methode_paiement: e.target.value })}
                        required
                        className="w-full appearance-none px-3 py-2 pr-10 text-sm bg-gray-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all min-h-[40px]"
                      >
                        {METHODES_PAIEMENT.map((method) => (
                          <option key={method.value} value={method.value}>
                            {method.label}
                          </option>
                        ))}
                      </select>
                      <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
                    </div>
                  </div>
                </div>

                <div className="w-full">
                  <label className="block text-xs font-medium text-gray-700 mb-1.5">
                    Note (optionnelle)
                  </label>
                  <div className="w-full overflow-hidden">
                    <textarea
                      value={newExpense.description}
                      onChange={(e) => setNewExpense({ ...newExpense, description: e.target.value })}
                      placeholder="Ajouter des détails supplémentaires..."
                      rows={2}
                      className="w-full px-3 py-2 text-sm bg-gray-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none transition-all"
                    />
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 px-6 py-4 border-t border-gray-200 bg-gray-50 flex-shrink-0">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => {
                    setShowNewExpense(false);
                    setNewExpense({
                      nom: '',
                      montant: '',
                      date_depense: new Date().toISOString().split('T')[0],
                      categorie: 'autre',
                      methode_paiement: 'especes',
                      description: '',
                    });
                  }}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-white hover:bg-gray-50 border border-gray-200 rounded-lg transition-colors disabled:opacity-50 min-h-[40px]"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition-colors disabled:opacity-50 min-h-[40px]"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                      <span>Enregistrement...</span>
                    </>
                  ) : (
                    <span>Enregistrer</span>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
