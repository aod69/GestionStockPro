/*
  # Ajouter des index sur toutes les clés étrangères

  1. Objectif
    - Améliorer les performances des requêtes utilisant des jointures
    - Résoudre les problèmes de sécurité liés aux clés étrangères non indexées
    - Optimiser les recherches par foreign key

  2. Tables concernées
    - audit_log: company_id
    - audit_logs: user_id, company_id
    - categories: created_by
    - companies: created_by
    - customers: created_by
    - payments: sale_id, user_id
    - products: category_id, created_by
    - profiles: created_by
    - sale_items: sale_id
    - sales: created_by, user_id
    - stock_movements: company_id, user_id
    - user_invitations: company_id

  3. Performance
    - Ces index accélèrent les jointures et les recherches
    - Particulièrement important pour les tables avec beaucoup de données
    - Améliore les performances des politiques RLS qui utilisent ces colonnes

  4. Sécurité
    - Résout les avertissements de sécurité Supabase
    - Prévient les problèmes de performance en production
*/

-- Index pour audit_log
CREATE INDEX IF NOT EXISTS idx_audit_log_company_id 
  ON public.audit_log(company_id);

-- Index pour audit_logs
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id 
  ON public.audit_logs(user_id);

CREATE INDEX IF NOT EXISTS idx_audit_logs_company_id 
  ON public.audit_logs(company_id);

-- Index pour categories
CREATE INDEX IF NOT EXISTS idx_categories_created_by 
  ON public.categories(created_by);

-- Index pour companies
CREATE INDEX IF NOT EXISTS idx_companies_created_by 
  ON public.companies(created_by);

-- Index pour customers
CREATE INDEX IF NOT EXISTS idx_customers_created_by 
  ON public.customers(created_by);

-- Index pour payments
CREATE INDEX IF NOT EXISTS idx_payments_sale_id 
  ON public.payments(sale_id);

CREATE INDEX IF NOT EXISTS idx_payments_user_id 
  ON public.payments(user_id);

-- Index pour products
CREATE INDEX IF NOT EXISTS idx_products_category_id 
  ON public.products(category_id);

CREATE INDEX IF NOT EXISTS idx_products_created_by 
  ON public.products(created_by);

-- Index pour profiles
CREATE INDEX IF NOT EXISTS idx_profiles_created_by 
  ON public.profiles(created_by);

-- Index pour sale_items
CREATE INDEX IF NOT EXISTS idx_sale_items_sale_id 
  ON public.sale_items(sale_id);

-- Index pour sales
CREATE INDEX IF NOT EXISTS idx_sales_created_by 
  ON public.sales(created_by);

CREATE INDEX IF NOT EXISTS idx_sales_user_id 
  ON public.sales(user_id);

-- Index pour stock_movements
CREATE INDEX IF NOT EXISTS idx_stock_movements_company_id 
  ON public.stock_movements(company_id);

CREATE INDEX IF NOT EXISTS idx_stock_movements_user_id 
  ON public.stock_movements(user_id);

-- Index pour user_invitations
CREATE INDEX IF NOT EXISTS idx_user_invitations_company_id 
  ON public.user_invitations(company_id);

-- Index composites pour optimiser les requêtes courantes

-- Optimiser les recherches de profils par entreprise et rôle
CREATE INDEX IF NOT EXISTS idx_profiles_company_role 
  ON public.profiles(company_id, role) 
  WHERE is_active = true;

-- Optimiser les recherches de ventes par entreprise et statut
CREATE INDEX IF NOT EXISTS idx_sales_company_status 
  ON public.sales(company_id, statut, created_at DESC);

-- Optimiser les recherches de produits par entreprise et catégorie
CREATE INDEX IF NOT EXISTS idx_products_company_category 
  ON public.products(company_id, category_id) 
  WHERE stock_actuel > 0;

-- Optimiser les mouvements de stock par entreprise et produit
CREATE INDEX IF NOT EXISTS idx_stock_movements_company_product 
  ON public.stock_movements(company_id, product_id, created_at DESC);

-- Optimiser les recherches de clients par entreprise
CREATE INDEX IF NOT EXISTS idx_customers_company_solde 
  ON public.customers(company_id, solde_du) 
  WHERE solde_du > 0;
