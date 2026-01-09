# Animations avec Framer Motion

## Vue d'ensemble

Ce fichier contient tous les variants et utilitaires d'animation utilisés dans l'application avec **Framer Motion**.

---

## 🎨 Animations Implémentées

### 1. Fade-in on Load

Les **StatCards** apparaissent progressivement avec un délai de **50ms** entre chaque carte.

```tsx
import { motion } from 'framer-motion';
import { fadeInUp, staggerContainer } from '@/utils/animations';

<motion.div
  className="grid grid-cols-2 lg:grid-cols-4 gap-3"
  variants={staggerContainer}
  initial="initial"
  animate="animate"
>
  {statCards.map((stat, index) => (
    <motion.div
      key={index}
      variants={fadeInUp}
      transition={{ duration: 0.3, delay: index * 0.05 }}
    >
      <StatCard {...stat} />
    </motion.div>
  ))}
</motion.div>
```

**Animation:**
- Opacity: `0 → 1`
- TranslateY: `10px → 0`
- Delay: `index * 0.05` (50ms entre chaque)

---

### 2. Hover States

#### Cards
```tsx
<motion.div
  whileHover={{ scale: 1.02, boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)' }}
  transition={{ duration: 0.2, ease: 'easeInOut' }}
>
  {children}
</motion.div>
```

**Animation:**
- Scale: `1 → 1.02`
- Shadow: `shadow-sm → shadow-md`
- Transition: `200ms ease`

#### Buttons
```tsx
<motion.button
  whileHover={{ scale: 1.05 }}
  whileTap={{ scale: 0.98 }}
  transition={{ duration: 0.2, ease: 'easeInOut' }}
>
  {children}
</motion.button>
```

**Animation:**
- Hover Scale: `1 → 1.05`
- Tap Scale: `1 → 0.98`
- Transition: `200ms ease`

---

### 3. Page Transitions

#### Slide-in pour Navigation
```tsx
import { slideIn } from '@/utils/animations';

<motion.div
  variants={slideIn}
  initial="initial"
  animate="animate"
  exit="exit"
>
  {/* Contenu de la page */}
</motion.div>
```

**Animation:**
- Initial: `opacity: 0, x: -20`
- Animate: `opacity: 1, x: 0`
- Exit: `opacity: 0, x: 20`
- Duration: `300ms`

#### Fade pour Modals
```tsx
import { modalVariants } from '@/utils/animations';

<motion.div
  variants={modalVariants}
  initial="initial"
  animate="animate"
  exit="exit"
>
  {/* Contenu de la modal */}
</motion.div>
```

**Animation:**
- Initial: `opacity: 0, scale: 0.95`
- Animate: `opacity: 1, scale: 1`
- Exit: `opacity: 0, scale: 0.95`
- Duration: `300ms`

---

### 4. Loading States

#### Pulse Animation
```tsx
import { pulseAnimation } from '@/utils/animations';

<motion.div {...pulseAnimation}>
  <div className="bg-gray-200 rounded h-20" />
</motion.div>
```

**Animation:**
- Opacity: `0.5 → 1 → 0.5`
- Duration: `1.5s`
- Repeat: `Infinity`

#### Spinner
```tsx
import { spinnerAnimation } from '@/utils/animations';

<motion.div {...spinnerAnimation}>
  <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full" />
</motion.div>
```

**Animation:**
- Rotate: `0deg → 360deg`
- Duration: `1s`
- Repeat: `Infinity`

---

## 📦 Variants Disponibles

### fadeInUp

Apparition avec mouvement vertical.

```typescript
export const fadeInUp: Variants = {
  initial: {
    opacity: 0,
    y: 10,
  },
  animate: {
    opacity: 1,
    y: 0,
  },
};
```

**Usage:**
```tsx
<motion.div
  variants={fadeInUp}
  initial="initial"
  animate="animate"
>
  Content
</motion.div>
```

---

### staggerContainer

Container pour animations échelonnées.

```typescript
export const staggerContainer: Variants = {
  animate: {
    transition: {
      staggerChildren: 0.05, // 50ms entre chaque enfant
    },
  },
};
```

**Usage:**
```tsx
<motion.div
  variants={staggerContainer}
  initial="initial"
  animate="animate"
>
  {items.map((item, index) => (
    <motion.div key={index} variants={fadeInUp}>
      {item}
    </motion.div>
  ))}
</motion.div>
```

