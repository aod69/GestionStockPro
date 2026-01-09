/*
  # Optimiser les index et activer RLS

  1. Index "Non Utilisés"
    - Les index sont marqués comme "non utilisés" car la base est nouvelle
    - TOUS les index sur foreign keys DOIVENT être conservés pour les performances
    - Ils seront utilisés dès que les tables auront plus de données
    - On supprime uniquement quelques index composites redondants

  2. Stratégie
    a) GARDER tous les index sur foreign keys (essentiels)
    b) SUPPRIMER les index composites moins critiques
    c) Les index seront utilisés automatiquement quand les tables grossissent

  3. RLS sur security_configuration_log
    - Activer RLS pour cette table de configuration
    - Permettre lecture par les admins uniquement

  4. Index à Supprimer (Redondants)
    - idx_sales_company_status : Redondant avec idx_sales_company_id
    - idx_stock_movements_company_product : Redondant avec idx_stock_movements_company_id
    - idx_products_company_category : Redondant avec idx_products_category_id
    - idx_customers_company_solde : Redondant avec idx_customers_company_id

  5. Index à GARDER (Essentiels)
    - Tous les autres index sur foreign keys
    - Ces index SERONT utilisés dès que les tables auront des données
    - Postgres les utilisera automatiquement pour les jointures
*/

-- Supprimer uniquement les index composites redondants
DROP INDEX IF EXISTS public.idx_sales_company_status;
DROP INDEX IF EXISTS public.idx_stock_movements_company_product;
DROP INDEX IF EXISTS public.idx_products_company_category;
DROP INDEX IF EXISTS public.idx_customers_company_solde;

-- IMPORTANT: Tous les autres index sont CONSERVÉS
-- Ils sont essentiels pour les performances et seront utilisés automatiquement

-- ============================================================================
-- ACTIVER RLS SUR security_configuration_log
-- ============================================================================

-- Activer RLS
ALTER TABLE public.security_configuration_log ENABLE ROW LEVEL SECURITY;

-- Politique: Seuls les admins peuvent voir les paramètres de sécurité
CREATE POLICY "security_config_select_admin"
  ON public.security_configuration_log
  FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
      AND profiles.is_active = true
    )
  );

-- Politique: Seuls les admins peuvent mettre à jour les paramètres
CREATE POLICY "security_config_update_admin"
  ON public.security_configuration_log
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
      AND profiles.is_active = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
      AND profiles.role = 'admin'
      AND profiles.is_active = true
    )
  );

-- ============================================================================
-- NOTES IMPORTANTES
-- ============================================================================

/*
  POURQUOI LES INDEX SONT "NON UTILISÉS" ?
  
  1. Base de données récente
     - Peu de données dans les tables
     - Postgres n'a pas encore généré de statistiques
     
  2. Les index SERONT utilisés quand :
     - Les tables auront > 100 lignes
     - Les requêtes feront des jointures
     - Les politiques RLS feront des vérifications
     
  3. Ne PAS supprimer les index sur foreign keys !
     - Essentiels pour les jointures
     - Essentiels pour les politiques RLS
     - Essentiels pour les contraintes d'intégrité référentielle
     
  4. Index conservés (17 index essentiels)
     - idx_audit_log_company_id
     - idx_audit_logs_user_id
     - idx_audit_logs_company_id
     - idx_categories_created_by
     - idx_companies_created_by
     - idx_customers_created_by
     - idx_payments_sale_id
     - idx_payments_user_id
     - idx_products_category_id
     - idx_products_created_by
     - idx_profiles_created_by
     - idx_sale_items_sale_id
     - idx_sales_created_by
     - idx_sales_user_id
     - idx_stock_movements_company_id
     - idx_stock_movements_user_id
     - idx_user_invitations_company_id
     
  Ces index sont CRITIQUES et ne doivent PAS être supprimés !
*/
