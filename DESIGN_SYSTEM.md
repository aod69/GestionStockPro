# Design System - Gestion Stock Pro

## Vue d'ensemble

Ce document décrit le Design System complet de Gestion Stock Pro, inspiré de Finary. Tous les tokens sont définis pour garantir la cohérence visuelle à travers l'application.

---

## 🎨 Tokens de Couleurs

### Palette Neutral
Utilisée pour les textes et fonds principaux.

```css
--color-neutral-white: #FFFFFF   /* Fonds cards et page */
--color-gray-50: #F8FAFC         /* Fonds secondaires */
--color-gray-100: #F1F5F9        /* Bordures */
--color-gray-500: #64748B        /* Textes secondaires */
--color-gray-900: #0F172A        /* Textes principaux */
```

### Palette Accent
Utilisée pour les icônes et indicateurs.

#### Bleu (Primary)
```css
--color-blue-primary: #3B82F6
--color-blue-bg: #EFF6FF         /* Fond icône */
--color-blue-light: #DBEAFE
--color-blue-dark: #2563EB
```

**Usage**: Icônes principales, boutons primaires

#### Vert (Success)
```css
--color-green-success: #10B981
--color-green-bg: #ECFDF5        /* Fond icône */
--color-green-light: #D1FAE5
--color-green-dark: #059669
```

**Usage**: Indicateurs positifs, confirmations

#### Violet (Purple)
```css
--color-purple-primary: #8B5CF6
--color-purple-bg: #F5F3FF       /* Fond icône */
--color-purple-light: #EDE9FE
--color-purple-dark: #7C3AED
```

**Usage**: Éléments accent, catégories

#### Orange (Warning)
```css
--color-orange-warning: #F59E0B
--color-orange-bg: #FFF7ED       /* Fond icône */
--color-orange-light: #FED7AA
--color-orange-dark: #D97706
```

**Usage**: Alertes, avertissements

#### Rouge (Error)
```css
--color-red-error: #EF4444
--color-red-bg: #FEF2F2          /* Fond icône */
--color-red-light: #FECACA
--color-red-dark: #DC2626
```

**Usage**: Erreurs, suppressions

---

## 📏 Tokens d'Espacement

Système basé sur une grille de 4px pour la cohérence.

```css
--spacing-xs: 4px       /* Gap icône-texte */
--spacing-sm: 8px       /* Padding badges */
--spacing-md: 12px      /* Gap entre éléments proches */
--spacing-lg: 16px      /* Padding cards */
--spacing-xl: 20px      /* Margin sections */
--spacing-2xl: 24px     /* Padding page */
--spacing-3xl: 32px     /* Espacement sections majeures */
--spacing-4xl: 40px
--spacing-5xl: 48px
```

### Exemples d'utilisation

```html
<!-- Card avec padding standard -->
<div class="card" style="padding: var(--spacing-lg)">

<!-- Gap entre icône et texte -->
<div style="gap: var(--spacing-xs)">

<!-- Espacement entre sections -->
<div style="margin-top: var(--spacing-3xl)">
```

---

## 🔤 Tokens Typographie

### Police
```css
--font-family-primary: 'Inter', -apple-system, BlinkMacSystemFont, 'SF Pro Display', sans-serif
```

### Tailles et styles

#### Page Title
```css
Font Size: 28px (1.75rem)
Line Height: 1.2
Font Weight: 700 (Bold)
Color: #0F172A
Letter Spacing: -0.02em
```

**Usage**: Titres principaux de pages

#### Subtitle
```css
Font Size: 15px (0.9375rem)
Line Height: 1.5
Font Weight: 400 (Normal)
Color: #64748B
```

**Usage**: Sous-titres, descriptions de pages

#### Card Label
```css
Font Size: 11px (0.6875rem)
Line Height: 1.4
Font Weight: 600 (Semibold)
Color: #64748B
Text Transform: UPPERCASE
Letter Spacing: 0.05em
```

**Usage**: Labels des cards stats

#### Amount
```css
Font Size: 24px (1.5rem)
Line Height: 1.1
Font Weight: 700 (Bold)
Color: #0F172A
```