---

### slideIn

Glissement depuis la gauche avec fade.

```typescript
export const slideIn: Variants = {
  initial: { opacity: 0, x: -20 },
  animate: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.3, ease: 'easeOut' },
  },
  exit: {
    opacity: 0,
    x: 20,
    transition: { duration: 0.3, ease: 'easeIn' },
  },
};
```

**Usage:**
```tsx
<AnimatePresence mode="wait">
  <motion.div
    key={location.pathname}
    variants={slideIn}
    initial="initial"
    animate="animate"
    exit="exit"
  >
    {children}
  </motion.div>
</AnimatePresence>
```

---

### fadeIn

Simple fade in/out.

```typescript
export const fadeIn: Variants = {
  initial: { opacity: 0 },
  animate: {
    opacity: 1,
    transition: { duration: 0.3 },
  },
  exit: {
    opacity: 0,
    transition: { duration: 0.3 },
  },
};
```

---

### modalVariants

Animation pour modals (fade + scale).

```typescript
export const modalVariants: Variants = {
  initial: { opacity: 0, scale: 0.95 },
  animate: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.3, ease: 'easeOut' },
  },
  exit: {
    opacity: 0,
    scale: 0.95,
    transition: { duration: 0.2, ease: 'easeIn' },
  },
};
```

---

## 🎯 Utilitaires d'Animation

### scaleOnHover

Effet de scale au survol.

```typescript
export const scaleOnHover = {
  whileHover: { scale: 1.02 },
  transition: { duration: 0.2, ease: 'easeInOut' },
};
```

**Usage:**
```tsx
<motion.div {...scaleOnHover}>
  Content
</motion.div>
```

---

### buttonAnimation

Animation complète pour boutons.

```typescript
export const buttonAnimation = {
  whileHover: { scale: 1.05 },
  whileTap: { scale: 0.98 },
  transition: { duration: 0.2, ease: 'easeInOut' },
};
```

---

### pulseAnimation

Animation de pulsation pour loading.

```typescript
export const pulseAnimation = {
  animate: {
    opacity: [0.5, 1, 0.5],
    transition: {
      duration: 1.5,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
};
```

---

### spinnerAnimation

Rotation infinie pour spinner.

```typescript
export const spinnerAnimation = {
  animate: {
    rotate: 360,
    transition: {
      duration: 1,
      repeat: Infinity,
      ease: 'linear',
    },
  },
};
```

---

## 💻 Exemples d'Utilisation

### Dashboard avec Stagger

```tsx
import { motion } from 'framer-motion';
import { fadeInUp, staggerContainer } from '@/utils/animations';

export const Dashboard = () => {
  const stats = [
    { label: 'Aujourd\'hui', amount: 2640000 },
    { label: '7 jours', amount: 18750000 },
    { label: '30 jours', amount: 75480000 },
    { label: 'Alertes', amount: 12 },
  ];

  return (
    <motion.div
      variants={staggerContainer}
      initial="initial"
      animate="animate"
      className="grid grid-cols-2 lg:grid-cols-4 gap-3"
    >
      {stats.map((stat, index) => (
        <motion.div
          key={index}
          variants={fadeInUp}
          transition={{ duration: 0.3, delay: index * 0.05 }}
        >
          <StatCard {...stat} />
        </motion.div>
      ))}
    </motion.div>
  );
};
```

---

### Section avec Fade-in

```tsx
import { motion } from 'framer-motion';

export const Section = ({ children }) => {
  return (
    <motion.section
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay: 0.3 }}
    >
      {children}
    </motion.section>
  );
};
```

---

### Liste avec Animation

```tsx
import { motion } from 'framer-motion';

export const ActivityList = ({ activities }) => {
  return (
    <div>
      {activities.map((activity, index) => (
        <motion.div
          key={activity.id}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3, delay: index * 0.05 }}
          className="py-3 border-b"
        >
          <p>{activity.description}</p>
        </motion.div>
      ))}
    </div>
  );
};
```

---

### Modal Animée

