import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { Profile } from '../types';
import { Users, Plus, Power, Check, X, Shield, AlertCircle, Edit2, Trash2 } from 'lucide-react';

export const UserManagement: React.FC = () => {
  const { profile } = useAuth();
  const [users, setUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [selectedUser, setSelectedUser] = useState<Profile | null>(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [newUser, setNewUser] = useState({
    email: '',
    full_name: '',
    password: '',
    role: 'gestionnaire' as 'admin' | 'gestionnaire',
  });

  const [editUser, setEditUser] = useState({
    full_name: '',
    email: '',
    password: '',
    role: 'gestionnaire' as 'admin' | 'gestionnaire',
  });

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async () => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setUsers(data || []);
    } catch (err: any) {
      console.error('Erreur chargement utilisateurs:', err);
      setError('Erreur lors du chargement des utilisateurs');
    } finally {
      setLoading(false);
    }
  };

  const handleAddUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);

    try {
      const { data: session } = await supabase.auth.getSession();
      if (!session.session) {
        throw new Error('Session non trouvée');
      }

      const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/create-user`;
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.session.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: newUser.email,
          password: newUser.password,
          full_name: newUser.full_name,
          role: newUser.role,
          created_by: profile?.id,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erreur lors de la création');
      }

      setSuccess(`${newUser.role === 'admin' ? 'Administrateur' : 'Gestionnaire'} créé avec succès !`);
      setShowAddModal(false);
      setNewUser({ email: '', full_name: '', password: '', role: 'gestionnaire' });
      setTimeout(() => setSuccess(''), 5000);
      loadUsers();
    } catch (err: any) {
      console.error('Erreur création utilisateur:', err);
      setError(err.message || 'Erreur lors de la création');
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (userId: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('profiles')
        .update({ is_active: !currentStatus })
        .eq('id', userId);

      if (error) throw error;
      loadUsers();
      setSuccess(`Utilisateur ${!currentStatus ? 'activé' : 'désactivé'} avec succès`);
      setTimeout(() => setSuccess(''), 3000);
    } catch (err: any) {
      setError(err.message || 'Erreur lors de la mise à jour');
    }
  };

  const handleEditUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;

    setError('');
    setSuccess('');
    setSubmitting(true);

    try {
      const { data: session } = await supabase.auth.getSession();
      if (!session.session) {
        throw new Error('Session non trouvée');
      }

      const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/update-user`;
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.session.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_id: selectedUser.id,
          full_name: editUser.full_name,
          email: editUser.email,
          password: editUser.password || undefined,
          role: editUser.role,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erreur lors de la modification');
      }

      setSuccess('Utilisateur modifié avec succès !');
      setShowEditModal(false);
      setSelectedUser(null);
      setEditUser({ full_name: '', email: '', password: '', role: 'gestionnaire' });
      setTimeout(() => setSuccess(''), 5000);
      loadUsers();
    } catch (err: any) {
      console.error('Erreur modification utilisateur:', err);
      setError(err.message || 'Erreur lors de la modification');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteUser = async () => {
    if (!selectedUser) return;

    setError('');
    setSuccess('');
    setSubmitting(true);

    try {
      const { data: session } = await supabase.auth.getSession();
      if (!session.session) {
        throw new Error('Session non trouvée');
      }

      const apiUrl = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/delete-user`;
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.session.access_token}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          user_id: selectedUser.id,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Erreur lors de la suppression');
      }

      setSuccess('Utilisateur supprimé avec succès !');
      setShowDeleteModal(false);
      setSelectedUser(null);
      setTimeout(() => setSuccess(''), 5000);
      loadUsers();
    } catch (err: any) {
      console.error('Erreur suppression utilisateur:', err);
      setError(err.message || 'Erreur lors de la suppression');
    } finally {
      setSubmitting(false);
    }
  };

  const openEditModal = (user: Profile) => {
    setSelectedUser(user);
    setEditUser({
      full_name: user.full_name || '',
      email: user.email,
      password: '',
      role: user.role as 'admin' | 'gestionnaire',
    });
    setError('');
    setShowEditModal(true);
  };

  const openDeleteModal = (user: Profile) => {
    setSelectedUser(user);
    setError('');
    setShowDeleteModal(true);
  };

  const getRoleLabel = (role: string) => {
    const labels: Record<string, string> = {
      super_admin: 'Super Admin',
      admin: 'Administrateur',
      gestionnaire: 'Gestionnaire',
    };
    return labels[role] || role;
  };

  const getRoleBadgeColor = (role: string) => {
    const colors: Record<string, string> = {
      super_admin: 'bg-rose-50 text-rose-700',
      admin: 'bg-blue-50 text-blue-700',
      gestionnaire: 'bg-teal-50 text-teal-700',
    };
    return colors[role] || 'bg-slate-100 text-slate-700';
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  const adminCount = users.filter(u => u.role === 'admin' || u.role === 'super_admin').length;
  const canAddUser = adminCount < 2;

  return (
    <div className="max-w-full overflow-x-hidden space-y-4 sm:space-y-6" style={{ WebkitTextSizeAdjust: '100%', fontFamily: 'Inter, system-ui, -apple-system, sans-serif' }}>
      <div className="flex items-start sm:items-center justify-between gap-3 flex-col sm:flex-row">
        <div className="min-w-0 flex-1">
          <h2 className="text-lg sm:text-xl font-bold text-gray-900">Gestion des Utilisateurs</h2>
          <p className="text-xs sm:text-sm text-gray-600 mt-1">
            {adminCount}/2 administrateurs • {users.filter(u => u.role === 'gestionnaire').length} gestionnaires
          </p>
        </div>
        <button
          onClick={() => {
            setError('');
            setShowAddModal(true);
          }}
          disabled={!canAddUser}
          className="inline-flex items-center gap-1.5 bg-blue-600 text-white px-3 py-2 rounded-lg hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed text-sm font-medium whitespace-nowrap flex-shrink-0"
          style={{ minHeight: '36px', fontSize: '13px' }}
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Ajouter un utilisateur</span>
          <span className="sm:hidden">Ajouter</span>
        </button>
      </div>

      {!canAddUser && (
        <div className="bg-amber-50 border border-amber-200 text-amber-800 px-3 sm:px-4 py-2 sm:py-3 rounded-lg flex items-center gap-2">
          <AlertCircle className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
          <span className="text-xs sm:text-sm">Nombre maximum d'administrateurs atteint (2/2)</span>
        </div>
      )}

      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-3 sm:px-4 py-2 sm:py-3 rounded-lg flex items-center gap-2">
          <AlertCircle className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
          <span className="text-xs sm:text-sm flex-1">{error}</span>
          <button onClick={() => setError('')} className="ml-auto flex-shrink-0">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {success && (
        <div className="bg-green-50 border border-green-200 text-green-700 px-3 sm:px-4 py-2 sm:py-3 rounded-lg flex items-center gap-2">
          <Check className="w-4 h-4 sm:w-5 sm:h-5 flex-shrink-0" />
          <span className="text-xs sm:text-sm flex-1">{success}</span>
          <button onClick={() => setSuccess('')} className="ml-auto flex-shrink-0">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Mobile Cards - < 768px */}
      <div className="md:hidden space-y-3">
        {users.map((user) => (
          <div key={user.id} className="bg-white rounded-2xl shadow-sm border border-slate-100 p-4 overflow-hidden min-w-0">
            {/* Identité */}
            <div className="mb-3">
              <h3 className="font-semibold text-gray-900 text-base truncate">{user.full_name || 'Sans nom'}</h3>
              <p className="text-sm text-slate-500 truncate mt-0.5">{user.email}</p>
            </div>

            {/* Rôle & Statut - Ligne horizontale */}
            <div className="flex items-center gap-2 mb-3">
              <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs font-medium ${getRoleBadgeColor(user.role)}`}>
                {user.role === 'super_admin' && <Shield className="w-3 h-3" />}
                {getRoleLabel(user.role)}
              </span>
              <span className={`inline-flex items-center px-2 py-0.5 rounded-md text-xs font-medium ${user.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                {user.is_active ? 'Actif' : 'Inactif'}
              </span>
            </div>

            {/* Dernière connexion */}
            <p className="text-[11px] text-slate-400 mb-3 pb-3 border-b border-slate-100">
              Dernière connexion : {user.last_login ? new Date(user.last_login).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }) : 'Jamais'}
            </p>

            {/* Actions */}
            {(user.role === 'gestionnaire' || user.role === 'admin') && user.id !== profile?.id && user.role !== 'super_admin' && (
              <div className="flex items-center justify-end gap-2">
                <button
                  onClick={() => openEditModal(user)}
                  className="inline-flex items-center justify-center w-9 h-9 text-blue-600 hover:bg-blue-50 rounded-lg transition touch-manipulation"
                  title="Modifier"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleToggleActive(user.id, user.is_active)}
                  className={`inline-flex items-center justify-center w-9 h-9 rounded-lg transition touch-manipulation ${user.is_active ? 'text-orange-600 hover:bg-orange-50' : 'text-emerald-600 hover:bg-emerald-50'}`}
                  title={user.is_active ? 'Désactiver' : 'Activer'}
                >
                  <Power className="w-4 h-4" />
                </button>
                <button
                  onClick={() => openDeleteModal(user)}
                  className="inline-flex items-center justify-center w-9 h-9 text-red-600 hover:bg-red-50 rounded-lg transition touch-manipulation"
                  title="Supprimer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            )}
            {user.role === 'super_admin' && (
              <div className="text-center">
                <span className="text-xs text-slate-400">Super administrateur</span>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Tablet/iPad Cards - 768px to 1023px */}
      <div className="hidden md:grid lg:hidden grid-cols-2 gap-4">
        {users.map((user) => (
          <div key={user.id} className="bg-white rounded-2xl shadow-sm border border-slate-100 p-5 hover:shadow-md transition-all min-w-0">
            {/* Identité */}
            <div className="mb-3">
              <h3 className="font-semibold text-gray-900 text-base truncate">{user.full_name || 'Sans nom'}</h3>
              <p className="text-sm text-slate-500 truncate mt-1">{user.email}</p>
            </div>

            {/* Rôle & Statut - Ligne horizontale */}
            <div className="flex items-center gap-2 pb-3 mb-3 border-b border-slate-100">
              <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium ${getRoleBadgeColor(user.role)}`}>
                {user.role === 'super_admin' && <Shield className="w-3 h-3" />}
                {getRoleLabel(user.role)}
              </span>
              <span className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-medium ${user.is_active ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'}`}>
                {user.is_active ? 'Actif' : 'Inactif'}
              </span>
            </div>

            {/* Dernière connexion */}
            <p className="text-[11px] text-slate-400 mb-3">
              Dernière connexion : {user.last_login ? new Date(user.last_login).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' }) : 'Jamais'}
            </p>

            {/* Actions - Coin inférieur droit */}
            {(user.role === 'gestionnaire' || user.role === 'admin') && user.id !== profile?.id && user.role !== 'super_admin' && (
              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  onClick={() => openEditModal(user)}
                  className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] text-blue-600 hover:bg-blue-50 rounded-lg transition touch-manipulation"
                  title="Modifier"
                >
                  <Edit2 className="w-4 h-4" />
                </button>
                <button
                  onClick={() => handleToggleActive(user.id, user.is_active)}
                  className={`inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-lg transition touch-manipulation ${user.is_active ? 'text-orange-600 hover:bg-orange-50' : 'text-emerald-600 hover:bg-emerald-50'}`}
                  title={user.is_active ? 'Désactiver' : 'Activer'}
                >
                  <Power className="w-4 h-4" />
                </button>
                <button
                  onClick={() => openDeleteModal(user)}
                  className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] text-red-600 hover:bg-red-50 rounded-lg transition touch-manipulation"
                  title="Supprimer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            )}
            {user.role === 'super_admin' && (
              <div className="pt-3 border-t border-slate-100 text-center">
                <span className="text-xs text-slate-400">Super administrateur</span>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Desktop Table - >= 1024px ONLY */}
      <div
        className="table-desktop-only bg-white rounded-2xl shadow-sm border border-slate-100 overflow-hidden"
        style={{ display: typeof window !== 'undefined' && window.innerWidth < 1024 ? 'none' : undefined }}
      >
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Utilisateur</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rôle</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Statut</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Dernière connexion</th>
                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {users.map((user) => (
                <tr key={user.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4">
                    <div>
                      <div className="font-medium text-gray-900">{user.full_name || 'Sans nom'}</div>
                      <div className="text-sm text-gray-500">{user.email}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium border ${getRoleBadgeColor(user.role)}`}>
                      {user.role === 'super_admin' && <Shield className="w-3 h-3" />}
                      {getRoleLabel(user.role)}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${user.is_active ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                      {user.is_active ? 'Actif' : 'Inactif'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-500">
                    {user.last_login ? new Date(user.last_login).toLocaleString('fr-FR') : 'Jamais'}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {(user.role === 'gestionnaire' || user.role === 'admin') && user.id !== profile?.id && user.role !== 'super_admin' && (
                        <>
                          <button
                            onClick={() => openEditModal(user)}
                            className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-800"
                          >
                            <Edit2 className="w-4 h-4" />
                            Modifier
                          </button>
                          <button
                            onClick={() => handleToggleActive(user.id, user.is_active)}
                            className={`inline-flex items-center gap-1 text-sm font-medium ${user.is_active ? 'text-orange-600 hover:text-orange-800' : 'text-green-600 hover:text-green-800'}`}
                          >
                            <Power className="w-4 h-4" />
                            {user.is_active ? 'Désactiver' : 'Activer'}
                          </button>
                          <button
                            onClick={() => openDeleteModal(user)}
                            className="inline-flex items-center gap-1 text-sm font-medium text-red-600 hover:text-red-800"
                          >
                            <Trash2 className="w-4 h-4" />
                            Supprimer
                          </button>
                        </>
                      )}
                      {user.role === 'super_admin' && (
                        <span className="text-sm text-gray-400">—</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {showEditModal && selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-4 sm:p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg sm:text-xl font-bold text-gray-900">Modifier l'utilisateur</h3>
              <button onClick={() => {
                setShowEditModal(false);
                setSelectedUser(null);
                setError('');
                setEditUser({ full_name: '', email: '', password: '', role: 'gestionnaire' });
              }} className="text-gray-400 hover:text-gray-600">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleEditUser} className="space-y-3 sm:space-y-4">
              <div>
                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">Rôle *</label>
                <select
                  value={editUser.role}
                  onChange={(e) => setEditUser({ ...editUser, role: e.target.value as 'admin' | 'gestionnaire' })}
                  required
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="gestionnaire">Gestionnaire</option>
                  <option value="admin" disabled={!canAddUser && editUser.role !== 'admin'}>
                    Administrateur {!canAddUser && editUser.role !== 'admin' && '(limite atteinte)'}
                  </option>
                </select>
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">Nom complet *</label>
                <input
                  type="text"
                  value={editUser.full_name}
                  onChange={(e) => setEditUser({ ...editUser, full_name: e.target.value })}
                  required
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">Email *</label>
                <input
                  type="email"
                  value={editUser.email}
                  onChange={(e) => setEditUser({ ...editUser, email: e.target.value })}
                  required
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">Nouveau mot de passe (optionnel)</label>
                <input
                  type="password"
                  value={editUser.password}
                  onChange={(e) => setEditUser({ ...editUser, password: e.target.value })}
                  minLength={6}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <p className="text-[10px] sm:text-xs text-gray-500 mt-1">Laissez vide pour ne pas changer le mot de passe</p>
              </div>

              <div className="flex gap-2 sm:gap-3 pt-3 sm:pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowEditModal(false);
                    setSelectedUser(null);
                    setError('');
                    setEditUser({ full_name: '', email: '', password: '', role: 'gestionnaire' });
                  }}
                  className="flex-1 px-3 sm:px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition text-sm"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 px-3 sm:px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition disabled:opacity-50 text-sm"
                >
                  {submitting ? 'Modification...' : 'Modifier'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showDeleteModal && selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-4 sm:p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg sm:text-xl font-bold text-gray-900">Confirmer la suppression</h3>
              <button onClick={() => {
                setShowDeleteModal(false);
                setSelectedUser(null);
                setError('');
              }} className="text-gray-400 hover:text-gray-600">
                <X className="w-6 h-6" />
              </button>
            </div>

            <div className="space-y-3 sm:space-y-4">
              <div className="bg-red-50 border border-red-200 rounded-lg p-3 sm:p-4">
                <p className="text-xs sm:text-sm text-red-800">
                  <strong>Attention :</strong> Cette action est irréversible. L'utilisateur et toutes ses données seront définitivement supprimés.
                </p>
              </div>

              <div className="border border-gray-200 rounded-lg p-3 sm:p-4">
                <p className="text-xs sm:text-sm text-gray-600 mb-2">Utilisateur à supprimer :</p>
                <div className="font-medium text-gray-900 text-sm">{selectedUser.full_name || 'Sans nom'}</div>
                <div className="text-xs sm:text-sm text-gray-500">{selectedUser.email}</div>
              </div>

              <div className="flex gap-2 sm:gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setShowDeleteModal(false);
                    setSelectedUser(null);
                    setError('');
                  }}
                  className="flex-1 px-3 sm:px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition text-sm"
                >
                  Annuler
                </button>
                <button
                  onClick={handleDeleteUser}
                  disabled={submitting}
                  className="flex-1 px-3 sm:px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition disabled:opacity-50 text-sm"
                >
                  {submitting ? 'Suppression...' : 'Supprimer'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-4 sm:p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg sm:text-xl font-bold text-gray-900">Ajouter un utilisateur</h3>
              <button onClick={() => {
                setShowAddModal(false);
                setError('');
                setNewUser({ email: '', full_name: '', password: '', role: 'gestionnaire' });
              }} className="text-gray-400 hover:text-gray-600">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleAddUser} className="space-y-3 sm:space-y-4">
              <div>
                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">Rôle *</label>
                <select
                  value={newUser.role}
                  onChange={(e) => setNewUser({ ...newUser, role: e.target.value as 'admin' | 'gestionnaire' })}
                  required
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="gestionnaire">Gestionnaire</option>
                  <option value="admin" disabled={!canAddUser}>Administrateur {!canAddUser && '(limite atteinte)'}</option>
                </select>
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">Nom complet *</label>
                <input
                  type="text"
                  value={newUser.full_name}
                  onChange={(e) => setNewUser({ ...newUser, full_name: e.target.value })}
                  required
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">Email *</label>
                <input
                  type="email"
                  value={newUser.email}
                  onChange={(e) => setNewUser({ ...newUser, email: e.target.value })}
                  required
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-xs sm:text-sm font-medium text-gray-700 mb-1">Mot de passe temporaire *</label>
                <input
                  type="password"
                  value={newUser.password}
                  onChange={(e) => setNewUser({ ...newUser, password: e.target.value })}
                  required
                  minLength={6}
                  className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <p className="text-[10px] sm:text-xs text-gray-500 mt-1">Minimum 6 caractères</p>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-2 sm:p-3">
                <p className="text-xs sm:text-sm text-blue-800">
                  <strong>Permissions :</strong>
                  {newUser.role === 'admin' && ' Accès complet à toutes les fonctionnalités incluant les paramètres.'}
                  {newUser.role === 'gestionnaire' && ' Accès complet à toutes les fonctionnalités sauf les paramètres.'}
                </p>
              </div>

              <div className="flex gap-2 sm:gap-3 pt-3 sm:pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddModal(false);
                    setError('');
                    setNewUser({ email: '', full_name: '', password: '', role: 'gestionnaire' });
                  }}
                  className="flex-1 px-3 sm:px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition text-sm"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 px-3 sm:px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition disabled:opacity-50 text-sm"
                >
                  {submitting ? 'Création...' : 'Créer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
