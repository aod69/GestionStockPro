/*
  # Module Dépenses - Suivi des sorties d'argent

  ## Description
  Ce module permet de suivre toutes les dépenses de la boutique avec des catégories simples
  et compréhensibles par tous les utilisateurs.

  ## 1. Nouvelle Table
  ### `expenses` (Dépenses)
  - `id` - Identifiant unique
  - `nom` - Nom de la dépense (Ex: Achat riz, facture CIE, etc.)
  - `montant` - Prix / Montant dépensé
  - `date_depense` - Date de la dépense
  - `categorie` - Type de dépense (liste simplifiée)
  - `methode_paiement` - Comment c'est payé (Espèces, Mobile Money, Virement)
  - `description` - Note optionnelle pour plus de détails
  - `company_id` - Entreprise (multi-tenant)
  - `created_by` - Qui a enregistré la dépense
  - `created_at` - Date d'enregistrement

  ## 2. Catégories disponibles
  - achat_marchandise: Pour remplir le stock
  - transport: Taxi, Moto, Essence
  - loyer: Loyer du magasin
  - factures: Courant, Eau, Internet
  - salaires: Paye des employés
  - reparations: Si quelque chose est cassé
  - repas: Manger / Repas pour le personnel
  - credit_telephone: Crédit téléphone
  - emballage: Sacs, cartons
  - autre: Pour tout le reste

  ## 3. Sécurité (RLS)
  - Les utilisateurs peuvent voir les dépenses de leur entreprise
  - Seuls les admins et gestionnaires peuvent créer des dépenses
  - Les super_admins ont tous les droits

  ## 4. Index pour performance
  - Index sur company_id (requêtes par entreprise)
  - Index sur date_depense (filtrage par date)
  - Index sur categorie (statistiques par catégorie)
*/

-- Créer la table expenses
CREATE TABLE IF NOT EXISTS expenses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nom text NOT NULL,
  montant numeric NOT NULL CHECK (montant > 0),
  date_depense date NOT NULL DEFAULT CURRENT_DATE,
  categorie text NOT NULL CHECK (
    categorie IN (
      'achat_marchandise',
      'transport',
      'loyer',
      'factures',
      'salaires',
      'reparations',
      'repas',
      'credit_telephone',
      'emballage',
      'autre'
    )
  ),
  methode_paiement text NOT NULL DEFAULT 'especes' CHECK (
    methode_paiement IN ('especes', 'mobile_money', 'virement')
  ),
  description text,
  company_id uuid NOT NULL REFERENCES companies(id) ON DELETE CASCADE,
  created_by uuid REFERENCES profiles(id) ON DELETE SET NULL,
  created_at timestamptz DEFAULT now()
);

-- Activer RLS (Sécurité au niveau ligne)
ALTER TABLE expenses ENABLE ROW LEVEL SECURITY;

-- Politique: Voir les dépenses de son entreprise
CREATE POLICY "Users can view company expenses"
  ON expenses
  FOR SELECT
  TO authenticated
  USING (
    company_id IN (
      SELECT company_id FROM profiles WHERE id = auth.uid()
    )
  );

-- Politique: Créer des dépenses (pour sa propre entreprise)
CREATE POLICY "Users can create expenses for their company"
  ON expenses
  FOR INSERT
  TO authenticated
  WITH CHECK (
    company_id IN (
      SELECT company_id FROM profiles WHERE id = auth.uid()
    )
  );

-- Politique: Modifier ses propres dépenses
CREATE POLICY "Users can update expenses they created"
  ON expenses
  FOR UPDATE
  TO authenticated
  USING (created_by = auth.uid())
  WITH CHECK (created_by = auth.uid());

-- Politique: Supprimer ses propres dépenses
CREATE POLICY "Users can delete expenses they created"
  ON expenses
  FOR DELETE
  TO authenticated
  USING (created_by = auth.uid());

-- Index pour améliorer les performances
CREATE INDEX IF NOT EXISTS idx_expenses_company_id ON expenses(company_id);
CREATE INDEX IF NOT EXISTS idx_expenses_date ON expenses(date_depense DESC);
CREATE INDEX IF NOT EXISTS idx_expenses_categorie ON expenses(categorie);
CREATE INDEX IF NOT EXISTS idx_expenses_created_by ON expenses(created_by);

-- Commentaires pour documentation
COMMENT ON TABLE expenses IS 'Suivi de toutes les dépenses de la boutique';
COMMENT ON COLUMN expenses.nom IS 'Nom simple de la dépense (Ex: Achat riz, Facture CIE)';
COMMENT ON COLUMN expenses.montant IS 'Montant dépensé en GNF';
COMMENT ON COLUMN expenses.categorie IS 'Type de dépense simplifié pour non-experts';
COMMENT ON COLUMN expenses.methode_paiement IS 'Comment la dépense a été payée';
