import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { usePermissions } from '../hooks/usePermissions';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Package,
  Filter,
  ChevronDown,
  TrendingUp
} from 'lucide-react';
import { Product, Category, formatCurrency, getStockStatus, getStockBadgeColor } from '../types';
import { formatCurrencyScalable } from '../utils/formatCurrencyScalable';

export const Products: React.FC = () => {
  const { profile } = useAuth();
  const { can } = usePermissions();
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('');
  const [filterStock, setFilterStock] = useState<string>('');
  const [showModal, setShowModal] = useState(false);
  const [showStockModal, setShowStockModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [stockProduct, setStockProduct] = useState<Product | null>(null);

  const [formData, setFormData] = useState({
    code: '',
    nom: '',
    category_id: '',
    prix_vente: '',
    stock_actuel: '',
    stock_minimum: '',
    description: '',
  });

  const [stockQuantity, setStockQuantity] = useState('');
  const [stockComment, setStockComment] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      const [productsRes, categoriesRes] = await Promise.all([
        supabase.from('products').select('*, categories(nom), profiles(full_name)').order('created_at', { ascending: false }),
        supabase.from('categories').select('*').order('nom'),
      ]);

      if (productsRes.data) setProducts(productsRes.data);
      if (categoriesRes.data) setCategories(categoriesRes.data);
    } catch (error) {
      console.error('[Products] Error loading data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const productData = {
      code: formData.code,
      nom: formData.nom,
      category_id: formData.category_id || null,
      prix_vente: parseFloat(formData.prix_vente),
      stock_actuel: parseInt(formData.stock_actuel),
      stock_minimum: formData.stock_minimum ? parseInt(formData.stock_minimum) : 0,
      description: formData.description,
    };

    try {
      if (editingProduct) {
        await supabase.from('products').update(productData).eq('id', editingProduct.id);
      } else {
        await supabase.from('products').insert({
          ...productData,
          company_id: profile?.company_id,
          created_by: profile?.id,
        });
      }

      resetForm();
      loadData();
    } catch (error) {
      console.error('[Products] Error submitting product:', error);
    }
  };

  const handleStock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!stockProduct) return;

    const quantity = parseInt(stockQuantity);
    const newStock = stockProduct.stock_actuel + quantity;

    await supabase.from('products').update({ stock_actuel: newStock }).eq('id', stockProduct.id);

    await supabase.from('stock_movements').insert({
      product_id: stockProduct.id,
      type: 'approvisionnement',
      quantite: quantity,
      stock_avant: stockProduct.stock_actuel,
      stock_apres: newStock,
      commentaire: stockComment,
      company_id: profile?.company_id,
      user_id: profile?.id,
    });

    setShowStockModal(false);
    setStockProduct(null);
    setStockQuantity('');
    setStockComment('');
    loadData();
  };

  const handleDelete = async (id: string) => {
    if (confirm('Êtes-vous sûr de vouloir supprimer ce produit ?')) {
      try {
        await supabase.from('products').delete().eq('id', id);
        loadData();
      } catch (error) {
        console.error('[Products] Error deleting product:', error);
      }
    }
  };

  const resetForm = () => {
    setFormData({
      code: '',
      nom: '',
      category_id: '',
      prix_vente: '',
      stock_actuel: '',
      stock_minimum: '',
      description: '',
    });
    setEditingProduct(null);
    setShowModal(false);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      code: product.code,
      nom: product.nom,
      category_id: product.category_id || '',
      prix_vente: product.prix_vente.toString(),
      stock_actuel: product.stock_actuel.toString(),
      stock_minimum: product.stock_minimum.toString(),
      description: product.description || '',
    });
    setShowModal(true);
  };

  const openStockModal = (product: Product) => {
    setStockProduct(product);
    setShowStockModal(true);
  };

  const filteredProducts = products.filter((product) => {
    const matchesSearch = product.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         product.code.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !filterCategory || product.category_id === filterCategory;
    const status = getStockStatus(product);
    const matchesStock = !filterStock ||
      (filterStock === 'faible' && (status === 'rupture' || status === 'critique' || status === 'faible'));

    return matchesSearch && matchesCategory && matchesStock;
  });

  const canCreate = can.createProduct();
  const canEdit = can.editProduct();
  const canDelete = can.deleteProduct();
  const canModifyPrice = can.modifyPrice();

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
          <h2 className="text-lg sm:text-xl tablet-sm:text-2xl font-bold text-gray-900">Gestion des produits</h2>
          <p className="text-sm tablet-sm:text-base text-gray-600">{products.length} produit(s) au total</p>
        </div>
        {canCreate && (
          <button
            onClick={() => setShowModal(true)}
            className="w-full sm:w-auto flex items-center justify-center gap-2 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 tablet-sm:px-5 tablet-sm:py-2.5 rounded-lg transition shadow-sm font-medium min-h-[44px] tablet-sm:min-h-[48px] text-sm tablet-sm:text-base touch-manipulation"
          >
            <Plus className="w-4 h-4 tablet-sm:w-5 tablet-sm:h-5" />
            Nouveau produit
          </button>
        )}
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-3 tablet-sm:p-4">
        <div className="grid grid-cols-1 tablet-sm:grid-cols-2 tablet:grid-cols-3 gap-3">
          <div>
            <input
              type="text"
              placeholder="Rechercher par nom ou code..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-3 tablet-sm:px-4 py-2 tablet-sm:py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm tablet-sm:text-base min-h-[44px] tablet-sm:min-h-[48px] touch-manipulation"
            />
          </div>

          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-3 tablet-sm:px-4 py-2 tablet-sm:py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm tablet-sm:text-base min-h-[44px] tablet-sm:min-h-[48px] touch-manipulation"
          >
            <option value="">Toutes les catégories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>{cat.nom}</option>
            ))}
          </select>

          <select
            value={filterStock}
            onChange={(e) => setFilterStock(e.target.value)}
            className="px-3 tablet-sm:px-4 py-2 tablet-sm:py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm tablet-sm:text-base min-h-[44px] tablet-sm:min-h-[48px] touch-manipulation"
          >
            <option value="">Tous les stocks</option>
            <option value="faible">Stock faible</option>
          </select>
        </div>
      </div>

      {/* Premium Tablet Cards - iPad optimized (768px-1279px) */}
      <div className="hidden tablet-sm:block tablet-lg:hidden">
        <div className="grid grid-cols-1 tablet:grid-cols-2 lg:grid-cols-3 gap-3">
          {filteredProducts.map((product) => {
            const status = getStockStatus(product);
            return (
              <div
                key={product.id}
                className="bg-white rounded-2xl shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow min-w-0"
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-3 pb-3 border-b border-gray-100">
                  <div className="flex-1 min-w-0 pr-2">
                    <h3 className="text-sm font-semibold text-gray-900 truncate">{product.nom}</h3>
                    <p className="text-xs text-gray-500 font-mono mt-0.5">{product.code}</p>
                    {product.categories?.nom && (
                      <p className="text-[11px] text-gray-400 mt-0.5 truncate">{product.categories.nom}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className={`w-2.5 h-2.5 rounded-full ${getStockBadgeColor(status)}`}></span>
                  </div>
                </div>

                {/* Stock Info */}
                <div className="mb-3 pb-3 border-b border-gray-100">
                  <div className="flex items-baseline justify-between mb-1.5">
                    <span className="text-[11px] font-normal text-gray-500">Stock Actuel</span>
                    <span className={`text-lg font-semibold tabular-nums ${
                      product.stock_actuel <= product.stock_minimum ? 'text-red-600' :
                      product.stock_actuel <= product.stock_minimum * 2 ? 'text-orange-600' : 'text-green-600'
                    }`}>
                      {product.stock_actuel}
                    </span>
                  </div>
                  <div className="flex items-baseline justify-between">
                    <span className="text-[11px] text-gray-400">Minimum</span>
                    <span className="text-xs text-gray-500 tabular-nums">{product.stock_minimum}</span>
                  </div>
                  <div className="mt-1.5 flex items-center gap-2">
                    <span className={`text-[10px] font-medium capitalize px-1.5 py-0.5 rounded-full ${
                      status === 'bon' ? 'bg-green-100 text-green-700' :
                      status === 'faible' ? 'bg-orange-100 text-orange-700' :
                      'bg-red-100 text-red-700'
                    }`}>
                      {status}
                    </span>
                  </div>
                </div>

                {/* Price */}
                <div className="mb-3">
                  <div className="flex items-baseline justify-between gap-2 min-w-0">
                    <span className="text-[11px] font-normal text-gray-500 whitespace-nowrap flex-shrink-0">Prix de Vente</span>
                    <div className="flex items-baseline gap-1 min-w-0 flex-1 justify-end">
                      {(() => {
                        const formatted = formatCurrencyScalable(product.prix_vente);
                        return (
                          <>
                            <span className={`${formatted.numberClasses} text-gray-900 text-right overflow-hidden text-ellipsis`}>
                              {formatted.number}
                            </span>
                            <span className={`${formatted.currencyClasses} text-gray-400`}>{formatted.currency}</span>
                          </>
                        );
                      })()}
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1.5 pt-3 border-t border-gray-100">
                  {can.manageStock() && (
                    <button
                      onClick={() => openStockModal(product)}
                      className="flex-1 flex items-center justify-center gap-1.5 px-2.5 py-2 text-green-600 bg-green-50 hover:bg-green-100 rounded-lg transition touch-manipulation min-h-[40px]"
                      title="Approvisionner"
                    >
                      <TrendingUp className="w-4 h-4" />
                      <span className="text-xs font-medium">Stock</span>
                    </button>
                  )}
                  {canEdit && (
                    <button
                      onClick={() => openEditModal(product)}
                      className="flex items-center justify-center p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition touch-manipulation min-w-[40px] min-h-[40px]"
                      title="Modifier"
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                  )}
                  {canDelete && (
                    <button
                      onClick={() => handleDelete(product.id)}
                      className="flex items-center justify-center p-2 text-red-600 hover:bg-red-50 rounded-lg transition touch-manipulation min-w-[40px] min-h-[40px]"
                      title="Supprimer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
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
                <th className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-3.5 text-left text-xs tablet-sm:text-sm font-medium text-gray-500 uppercase">Code</th>
                <th className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-3.5 text-left text-xs tablet-sm:text-sm font-medium text-gray-500 uppercase">Produit</th>
                <th className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-3.5 text-left text-xs tablet-sm:text-sm font-medium text-gray-500 uppercase">Catégorie</th>
                <th className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-3.5 text-left text-xs tablet-sm:text-sm font-medium text-gray-500 uppercase">Prix</th>
                <th className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-3.5 text-left text-xs tablet-sm:text-sm font-medium text-gray-500 uppercase">Stock</th>
                <th className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-3.5 text-left text-xs tablet-sm:text-sm font-medium text-gray-500 uppercase">Statut</th>
                {(canEdit || canDelete || can.manageStock()) && <th className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-3.5 text-right text-xs tablet-sm:text-sm font-medium text-gray-500 uppercase">Actions</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {filteredProducts.map((product) => {
                const status = getStockStatus(product);
                return (
                  <tr key={product.id} className="hover:bg-gray-50 touch-manipulation">
                    <td className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-4 text-sm tablet-sm:text-base font-mono text-gray-900">{product.code}</td>
                    <td className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-4">
                      <div className="min-w-0">
                        <p className="text-sm tablet-sm:text-base font-medium text-gray-900 truncate">{product.nom}</p>
                        {product.description && (
                          <p className="text-xs tablet-sm:text-sm text-gray-500 line-clamp-1">{product.description}</p>
                        )}
                        {product.profiles?.full_name && (
                          <p className="text-xs tablet-sm:text-sm text-gray-400">Créé par: {product.profiles.full_name}</p>
                        )}
                      </div>
                    </td>
                    <td className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-4 text-sm tablet-sm:text-base text-gray-600">
                      <span className="truncate">{product.categories?.nom || '-'}</span>
                    </td>
                    <td className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-4">
                      <span className="financial-amount text-[13px] text-gray-900">
                        <span className="financial-amount-number">{new Intl.NumberFormat('fr-FR').format(product.prix_vente)}</span>
                        <span className="financial-amount-currency">GNF</span>
                      </span>
                    </td>
                    <td className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-4 text-sm tablet-sm:text-base text-gray-900">
                      <div>
                        <p className="font-medium">{product.stock_actuel}</p>
                        <p className="text-xs tablet-sm:text-sm text-gray-500">Min: {product.stock_minimum}</p>
                      </div>
                    </td>
                    <td className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-4">
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${getStockBadgeColor(status)}`}></span>
                        <span className="text-sm tablet-sm:text-base capitalize">{status}</span>
                      </div>
                    </td>
                    {(canEdit || canDelete || can.manageStock()) && (
                      <td className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-4">
                        <div className="flex items-center justify-end gap-2">
                          {can.manageStock() && (
                            <button
                              onClick={() => openStockModal(product)}
                              className="p-2 text-green-600 hover:bg-green-50 rounded-lg transition touch-manipulation min-w-[44px] min-h-[44px] tablet-sm:min-w-[48px] tablet-sm:min-h-[48px] flex items-center justify-center"
                              title="Approvisionner"
                            >
                              <TrendingUp className="w-4 h-4 tablet-sm:w-5 tablet-sm:h-5" />
                            </button>
                          )}
                          {canEdit && (
                            <button
                              onClick={() => openEditModal(product)}
                              className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition touch-manipulation min-w-[44px] min-h-[44px] tablet-sm:min-w-[48px] tablet-sm:min-h-[48px] flex items-center justify-center"
                              title="Modifier"
                            >
                              <Edit2 className="w-4 h-4 tablet-sm:w-5 tablet-sm:h-5" />
                            </button>
                          )}
                          {canDelete && (
                            <button
                              onClick={() => handleDelete(product.id)}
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
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="tablet-sm:hidden space-y-3">
        {filteredProducts.map((product) => {
          const status = getStockStatus(product);
          return (
            <div key={product.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1 min-w-0">
                  <h3 className="text-base font-semibold text-gray-900 truncate">{product.nom}</h3>
                  <p className="text-xs text-gray-500 font-mono mt-0.5">{product.code}</p>
                </div>
                <div className="flex items-center gap-1.5 ml-2">
                  <span className={`w-2 h-2 rounded-full flex-shrink-0 ${getStockBadgeColor(status)}`}></span>
                  <span className="text-xs text-gray-600 capitalize">{status}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 mb-3">
                <div>
                  <p className="text-[10px] text-gray-500 uppercase mb-0.5">Catégorie</p>
                  <p className="text-sm text-gray-900 truncate">{product.categories?.nom || '-'}</p>
                </div>
                <div className="text-right min-w-0">
                  <p className="text-[10px] text-gray-500 uppercase mb-0.5">Prix</p>
                  <span className="financial-amount text-[13px] text-gray-900">
                    <span className="financial-amount-number">{new Intl.NumberFormat('fr-FR').format(product.prix_vente)}</span>
                    <span className="financial-amount-currency">GNF</span>
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between py-2 border-t border-gray-100">
                <div className="flex items-center gap-2">
                  <Package className="w-4 h-4 text-gray-400" />
                  <span className="text-sm text-gray-600">Stock: <span className="font-medium text-gray-900">{product.stock_actuel}</span></span>
                  <span className="text-xs text-gray-400">/ Min: {product.stock_minimum}</span>
                </div>
              </div>

              {(canEdit || canDelete || can.manageStock()) && (
                <div className="flex items-center gap-2 mt-3 pt-3 border-t border-gray-100">
                  {can.manageStock() && (
                    <button
                      onClick={() => openStockModal(product)}
                      className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-green-700 bg-green-50 hover:bg-green-100 rounded-lg transition"
                    >
                      <TrendingUp className="w-3.5 h-3.5" />
                      Stock
                    </button>
                  )}
                  {canEdit && (
                    <button
                      onClick={() => openEditModal(product)}
                      className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-lg transition"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      Modifier
                    </button>
                  )}
                  {canDelete && (
                    <button
                      onClick={() => handleDelete(product.id)}
                      className="flex items-center justify-center p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-xl font-bold text-gray-900">
                {editingProduct ? 'Modifier le produit' : 'Nouveau produit'}
              </h3>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Code Produit *</label>
                  <input
                    type="text"
                    value={formData.code}
                    onChange={(e) => setFormData({ ...formData, code: e.target.value })}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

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
                  <label className="block text-sm font-medium text-gray-700 mb-2">Catégorie</label>
                  <select
                    value={formData.category_id}
                    onChange={(e) => setFormData({ ...formData, category_id: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="">Sans catégorie</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>{cat.nom}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Prix de vente (GNF) *</label>
                  <input
                    type="number"
                    value={formData.prix_vente}
                    onChange={(e) => setFormData({ ...formData, prix_vente: e.target.value })}
                    required
                    min="0"
                    step="0.01"
                    disabled={editingProduct && !canModifyPrice}
                    className="no-spinner w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed"
                  />
                  {editingProduct && !canModifyPrice && (
                    <p className="text-xs text-amber-600 mt-1">Vous n'avez pas la permission de modifier les prix</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Stock actuel *</label>
                  <input
                    type="number"
                    value={formData.stock_actuel}
                    onChange={(e) => setFormData({ ...formData, stock_actuel: e.target.value })}
                    required
                    min="0"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Stock minimum</label>
                  <input
                    type="number"
                    value={formData.stock_minimum}
                    onChange={(e) => setFormData({ ...formData, stock_minimum: e.target.value })}
                    min="0"
                    placeholder="0"
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  rows={3}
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
                  {editingProduct ? 'Mettre à jour' : 'Créer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showStockModal && stockProduct && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-md w-full">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-xl font-bold text-gray-900">Approvisionnement</h3>
              <p className="text-sm text-gray-600 mt-1">{stockProduct.nom}</p>
              <p className="text-sm text-gray-500">Stock actuel: {stockProduct.stock_actuel}</p>
            </div>

            <form onSubmit={handleStock} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Quantité à ajouter *</label>
                <input
                  type="number"
                  value={stockQuantity}
                  onChange={(e) => setStockQuantity(e.target.value)}
                  required
                  min="1"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Commentaire</label>
                <textarea
                  value={stockComment}
                  onChange={(e) => setStockComment(e.target.value)}
                  rows={2}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  placeholder="Note optionnelle..."
                />
              </div>

              {stockQuantity && (
                <div className="p-4 bg-green-50 rounded-lg">
                  <p className="text-sm text-gray-700">
                    Nouveau stock: <span className="font-bold">{stockProduct.stock_actuel + parseInt(stockQuantity || '0')}</span>
                  </p>
                </div>
              )}

              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setShowStockModal(false);
                    setStockProduct(null);
                    setStockQuantity('');
                    setStockComment('');
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg transition"
                >
                  Approvisionner
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