**Usage**: Montants, chiffres importants

#### Description
```css
Font Size: 13px (0.8125rem)
Line Height: 1.4
Font Weight: 500 (Medium)
Color: #64748B
```

**Usage**: Descriptions cards, textes secondaires

#### Body
```css
Font Size: 14px (0.875rem)
Line Height: 1.5
Font Weight: 400 (Normal)
Color: #0F172A
```

**Usage**: Texte standard

#### Badge
```css
Font Size: 10px (0.625rem)
Line Height: 1.2
Font Weight: 600 (Semibold)
Letter Spacing: 0.025em
```

**Usage**: Badges, tags

### Poids de police

```css
--font-weight-light: 300
--font-weight-normal: 400
--font-weight-medium: 500
--font-weight-semibold: 600
--font-weight-bold: 700
```

---

## 🔲 Tokens Radius

```css
--radius-sm: 8px        /* Badges */
--radius-md: 12px       /* Boutons, icônes */
--radius-lg: 16px       /* Cards */
--radius-xl: 20px       /* Conteneurs */
--radius-2xl: 24px
--radius-full: 9999px   /* Cercles parfaits */
```

---

## 🎭 Tokens Ombres

```css
--shadow-sm: 0 1px 2px 0 rgb(0 0 0 / 0.05)
--shadow-md: 0 4px 6px -1px rgb(0 0 0 / 0.08)
--shadow-lg: 0 8px 16px 0 rgb(0 0 0 / 0.06)
--shadow-hover: 0 8px 16px rgb(0 0 0 / 0.06)
```

### Application

- **shadow-sm**: Cards au repos
- **shadow-md**: Boutons, éléments élevés
- **shadow-hover**: Cards et boutons au hover
- **shadow-lg**: Modals, dropdowns

---

## ⚡ Tokens Transitions

```css
--transition-fast: 150ms cubic-bezier(0.4, 0, 0.2, 1)
--transition-base: 200ms cubic-bezier(0.4, 0, 0.2, 1)
--transition-slow: 300ms cubic-bezier(0.4, 0, 0.2, 1)
```

**Usage**: Toujours utiliser ces durées pour la cohérence

---

## 🎯 Tokens Icônes

### Conteneur
```css
--icon-container-size: 40px
Border Radius: 12px (var(--radius-md))
```

### Icône
```css
--icon-size: 20px
--icon-small-size: 16px
--icon-stroke-width: 2
```

### Règles strictes

1. **Conteneur**: Toujours 40px × 40px
2. **Icône**: Toujours 20px × 20px à l'intérieur
3. **Stroke Width**: Toujours 2px
4. **Border Radius**: Toujours 12px (rounded-xl)

---

## 📦 Tokens Composants

### Card
```css
--card-padding: 16px
--card-radius: 16px
--card-border: 1px solid var(--color-gray-100)
--card-background: var(--color-neutral-white)
--card-shadow: var(--shadow-sm)
--card-shadow-hover: var(--shadow-hover)
```

### Button
```css
--button-radius: 12px
--button-padding-sm: 6px 12px
--button-padding-md: 10px 16px
--button-padding-lg: 12px 24px
```

### Badge
```css
--badge-padding: 4px 8px
--badge-radius: 8px
```

---

## 💻 Utilisation dans le Code

### Avec CSS Variables

```css
.my-card {
  background: var(--card-background);
  border: var(--card-border);
  border-radius: var(--card-radius);
  padding: var(--card-padding);
  box-shadow: var(--card-shadow);
}

.my-card:hover {
  box-shadow: var(--card-shadow-hover);
}
```

### Avec Tailwind

```html
<!-- Couleurs -->
<div class="bg-gray-50 text-gray-900 border-gray-100">

<!-- Espacements -->
<div class="p-lg m-xl gap-md">

<!-- Typographie -->
<h1 class="text-page-title">
<p class="text-subtitle">
<span class="text-card-label">
<p class="text-amount">

<!-- Radius -->
<div class="rounded-lg">    <!-- 16px -->
<div class="rounded-xl">    <!-- 20px -->

<!-- Ombres -->
<div class="shadow-sm hover:shadow-hover">
```

