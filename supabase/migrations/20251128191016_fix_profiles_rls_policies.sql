/*
  # Corriger les politiques RLS multiples sur profiles

  1. Problème
    - La table profiles a deux politiques permissives pour SELECT
    - profiles_select_own: permet de voir son propre profil
    - profiles_select_by_company: permet de voir tous les profils de l'entreprise
    - Ces politiques sont redondantes et créent un avertissement de sécurité

  2. Solution
    - Supprimer la politique profiles_select_own (redondante)
    - Garder profiles_select_by_company qui couvre les deux cas
    - Si un utilisateur voit tous les profils de son entreprise, il voit déjà son propre profil

  3. Sécurité
    - Élimine les politiques permissives multiples
    - Simplifie la logique RLS
    - Maintient le même niveau de sécurité avec une seule politique

  4. Impact
    - Aucun changement fonctionnel
    - Les utilisateurs peuvent toujours voir leur profil ET les autres profils de leur entreprise
    - Améliore les performances en réduisant le nombre de vérifications RLS
*/

-- Supprimer la politique redondante
DROP POLICY IF EXISTS profiles_select_own ON public.profiles;

-- La politique profiles_select_by_company couvre déjà ce cas
-- car elle permet de voir tous les profils de la même entreprise,
-- ce qui inclut nécessairement son propre profil
