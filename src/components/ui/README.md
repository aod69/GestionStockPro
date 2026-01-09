# Composants UI Réutilisables

## Vue d'ensemble

Cette bibliothèque contient les composants de base réutilisables pour Gestion Stock Pro, construits selon le Design System.

---

## 📦 Card

Conteneur de base pour afficher du contenu avec un style cohérent.

### Spécifications
- **Background**: `bg-white`
- **Border**: `1px solid #F1F5F9`
- **Radius**: `rounded-2xl` (16px)
- **Padding**: `p-4` (16px)
- **Hover**: `shadow-md`, transition 200ms
- **Shadow au repos**: `shadow-sm`

### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `children` | `ReactNode` | - | Contenu de la card |
| `className` | `string` | `''` | Classes CSS additionnelles |
| `onClick` | `() => void` | - | Handler de clic (active le hover) |

### Utilisation

```tsx
import { Card } from '@/components/ui';

// Card simple
<Card>
  <h3>Titre</h3>
  <p>Contenu de la card</p>
</Card>

// Card cliquable avec hover
<Card onClick={() => console.log('clicked')}>
  <p>Cliquez-moi</p>
</Card>

// Card avec classes custom
<Card className="mt-4">
  <p>Contenu avec margin-top</p>
</Card>
```

---

## 🔘 Button

Bouton avec variants et tailles multiples.

### Variants

#### Primary
- **Style**: `bg-blue-600`, `text-white`
- **Hover**: `bg-blue-700`
- **Usage**: Actions principales

#### Secondary
- **Style**: `bg-white`, `border`, `text-gray-700`
- **Hover**: `bg-gray-50`
- **Usage**: Actions secondaires

#### Ghost
- **Style**: `transparent`
- **Hover**: `bg-gray-100`
- **Usage**: Actions tertiaires

### Tailles

| Size | Padding | Text Size |
|------|---------|-----------|
| `sm` | `px-3 py-1.5` | `text-sm` |
| `md` | `px-4 py-2` | `text-base` |
| `lg` | `px-6 py-3` | `text-lg` |

### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `variant` | `'primary' \| 'secondary' \| 'ghost'` | `'primary'` | Style du bouton |
| `size` | `'sm' \| 'md' \| 'lg'` | `'md'` | Taille du bouton |
| `children` | `ReactNode` | - | Contenu du bouton |
| `onClick` | `() => void` | - | Handler de clic |
| `disabled` | `boolean` | `false` | État désactivé |
| `className` | `string` | `''` | Classes CSS additionnelles |

### Utilisation

```tsx
import { Button } from '@/components/ui';

// Bouton primary standard
<Button onClick={handleSubmit}>
  Enregistrer
</Button>

// Bouton secondary petit
<Button variant="secondary" size="sm" onClick={handleCancel}>
  Annuler
</Button>

// Bouton ghost large
<Button variant="ghost" size="lg">
  Fermer
</Button>

// Bouton désactivé
<Button disabled>
  En cours...
</Button>
```

---

## 🏷️ Badge

Badge pour afficher des états ou catégories.

### Variants

#### Success
- **Style**: `bg-green-50`, `text-green-700`
- **Usage**: États positifs, confirmations

#### Info
- **Style**: `bg-blue-50`, `text-blue-700`
- **Usage**: Informations neutres

#### Warning
- **Style**: `bg-orange-50`, `text-orange-700`
- **Usage**: Avertissements

### Spécifications
- **Padding**: `px-3 py-1`
- **Text**: `text-xs`, `font-semibold`, `uppercase`
- **Radius**: `rounded-lg`

### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `variant` | `'success' \| 'info' \| 'warning'` | `'info'` | Couleur du badge |
| `children` | `ReactNode` | - | Texte du badge |
| `className` | `string` | `''` | Classes CSS additionnelles |

### Utilisation

```tsx
import { Badge } from '@/components/ui';

// Badge success
<Badge variant="success">
  Vendu
</Badge>

// Badge info
<Badge variant="info">
  En stock
</Badge>

// Badge warning
<Badge variant="warning">
  Stock bas
</Badge>

// Badge avec texte
<Badge variant="success">
  +15%
</Badge>
```

---

## 🎨 IconContainer

Conteneur pour icônes Lucide avec fond coloré.

### Spécifications
- **Taille**: `w-10 h-10` (40px × 40px)
- **Radius**: `rounded-xl` (12px)
- **Layout**: `flex items-center justify-center`
- **Icône**: `w-5 h-5` (20px × 20px)
- **Stroke Width**: `2`

### Variants

| Variant | Background | Icon Color |
|---------|------------|------------|
| `blue` | `bg-blue-50` | `text-blue-600` |
| `green` | `bg-green-50` | `text-green-600` |
| `violet` | `bg-purple-50` | `text-purple-600` |
| `orange` | `bg-orange-50` | `text-orange-600` |

### Props

| Prop | Type | Default | Description |
|------|------|---------|-------------|
| `variant` | `'blue' \| 'green' \| 'violet' \| 'orange'` | `'blue'` | Couleur du conteneur |
| `icon` | `LucideIcon` | - | Composant icône Lucide |
| `className` | `string` | `''` | Classes CSS additionnelles |

### Utilisation

```tsx
import { IconContainer } from '@/components/ui';
import { TrendingUp, Package, Users, AlertCircle } from 'lucide-react';

// Icône bleue
<IconContainer variant="blue" icon={TrendingUp} />

// Icône verte
<IconContainer variant="green" icon={Package} />

// Icône violette
<IconContainer variant="violet" icon={Users} />

// Icône orange
<IconContainer variant="orange" icon={AlertCircle} />

// Avec className
<IconContainer
  variant="blue"
  icon={TrendingUp}
  className="mr-3"
/>
```

