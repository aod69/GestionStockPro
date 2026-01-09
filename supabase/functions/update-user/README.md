# Edge Function: update-user

## Vue d'ensemble

Cette fonction permet à un administrateur de modifier les informations d'un gestionnaire de son entreprise (email, nom, mot de passe).

## Authentification

**Obligatoire** : Token JWT dans le header `Authorization: Bearer <token>`

**Permissions requises** : Rôle `admin` ou `super_admin`

## Paramètres

### Request Body (JSON)

| Paramètre | Type | Requis | Description |
|-----------|------|--------|-------------|
| `user_id` | string (UUID) | Oui | ID de l'utilisateur à modifier |
| `email` | string | Non | Nouvel email (doit être unique) |
| `full_name` | string | Non | Nouveau nom complet |
| `password` | string | Non | Nouveau mot de passe (minimum 6 caractères) |

### Exemple de requête

```json
{
  "user_id": "uuid-de-l-utilisateur",
  "email": "nouvel.email@entreprise.com",
  "full_name": "Jean Dupont Modifié",
  "password": "nouveaumotdepasse"
}
```

## Réponses

### Succès (200)

```json
{
  "success": true,
  "message": "Utilisateur modifié avec succès"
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
| `Accès refusé: vous devez être administrateur` | L'utilisateur n'a pas le rôle admin |
| `Profil utilisateur non trouvé` | Le profil de l'admin n'existe pas |
| `Votre compte est désactivé` | Le compte de l'admin est inactif |
| `user_id requis` | Le paramètre user_id n'est pas fourni |
| `Utilisateur à modifier non trouvé` | L'utilisateur cible n'existe pas |
| `Vous ne pouvez modifier que les utilisateurs de votre entreprise` | L'utilisateur cible appartient à une autre entreprise |
| `Impossible de modifier un administrateur` | On ne peut pas modifier un admin via cette fonction |

## Restrictions

### Utilisateurs non modifiables

- **Administrateurs** : Les admins ne peuvent pas être modifiés
- **Super administrateurs** : Les super admins ne peuvent pas être modifiés
- **Utilisateurs d'autres entreprises** : Isolation stricte par entreprise

### Champs modifiables

- ✅ Email (avec mise à jour dans `auth.users` et `profiles`)
- ✅ Nom complet (`full_name`)
- ✅ Mot de passe (avec mise à jour dans `auth.users`)
- ❌ Rôle (non modifiable)
- ❌ Entreprise (non modifiable)

## Sécurité et RLS

### Vérifications de sécurité

1. **Validation du token** : Avec fallback sur décodage JWT manuel
2. **Vérification du rôle** : Admin uniquement
3. **Vérification statut compte** : Le compte de l'admin doit être actif
4. **Isolation entreprise** : Vérification stricte que l'utilisateur cible appartient à la même entreprise
5. **Protection admins** : Impossible de modifier des administrateurs

### Interactions RLS

- **Table `auth.users`** : Mise à jour via l'API Admin (bypass RLS)
- **Table `profiles`** : Mise à jour directe via Service Role Key
- Les politiques RLS standard s'appliquent pour les lectures depuis le frontend

## Processus d'exécution

1. Validation de l'authentification (avec fallback JWT)
2. Récupération et validation du profil de l'admin
3. Vérification du statut actif
4. Validation du `user_id` dans la requête
5. Récupération du profil cible
6. Vérification que l'utilisateur cible appartient à la même entreprise
7. Vérification que la cible n'est pas un admin
8. Mise à jour de `auth.users` (si email ou password fourni)
9. Mise à jour de `profiles` (si full_name ou email fourni)
10. Retour de la réponse

## Exemple d'utilisation

```typescript
const { data, error } = await fetch(
  `${SUPABASE_URL}/functions/v1/update-user`,
  {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${session.access_token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      user_id: 'uuid-of-user-to-update',
      email: 'updated.email@company.com',
      full_name: 'Updated Name'
    })
  }
);
```

## Notes importantes

- **Modification partielle** : Tous les champs sont optionnels (sauf `user_id`)
- **Double mise à jour** : L'email et le mot de passe sont mis à jour dans `auth.users` ET `profiles`
- **Fallback JWT** : Si le token ne peut pas être validé normalement, un décodage JWT manuel est effectué
- **Synchronisation automatique** : Les changements sont immédiatement visibles
- **Pas de confirmation email** : Les changements d'email ne nécessitent pas de reconfirmation

## Limitations

- Ne peut pas modifier le rôle d'un utilisateur
- Ne peut pas transférer un utilisateur vers une autre entreprise
- Ne peut pas réactiver/désactiver un compte
- Ne peut pas modifier les administrateurs

## Logs

Les logs sont préfixés par `[UPDATE-USER]` et incluent :
- Validation du token et authentification
- ID de l'utilisateur cible
- Champs mis à jour
- Erreurs détaillées
