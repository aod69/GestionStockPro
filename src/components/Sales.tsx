import React, { useEffect, useState, useMemo, useCallback, useRef } from 'react';
import { supabase } from '../lib/supabase';
import { useAuth } from '../contexts/AuthContext';
import { usePermissions } from '../hooks/usePermissions';
import {
  Plus,
  Search,
  Eye,
  Download,
  DollarSign,
  ShoppingCart,
  Trash2,
  AlertCircle,
  Calendar,
  X,
  XCircle
} from 'lucide-react';
import { Sale, SaleItem, Customer, Product, Payment, formatCurrency, formatDate } from '../types';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { CancelSaleModal } from './sales/CancelSaleModal';
import { formatCurrencyScalable } from '../utils/formatCurrencyScalable';

const STORAGE_KEY = 'sales_page_state';

interface SalesPageState {
  searchTerm: string;
  dateFilter: { start: string; end: string };
  scrollPosition: number;
}

const loadPersistedState = (): Partial<SalesPageState> => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : {};
  } catch {
    return {};
  }
};

const savePersistedState = (state: SalesPageState) => {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
};

export const Sales: React.FC = () => {
  const { profile } = useAuth();
  const { can, getMaxSaleAmount, isSuperAdmin } = usePermissions();
  const [sales, setSales] = useState<Sale[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const persistedState = useRef(loadPersistedState());
  const [searchTerm, setSearchTerm] = useState(persistedState.current.searchTerm || '');
  const [showNewSale, setShowNewSale] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null);
  const [saleItems, setSaleItems] = useState<SaleItem[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);
  const [dateFilter, setDateFilter] = useState(persistedState.current.dateFilter || { start: '', end: '' });
  const [showDateFilter, setShowDateFilter] = useState(false);
  const [showCancelConfirm, setShowCancelConfirm] = useState(false);
  const [saleToCancel, setSaleToCancel] = useState<Sale | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(20);
  const [statusFilter, setStatusFilter] = useState<'normal' | 'canceled' | 'all'>('normal');
  const [createdByFilter, setCreatedByFilter] = useState<string>('all');
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const [newSale, setNewSale] = useState({
    customer_id: '',
    items: [] as Array<{ product_id: string; quantite: number; prix_unitaire: number }>,
  });

  const [stockErrors, setStockErrors] = useState<{ [key: number]: boolean }>({});

  const [paymentData, setPaymentData] = useState({
    montant: '',
    methode: 'especes' as Payment['methode'],
  });

  const [newSalePayment, setNewSalePayment] = useState({
    montant: '',
    methode: 'especes' as Payment['methode'],
    montant_om: '',
    montant_especes: '',
  });

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    const state: SalesPageState = {
      searchTerm,
      dateFilter,
      scrollPosition: window.scrollY,
    };
    savePersistedState(state);
  }, [searchTerm, dateFilter]);

  useEffect(() => {
    if (!loading && persistedState.current.scrollPosition) {
      setTimeout(() => {
        window.scrollTo(0, persistedState.current.scrollPosition || 0);
      }, 100);
    }
  }, [loading]);

  useEffect(() => {
    const handleScroll = () => {
      if (scrollContainerRef.current) {
        const state: SalesPageState = {
          searchTerm,
          dateFilter,
          scrollPosition: window.scrollY,
        };
        savePersistedState(state);
      }
    };

    const debouncedScroll = debounce(handleScroll, 200);
    window.addEventListener('scroll', debouncedScroll);
    return () => window.removeEventListener('scroll', debouncedScroll);
  }, [searchTerm, dateFilter]);

  const debounce = (func: Function, wait: number) => {
    let timeout: NodeJS.Timeout;
    return (...args: any[]) => {
      clearTimeout(timeout);
      timeout = setTimeout(() => func(...args), wait);
    };
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    const [salesRes, customersRes, productsRes] = await Promise.all([
      supabase
        .from('sales')
        .select(`
          id,
          numero_facture,
          customer_id,
          total,
          montant_paye,
          statut,
          created_at,
          created_by,
          customers(nom),
          profiles:created_by(full_name)
        `)
        .order('created_at', { ascending: false }),
      supabase.from('customers').select('id, nom').order('nom'),
      supabase.from('products').select('id, code, nom, prix_vente, stock_actuel').order('nom'),
    ]);

    if (salesRes.error) {
      console.error('Erreur chargement ventes:', salesRes.error);
    }

    if (salesRes.data) {
      setSales(salesRes.data);
    }

    if (customersRes.data) setCustomers(customersRes.data);
    if (productsRes.data) setProducts(productsRes.data);
    setLoading(false);
  }, []);

  const loadSaleDetails = async (saleId: string) => {
    const [itemsRes, paymentsRes] = await Promise.all([
      supabase.from('sale_items').select('*, products(nom)').eq('sale_id', saleId),
      supabase
        .from('payments')
        .select(`
          *,
          profiles:user_id(full_name)
        `)
        .eq('sale_id', saleId)
        .order('created_at'),
    ]);

    if (itemsRes.data) setSaleItems(itemsRes.data);
    if (paymentsRes.data) setPayments(paymentsRes.data);
  };

  const getNextInvoiceNumber = async (): Promise<string> => {
    const { data, error } = await supabase.rpc('get_next_invoice_number');
    if (error) {
      console.error('Erreur génération numéro:', error);
      throw error;
    }
    return data as string;
  };

  const addItemToSale = () => {
    setNewSale({
      ...newSale,
      items: [...newSale.items, { product_id: '', quantite: 1, prix_unitaire: 0 }],
    });
  };

  const removeItemFromSale = (index: number) => {
    setNewSale({
      ...newSale,
      items: newSale.items.filter((_, i) => i !== index),
    });
    // Nettoyer les erreurs de stock
    setStockErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors[index];
      // Réindexer les erreurs après la suppression
      const reindexed: { [key: number]: boolean } = {};
      Object.keys(newErrors).forEach(key => {
        const numKey = parseInt(key);
        if (numKey > index) {
          reindexed[numKey - 1] = true;
        } else {
          reindexed[numKey] = true;
        }
      });
      return reindexed;
    });
  };

  const updateSaleItem = (index: number, field: string, value: any) => {
    const newItems = [...newSale.items];
    newItems[index] = { ...newItems[index], [field]: value };

    if (field === 'product_id' && value) {
      const product = products.find(p => p.id === value);
      if (product) {
        newItems[index].prix_unitaire = product.prix_vente;
      }
    }

    // Validation du stock en temps réel
    if (field === 'quantite' || field === 'product_id') {
      const item = newItems[index];
      const product = products.find(p => p.id === item.product_id);
      if (product && item.quantite > product.stock_actuel) {
        setStockErrors(prev => ({ ...prev, [index]: true }));
      } else {
        setStockErrors(prev => {
          const newErrors = { ...prev };
          delete newErrors[index];
          return newErrors;
        });
      }
    }

    setNewSale({ ...newSale, items: newItems });
  };

  const calculateTotal = () => {
    return newSale.items.reduce((sum, item) => sum + (item.quantite * item.prix_unitaire), 0);
  };

  const handleCreateSale = async (e: React.FormEvent) => {
    e.preventDefault();

    if (isSubmitting) {
      return;
    }

    if (newSale.items.length === 0) {
      alert('Veuillez ajouter au moins un produit');
      return;
    }

    // Vérifier les erreurs de stock
    if (Object.keys(stockErrors).length > 0) {
      alert('Veuillez corriger les erreurs de stock avant de continuer');
      return;
    }

    setIsSubmitting(true);

    for (const item of newSale.items) {
      const product = products.find(p => p.id === item.product_id);
      if (!product || product.stock_actuel < item.quantite) {
        alert(`Stock insuffisant pour ${product?.nom}`);
        setIsSubmitting(false);
        return;
      }
    }

    const total = calculateTotal();
    let numeroFacture: string;

    try {
      numeroFacture = await getNextInvoiceNumber();
    } catch (error) {
      console.error('Erreur génération numéro facture:', error);
      alert('Erreur lors de la génération du numéro de facture. Veuillez réessayer.');
      setIsSubmitting(false);
      return;
    }

    if (maxSaleAmount !== null && total > maxSaleAmount) {
      alert(`Montant maximum autorisé : ${formatCurrency(maxSaleAmount)}. Contactez un administrateur pour cette vente.`);
      setIsSubmitting(false);
      return;
    }

    let montantPaye = 0;
    if (newSalePayment.methode === 'especes_orange_money') {
      montantPaye = parseFloat(newSalePayment.montant_especes || '0') + parseFloat(newSalePayment.montant_om || '0');
    } else if (newSalePayment.montant) {
      montantPaye = parseFloat(newSalePayment.montant);
    }

    if (montantPaye > total) {
      alert('Le montant payé ne peut pas dépasser le total');
      setIsSubmitting(false);
      return;
    }

    const statut = montantPaye === 0 ? 'impayee' : montantPaye >= total ? 'payee' : 'partielle';

    const { data: sale, error: saleError } = await supabase
      .from('sales')
      .insert({
        numero_facture: numeroFacture,
        customer_id: newSale.customer_id || null,
        total,
        montant_paye: montantPaye,
        statut,
        company_id: profile?.company_id,
        user_id: profile?.id,
        created_by: profile?.id,
      })
      .select()
      .single();

    if (saleError || !sale) {
      console.error('Erreur création vente:', saleError);
      alert(`Erreur lors de la création de la vente: ${saleError?.message || 'Erreur inconnue'}`);
      setIsSubmitting(false);
      return;
    }

    for (const item of newSale.items) {
      await supabase.from('sale_items').insert({
        sale_id: sale.id,
        product_id: item.product_id,
        quantite: item.quantite,
        prix_unitaire: item.prix_unitaire,
        company_id: profile?.company_id,
      });

      const product = products.find(p => p.id === item.product_id);
      if (product) {
        const newStock = product.stock_actuel - item.quantite;
        await supabase.from('products').update({ stock_actuel: newStock }).eq('id', item.product_id);

        await supabase.from('stock_movements').insert({
          product_id: item.product_id,
          type: 'vente',
          quantite: item.quantite,
          stock_avant: product.stock_actuel,
          stock_apres: newStock,
          commentaire: `Vente ${numeroFacture}`,
          company_id: profile?.company_id,
          user_id: profile?.id,
        });
      }
    }

    if (montantPaye > 0) {
      if (newSalePayment.methode === 'especes_orange_money') {
        if (parseFloat(newSalePayment.montant_especes || '0') > 0) {
          await supabase.from('payments').insert({
            sale_id: sale.id,
            montant: parseFloat(newSalePayment.montant_especes),
            methode: 'especes',
            company_id: profile?.company_id,
            user_id: profile?.id,
          });
        }
        if (parseFloat(newSalePayment.montant_om || '0') > 0) {
          await supabase.from('payments').insert({
            sale_id: sale.id,
            montant: parseFloat(newSalePayment.montant_om),
            methode: 'orange_money',
            company_id: profile?.company_id,
            user_id: profile?.id,
          });
        }
      } else {
        await supabase.from('payments').insert({
          sale_id: sale.id,
          montant: montantPaye,
          methode: newSalePayment.methode,
          company_id: profile?.company_id,
          user_id: profile?.id,
        });
      }

      if (newSale.customer_id && montantPaye < total) {
        const { data: customer } = await supabase
          .from('customers')
          .select('solde_du')
          .eq('id', newSale.customer_id)
          .single();

        if (customer) {
          await supabase
            .from('customers')
            .update({ solde_du: customer.solde_du + (total - montantPaye) })
            .eq('id', newSale.customer_id);
        }
      }
    } else if (newSale.customer_id) {
      const { data: customer } = await supabase
        .from('customers')
        .select('solde_du')
        .eq('id', newSale.customer_id)
        .single();

      if (customer) {
        await supabase
          .from('customers')
          .update({ solde_du: customer.solde_du + total })
          .eq('id', newSale.customer_id);
      }
    }

    setNewSale({ customer_id: '', items: [] });
    setNewSalePayment({ montant: '', methode: 'especes', montant_om: '', montant_especes: '' });
    setShowNewSale(false);
    setIsSubmitting(false);
    loadData();
  };

  const handleAddPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSale) return;

    const montant = parseFloat(paymentData.montant);
    const restant = selectedSale.total - selectedSale.montant_paye;

    if (montant <= 0 || montant > restant) {
      alert('Montant invalide');
      return;
    }

    await supabase.from('payments').insert({
      sale_id: selectedSale.id,
      montant,
      methode: paymentData.methode,
      company_id: profile?.company_id,
      user_id: profile?.id,
    });

    const nouveauMontantPaye = selectedSale.montant_paye + montant;
    const nouveauStatut = nouveauMontantPaye >= selectedSale.total ? 'payee' : 'partielle';

    await supabase
      .from('sales')
      .update({ montant_paye: nouveauMontantPaye, statut: nouveauStatut })
      .eq('id', selectedSale.id);

    if (selectedSale.customer_id) {
      const { data: customer } = await supabase
        .from('customers')
        .select('solde_du')
        .eq('id', selectedSale.customer_id)
        .single();

      if (customer) {
        const nouveauSolde = Math.max(0, customer.solde_du - montant);
        await supabase
          .from('customers')
          .update({ solde_du: nouveauSolde })
          .eq('id', selectedSale.customer_id);
      }
    }

    setPaymentData({ montant: '', methode: 'especes' });
    setShowPaymentModal(false);
    loadData();
  };

  const formatCurrencyPDF = (amount: number): string => {
    return new Intl.NumberFormat('fr-FR', {
      style: 'decimal',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
      useGrouping: true,
    }).format(amount).replace(/\s/g, ' ') + ' GNF';
  };

  const formatCurrencyWithUnit = (amount: number) => {
    const formatted = formatCurrency(amount);
    const parts = formatted.split(' GNF');
    return (
      <>
        {parts[0]} <span className="text-[0.85em] opacity-80">GNF</span>
      </>
    );
  };

  const generatePDF = async (sale: Sale) => {
    console.log('=== Génération PDF ===');
    console.log('Sale object:', sale);
    console.log('Sale company_id:', sale.company_id);
    console.log('Profile company_id:', profile?.company_id);

    const companyId = sale.company_id || profile?.company_id;

    if (!companyId) {
      console.error('Aucun company_id trouvé');
      alert('Erreur: Impossible d\'identifier l\'entreprise pour cette facture');
      return;
    }

    console.log('Using company_id:', companyId);

    const [itemsRes, companyRes] = await Promise.all([
      supabase.from('sale_items').select('*, products(nom)').eq('sale_id', sale.id),
      supabase.from('companies').select('*').eq('id', companyId).single(),
    ]);

    console.log('Company response:', companyRes);
    console.log('Company data:', companyRes.data);
    console.log('Company error:', companyRes.error);

    const items = itemsRes.data || [];
    const company = companyRes.data;
    const settings = company;

    if (!company) {
      console.error('Impossible de récupérer les informations de l\'entreprise');
      alert('Erreur: Impossible de récupérer les informations de l\'entreprise pour générer la facture');
      return;
    }

    console.log('Company nom_entreprise:', company.nom_entreprise);
    console.log('Company adresse:', company.adresse);
    console.log('Company telephone:', company.telephone);
    console.log('Company email:', company.email);

    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 15;

    doc.setDrawColor(59, 130, 246);
    doc.setLineWidth(0.5);
    doc.line(margin, 10, pageWidth - margin, 10);

    doc.setFontSize(24);
    doc.setFont('helvetica', 'bold');
    doc.text(company?.nom_entreprise || 'GESTION STOCK PRO', margin, 22);

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(60, 60, 60);
    let headerY = 28;
    if (company?.adresse) {
      doc.text(company.adresse, margin, headerY);
      headerY += 4;
    }
    if (company?.telephone) {
      doc.text(`Tél: ${company.telephone}`, margin, headerY);
      headerY += 4;
    }
    if (company?.email) {
      doc.text(company.email, margin, headerY);
    }
    doc.setTextColor(0, 0, 0);

    doc.setFontSize(18);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(59, 130, 246);
    doc.text(`FACTURE ${sale.numero_facture}`, pageWidth - margin, 22, { align: 'right' });

    doc.setFontSize(9);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(80, 80, 80);
    doc.text(`Date: ${formatDate(sale.created_at)}`, pageWidth - margin, 28, { align: 'right' });

    doc.setDrawColor(200, 200, 200);
    doc.setLineWidth(0.3);
    doc.line(margin, 38, pageWidth - margin, 38);

    doc.setFontSize(10);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(0, 0, 0);
    doc.text('FACTURÉ À:', margin, 48);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    let clientY = 55;
    if (sale.customers) {
      doc.text(sale.customers.nom, margin, clientY);
      clientY += 4;
      if (sale.customers.adresse) {
        doc.text(sale.customers.adresse, margin, clientY);
        clientY += 4;
      }
      if (sale.customers.telephone) {
        doc.text(`Tél: ${sale.customers.telephone}`, margin, clientY);
        clientY += 4;
      }
      if (sale.customers.email) {
        doc.text(sale.customers.email, margin, clientY);
      }
    }

    const tableData = items.map(item => [
      item.products?.nom || '',
      { content: item.quantite.toString(), styles: { halign: 'center' } },
      { content: formatCurrencyPDF(item.prix_unitaire), styles: { halign: 'right' } },
      { content: formatCurrencyPDF(item.quantite * item.prix_unitaire), styles: { halign: 'right' } },
    ]);

    autoTable(doc, {
      startY: clientY + 13,
      head: [['Produit', 'Qté', 'Prix unitaire', 'Total']],
      body: tableData,
      theme: 'striped',
      headStyles: {
        fillColor: [59, 130, 246],
        textColor: [255, 255, 255],
        fontSize: 10,
        fontStyle: 'bold',
        halign: 'left',
      },
      columnStyles: {
        0: { cellWidth: 80 },
        1: { cellWidth: 25, halign: 'center' },
        2: { cellWidth: 40, halign: 'right' },
        3: { cellWidth: 40, halign: 'right' },
      },
      styles: {
        fontSize: 9,
        cellPadding: 4,
      },
      alternateRowStyles: {
        fillColor: [245, 247, 250],
      },
      margin: { left: margin, right: margin },
    });

    const finalY = (doc as any).lastAutoTable.finalY || 68;

    doc.setDrawColor(200, 200, 200);
    doc.setLineWidth(0.3);
    doc.line(pageWidth - 95, finalY + 8, pageWidth - margin, finalY + 8);

    doc.setFontSize(11);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(0, 0, 0);
    doc.text('Total:', pageWidth - 95, finalY + 18);
    doc.text(formatCurrencyPDF(sale.total), pageWidth - margin, finalY + 18, { align: 'right' });

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(60, 60, 60);
    doc.text('Payé:', pageWidth - 95, finalY + 26);
    doc.text(formatCurrencyPDF(sale.montant_paye), pageWidth - margin, finalY + 26, { align: 'right' });

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    const reste = sale.total - sale.montant_paye;
    if (reste > 0) {
      doc.setTextColor(220, 38, 38);
    } else {
      doc.setTextColor(22, 163, 74);
    }
    doc.text('Reste:', pageWidth - 95, finalY + 34);
    doc.text(formatCurrencyPDF(reste), pageWidth - margin, finalY + 34, { align: 'right' });

    if (sale.statut !== 'payee') {
      doc.setDrawColor(220, 38, 38);
      doc.setLineWidth(0.5);
      doc.line(pageWidth - 95, finalY + 36, pageWidth - margin, finalY + 36);
    }

    const statutText = sale.statut === 'payee' ? 'PAYÉE' : sale.statut === 'partielle' ? 'PAIEMENT PARTIEL' : sale.statut === 'canceled' ? 'ANNULÉE' : 'IMPAYÉE';
    const statutColor = sale.statut === 'payee' ? [22, 163, 74] : sale.statut === 'partielle' ? [245, 158, 11] : sale.statut === 'canceled' ? [107, 114, 128] : [220, 38, 38];

    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(statutColor[0], statutColor[1], statutColor[2]);
    doc.text(statutText, pageWidth - margin, finalY + 48, { align: 'right' });

    if (finalY + 60 < pageHeight - 30) {
      doc.setFontSize(9);
      doc.setFont('helvetica', 'italic');
      doc.setTextColor(120, 120, 120);
      const footerText = 'Merci pour votre confiance';
      doc.text(footerText, pageWidth / 2, pageHeight - 25, { align: 'center' });

      doc.setDrawColor(200, 200, 200);
      doc.setLineWidth(0.3);
      doc.line(margin, pageHeight - 20, pageWidth - margin, pageHeight - 20);

      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(100, 100, 100);

      if (settings?.nom_entreprise) {
        doc.text(settings.nom_entreprise, pageWidth / 2, pageHeight - 14, { align: 'center' });
      }

      const contactInfo = [];
      if (settings?.adresse) contactInfo.push(settings.adresse);
      if (settings?.telephone) contactInfo.push(`Tél: ${settings.telephone}`);
      if (settings?.email) contactInfo.push(settings.email);

      if (contactInfo.length > 0) {
        doc.text(contactInfo.join(' | '), pageWidth / 2, pageHeight - 9, { align: 'center' });
      }
    }

    doc.save(`Facture_${sale.numero_facture}.pdf`);
  };

  const openPaymentModal = useCallback(async (sale: Sale) => {
    setSelectedSale(sale);
    await loadSaleDetails(sale.id);
    setShowPaymentModal(true);
  }, []);

  const openCancelConfirm = useCallback((sale: Sale) => {
    setSaleToCancel(sale);
    setShowCancelConfirm(true);
  }, []);

  const handleCancelSale = async (reason?: string) => {
    if (!saleToCancel) return;

    const saleItemsRes = await supabase
      .from('sale_items')
      .select('product_id, quantite')
      .eq('sale_id', saleToCancel.id);

    if (saleItemsRes.data) {
      for (const item of saleItemsRes.data) {
        const { data: product } = await supabase
          .from('products')
          .select('stock_actuel')
          .eq('id', item.product_id)
          .single();

        if (product) {
          const newStock = product.stock_actuel + item.quantite;
          await supabase
            .from('products')
            .update({ stock_actuel: newStock })
            .eq('id', item.product_id);

          await supabase.from('stock_movements').insert({
            product_id: item.product_id,
            type: 'ajustement',
            quantite: item.quantite,
            stock_avant: product.stock_actuel,
            stock_apres: newStock,
            commentaire: `Annulation vente ${saleToCancel.numero_facture}${reason ? ` - ${reason}` : ''}`,
            company_id: profile?.company_id,
            user_id: profile?.id,
          });
        }
      }
    }

    if (saleToCancel.customer_id && saleToCancel.montant_paye < saleToCancel.total) {
      const { data: customer } = await supabase
        .from('customers')
        .select('solde_du')
        .eq('id', saleToCancel.customer_id)
        .single();

      if (customer) {
        const debtToRemove = saleToCancel.total - saleToCancel.montant_paye;
        const newBalance = Math.max(0, customer.solde_du - debtToRemove);
        await supabase
          .from('customers')
          .update({ solde_du: newBalance })
          .eq('id', saleToCancel.customer_id);
      }
    }

    await supabase
      .from('sales')
      .update({
        statut: 'canceled',
        cancellation_reason: reason || null,
        canceled_at: new Date().toISOString(),
        canceled_by: profile?.id,
      })
      .eq('id', saleToCancel.id);

    setShowCancelConfirm(false);
    setSaleToCancel(null);
    loadData();
  };

  const uniqueCreators = useMemo(() => {
    const creatorsMap = new Map<string, string>();
    sales.forEach(sale => {
      if (sale.created_by && sale.profiles?.full_name) {
        creatorsMap.set(sale.created_by, sale.profiles.full_name);
      }
    });
    return Array.from(creatorsMap.entries()).map(([id, name]) => ({ id, name }));
  }, [sales]);

  const filteredSales = useMemo(() => {
    return sales.filter((sale) => {
      const matchesSearch = sale.numero_facture.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sale.customers?.nom?.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus =
        statusFilter === 'all' ? true :
        statusFilter === 'normal' ? sale.statut !== 'canceled' :
        statusFilter === 'canceled' ? sale.statut === 'canceled' :
        true;

      const matchesCreator =
        createdByFilter === 'all' ? true :
        sale.created_by === createdByFilter;

      if (!dateFilter.start && !dateFilter.end) {
        return matchesSearch && matchesStatus && matchesCreator;
      }

      const saleDate = new Date(sale.created_at);
      saleDate.setHours(0, 0, 0, 0);

      let matchesDate = true;

      if (dateFilter.start) {
        const startDate = new Date(dateFilter.start);
        startDate.setHours(0, 0, 0, 0);
        matchesDate = matchesDate && saleDate >= startDate;
      }

      if (dateFilter.end) {
        const endDate = new Date(dateFilter.end);
        endDate.setHours(23, 59, 59, 999);
        matchesDate = matchesDate && saleDate <= endDate;
      }

      return matchesSearch && matchesDate && matchesStatus && matchesCreator;
    });
  }, [sales, searchTerm, dateFilter, statusFilter, createdByFilter]);

  const clearDateFilter = useCallback(() => {
    setDateFilter({ start: '', end: '' });
  }, []);

  const hasActiveFilter = dateFilter.start || dateFilter.end;

  const maxSaleAmount = getMaxSaleAmount();

  const salesStats = useMemo(() => {
    const activeSales = filteredSales.filter(s => s.statut !== 'canceled');
    return {
      totalVentes: activeSales.reduce((sum, s) => sum + s.total, 0),
      montantPaye: activeSales.reduce((sum, s) => sum + s.montant_paye, 0),
      montantDu: activeSales.reduce((sum, s) => sum + (s.total - s.montant_paye), 0),
    };
  }, [filteredSales]);

  const paginatedSales = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return filteredSales.slice(startIndex, endIndex);
  }, [filteredSales, currentPage, itemsPerPage]);

  const totalPages = useMemo(() => {
    return Math.ceil(filteredSales.length / itemsPerPage);
  }, [filteredSales.length, itemsPerPage]);

  const handlePageChange = useCallback((page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4 sm:space-y-5 tablet-sm:space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 sm:gap-3 tablet-sm:gap-4">
        <div>
          <h2 className="text-lg sm:text-xl tablet-sm:text-2xl font-bold text-gray-900" style={{ letterSpacing: '-0.01em' }}>Gestion des ventes</h2>
          <p className="text-xs sm:text-sm tablet-sm:text-base text-gray-600 leading-tight">{sales.length} vente(s) au total</p>
        </div>
        {can.createSale() && (
          <button
            onClick={() => setShowNewSale(true)}
            className="w-full sm:w-auto flex items-center justify-center gap-1.5 bg-blue-500 hover:bg-blue-600 active:bg-blue-700 text-white px-3.5 py-2 tablet-sm:px-4 tablet-sm:py-2.5 rounded-lg transition shadow-sm text-xs sm:text-sm tablet-sm:text-base font-semibold min-h-[44px] tablet-sm:min-h-[48px] touch-manipulation"
          >
            <Plus className="w-4 h-4 tablet-sm:w-5 tablet-sm:h-5" strokeWidth={2.5} />
            Nouvelle vente
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 tablet:grid-cols-3 gap-3">
        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all p-4 tablet-sm:p-5 min-w-0">
          <div className="flex items-start justify-between mb-3">
            <p className="text-[10px] font-medium text-slate-500 uppercase tracking-wider leading-tight">
              Total Ventes
            </p>
            <div className="bg-blue-50 rounded-lg p-1.5 flex-shrink-0">
              <ShoppingCart className="w-3.5 h-3.5 text-blue-600" strokeWidth={2} />
            </div>
          </div>
          <div className="flex items-baseline gap-1.5 min-w-0">
            {(() => {
              const formatted = formatCurrencyScalable(salesStats.totalVentes);
              return (
                <>
                  <p className={`${formatted.numberClasses} text-blue-700 leading-none overflow-hidden text-ellipsis`}>
                    {formatted.number}
                  </p>
                  <span className={formatted.currencyClasses}>{formatted.currency}</span>
                </>
              );
            })()}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all p-4 tablet-sm:p-5 min-w-0">
          <div className="flex items-start justify-between mb-3">
            <p className="text-[10px] font-medium text-slate-500 uppercase tracking-wider leading-tight">
              Montant Payé
            </p>
            <div className="bg-emerald-50 rounded-lg p-1.5 flex-shrink-0">
              <DollarSign className="w-3.5 h-3.5 text-emerald-600" strokeWidth={2} />
            </div>
          </div>
          <div className="flex items-baseline gap-1.5 min-w-0">
            {(() => {
              const formatted = formatCurrencyScalable(salesStats.montantPaye);
              return (
                <>
                  <p className={`${formatted.numberClasses} text-emerald-700 leading-none overflow-hidden text-ellipsis`}>
                    {formatted.number}
                  </p>
                  <span className={formatted.currencyClasses}>{formatted.currency}</span>
                </>
              );
            })()}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all p-4 tablet-sm:p-5 sm:col-span-2 tablet:col-span-1 min-w-0">
          <div className="flex items-start justify-between mb-3">
            <p className="text-[10px] font-medium text-slate-500 uppercase tracking-wider leading-tight">
              Montant Dû
            </p>
            <div className="bg-rose-50 rounded-lg p-1.5 flex-shrink-0">
              <AlertCircle className="w-3.5 h-3.5 text-rose-600" strokeWidth={2} />
            </div>
          </div>
          <div className="flex items-baseline gap-1.5 min-w-0">
            {(() => {
              const formatted = formatCurrencyScalable(salesStats.montantDu);
              return (
                <>
                  <p className={`${formatted.numberClasses} text-rose-700 leading-none overflow-hidden text-ellipsis`}>
                    {formatted.number}
                  </p>
                  <span className={formatted.currencyClasses}>{formatted.currency}</span>
                </>
              );
            })()}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg sm:rounded-xl shadow-sm border border-gray-100 p-2.5 sm:p-4 tablet-sm:p-5">
        <div className="flex flex-col sm:flex-row gap-2 tablet-sm:gap-3">
          <div className="relative flex-1">
            <input
              type="text"
              placeholder="Rechercher une vente"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full px-3 py-1.5 text-xs sm:text-sm tablet-sm:text-base border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent h-8 sm:h-9 tablet-sm:h-11 touch-manipulation"
            />
          </div>

          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'normal' | 'canceled' | 'all')}
            className="px-2.5 py-1.5 text-xs sm:text-sm tablet-sm:text-base border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-700 hover:bg-gray-50 transition cursor-pointer font-normal h-8 sm:h-9 tablet-sm:h-11 touch-manipulation"
          >
            <option value="normal">Ventes normales</option>
            <option value="canceled">Ventes annulées</option>
            <option value="all">Toutes les ventes</option>
          </select>

          <select
            value={createdByFilter}
            onChange={(e) => setCreatedByFilter(e.target.value)}
            className="px-2.5 py-1.5 text-xs sm:text-sm tablet-sm:text-base border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white text-gray-700 hover:bg-gray-50 transition cursor-pointer font-normal h-8 sm:h-9 tablet-sm:h-11 touch-manipulation"
          >
            <option value="all">Tous les utilisateurs</option>
            {uniqueCreators.map((creator) => (
              <option key={creator.id} value={creator.id}>
                {creator.name}
              </option>
            ))}
          </select>

          <button
            onClick={() => setShowDateFilter(!showDateFilter)}
            className={`flex items-center justify-center gap-1.5 px-2.5 py-1.5 tablet-sm:px-3 tablet-sm:py-2 rounded-lg transition font-normal h-8 sm:h-9 tablet-sm:h-11 touch-manipulation ${
              hasActiveFilter
                ? 'bg-blue-500 text-white hover:bg-blue-600'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <Calendar className="w-3.5 h-3.5 tablet-sm:w-4 tablet-sm:h-4" />
            <span className="text-xs sm:text-sm tablet-sm:text-base">Filtrer par date</span>
          </button>
        </div>

        {showDateFilter && (
          <div className="mt-4 p-4 bg-gray-50 rounded-lg border border-gray-200">
            <div className="flex flex-col sm:flex-row gap-3 items-end">
              <div className="flex-1 w-full">
                <label className="block text-sm font-medium text-gray-700 mb-1">Date de début</label>
                <input
                  type="date"
                  value={dateFilter.start}
                  onChange={(e) => setDateFilter({ ...dateFilter, start: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                />
              </div>
              <div className="flex-1 w-full">
                <label className="block text-sm font-medium text-gray-700 mb-1">Date de fin</label>
                <input
                  type="date"
                  value={dateFilter.end}
                  onChange={(e) => setDateFilter({ ...dateFilter, end: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                />
              </div>
              {hasActiveFilter && (
                <button
                  onClick={clearDateFilter}
                  className="w-full sm:w-auto flex items-center justify-center gap-2 px-4 py-2 bg-red-100 text-red-700 hover:bg-red-200 rounded-lg transition text-sm font-medium"
                >
                  <X className="w-4 h-4" />
                  Réinitialiser
                </button>
              )}
            </div>
            {hasActiveFilter && (
              <div className="mt-3 flex items-center gap-2 text-sm text-blue-600">
                <AlertCircle className="w-4 h-4" />
                <span>
                  {filteredSales.length} vente(s) trouvée(s)
                  {dateFilter.start && ` depuis le ${new Date(dateFilter.start).toLocaleDateString('fr-FR')}`}
                  {dateFilter.end && ` jusqu'au ${new Date(dateFilter.end).toLocaleDateString('fr-FR')}`}
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Premium Tablet Cards - iPad optimized (768px-1279px) */}
      <div className="hidden tablet-sm:block tablet-lg:hidden">
        <div className="grid grid-cols-1 tablet:grid-cols-2 gap-3">
          {paginatedSales.map((sale) => {
            const reste = sale.total - sale.montant_paye;
            return (
              <div
                key={sale.id}
                className={`bg-white rounded-2xl shadow-sm border border-gray-200 p-4 hover:shadow-md transition-shadow ${sale.statut === 'canceled' ? 'opacity-60' : ''}`}
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-3 pb-3 border-b border-gray-100">
                  <div className="flex-1 min-w-0">
                    <p className="font-mono font-semibold text-sm text-gray-900">{sale.numero_facture}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{formatDate(sale.created_at)}</p>
                    {sale.profiles?.full_name && (
                      <p className="text-[11px] text-gray-400 mt-0.5">Par: {sale.profiles.full_name}</p>
                    )}
                  </div>
                  <span className={`status-badge text-[10px] ${
                    sale.statut === 'payee' ? 'bg-green-100 text-green-700' :
                    sale.statut === 'partielle' ? 'bg-orange-100 text-orange-700' :
                    sale.statut === 'canceled' ? 'bg-gray-100 text-gray-600' :
                    'bg-red-100 text-red-700'
                  }`}>
                    {sale.statut === 'payee' ? 'Payée' : sale.statut === 'partielle' ? 'Partielle' : sale.statut === 'canceled' ? 'Annulée' : 'Impayée'}
                  </span>
                </div>

                {/* Client Info */}
                <div className="mb-3 pb-3 border-b border-gray-100">
                  <p className="text-[11px] font-normal text-gray-500 uppercase mb-0.5">Client</p>
                  <p className="text-sm font-semibold text-gray-900">{sale.customers?.nom || 'Client anonyme'}</p>
                  {sale.customers?.telephone && (
                    <p className="text-xs text-gray-600 mt-0.5">📞 {sale.customers.telephone}</p>
                  )}
                </div>

                {/* Amounts */}
                <div className="space-y-2 mb-3">
                  <div className="flex items-baseline justify-between gap-2 min-w-0">
                    <span className="text-[11px] font-normal text-gray-500 whitespace-nowrap flex-shrink-0">Total</span>
                    <div className="flex items-baseline gap-1 min-w-0 flex-1 justify-end">
                      {(() => {
                        const formatted = formatCurrencyScalable(sale.total);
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
                  <div className="flex items-baseline justify-between gap-2 min-w-0">
                    <span className="text-[11px] font-normal text-gray-500 whitespace-nowrap flex-shrink-0">Payé</span>
                    <div className="flex items-baseline gap-1 min-w-0 flex-1 justify-end">
                      {(() => {
                        const formatted = formatCurrencyScalable(sale.montant_paye);
                        return (
                          <>
                            <span className={`${formatted.numberClasses} text-green-600 text-right overflow-hidden text-ellipsis`}>
                              {formatted.number}
                            </span>
                            <span className={`${formatted.currencyClasses} text-green-400`}>{formatted.currency}</span>
                          </>
                        );
                      })()}
                    </div>
                  </div>
                  {reste > 0 && (
                    <div className="flex items-baseline justify-between gap-2 pt-1.5 border-t border-gray-100 min-w-0">
                      <span className="text-[11px] font-normal text-gray-500 whitespace-nowrap flex-shrink-0">Reste</span>
                      <div className="flex items-baseline gap-1 min-w-0 flex-1 justify-end">
                        {(() => {
                          const formatted = formatCurrencyScalable(reste);
                          return (
                            <>
                              <span className={`${formatted.numberClasses} text-red-600 text-right overflow-hidden text-ellipsis`}>
                                {formatted.number}
                              </span>
                              <span className={`${formatted.currencyClasses} text-red-400`}>{formatted.currency}</span>
                            </>
                          );
                        })()}
                      </div>
                    </div>
                  )}
                </div>

                {/* Actions */}
                <div className="flex items-center gap-1.5 pt-3 border-t border-gray-100">
                  <button
                    onClick={() => generatePDF(sale)}
                    disabled={sale.statut === 'canceled'}
                    className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed touch-manipulation min-h-[40px]"
                    title={sale.statut === 'canceled' ? 'Impression désactivée' : 'Télécharger PDF'}
                  >
                    <Download className="w-4 h-4" />
                    <span className="text-xs font-medium">PDF</span>
                  </button>
                  {can.finalizeSale() && reste > 0 && sale.statut !== 'canceled' && (
                    <button
                      onClick={() => openPaymentModal(sale)}
                      className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 text-green-600 bg-green-50 hover:bg-green-100 rounded-lg transition touch-manipulation min-h-[40px]"
                      title="Ajouter paiement"
                    >
                      <DollarSign className="w-4 h-4" />
                      <span className="text-xs font-medium">Payer</span>
                    </button>
                  )}
                  {can.createSale() && sale.statut !== 'canceled' && (
                    <button
                      onClick={() => openCancelConfirm(sale)}
                      className="flex items-center justify-center p-2 text-orange-600 hover:bg-orange-50 rounded-lg transition touch-manipulation min-w-[40px] min-h-[40px]"
                      title="Annuler"
                    >
                      <XCircle className="w-4 h-4" />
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
        <div className="overflow-x-auto tablet-scroll-container">
          <table className="w-full">
            <thead className="bg-gray-50 border-b border-gray-200">
              <tr>
                <th className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-3.5 text-left text-xs tablet-sm:text-sm font-medium text-gray-500 uppercase">Facture</th>
                <th className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-3.5 text-left text-xs tablet-sm:text-sm font-medium text-gray-500 uppercase">Client</th>
                <th className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-3.5 text-left text-xs tablet-sm:text-sm font-medium text-gray-500 uppercase">Total</th>
                <th className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-3.5 text-left text-xs tablet-sm:text-sm font-medium text-gray-500 uppercase">Payé</th>
                <th className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-3.5 text-left text-xs tablet-sm:text-sm font-medium text-gray-500 uppercase">Reste</th>
                <th className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-3.5 text-left text-xs tablet-sm:text-sm font-medium text-gray-500 uppercase">Statut</th>
                <th className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-3.5 text-right text-xs tablet-sm:text-sm font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {paginatedSales.map((sale) => {
                const reste = sale.total - sale.montant_paye;
                return (
                  <tr
                    key={sale.id}
                    className={`hover:bg-gray-50 transition-colors ${sale.statut === 'canceled' ? 'opacity-60 bg-gray-50' : ''}`}
                  >
                    <td className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-4">
                      <div>
                        <p className="font-mono font-medium text-sm tablet-sm:text-base text-gray-900">{sale.numero_facture}</p>
                        <p className="text-xs tablet-sm:text-sm text-gray-500">{formatDate(sale.created_at)}</p>
                        {sale.profiles?.full_name && (
                          <p className="text-xs tablet-sm:text-sm text-gray-400">Par : {sale.profiles.full_name}</p>
                        )}
                      </div>
                    </td>
                    <td className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-4">
                      <div>
                        <p className="text-sm tablet-sm:text-base font-medium text-gray-900">{sale.customers?.nom || 'Client anonyme'}</p>
                        {sale.customers?.telephone && (
                          <p className="text-xs tablet-sm:text-sm text-gray-500 mt-0.5">📞 {sale.customers.telephone}</p>
                        )}
                      </div>
                    </td>
                    <td className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-4">
                      <span className="financial-amount text-[13px] text-gray-900">
                        <span className="financial-amount-number">{new Intl.NumberFormat('fr-FR').format(sale.total)}</span>
                        <span className="financial-amount-currency">GNF</span>
                      </span>
                    </td>
                    <td className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-4">
                      <span className="financial-amount text-[13px] text-green-600">
                        <span className="financial-amount-number">{new Intl.NumberFormat('fr-FR').format(sale.montant_paye)}</span>
                        <span className="financial-amount-currency">GNF</span>
                      </span>
                    </td>
                    <td className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-4">
                      <span className="financial-amount text-[13px] text-red-600">
                        <span className="financial-amount-number">{new Intl.NumberFormat('fr-FR').format(reste)}</span>
                        <span className="financial-amount-currency">GNF</span>
                      </span>
                    </td>
                    <td className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-4">
                      <span className={`status-badge ${
                        sale.statut === 'payee' ? 'bg-green-100 text-green-700' :
                        sale.statut === 'partielle' ? 'bg-orange-100 text-orange-700' :
                        sale.statut === 'canceled' ? 'bg-gray-100 text-gray-600' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {sale.statut === 'payee' ? 'Payée' : sale.statut === 'partielle' ? 'Partielle' : sale.statut === 'canceled' ? 'Annulée' : 'Impayée'}
                      </span>
                    </td>
                    <td className="px-4 tablet-sm:px-5 tablet:px-6 py-3 tablet-sm:py-4">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => generatePDF(sale)}
                          disabled={sale.statut === 'canceled'}
                          className="p-2 tablet-sm:p-2.5 text-blue-600 hover:bg-blue-50 rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-transparent touch-manipulation min-w-[44px] min-h-[44px] tablet-sm:min-w-[48px] tablet-sm:min-h-[48px] flex items-center justify-center"
                          title={sale.statut === 'canceled' ? 'Impression désactivée pour les ventes annulées' : 'Télécharger PDF'}
                        >
                          <Download className="w-4 h-4 tablet-sm:w-5 tablet-sm:h-5" />
                        </button>
                        {can.finalizeSale() && reste > 0 && sale.statut !== 'canceled' && (
                          <button
                            onClick={() => openPaymentModal(sale)}
                            className="p-2 tablet-sm:p-2.5 text-green-600 hover:bg-green-50 rounded-lg transition touch-manipulation min-w-[44px] min-h-[44px] tablet-sm:min-w-[48px] tablet-sm:min-h-[48px] flex items-center justify-center"
                            title="Ajouter paiement"
                          >
                            <DollarSign className="w-4 h-4 tablet-sm:w-5 tablet-sm:h-5" />
                          </button>
                        )}
                        {can.createSale() && sale.statut !== 'canceled' && (
                          <button
                            onClick={() => openCancelConfirm(sale)}
                            className="p-2 tablet-sm:p-2.5 text-orange-600 hover:bg-orange-50 rounded-lg transition touch-manipulation min-w-[44px] min-h-[44px] tablet-sm:min-w-[48px] tablet-sm:min-h-[48px] flex items-center justify-center"
                            title="Annuler la vente"
                          >
                            <XCircle className="w-4 h-4 tablet-sm:w-5 tablet-sm:h-5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <div className="tablet-sm:hidden space-y-3">
        {paginatedSales.map((sale) => {
          const reste = sale.total - sale.montant_paye;
          return (
            <div
              key={sale.id}
              className={`bg-white rounded-lg shadow-sm border border-gray-200 p-4 ${sale.statut === 'canceled' ? 'opacity-60 bg-gray-50' : ''}`}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1 min-w-0 pr-2">
                  <p className="font-mono font-semibold text-gray-900 text-sm">{sale.numero_facture}</p>
                  <p className="text-xs text-gray-500 mt-0.5">{formatDate(sale.created_at)}</p>
                  <p className="text-sm font-medium text-gray-900 mt-1.5 truncate">{sale.customers?.nom || 'Client anonyme'}</p>
                  {sale.profiles?.full_name && (
                    <p className="text-xs text-gray-400 mt-1 truncate">Par : {sale.profiles.full_name}</p>
                  )}
                  {sale.customers?.telephone && (
                    <p className="text-xs text-gray-500 mt-0.5 truncate flex items-center gap-1">
                      <span>📞</span>
                      <span>{sale.customers.telephone}</span>
                    </p>
                  )}
                </div>
                <span className={`status-badge flex-shrink-0 self-start ${
                  sale.statut === 'payee' ? 'bg-green-100 text-green-700' :
                  sale.statut === 'partielle' ? 'bg-orange-100 text-orange-700' :
                  sale.statut === 'canceled' ? 'bg-gray-100 text-gray-600' :
                  'bg-red-100 text-red-700'
                }`}>
                  {sale.statut === 'payee' ? 'Payée' : sale.statut === 'partielle' ? 'Partielle' : sale.statut === 'canceled' ? 'Annulée' : 'Impayée'}
                </span>
              </div>

              <div className="space-y-2 py-3 border-t border-gray-100">
                <div className="flex items-center justify-between gap-2 py-1.5 border-b border-slate-100 min-w-0">
                  <span className="text-xs font-medium text-slate-500 flex-shrink-0">Total</span>
                  <span className="financial-amount text-[13px] text-gray-900">
                    <span className="financial-amount-number">{new Intl.NumberFormat('fr-FR').format(sale.total)}</span>
                    <span className="financial-amount-currency">GNF</span>
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 py-1.5 border-b border-slate-100 min-w-0">
                  <span className="text-xs font-medium text-slate-500 flex-shrink-0">Payé</span>
                  <span className="financial-amount text-[13px] text-green-600">
                    <span className="financial-amount-number">{new Intl.NumberFormat('fr-FR').format(sale.montant_paye)}</span>
                    <span className="financial-amount-currency">GNF</span>
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2 py-1.5 min-w-0">
                  <span className="text-xs font-medium text-slate-500 flex-shrink-0">Reste</span>
                  <span className="financial-amount text-[13px] text-red-600">
                    <span className="financial-amount-number">{new Intl.NumberFormat('fr-FR').format(reste)}</span>
                    <span className="financial-amount-currency">GNF</span>
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2 pt-3 border-t border-gray-100">
                <button
                  onClick={() => generatePDF(sale)}
                  disabled={sale.statut === 'canceled'}
                  className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm text-blue-600 bg-blue-50 hover:bg-blue-100 active:bg-blue-200 rounded-lg transition font-medium disabled:opacity-50 disabled:cursor-not-allowed disabled:bg-gray-100 disabled:text-gray-500"
                >
                  <Download className="w-4 h-4" />
                  PDF
                </button>
                {can.finalizeSale() && reste > 0 && sale.statut !== 'canceled' && (
                  <button
                    onClick={() => openPaymentModal(sale)}
                    className="flex-1 flex items-center justify-center gap-2 px-3 py-2 text-sm text-white bg-green-500 hover:bg-green-600 active:bg-green-700 rounded-lg transition font-medium shadow-sm"
                  >
                    <DollarSign className="w-4 h-4" />
                    Payer
                  </button>
                )}
                {can.createSale() && sale.statut !== 'canceled' && (
                  <button
                    onClick={() => openCancelConfirm(sale)}
                    className="flex items-center justify-center gap-2 px-3 py-2 text-sm text-orange-600 bg-orange-50 hover:bg-orange-100 active:bg-orange-200 rounded-lg transition font-medium"
                  >
                    <XCircle className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {totalPages > 1 && (
        <div className="flex justify-center items-center gap-2 mt-6 pb-4">
          <button
            onClick={() => handlePageChange(currentPage - 1)}
            disabled={currentPage === 1}
            className="px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Précédent
          </button>
          <div className="flex items-center gap-1">
            {Array.from({ length: totalPages }, (_, i) => i + 1)
              .filter(page => {
                if (totalPages <= 7) return true;
                if (page === 1 || page === totalPages) return true;
                if (page >= currentPage - 1 && page <= currentPage + 1) return true;
                return false;
              })
              .map((page, index, array) => (
                <React.Fragment key={page}>
                  {index > 0 && array[index - 1] !== page - 1 && (
                    <span className="px-2 text-gray-400">...</span>
                  )}
                  <button
                    onClick={() => handlePageChange(page)}
                    className={`px-3 py-2 text-sm font-medium rounded-lg ${
                      currentPage === page
                        ? 'bg-blue-500 text-white'
                        : 'text-gray-700 bg-white border border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    {page}
                  </button>
                </React.Fragment>
              ))}
          </div>
          <button
            onClick={() => handlePageChange(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Suivant
          </button>
        </div>
      )}

      {showNewSale && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-3 sm:p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl w-full tablet-sm:max-w-[85%] tablet:max-w-[75%] tablet-lg:max-w-[65%] max-w-4xl my-4 sm:my-8 max-h-[95vh] flex flex-col">
            <div className="px-4 py-3 sm:px-6 sm:py-4 border-b border-slate-100 flex-shrink-0">
              <h3 className="text-lg sm:text-xl font-semibold text-gray-900">Nouvelle vente</h3>
            </div>

            <form onSubmit={handleCreateSale} className="flex flex-col flex-1 overflow-hidden">
              <div className="p-3 sm:p-4 space-y-3 overflow-y-auto flex-1">
              <div>
                <label className="block text-[11px] font-medium text-gray-700 mb-1">Client (optionnel)</label>
                <select
                  value={newSale.customer_id}
                  onChange={(e) => setNewSale({ ...newSale, customer_id: e.target.value })}
                  className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent h-8"
                >
                  <option value="">Client anonyme</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>{c.nom}</option>
                  ))}
                </select>
              </div>

              <div>
                <div className="flex justify-between items-center mb-2">
                  <label className="block text-xs sm:text-sm font-medium text-gray-700">Produits</label>
                  <button
                    type="button"
                    onClick={addItemToSale}
                    className="flex items-center gap-1 text-xs sm:text-sm text-blue-600 hover:text-blue-700 font-medium"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Ajouter un produit
                  </button>
                </div>

                <div className="space-y-2">
                  {newSale.items.map((item, index) => {
                    const selectedProduct = products.find(p => p.id === item.product_id);
                    const hasStockError = stockErrors[index];
                    return (
                      <div key={index} className="bg-slate-50 rounded-xl p-2.5 border border-slate-100">
                        <div className="space-y-2">
                          <div className="flex gap-2 items-start">
                            <div className="flex-1">
                              <label className="block text-[11px] font-medium text-gray-600 mb-1">Produit *</label>
                              <select
                                value={item.product_id}
                                onChange={(e) => updateSaleItem(index, 'product_id', e.target.value)}
                                required
                                className="w-full px-2.5 py-1.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm h-9"
                              >
                                <option value="">Sélectionner un produit</option>
                                {products.map((p) => (
                                  <option key={p.id} value={p.id}>
                                    {p.nom} (Stock: {p.stock_actuel})
                                  </option>
                                ))}
                              </select>
                            </div>
                          </div>

                          <div className="flex flex-row flex-nowrap gap-1 items-start">
                            <div className="w-20 flex-shrink-0 min-w-[80px]">
                              <label className="block text-[11px] font-medium text-gray-700 mb-1 text-left">Quantité *</label>
                              <input
                                type="number"
                                value={item.quantite}
                                onChange={(e) => updateSaleItem(index, 'quantite', parseInt(e.target.value))}
                                min="1"
                                max={selectedProduct?.stock_actuel || 999}
                                required
                                className={`w-full px-1.5 py-1.5 border rounded-lg focus:ring-2 focus:border-transparent text-[13px] md:text-sm h-9 tabular-nums ${
                                  hasStockError
                                    ? 'border-red-500 bg-red-50 focus:ring-red-500'
                                    : 'border-slate-200 focus:ring-blue-500'
                                }`}
                              />
                              {hasStockError && selectedProduct && (
                                <p className="mt-1 text-[10px] text-red-600 font-medium">
                                  Stock insuffisant (Max: {selectedProduct.stock_actuel})
                                </p>
                              )}
                            </div>
                            <div className="flex-1 min-w-0" style={{ flex: '1 1 auto' }}>
                              <label className="block text-[11px] font-medium text-gray-700 mb-1 text-left">Prix unitaire *</label>
                              <input
                                type="number"
                                value={item.prix_unitaire}
                                onChange={(e) => updateSaleItem(index, 'prix_unitaire', parseFloat(e.target.value))}
                                min="0"
                                step="1"
                                required
                                className="no-spinner w-full px-1.5 py-1.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-[13px] md:text-sm h-9 tabular-nums"
                                style={{ minWidth: 0, width: '100%' }}
                              />
                            </div>
                            <div className="flex-shrink-0 self-end min-w-[36px]">
                              <button
                                type="button"
                                onClick={() => removeItemFromSale(index)}
                                className="p-1.5 text-red-500 hover:bg-red-50 rounded-lg transition h-9 w-9 flex items-center justify-center flex-shrink-0"
                                title="Supprimer"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                        {item.product_id && item.quantite > 0 && item.prix_unitaire > 0 && (
                          <div className="mt-2 pt-2 border-t border-slate-200 flex justify-between items-center">
                            <span className="text-[11px] text-gray-600">Sous-total:</span>
                            <span className="text-xs font-medium text-gray-900 tabular-nums">
                              {new Intl.NumberFormat('fr-FR').format(item.quantite * item.prix_unitaire)} <span className="text-[10px] text-gray-500">GNF</span>
                            </span>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {newSale.items.length > 0 && (
                <div className="space-y-2.5">
                  <div className="bg-gradient-to-br from-slate-50 to-slate-100 rounded-xl p-2.5 border border-slate-200">
                    <div className="flex justify-between items-center">
                      <span className="text-xs font-medium text-gray-600">Total</span>
                      <span className="text-lg font-semibold text-gray-900 tabular-nums">
                        {new Intl.NumberFormat('fr-FR').format(calculateTotal())} <span className="text-[10px] text-gray-500 font-normal">GNF</span>
                      </span>
                    </div>
                  </div>

                  <div className="border-t border-slate-100 pt-2.5">
                    <h4 className="text-xs font-medium text-gray-900 mb-1.5">Paiement <span className="text-red-500">*</span></h4>

                    <div className="space-y-2">
                      <div>
                        <label className="block text-[11px] font-medium text-gray-700 mb-1">Mode de paiement</label>
                        <select
                          value={newSalePayment.methode}
                          onChange={(e) => setNewSalePayment({ ...newSalePayment, methode: e.target.value as any, montant: '', montant_especes: '', montant_om: '' })}
                          className="w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent h-8"
                        >
                          <option value="especes">Espèces</option>
                          <option value="orange_money">Orange Money</option>
                          <option value="especes_orange_money">Espèces + Orange Money</option>
                        </select>
                      </div>

                      {newSalePayment.methode === 'especes_orange_money' ? (
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[11px] font-medium text-gray-700 mb-1">Montant Espèces (GNF) <span className="text-red-500">*</span></label>
                            <input
                              type="number"
                              value={newSalePayment.montant_especes}
                              onChange={(e) => setNewSalePayment({ ...newSalePayment, montant_especes: e.target.value })}
                              min="0"
                              max={calculateTotal()}
                              step="1"
                              placeholder="0"
                              className="no-spinner w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent h-8"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-medium text-gray-700 mb-1">Montant OM (GNF) <span className="text-red-500">*</span></label>
                            <input
                              type="number"
                              value={newSalePayment.montant_om}
                              onChange={(e) => setNewSalePayment({ ...newSalePayment, montant_om: e.target.value })}
                              min="0"
                              max={calculateTotal()}
                              step="1"
                              placeholder="0"
                              className="no-spinner w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent h-8"
                            />
                          </div>
                        </div>
                      ) : (
                        <div>
                          <label className="block text-[11px] font-medium text-gray-700 mb-1">Montant payé (GNF) <span className="text-red-500">*</span></label>
                          <input
                            type="number"
                            value={newSalePayment.montant}
                            onChange={(e) => setNewSalePayment({ ...newSalePayment, montant: e.target.value })}
                            min="0"
                            max={calculateTotal()}
                            step="1"
                            placeholder="0"
                            className="no-spinner w-full px-2.5 py-1.5 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent h-8"
                          />
                        </div>
                      )}

                      {(newSalePayment.montant || newSalePayment.montant_especes || newSalePayment.montant_om) && (
                        <div className="bg-green-50 rounded-xl p-2 space-y-1 border border-green-100">
                          <div className="flex justify-between text-[11px]">
                            <span className="text-gray-600">Montant payé:</span>
                            <span className="font-medium text-green-700 tabular-nums">
                              {new Intl.NumberFormat('fr-FR').format(
                                newSalePayment.methode === 'especes_orange_money'
                                  ? parseFloat(newSalePayment.montant_especes || '0') + parseFloat(newSalePayment.montant_om || '0')
                                  : parseFloat(newSalePayment.montant || '0')
                              )} <span className="text-[9px]">GNF</span>
                            </span>
                          </div>
                          <div className="flex justify-between text-[11px]">
                            <span className="text-gray-600">Reste à payer:</span>
                            <span className="font-semibold text-red-600 tabular-nums">
                              {new Intl.NumberFormat('fr-FR').format(
                                calculateTotal() - (
                                  newSalePayment.methode === 'especes_orange_money'
                                    ? parseFloat(newSalePayment.montant_especes || '0') + parseFloat(newSalePayment.montant_om || '0')
                                    : parseFloat(newSalePayment.montant || '0')
                                )
                              )} <span className="text-[9px]">GNF</span>
                            </span>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
              </div>

              <div className="px-3 py-2.5 sm:px-4 sm:py-3 border-t border-slate-100 bg-white flex gap-2 flex-shrink-0">
                <button
                  type="button"
                  disabled={isSubmitting}
                  onClick={() => {
                    setShowNewSale(false);
                    setNewSale({ customer_id: '', items: [] });
                    setNewSalePayment({ montant: '', methode: 'especes', montant_om: '', montant_especes: '' });
                    setStockErrors({});
                  }}
                  className="flex-1 px-3 py-1.5 text-xs border border-slate-200 text-gray-700 rounded-lg hover:bg-slate-50 disabled:bg-gray-100 disabled:cursor-not-allowed transition font-medium"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting || Object.keys(stockErrors).length > 0}
                  className="flex-1 px-3 py-1.5 text-xs bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white rounded-lg transition flex items-center justify-center gap-1.5 font-medium"
                >
                  {isSubmitting ? (
                    <>
                      <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <span>Traitement...</span>
                    </>
                  ) : (
                    'Créer la vente'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {showPaymentModal && selectedSale && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-xl w-full tablet-sm:max-w-[70%] tablet:max-w-[60%] max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200">
              <h3 className="text-xl font-bold text-gray-900">Ajouter un paiement</h3>
              <p className="text-sm text-gray-600 mt-1">Facture {selectedSale.numero_facture}</p>
            </div>

            <div className="p-6 space-y-4">
              <div className="bg-gray-50 rounded-lg p-4 space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Total</span>
                  <span className="font-medium">{formatCurrency(selectedSale.total)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Déjà payé</span>
                  <span className="font-medium text-green-600">{formatCurrency(selectedSale.montant_paye)}</span>
                </div>
                <div className="flex justify-between pt-2 border-t border-gray-200">
                  <span className="font-semibold text-gray-900">Reste à payer</span>
                  <span className="font-bold text-red-600">{formatCurrency(selectedSale.total - selectedSale.montant_paye)}</span>
                </div>
              </div>

              {payments.length > 0 && (
                <div>
                  <h4 className="font-medium text-gray-900 mb-2">Historique des paiements</h4>
                  <div className="space-y-2">
                    {payments.map((payment) => (
                      <div key={payment.id} className="flex justify-between items-center p-3 bg-gray-50 rounded-lg">
                        <div>
                          <p className="text-sm font-medium capitalize">{payment.methode.replace('_', ' ')}</p>
                          <p className="text-xs text-gray-500">{formatDate(payment.created_at)}</p>
                          {payment.profiles?.full_name && (
                            <p className="text-xs text-gray-400">Par: {payment.profiles.full_name}</p>
                          )}
                        </div>
                        <span className="font-medium text-green-600">{formatCurrency(payment.montant)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <form onSubmit={handleAddPayment} className="space-y-4 pt-4 border-t border-gray-200">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Montant à payer (GNF) *</label>
                  <input
                    type="number"
                    value={paymentData.montant}
                    onChange={(e) => setPaymentData({ ...paymentData, montant: e.target.value })}
                    required
                    min="1"
                    max={selectedSale.total - selectedSale.montant_paye}
                    step="0.01"
                    className="no-spinner w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Méthode de paiement *</label>
                  <select
                    value={paymentData.methode}
                    onChange={(e) => setPaymentData({ ...paymentData, methode: e.target.value as Payment['methode'] })}
                    required
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                  >
                    <option value="especes">Espèces</option>
                    <option value="orange_money">Orange Money</option>
                    <option value="carte">Carte bancaire</option>
                    <option value="virement">Virement</option>
                  </select>
                </div>

                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setShowPaymentModal(false);
                      setSelectedSale(null);
                      setPaymentData({ montant: '', methode: 'especes' });
                    }}
                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="flex-1 px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg transition"
                  >
                    Enregistrer le paiement
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {showCancelConfirm && saleToCancel && (
        <CancelSaleModal
          sale={saleToCancel}
          onConfirm={handleCancelSale}
          onCancel={() => {
            setShowCancelConfirm(false);
            setSaleToCancel(null);
          }}
        />
      )}
    </div>
  );
};
