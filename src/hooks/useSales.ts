import { useState, useEffect, useCallback } from 'react';
import { supabase } from '../lib/supabase';
import { Sale, SaleItem, Customer, Product, Payment } from '../types';

interface NewSaleItem {
  product_id: string;
  quantite: number;
  prix_unitaire: number;
}

interface NewSaleData {
  customer_id: string;
  items: NewSaleItem[];
}

interface NewSalePaymentData {
  montant: string;
  methode: Payment['methode'];
  montant_om: string;
  montant_especes: string;
}

interface PaymentData {
  montant: string;
  methode: Payment['methode'];
}

interface UseSalesProps {
  profile: any;
  maxSaleAmount: number | null;
}

export const useSales = ({ profile, maxSaleAmount }: UseSalesProps) => {
  const [sales, setSales] = useState<Sale[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [saleItems, setSaleItems] = useState<SaleItem[]>([]);
  const [payments, setPayments] = useState<Payment[]>([]);

  const loadData = useCallback(async () => {
    setLoading(true);
    const [salesRes, customersRes, productsRes] = await Promise.all([
      supabase.from('sales').select('*, customers(nom)').order('created_at', { ascending: false }),
      supabase.from('customers').select('*').order('nom'),
      supabase.from('products').select('*').order('nom'),
    ]);

    if (salesRes.error) {
      console.error('Erreur chargement ventes:', salesRes.error);
    }

    if (salesRes.data) {
      const salesWithProfiles = await Promise.all(
        salesRes.data.map(async (sale) => {
          if (sale.created_by) {
            const { data: profile } = await supabase
              .from('profiles')
              .select('full_name')
              .eq('id', sale.created_by)
              .maybeSingle();
            return { ...sale, profiles: profile };
          }
          return sale;
        })
      );
      setSales(salesWithProfiles);
    }

    if (customersRes.data) setCustomers(customersRes.data);
    if (productsRes.data) setProducts(productsRes.data);
    setLoading(false);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const loadSaleDetails = useCallback(async (saleId: string) => {
    const [itemsRes, paymentsRes] = await Promise.all([
      supabase.from('sale_items').select('*, products(nom)').eq('sale_id', saleId),
      supabase.from('payments').select('*').eq('sale_id', saleId).order('created_at'),
    ]);

    if (itemsRes.data) setSaleItems(itemsRes.data);

    if (paymentsRes.data) {
      const paymentsWithProfiles = await Promise.all(
        paymentsRes.data.map(async (payment) => {
          if (payment.user_id) {
            const { data: profile } = await supabase
              .from('profiles')
              .select('full_name')
              .eq('id', payment.user_id)
              .maybeSingle();
            return { ...payment, profiles: profile };
          }
          return payment;
        })
      );
      setPayments(paymentsWithProfiles);
    }
  }, []);

  const getNextInvoiceNumber = async (): Promise<string> => {
    const { data, error } = await supabase.rpc('get_next_invoice_number');
    if (error) {
      console.error('Erreur génération numéro:', error);
      throw error;
    }
    return data as string;
  };

  const createSale = async (newSale: NewSaleData, newSalePayment: NewSalePaymentData): Promise<boolean> => {
    if (newSale.items.length === 0) {
      alert('Veuillez ajouter au moins un produit');
      return false;
    }

    for (const item of newSale.items) {
      const product = products.find(p => p.id === item.product_id);
      if (!product || product.stock_actuel < item.quantite) {
        alert(`Stock insuffisant pour ${product?.nom}`);
        return false;
      }
    }

    const total = newSale.items.reduce((sum, item) => sum + (item.quantite * item.prix_unitaire), 0);
    let numeroFacture: string;

    try {
      numeroFacture = await getNextInvoiceNumber();
    } catch (error) {
      console.error('Erreur génération numéro facture:', error);
      alert('Erreur lors de la génération du numéro de facture. Veuillez réessayer.');
      return false;
    }

    if (maxSaleAmount !== null && total > maxSaleAmount) {
      alert(`Montant maximum autorisé : ${new Intl.NumberFormat('fr-FR').format(maxSaleAmount)} GNF. Contactez un administrateur pour cette vente.`);
      return false;
    }

    let montantPaye = 0;
    if (newSalePayment.methode === 'especes_orange_money') {
      montantPaye = parseFloat(newSalePayment.montant_especes || '0') + parseFloat(newSalePayment.montant_om || '0');
    } else if (newSalePayment.montant) {
      montantPaye = parseFloat(newSalePayment.montant);
    }

    if (montantPaye > total) {
      alert('Le montant payé ne peut pas dépasser le total');
      return false;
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
      return false;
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

    await loadData();
    return true;
  };

  const addPayment = async (sale: Sale, paymentData: PaymentData): Promise<boolean> => {
    const montant = parseFloat(paymentData.montant);
    const restant = sale.total - sale.montant_paye;

    if (montant <= 0 || montant > restant) {
      alert('Montant invalide');
      return false;
    }

    await supabase.from('payments').insert({
      sale_id: sale.id,
      montant,
      methode: paymentData.methode,
      company_id: profile?.company_id,
      user_id: profile?.id,
    });

    const nouveauMontantPaye = sale.montant_paye + montant;
    const nouveauStatut = nouveauMontantPaye >= sale.total ? 'payee' : 'partielle';

    await supabase
      .from('sales')
      .update({ montant_paye: nouveauMontantPaye, statut: nouveauStatut })
      .eq('id', sale.id);

    if (sale.customer_id) {
      const { data: customer } = await supabase
        .from('customers')
        .select('solde_du')
        .eq('id', sale.customer_id)
        .single();

      if (customer) {
        const nouveauSolde = Math.max(0, customer.solde_du - montant);
        await supabase
          .from('customers')
          .update({ solde_du: nouveauSolde })
          .eq('id', sale.customer_id);
      }
    }

    await loadData();
    return true;
  };

  const deleteSale = async (sale: Sale): Promise<boolean> => {
    const saleItemsRes = await supabase
      .from('sale_items')
      .select('product_id, quantite')
      .eq('sale_id', sale.id);

    if (saleItemsRes.data) {
      for (const item of saleItemsRes.data) {
        const { data: product } = await supabase
          .from('products')
          .select('stock_actuel')
          .eq('id', item.product_id)
          .single();

        if (product) {
          await supabase
            .from('products')
            .update({ stock_actuel: product.stock_actuel + item.quantite })
            .eq('id', item.product_id);

          await supabase.from('stock_movements').insert({
            product_id: item.product_id,
            type: 'ajustement',
            quantite: item.quantite,
            stock_avant: product.stock_actuel,
            stock_apres: product.stock_actuel + item.quantite,
            commentaire: `Annulation vente ${sale.numero_facture}`,
            company_id: profile?.company_id,
            user_id: profile?.id,
          });
        }
      }
    }

    if (sale.customer_id && sale.montant_paye < sale.total) {
      const { data: customer } = await supabase
        .from('customers')
        .select('solde_du')
        .eq('id', sale.customer_id)
        .single();

      if (customer) {
        const nouveauSolde = Math.max(0, customer.solde_du - (sale.total - sale.montant_paye));
        await supabase
          .from('customers')
          .update({ solde_du: nouveauSolde })
          .eq('id', sale.customer_id);
      }
    }

    await supabase.from('sales').delete().eq('id', sale.id);
    await loadData();
    return true;
  };

  return {
    sales,
    customers,
    products,
    loading,
    saleItems,
    payments,
    loadData,
    loadSaleDetails,
    createSale,
    addPayment,
    deleteSale,
  };
};
