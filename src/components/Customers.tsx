import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { usePermissions } from '../hooks/usePermissions';
import { Plus, Search, Edit2, Trash2, User, AlertCircle, Lock } from 'lucide-react';
import { Customer, formatCurrency, formatDate } from '../types';
import { formatCurrencyScalable } from '../utils/formatCurrencyScalable';

export const Customers: React.FC = () => {
  const { profile } = useAuth();
  const { can } = usePermissions();
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState<Customer | null>(null);

  const [formData, setFormData] = useState({
    nom: '',
    email: '',
    telephone: '',
    adresse: '',
  });

  useEffect(() => {
    loadCustomers();
  }, []);

  const loadCustomers = async () => {
    setLoading(true);
    try {
      const { data } = await supabase
        .from('customers')
        .select('*, profiles(full_name)')
        .order('nom');

      if (data) setCustomers(data);
    } catch (error) {
      console.error('[Customers] Error loading customers:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (editingCustomer) {
        await supabase.from('customers').update(formData).eq('id', editingCustomer.id);
      } else {
        await supabase.from('customers').insert({
          ...formData,
          company_id: profile?.company_id,
          created_by: profile?.id,
        });
      }

      resetForm();
      loadCustomers();
    } catch (error) {
      console.error('[Customers] Error submitting customer:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce client ?')) {
      try {
        await supabase.from('customers').delete().eq('id', id);
        loadCustomers();
      } catch (error) {
        console.error('[Customers] Error deleting customer:', error);
      }
    }
  };

  const resetForm = () => {
    setFormData({ nom: '', email: '', telephone: '', adresse: '' });
    setEditingCustomer(null);
    setShowModal(false);
  };

  const openEditModal = (customer: Customer) => {
    setEditingCustomer(customer);
    setFormData({
      nom: customer.nom,
      email: customer.email || '',
      telephone: customer.telephone || '',
      adresse: customer.adresse || '',
    });
    setShowModal(true);
  };

  const filteredCustomers = customers.filter((customer) =>
    customer.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    customer.telephone?.includes(searchTerm)
  );

  const debtors = customers.filter(c => c.solde_du > 0);

  if (!can.viewCustomers()) {
    return (
      <div className="text-center py-12">
        <Lock className="w-16 h-16 text-gray-400 mx-auto mb-4" />
        <h3 className="text-lg font-medium text-gray-900 mb-2">Accès restreint</h3>
        <p className="text-gray-600">Vous n'avez pas les permissions pour accéder aux clients.</p>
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
    <div className="space-y-4 sm:space-y-5 tablet-sm:space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 sm:gap-4">
        <div>
          <h2 className="slim-heading text-slate-900">Gestion des clients</h2>
          <p className="slim-body text-slate-600">{customers.length} client(s) au total</p>
        </div>
        {can.createCustomer() && (
          <button
            onClick={() => setShowModal(true)}
            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 tablet-sm:px-5 tablet-sm:py-2.5 rounded-lg transition shadow-sm font-medium min-h-[44px] tablet-sm:min-h-[48px] text-sm tablet-sm:text-base touch-manipulation"
          >
            <Plus className="w-4 h-4 tablet-sm:w-5 tablet-sm:h-5" />
            Nouveau client
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 tablet-sm:grid-cols-3 gap-3">
        <div className="slim-stat-card">
          <div className="flex items-start justify-between mb-3">
            <span className="slim-stat-card-label">Total Clients</span>
            <div className="bg-blue-50 rounded-lg p-1.5 flex-shrink-0">
              <User className="w-3.5 h-3.5 text-blue-600" strokeWidth={2} />
            </div>
          </div>
          <div className="slim-stat-card-value">
            <span
              className="slim-amount text-slate-900"
              data-digits={String(customers.length).length}
              style={{ minWidth: 0 }}
            >
              {customers.length}
            </span>
          </div>
        </div>

        <div className="slim-stat-card">
          <div className="flex items-start justify-between mb-3">
            <span className="slim-stat-card-label">Débiteurs</span>
            <div className="bg-amber-50 rounded-lg p-1.5 flex-shrink-0">
              <AlertCircle className="w-3.5 h-3.5 text-amber-600" strokeWidth={2} />
            </div>
          </div>
          <div className="slim-stat-card-value">
            <span
              className="slim-amount text-amber-700"
              data-digits={String(debtors.length).length}
              style={{ minWidth: 0 }}
            >
              {debtors.length}
            </span>
          </div>
        </div>

        <div className="slim-stat-card sm:col-span-2 tablet-sm:col-span-1">
          <div className="flex items-start justify-between mb-3">
            <span className="slim-stat-card-label">Total Dû</span>
            <div className="bg-rose-50 rounded-lg p-1.5 flex-shrink-0">
              <AlertCircle className="w-3.5 h-3.5 text-rose-600" strokeWidth={2} />
            </div>
          </div>
          <div className="slim-stat-card-value">
            {(() => {
              const totalDu = debtors.reduce((sum, c) => sum + c.solde_du, 0);
              const formatted = new Intl.NumberFormat('fr-FR', {
                minimumFractionDigits: 0,
                maximumFractionDigits: 0,
              }).format(totalDu);
              const digits = String(totalDu).replace(/\D/g, '').length;
              return (
                <>
                  <span
                    className="slim-amount text-rose-700"
                    data-digits={digits}
                    style={{ minWidth: 0 }}
                  >
                    {formatted}
                  </span>
                  <span className="slim-currency text-rose-400">GNF</span>
                </>
              );
            })()}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-3 tablet-sm:p-4">
        <div>
          <input
            type="text"
            placeholder="Rechercher par nom, email ou téléphone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-3 tablet-sm:px-4 py-2 tablet-sm:py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm tablet-sm:text-base min-h-[44px] tablet-sm:min-h-[48px] touch-manipulation"
          />
        </div>
      </div>

      {/* Premium Tablet Cards - iPad optimized (768px-1279px) */}
      <div className="hidden tablet-sm:block tablet-lg:hidden">
        <div className="adaptive-grid">
          {filteredCustomers.map((customer) => (
            <div
              key={customer.id}
              className="adaptive-card hover:shadow-md transition-shadow"
              style={{ fontFamily: 'Inter, system-ui, -apple-system, sans-serif' }}
            >
              <div className="flex items-start gap-2.5 mb-2">
                <div className="w-10 h-10 bg-blue-50 rounded-full flex items-center justify-center flex-shrink-0">
                  <User className="w-5 h-5 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="adaptive-title text-slate-900">{customer.nom}</h3>
                  <p className="adaptive-caption text-slate-500 whitespace-nowrap">
                    {formatDate(customer.created_at)}
                  </p>
                </div>
              </div>

              {customer.solde_du > 0 && (
                <div className="mb-3 min-w-0">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-50 border border-red-100 min-w-0">
                    <span className="text-[10px] font-medium text-red-600 whitespace-nowrap flex-shrink-0">Dû:</span>
                    <span className="financial-amount text-[11px] text-red-700">
                      <span className="financial-amount-number">{new Intl.NumberFormat('fr-FR').format(customer.solde_du)}</span>
                      <span className="financial-amount-currency">GNF</span>
                    </span>
                  </div>
                </div>
              )}

              <div className="mb-3 pb-3 border-b border-slate-100 space-y-1.5">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="adaptive-caption text-slate-500 whitespace-nowrap flex-shrink-0">📞</span>
                  <span className="adaptive-subtitle text-slate-600 truncate">{customer.telephone || '-'}</span>
                </div>
                {customer.email && (
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="adaptive-caption text-slate-500 whitespace-nowrap flex-shrink-0">✉</span>
                    <span className="adaptive-subtitle text-slate-600 truncate">{customer.email}</span>
                  </div>
                )}
                {customer.adresse && (
                  <div className="min-w-0">
                    <span className="adaptive-caption text-slate-500 block mb-0.5">📍</span>
                    <p className="adaptive-subtitle text-slate-600 line-clamp-2">{customer.adresse}</p>
                  </div>
                )}
              </div>

              {(can.editCustomer() || can.deleteCustomer()) && (
                <div className="flex items-center gap-2">
                  {can.editCustomer() && (
                    <button
                      onClick={() => openEditModal(customer)}
                      className="adaptive-action-button flex-1 text-blue-600 bg-blue-50 hover:bg-blue-100"
                      title="Modifier"
                    >
                      <Edit2 />
                      <span className="adaptive-caption font-medium ml-1.5">Modifier</span>
                    </button>
                  )}
                  {can.deleteCustomer() && (
                    <button
                      onClick={() => handleDelete(customer.id)}
                      className="adaptive-action-button text-red-600 hover:bg-red-50"
                      title="Supprimer"
                    >
                      <Trash2 />
                    </button>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Desktop Table - Large screens only (1280px+) */}
      <div className="hidden tablet-lg:block bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-3.5 text-left text-xs tablet-sm:text-sm font-medium text-gray-500 uppercase">Client</th>
                <th className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-3.5 text-left text-xs tablet-sm:text-sm font-medium text-gray-500 uppercase">Contact</th>
                <th className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-3.5 text-left text-xs tablet-sm:text-sm font-medium text-gray-500 uppercase">Adresse</th>
                <th className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-3.5 text-left text-xs tablet-sm:text-sm font-medium text-gray-500 uppercase">Solde dû</th>
                {(can.editCustomer() || can.deleteCustomer()) && <th className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-3.5 text-right text-xs tablet-sm:text-sm font-medium text-gray-500 uppercase">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredCustomers.map((customer) => (
                <tr key={customer.id} className="hover:bg-gray-50 touch-manipulation">
                  <td className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 tablet-sm:w-10 tablet-sm:h-10 bg-blue-100 rounded-full flex items-center justify-center flex-shrink-0">
                        <User className="w-4 h-4 tablet-sm:w-5 tablet-sm:h-5 text-blue-600" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm tablet-sm:text-base font-medium text-gray-900 truncate">{customer.nom}</p>
                        <p className="text-xs tablet-sm:text-sm text-gray-500">{formatDate(customer.created_at)}</p>
                        {customer.profiles?.full_name && (
                          <p className="text-xs tablet-sm:text-sm text-gray-400">Créé par: {customer.profiles.full_name}</p>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-4">
                    <div className="text-sm tablet-sm:text-base">
                      {customer.email && <p className="text-gray-900 truncate">{customer.email}</p>}
                      {customer.telephone && <p className="text-gray-600">{customer.telephone}</p>}
                    </div>
                  </td>
                  <td className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-4 text-sm tablet-sm:text-base text-gray-600">
                    <span className="line-clamp-2">{customer.adresse || '-'}</span>
                  </td>
                  <td className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-4">
                    {customer.solde_du > 0 ? (
                      <span className="financial-amount text-[13px] text-red-600">
                        <span className="financial-amount-number">{new Intl.NumberFormat('fr-FR').format(customer.solde_du)}</span>
                        <span className="financial-amount-currency">GNF</span>
                      </span>
                    ) : (
                      <span className="text-sm tablet-sm:text-base text-green-600 font-medium">-</span>
                    )}
                  </td>
                  {(can.editCustomer() || can.deleteCustomer()) && (
                    <td className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-4">
                      <div className="flex items-center justify-end gap-2">
                        {can.editCustomer() && (
                          <button
                            onClick={() => openEditModal(customer)}
                            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition touch-manipulation min-w-[44px] min-h-[44px] tablet-sm:min-w-[48px] tablet-sm:min-h-[48px] flex items-center justify-center"
                            title="Modifier"
                          >
                            <Edit2 className="w-4 h-4 tablet-sm:w-5 tablet-sm:h-5" />
                          </button>
                        )}
                        {can.deleteCustomer() && (
                          <button
                            onClick={() => handleDelete(customer.id)}
                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition touch-manipulation min-w-[44px] min-h-[44px] tablet-sm:min-w-[48px] tablet-sm:min-h-[48px] flex items-center justify-center"
                            title="Supprimer"
                          >
                            <Trash2 className="w-4 h-4 tablet-sm:w-5 tablet-sm:h-5" />
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="tablet-sm:hidden space-y-3">
        {filteredCustomers.map((customer) => (
          <div
            key={customer.id}
            className="bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden"
            style={{ fontFamily: 'Inter, system-ui, -apple-system, sans-serif' }}
          >
            <div className="p-3.5">
              <div className="flex items-start gap-2.5 mb-2">
                <div className="w-10 h-10 bg-blue-50 rounded-full flex items-center justify-center flex-shrink-0">
                  <User className="w-5 h-5 text-blue-600" />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="slim-title text-slate-900 truncate" style={{ minWidth: 0 }}>
                    {customer.nom}
                  </h3>
                  <p className="slim-caption text-slate-500 mt-0.5 whitespace-nowrap">
                    {formatDate(customer.created_at)}
                  </p>
                </div>
              </div>

              {customer.solde_du > 0 && (
                <div className="mb-3 min-w-0">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-red-50 border border-red-100 min-w-0">
                    <span className="text-[10px] font-medium text-red-600 whitespace-nowrap flex-shrink-0">Dû:</span>
                    <span className="financial-amount text-[11px] text-red-700">
                      <span className="financial-amount-number">{new Intl.NumberFormat('fr-FR').format(customer.solde_du)}</span>
                      <span className="financial-amount-currency">GNF</span>
                    </span>
                  </div>
                </div>
              )}

              <div className="space-y-1.5 mb-3 pb-3 border-b border-slate-100">
                {customer.email && (
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-slate-400 flex-shrink-0 slim-caption">✉</span>
                    <span className="slim-caption text-slate-600 truncate" style={{ minWidth: 0 }}>
                      {customer.email}
                    </span>
                  </div>
                )}
                {customer.telephone && (
                  <div className="flex items-center gap-2">
                    <span className="text-slate-400 flex-shrink-0 slim-caption">📞</span>
                    <span className="slim-caption text-slate-600 whitespace-nowrap">{customer.telephone}</span>
                  </div>
                )}
                {customer.adresse && (
                  <div className="flex items-start gap-2 min-w-0">
                    <span className="text-slate-400 flex-shrink-0 slim-caption">📍</span>
                    <span className="slim-caption text-slate-600 line-clamp-2" style={{ minWidth: 0 }}>
                      {customer.adresse}
                    </span>
                  </div>
                )}
              </div>

              {(can.editCustomer() || can.deleteCustomer()) && (
                <div className="flex items-center gap-2">
                  {can.editCustomer() && (
                    <button
                      onClick={() => openEditModal(customer)}
                      className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 slim-label font-medium text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition touch-manipulation"
                      style={{ minHeight: '38px' }}
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      <span>Modifier</span>
                    </button>
                  )}
                  {can.deleteCustomer() && (
                    <button
                      onClick={() => handleDelete(customer.id)}
                      className="flex items-center justify-center p-2 text-red-600 hover:bg-red-50 rounded-lg transition touch-manipulation"
                      style={{ minWidth: '38px', minHeight: '38px' }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-xl font-bold text-gray-900">
                {editingCustomer ? 'Modifier le client' : 'Nouveau client'}
              </h3>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Nom *</label>
                <input
                  type="text"
                  value={formData.nom}
                  onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Téléphone</label>
                <input
                  type="tel"
                  value={formData.telephone}
                  onChange={(e) => setFormData({ ...formData, telephone: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Adresse</label>
                <textarea
                  value={formData.adresse}
                  onChange={(e) => setFormData({ ...formData, adresse: e.target.value })}
                  rows={2}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={resetForm}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition"
                >
                  {editingCustomer ? 'Mettre à jour' : 'Créer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
