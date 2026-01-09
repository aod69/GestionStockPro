# Guide de Déploiement Netlify

Ce guide explique comment déployer cette application sur Netlify.

## Prérequis

1. Un compte Netlify (gratuit)
2. Un projet Supabase configuré avec votre base de données
3. Les variables d'environnement Supabase

## Configuration Automatique

Le projet est déjà configuré pour Netlify avec :
- ✅ `netlify.toml` - Configuration de build et redirections
- ✅ `public/_redirects` - Redirections SPA
- ✅ `.nvmrc` - Version Node.js 18

## Déploiement via l'Interface Netlify

### 1. Connexion du Repository

1. Connectez-vous à [Netlify](https://app.netlify.com)
2. Cliquez sur **"Add new site"** → **"Import an existing project"**
3. Connectez votre repository Git (GitHub, GitLab, Bitbucket)
4. Sélectionnez votre repository

### 2. Configuration du Build

Les paramètres suivants sont automatiquement détectés via `netlify.toml` :

- **Build command:** `npm run build`
- **Publish directory:** `dist`
- **Node version:** 18

### 3. Variables d'Environnement

**Important:** Vous devez configurer les variables d'environnement Supabase :

1. Dans Netlify, allez dans **Site settings** → **Environment variables**
2. Ajoutez les variables suivantes :

```
VITE_SUPABASE_URL=https://votre-projet.supabase.co
VITE_SUPABASE_ANON_KEY=votre-cle-anonyme-supabase
```

**Où trouver ces valeurs ?**
- Connectez-vous à [Supabase](https://app.supabase.com)
- Sélectionnez votre projet
- Allez dans **Settings** → **API**
- Copiez `URL` et `anon public` key

### 4. Déploiement

1. Cliquez sur **"Deploy site"**
2. Netlify va :
   - Installer les dépendances
   - Builder l'application
   - Déployer sur CDN global
3. Votre site sera accessible via une URL `*.netlify.app`

## Déploiement via Netlify CLI

```bash
# Installer Netlify CLI
npm install -g netlify-cli

# Se connecter à Netlify
netlify login

# Initialiser le site
netlify init

# Déployer
netlify deploy --prod
```

## Configuration des Variables d'Environnement via CLI

```bash
netlify env:set VITE_SUPABASE_URL "https://votre-projet.supabase.co"
netlify env:set VITE_SUPABASE_ANON_KEY "votre-cle-anonyme-supabase"
```

## Fonctionnalités Netlify Incluses

### Redirections SPA
- Toutes les routes redirigent vers `index.html` (status 200)
- Permet le routage côté client React

### Headers de Sécurité
- `X-Frame-Options: DENY`
- `X-Content-Type-Options: nosniff`
- `X-XSS-Protection: 1; mode=block`
- `Referrer-Policy: strict-origin-when-cross-origin`

### Cache Optimisé
- Assets statiques : cache 1 an (immutable)
- JS/CSS : cache 1 an (immutable)

## Domaine Personnalisé

Pour ajouter votre propre domaine :

1. Dans Netlify : **Domain settings** → **Add custom domain**
2. Suivez les instructions pour configurer DNS
3. SSL/HTTPS est automatiquement configuré

## Déploiements Continus

Chaque push sur votre branche principale déclenche automatiquement :
1. Un nouveau build
2. Tests de build
3. Déploiement si succès

### Preview Deployments

Chaque Pull Request crée automatiquement un déploiement de preview avec une URL unique.

## Rollback

Pour revenir à une version précédente :

1. Allez dans **Deploys**
2. Trouvez le déploiement désiré
3. Cliquez sur **"Publish deploy"**

## Logs et Debugging

### Voir les logs de build
1. Allez dans **Deploys**
2. Cliquez sur un déploiement
3. Consultez les **Deploy logs**

### Logs de fonction (si applicable)
1. Allez dans **Functions**
2. Consultez les logs en temps réel

## Résolution de Problèmes

### Build échoue
- Vérifiez que toutes les dépendances sont dans `package.json`
- Vérifiez les logs de build
- Assurez-vous que `npm run build` fonctionne localement

### Variables d'environnement non définies
- Vérifiez qu'elles sont bien préfixées par `VITE_`
- Redéployez après avoir ajouté des variables

### Routes 404
- Vérifiez que `_redirects` est bien dans `dist/`
- Vérifiez la configuration dans `netlify.toml`

### Erreurs Supabase
- Vérifiez les URLs et clés API
- Vérifiez les politiques RLS dans Supabase
- Consultez les logs du navigateur (F12 → Console)

## Performance

### Optimisations Incluses
- ✅ Build de production minifié
- ✅ Cache agressif pour assets
- ✅ CDN global Netlify
- ✅ Compression Gzip/Brotli automatique

### Recommandations
- Utilisez Netlify Analytics pour surveiller les performances
- Activez "Asset Optimization" dans les paramètres du site
- Considérez les Netlify Edge Functions pour logique côté serveur

## Support

- [Documentation Netlify](https://docs.netlify.com)
- [Documentation Supabase](https://supabase.com/docs)
- [Community Netlify](https://answers.netlify.com)

## Checklist de Déploiement

- [ ] Variables d'environnement Supabase configurées
- [ ] Build local réussi (`npm run build`)
- [ ] Repository Git connecté à Netlify
- [ ] Premier déploiement effectué
- [ ] Application testée sur l'URL Netlify
- [ ] Domaine personnalisé configuré (optionnel)
- [ ] SSL/HTTPS vérifié

Votre application est maintenant prête à être déployée sur Netlify ! 🚀