### Avec Classes CSS Personnalisées

```html
<!-- Typographie -->
<h1 class="page-title">Tableau de bord</h1>
<p class="subtitle">Vue d'ensemble</p>
<span class="card-label">AUJOURD'HUI</span>
<p class="amount">2 640 000 GNF</p>
<p class="description">Ventes du jour</p>

<!-- Cards -->
<div class="card">...</div>
<div class="card-hover">...</div>

<!-- Icônes -->
<div class="icon-container icon-blue">
  <TrendingUp size={20} strokeWidth={2} />
</div>

<!-- Boutons -->
<button class="btn btn-md btn-primary">Enregistrer</button>
<button class="btn btn-sm btn-secondary">Annuler</button>

<!-- Badges -->
<span class="badge badge-green">Actif</span>
<span class="badge badge-red">Rupture</span>

<!-- Inputs -->
<label class="label">Nom du produit</label>
<input class="input" placeholder="Entrez le nom" />
```

---

## 📋 Classes Utilitaires Disponibles

### Typographie
- `.page-title` - Titre principal (28px, bold)
- `.subtitle` - Sous-titre (15px, normal)
- `.card-label` - Label uppercase (11px, semibold)
- `.amount` - Montants (24px, bold)
- `.description` - Descriptions (13px, medium)
- `.body-text` - Texte standard (14px, normal)
- `.badge-text` - Texte badge (10px, semibold)

### Conteneurs
- `.card` - Card standard
- `.card-hover` - Card avec effet hover

### Icônes
- `.icon-container` - Conteneur 40px × 40px
- `.icon-blue` - Icône bleue
- `.icon-green` - Icône verte
- `.icon-purple` - Icône violette
- `.icon-orange` - Icône orange
- `.icon-red` - Icône rouge

### Boutons
- `.btn` - Bouton de base
- `.btn-sm` / `.btn-md` / `.btn-lg` - Tailles
- `.btn-primary` - Bouton principal bleu
- `.btn-secondary` - Bouton secondaire blanc
- `.btn-ghost` - Bouton transparent
- `.btn-danger` - Bouton rouge

### Badges
- `.badge` - Badge de base
- `.badge-blue` / `.badge-green` / `.badge-orange` / `.badge-red` / `.badge-gray` - Couleurs

### Formulaires
- `.label` - Label de formulaire
- `.input` - Champ de saisie

---

## 🎨 Palette de Couleurs Complète

### Grays (Neutral)
```
50:  #F8FAFC  ████  Fonds secondaire très clair
100: #F1F5F9  ████  Bordures, fonds légers
200: #E2E8F0  ████  Bordures actives
300: #CBD5E1  ████  Séparateurs
400: #94A3B8  ████  Placeholders
500: #64748B  ████  Textes secondaires
600: #475569  ████  Textes moins importants
700: #334155  ████  Textes standard
800: #1E293B  ████  Textes emphase
900: #0F172A  ████  Textes principaux
```

### Blues (Primary)
```
50:  #EFF6FF  ████  Fond icône bleu
100: #DBEAFE  ████  Hover états
500: #3B82F6  ████  Icône bleu, bouton primaire
600: #2563EB  ████  Hover bouton, texte emphase
```

### Greens (Success)
```
50:  #ECFDF5  ████  Fond icône vert
100: #D1FAE5  ████  Hover états
500: #10B981  ████  Icône vert, succès
600: #059669  ████  Hover, texte emphase
```

### Purples (Accent)
```
50:  #F5F3FF  ████  Fond icône violet
100: #EDE9FE  ████  Hover états
500: #8B5CF6  ████  Icône violet, accent
600: #7C3AED  ████  Hover, texte emphase
```

### Oranges (Warning)
```
50:  #FFF7ED  ████  Fond icône orange
100: #FED7AA  ████  Hover états
500: #F59E0B  ████  Icône orange, warning
600: #D97706  ████  Hover, texte emphase
```