---

## 📊 StatCard

Card optimisée pour afficher des statistiques (déjà créée).

### Props

| Prop | Type | Description |
|------|------|-------------|
| `icon` | `LucideIcon` | Icône à afficher |
| `iconColor` | `'blue' \| 'green' \| 'purple' \| 'orange' \| 'red'` | Couleur de l'icône |
| `label` | `string` | Label en majuscules |
| `value` | `string \| number` | Valeur principale |
| `description` | `string` | Description sous la valeur |
| `badge` | `{ value: string; type: 'success' \| 'error' \| 'warning' }` | Badge optionnel |
| `trend` | `{ value: number; isPositive: boolean }` | Indicateur de tendance |
| `onClick` | `() => void` | Handler de clic |

### Utilisation

```tsx
import { StatCard } from '@/components/ui';
import { TrendingUp } from 'lucide-react';

<StatCard
  icon={TrendingUp}
  iconColor="blue"
  label="Aujourd'hui"
  value="2 640 000 GNF"
  description="Ventes du jour"
  trend={{ value: 12.5, isPositive: true }}
/>
```

---

## 🔄 LoadingSpinner

États de chargement avec spinner et skeletons.

### Composants disponibles

#### LoadingSpinner
```tsx
<LoadingSpinner size="md" message="Chargement..." />
```

#### SkeletonCard
```tsx
<SkeletonCard />
```

#### SkeletonTable
```tsx
<SkeletonTable rows={5} />
```

---

## 🎭 EmptyState

État vide élégant pour listes vides.

### Props

| Prop | Type | Description |
|------|------|-------------|
| `icon` | `LucideIcon` | Icône à afficher |
| `title` | `string` | Titre |
| `description` | `string` | Description |
| `actionLabel` | `string` | Label du bouton (optionnel) |
| `onAction` | `() => void` | Action du bouton (optionnel) |

### Utilisation

```tsx
import { EmptyState } from '@/components/ui';
import { Package } from 'lucide-react';

<EmptyState
  icon={Package}
  title="Aucun produit"
  description="Commencez par ajouter votre premier produit"
  actionLabel="Ajouter un produit"
  onAction={handleAddProduct}
/>
```

---

## 🎨 Combinaisons d'Exemples

### Card avec IconContainer et Badge

```tsx
<Card>
  <div className="flex items-center justify-between mb-3">
    <IconContainer variant="blue" icon={TrendingUp} />
    <Badge variant="success">+12%</Badge>
  </div>
  <h3 className="text-xl font-bold">2 640 000 GNF</h3>
  <p className="text-sm text-gray-500">Ventes du jour</p>
</Card>
```

### Card avec Boutons

```tsx
<Card>
  <h3 className="text-lg font-semibold mb-4">Confirmer l'action</h3>
  <p className="text-gray-600 mb-6">
    Êtes-vous sûr de vouloir continuer ?
  </p>
  <div className="flex gap-3">
    <Button variant="secondary" onClick={handleCancel}>
      Annuler
    </Button>
    <Button variant="primary" onClick={handleConfirm}>
      Confirmer
    </Button>
  </div>
</Card>
```

### Liste avec Cards et Badges

```tsx
<div className="space-y-3">
  {items.map(item => (
    <Card key={item.id} onClick={() => handleSelect(item)}>
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <IconContainer variant="green" icon={Package} />
          <div>
            <h4 className="font-medium">{item.name}</h4>
            <p className="text-sm text-gray-500">{item.price}</p>
          </div>
        </div>
        <Badge variant={item.status === 'active' ? 'success' : 'warning'}>
          {item.status}
        </Badge>
      </div>
    </Card>
  ))}
</div>
```

---

## 💡 Best Practices

### 1. Toujours utiliser les composants de base
❌ **Mauvais**:
```tsx
<div className="bg-white border rounded-2xl p-4">
  Content
</div>
```

✅ **Bon**:
```tsx
<Card>
  Content
</Card>
```

### 2. Respecter les variants
❌ **Mauvais**:
```tsx
<Button className="bg-red-500 text-white">
  Supprimer
</Button>
```

✅ **Bon**:
```tsx
<Button variant="primary">
  Supprimer
</Button>
```

### 3. Icônes avec IconContainer
❌ **Mauvais**:
```tsx
<div className="w-10 h-10 bg-blue-50 rounded-xl flex items-center justify-center">
  <TrendingUp size={20} />
</div>
```

✅ **Bon**:
```tsx
<IconContainer variant="blue" icon={TrendingUp} />
```

### 4. Composition de composants
✅ **Bon**:
```tsx
<Card>
  <div className="flex items-center gap-3 mb-4">
    <IconContainer variant="blue" icon={Users} />
    <h3 className="text-lg font-semibold">Clients</h3>
  </div>
  <p className="text-2xl font-bold">1,234</p>
  <Badge variant="success">+15%</Badge>
</Card>
```

---

## 📦 Import centralisé

Tous les composants peuvent être importés depuis un seul point:

```tsx
import {
  Card,
  Button,
  Badge,
  IconContainer,
  StatCard,
  EmptyState,
  LoadingSpinner,
  SkeletonCard,
  SkeletonTable
} from '@/components/ui';
```

---

## 🎯 Checklist avant utilisation

- [ ] Vérifier que le composant existe dans `/src/components/ui/`
- [ ] Importer depuis `@/components/ui`
- [ ] Utiliser les variants définis (pas de styles inline)
- [ ] Passer les props requises
- [ ] Tester sur mobile (320px-428px)
- [ ] Vérifier l'accessibilité (focus, contraste)

---

**Version:** 1.0.0
**Dernière mise à jour:** 2025-11-29
**Status:** ✅ Production Ready
