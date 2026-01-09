# Edge Function: create-user

## Vue d'ensemble

Cette fonction permet à un administrateur de créer un nouvel utilisateur (gestionnaire ou admin) au sein de son entreprise.

## Authentification

**Obligatoire** : Token JWT dans le header `Authorization: Bearer <token>`

**Permissions requises** : Rôle `admin` ou `super_admin`

## Paramètres

### Request Body (JSON)

| Paramètre | Type | Requis | Description |
|-----------|------|--------|-------------|
| `email` | string | Oui | Email du nouvel utilisateur (doit être unique) |
| `password` | string | Oui | Mot de passe (minimum 6 caractères) |
| `full_name` | string | Oui | Nom complet de l'utilisateur |
| `role` | string | Non | Rôle : `admin` ou `gestionnaire` (défaut: `gestionnaire`) |

### Exemple de requête

```json
{
  "email": "nouveau.gestionnaire@entreprise.com",
  "password": "motdepasse123",
  "full_name": "Jean Dupont",
  "role": "gestionnaire"
}
```

## Réponses

### Succès (200)

```json
{
  "success": true,
  "message": "Utilisateur créé avec succès",
  "user": {
    "id": "uuid-de-l-utilisateur",
    "email": "nouveau.gestionnaire@entreprise.com",
    "full_name": "Jean Dupont",
    "role": "gestionnaire"
  }
}
```

### Erreurs (400)

```json
{
  "success": false,
  "error": "Message d'erreur détaillé"
}
```

## Codes d'erreur

| Message d'erreur | Cause |
|------------------|-------|
| `Non authentifié` | Header Authorization manquant ou invalide |
| `Accès refusé: vous devez être administrateur` | L'utilisateur n'a pas le rôle admin |
| `Email manquant ou invalide` | L'email n'est pas fourni |
| `Mot de passe manquant ou trop court` | Le mot de passe fait moins de 6 caractères |
| `Limite de X administrateurs atteinte` | La limite de 3 admins est atteinte |
| `Limite de X gestionnaires atteinte` | La limite de 10 gestionnaires est atteinte |
| `Cet email est déjà utilisé` | Un utilisateur existe déjà avec cet email |
| `Rôle invalide` | Le rôle n'est ni `admin` ni `gestionnaire` |

## Limites

- **Maximum 3 administrateurs** par entreprise
- **Maximum 10 gestionnaires** par entreprise
- Le mot de passe doit contenir au moins **6 caractères**

## Sécurité et RLS

### Vérifications de sécurité

1. **Validation du token** : Vérifie que l'utilisateur est authentifié
2. **Vérification du rôle** : Seuls les admins peuvent créer des utilisateurs
3. **Isolation entreprise** : L'utilisateur créé est automatiquement lié à l'entreprise de l'admin
4. **Validation email** : L'email est confirmé automatiquement (`email_confirm: true`)
5. **Nettoyage automatique** : Les entreprises orphelines créées par le trigger sont supprimées

### Interactions RLS

- **Table `profiles`** : Les politiques RLS permettent aux admins de voir et gérer les profils
- **Table `companies`** : L'utilisateur créé hérite du `company_id` de l'admin créateur
- **Trigger automatique** : Un profil est créé automatiquement lors de la création dans `auth.users`

## Processus d'exécution

1. Validation de l'authentification
2. Vérification des permissions (admin uniquement)
3. Validation des données d'entrée
4. Vérification des limites (nb max d'admins/gestionnaires)
5. Vérification de l'unicité de l'email
6. Création de l'utilisateur dans `auth.users`
7. Attente du trigger (500ms)
8. Mise à jour du profil avec `company_id` et `role`
9. Nettoyage des entreprises orphelines
10. Retour de la réponse

## Exemple d'utilisation

```typescript
const { data, error } = await fetch(
  `${SUPABASE_URL}/functions/v1/create-user`,
  {
    method: 'POST',
    headers: {
      'Authorization': `Bearer ${session.access_token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      email: 'manager@company.com',
      password: 'secure123',
      full_name: 'Manager Name',
      role: 'gestionnaire'
    })
  }
);
```

## Notes importantes

- **Rôle par défaut** : Si aucun rôle n'est fourni, `gestionnaire` est utilisé
- **Email automatiquement confirmé** : Les utilisateurs peuvent se connecter immédiatement
- **Attribution automatique entreprise** : L'utilisateur créé appartient à la même entreprise que l'admin créateur
- **Nettoyage automatique** : Le trigger de création de profil crée parfois une entreprise orpheline qui est automatiquement supprimée
- **Pas de modification d'admins** : Les administrateurs ne peuvent pas être modifiés ou supprimés via cette fonction

## Logs

Les logs sont préfixés par `[CREATE-USER]` et incluent :
- Étapes de validation
- ID de l'utilisateur créé
- Erreurs détaillées avec stack trace
