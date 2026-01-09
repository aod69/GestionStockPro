# Edge Function: delete-user

## Vue d'ensemble

Cette fonction permet à un administrateur de supprimer définitivement un gestionnaire de son entreprise.

## Authentification

**Obligatoire** : Token JWT dans le header `Authorization: Bearer <token>`

**Permissions requises** : Rôle `admin` ou `super_admin`

## Paramètres

### Request Body (JSON)

| Paramètre | Type | Requis | Description |
|-----------|------|--------|-------------|
| `user_id` | string (UUID) | Oui | ID de l'utilisateur à supprimer |

### Exemple de requête

```json
{
  "user_id": "uuid-de-l-utilisateur-a-supprimer"
}
```

## Réponses

### Succès (200)

```json
{
  "success": true,
  "message": "Utilisateur supprimé avec succès",
  "deleted_user_id": "uuid-de-l-utilisateur",
  "deleted_user_email": "email@supprime.com"
}
```

### Erreurs (400)

```json
{
  "error": "Message d'erreur détaillé"
}
```

## Codes d'erreur

| Message d'erreur | Cause |
|------------------|-------|
| `Non authentifié` | Header Authorization manquant ou invalide |
| `Session invalide ou expirée` | Token JWT invalide ou expiré |
| `Accès refusé: vous devez être administrateur` | L'utilisateur n'a pas le rôle admin |
| `Votre compte est désactivé` | Le compte de l'admin est inactif |
| `user_id requis` | Le paramètre user_id n'est pas fourni |
| `Utilisateur à supprimer non trouvé` | L'utilisateur cible n'existe pas |
| `Vous ne pouvez supprimer que les utilisateurs de votre entreprise` | L'utilisateur cible appartient à une autre entreprise |
| `Impossible de supprimer un administrateur` | On ne peut pas supprimer un admin |

## Restrictions

### Utilisateurs non supprimables

- **Administrateurs** : Les admins ne peuvent pas être supprimés
- **Super administrateurs** : Les super admins ne peuvent pas être supprimés
- **Utilisateurs d'autres entreprises** : Isolation stricte par entreprise
- **Soi-même** : Un admin ne peut pas se supprimer lui-même

## Sécurité et RLS

### Vérifications de sécurité

1. **Double validation du token** :
   - Tentative de validation standard
   - Fallback sur décodage JWT manuel si échec
2. **Vérification du rôle** : Admin uniquement
3. **Vérification statut compte** : Le compte de l'admin doit être actif
4. **Isolation entreprise** : Vérification stricte que l'utilisateur cible appartient à la même entreprise
5. **Protection admins** : Impossible de supprimer des administrateurs

### Interactions RLS et CASCADE

- **Suppression en cascade automatique** : Grâce aux contraintes `ON DELETE CASCADE` en base
  - Les entrées dans `profiles` sont supprimées automatiquement
  - Toutes les données liées (ventes, mouvements de stock, etc.) restent intactes grâce aux `SET NULL` ou `CASCADE` appropriés

- **Tables affectées** :
  - `auth.users` : Suppression directe
  - `profiles` : Suppression automatique (CASCADE depuis auth.users)
  - `sales`, `stock_movements`, `payments` : user_id mis à NULL ou conservé (selon la configuration)

## Processus d'exécution

1. Validation de l'authentification
   - Tentative avec `getUser(token)`
   - Si échec : décodage JWT manuel et vérification directe en base
2. Récupération et validation du profil de l'admin
3. Vérification du statut actif et des permissions
4. Validation du `user_id` dans la requête
5. Récupération du profil cible
6. Vérification que l'utilisateur cible appartient à la même entreprise
7. Vérification que la cible n'est pas un admin
8. Suppression via `auth.admin.deleteUser()` (CASCADE automatique)
9. Retour de la réponse avec confirmation

## Exemple d'utilisation

```typescript
const { data, error } = await fetch(
  `${SUPABASE_URL}/functions/v1/delete-user`,
  {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${session.access_token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      user_id: 'uuid-of-user-to-delete'
    })
  }
);

if (data.success) {
  console.log(`Utilisateur ${data.deleted_user_email} supprimé`);
}
```

## Notes importantes

- **Suppression définitive** : L'action ne peut pas être annulée
- **CASCADE automatique** : Le profil et toutes les dépendances configurées en CASCADE sont supprimées
- **Conservation des données métier** : Les ventes, mouvements de stock créés par l'utilisateur sont conservés (user_id devient NULL)
- **Double fallback d'authentification** : Garantit le fonctionnement même avec des tokens en cours d'expiration
- **Aucune donnée orpheline** : Le système garantit la cohérence des données

## Impact sur les données

### Données supprimées
- ✅ Utilisateur dans `auth.users`
- ✅ Profil dans `profiles`

### Données conservées (user_id → NULL)
- ✅ Ventes créées par l'utilisateur (`sales.user_id`)
- ✅ Mouvements de stock effectués (`stock_movements.user_id`)
- ✅ Paiements enregistrés (`payments.user_id`)

Ces données restent accessibles et l'historique est préservé.

## Limitations

- Ne peut pas supprimer les administrateurs
- Ne peut pas supprimer des utilisateurs d'autres entreprises
- Ne permet pas de soft-delete (désactivation temporaire)
- Suppression définitive uniquement

## Logs

Les logs sont préfixés par `[DELETE-USER]` et incluent :
- Validation du token (avec fallback)
- ID de l'utilisateur cible
- Email de l'utilisateur supprimé
- Erreurs détaillées avec stack trace
- Confirmation de succès

## Recommandations

1. **Désactiver plutôt que supprimer** : Considérer la désactivation (`is_active: false`) pour conserver l'intégralité des données
2. **Confirmation côté frontend** : Toujours demander une double confirmation avant suppression
3. **Audit logs** : Implémenter un système de logs d'audit pour tracer les suppressions
4. **Backup** : S'assurer que des backups réguliers sont en place