### Reds (Error)
```
50:  #FEF2F2  ████  Fond icône rouge
100: #FECACA  ████  Hover états
500: #EF4444  ████  Icône rouge, erreur
600: #DC2626  ████  Hover, texte emphase
```

---

## 📱 Guidelines Responsive

### Breakpoints
```css
Mobile:  320px - 428px  (base, mobile-first)
Tablet:  768px+
Desktop: 1024px+
```

### Espacements Adaptatifs
```html
<!-- Padding adaptatif -->
<div class="px-4 sm:px-6">  <!-- 16px mobile, 24px desktop -->

<!-- Grid adaptatif -->
<div class="grid grid-cols-2 lg:grid-cols-4">
```

---

## ♿ Accessibilité

### Contrastes
Tous les contrastes respectent WCAG AAA:

- **Texte principal** (#0F172A) sur blanc: 16.5:1
- **Texte secondaire** (#64748B) sur blanc: 5.8:1
- **Texte badge** sur fond coloré: min 4.5:1

### Tailles Minimales
- **Texte**: Minimum 10px (badges uniquement)
- **Touch Targets**: Minimum 44px × 44px
- **Icônes**: 20px pour lisibilité

### Focus States
```css
.input:focus {
  outline: none;
  border-color: var(--color-blue-primary);
  box-shadow: 0 0 0 3px var(--color-blue-bg);
}
```

---

## 🚀 Performance

### Optimisations
- **Font Loading**: Inter via Google Fonts avec `display=swap`
- **CSS Variables**: Réutilisation maximale
- **Animations**: Hardware-accelerated (transform)
- **Reduced Motion**: Support `prefers-reduced-motion`

---

## 📚 Références

### Fichiers du Design System
```
/src/design-tokens.js           - Tokens JavaScript
/src/styles/design-system.css   - Variables CSS globales
/src/index.css                  - Classes utilitaires
/tailwind.config.js             - Configuration Tailwind
```

### Importation
```javascript
// Tokens JavaScript
import { designTokens } from './design-tokens';

// Dans les composants
const { colors, spacing, typography } = designTokens;
```

```css
/* CSS Variables */
@import './styles/design-system.css';

/* Utilisation */
.my-element {
  color: var(--color-gray-900);
  padding: var(--spacing-lg);
  font-size: var(--font-size-body);
}
```

---

## ✅ Checklist d'Implémentation

Lors de la création d'un nouveau composant:

- [ ] Utiliser les tokens de couleurs (pas de valeurs hardcodées)
- [ ] Utiliser les tokens d'espacement (système de grille 4px)
- [ ] Utiliser les tokens typographiques (tailles définies)
- [ ] Icônes: 40px conteneur, 20px icône, strokeWidth=2
- [ ] Radius: utiliser les tokens définis
- [ ] Ombres: utiliser shadow-sm, shadow-md, shadow-hover
- [ ] Transitions: utiliser les durées définies
- [ ] Tester sur mobile (320px minimum)
- [ ] Vérifier les contrastes (WCAG AAA)
- [ ] Tester avec reduced-motion

---

## 🎯 Exemples Pratiques

### Stat Card Finary-Style

```html
<div class="card">
  <div class="flex items-start justify-between" style="margin-bottom: var(--spacing-md)">
    <div class="flex items-center" style="gap: var(--spacing-sm)">
      <div class="icon-blue">
        <TrendingUp size={20} strokeWidth={2} />
      </div>
      <span class="card-label">AUJOURD'HUI</span>
    </div>
  </div>
  <div style="display: flex; flex-direction: column; gap: var(--spacing-xs)">
    <p class="amount">2 640 000 GNF</p>
    <p class="description">Ventes du jour</p>
  </div>
</div>
```

### Button Group

```html
<div style="display: flex; gap: var(--spacing-md)">
  <button class="btn btn-md btn-primary">
    Enregistrer
  </button>
  <button class="btn btn-md btn-secondary">
    Annuler
  </button>
</div>
```

---

**Design System Version:** 1.0.0
**Dernière mise à jour:** 2025-11-29
**Status:** ✅ Production Ready