```tsx
import { motion, AnimatePresence } from 'framer-motion';
import { modalVariants } from '@/utils/animations';

export const Modal = ({ isOpen, onClose, children }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className="fixed inset-0 bg-black/50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          <motion.div
            className="fixed inset-0 flex items-center justify-center p-4"
            variants={modalVariants}
            initial="initial"
            animate="animate"
            exit="exit"
          >
            <div className="bg-white rounded-2xl p-6 max-w-md w-full">
              {children}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};
```

---

### Skeleton Loading

```tsx
import { motion } from 'framer-motion';
import { pulseAnimation } from '@/utils/animations';

export const SkeletonCard = () => {
  return (
    <motion.div
      {...pulseAnimation}
      className="bg-white rounded-2xl p-4"
    >
      <div className="bg-gray-200 rounded h-20 mb-3" />
      <div className="bg-gray-200 rounded h-6 w-2/3 mb-2" />
      <div className="bg-gray-200 rounded h-4 w-1/2" />
    </motion.div>
  );
};
```

---

## 🎨 Composants avec Animations

### Card (src/components/ui/Card.tsx)
- ✅ Hover: `scale: 1.02` + `shadow-md`
- ✅ Transition: `200ms ease`

### Button (src/components/ui/Button.tsx)
- ✅ Hover: `scale: 1.05`
- ✅ Tap: `scale: 0.98`
- ✅ Transition: `200ms ease`

### Dashboard (src/pages/Dashboard.tsx)
- ✅ Section Title: fade-in avec `y: -10`
- ✅ StatCards: stagger avec `50ms` delay
- ✅ Activities: slide-in avec `x: -10`
- ✅ Products Section: fade-in avec `y: 20`

---

## ⚙️ Configuration

### Install Framer Motion

```bash
npm install framer-motion
```

### Import dans les Composants

```tsx
import { motion, AnimatePresence } from 'framer-motion';
import { fadeInUp, staggerContainer } from '@/utils/animations';
```

---

## 📏 Timing Standards

| Élément | Duration | Ease | Delay |
|---------|----------|------|-------|
| Fade-in | 300ms | easeOut | 0-500ms |
| Hover | 200ms | easeInOut | - |
| Tap | 200ms | easeInOut | - |
| Modal | 300ms | easeOut | - |
| Stagger | 50ms | - | index * 0.05 |
| Page Transition | 300ms | easeOut | - |
| Pulse | 1500ms | easeInOut | - |
| Spinner | 1000ms | linear | - |

---

## 💡 Best Practices

### 1. Utilisez AnimatePresence pour les Éléments Conditionnels

```tsx
<AnimatePresence mode="wait">
  {isOpen && (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      Content
    </motion.div>
  )}
</AnimatePresence>
```

### 2. Limitez les Animations sur Mobile

```tsx
const isMobile = window.innerWidth < 768;

<motion.div
  initial={!isMobile ? { opacity: 0, y: 10 } : undefined}
  animate={!isMobile ? { opacity: 1, y: 0 } : undefined}
>
  Content
</motion.div>
```

### 3. Préférez transform à width/height

```tsx
// ✅ Bon (GPU accelerated)
<motion.div animate={{ scale: 1.05 }} />

// ❌ Mauvais (CPU intensive)
<motion.div animate={{ width: '110%' }} />
```

### 4. Utilisez layout pour les Transitions Automatiques

```tsx
<motion.div layout>
  {items.map(item => (
    <motion.div key={item.id} layout>
      {item.content}
    </motion.div>
  ))}
</motion.div>
```

---

## 🚀 Performance

### Optimisations
- ✅ Utilise `transform` et `opacity` (GPU accelerated)
- ✅ Durées courtes (200-300ms)
- ✅ Ease curves optimisées
- ✅ Pas d'animations bloquantes
- ✅ Stagger léger (50ms)

### Bundle Impact
- Framer Motion: ~30KB gzipped
- Animations utilities: ~1KB

---

## ✅ Checklist d'Implémentation

- [x] Card avec hover scale + shadow
- [x] Button avec hover + tap
- [x] StatCards avec stagger 50ms
- [x] Section Title avec fade-in
- [x] Activities avec slide-in
- [x] Products avec fade-in
- [x] Utilities file créé
- [x] Tous les variants définis
- [x] Documentation complète

---

**Version:** 1.0.0
**Dernière mise à jour:** 2025-11-29
**Status:** ✅ Production Ready
