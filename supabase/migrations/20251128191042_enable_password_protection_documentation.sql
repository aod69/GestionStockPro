/*
  # Documentation: Activer la protection des mots de passe compromis

  1. Fonctionnalité
    - Supabase Auth peut vérifier les mots de passe contre la base HaveIBeenPwned.org
    - Cette protection empêche l'utilisation de mots de passe connus comme compromis
    - Améliore significativement la sécurité des comptes utilisateurs

  2. Comment activer (via Dashboard Supabase)
    a) Allez dans Dashboard Supabase > Authentication > Providers
    b) Cliquez sur "Email" provider
    c) Faites défiler jusqu'à "Advanced Settings"
    d) Activez "Enable leaked password protection"
    e) Cliquez sur "Save"

  3. Configuration via API (alternative)
    - Cette configuration ne peut pas être faite via SQL
    - Elle doit être configurée via le Dashboard Supabase ou l'API de gestion
    
  4. Impact
    - Les nouveaux utilisateurs ne pourront pas utiliser de mots de passe compromis
    - Les utilisateurs existants ne sont pas affectés (pas de vérification rétroactive)
    - L'API retourne une erreur claire si un mot de passe compromis est utilisé

  5. Recommandation
    ✅ ACTIVEZ CETTE PROTECTION dès que possible
    - Protection gratuite et automatique
    - Aucun impact sur les performances
    - Améliore grandement la sécurité

  NOTES IMPORTANTES:
  - Cette migration ne fait qu'ajouter de la documentation
  - L'activation réelle doit être faite manuellement via le Dashboard
  - URL Dashboard: https://supabase.com/dashboard/project/gusyvqumegoyeagrqqin/auth/providers
*/

-- Créer une table pour documenter les paramètres de sécurité
CREATE TABLE IF NOT EXISTS public.security_configuration_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  setting_name text NOT NULL,
  status text NOT NULL CHECK (status IN ('enabled', 'disabled', 'pending')),
  notes text,
  updated_at timestamptz DEFAULT now()
);

-- Ajouter une entrée pour la protection des mots de passe compromis
INSERT INTO public.security_configuration_log (setting_name, status, notes)
VALUES (
  'leaked_password_protection',
  'pending',
  'À activer manuellement via Dashboard Supabase > Authentication > Providers > Email > Advanced Settings > Enable leaked password protection'
)
ON CONFLICT DO NOTHING;

-- Ajouter un commentaire sur la table
COMMENT ON TABLE public.security_configuration_log IS 'Suivi des paramètres de sécurité de l''application. Cette table documente quelles fonctionnalités de sécurité sont activées.';
