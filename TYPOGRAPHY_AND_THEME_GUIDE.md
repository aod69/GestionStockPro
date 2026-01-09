# Typography and Theme System Guide

This guide covers the professional typography system and WCAG-compliant dark mode implementation.

## Fluid Typography System

### Base Font Size
The HTML element uses `font-size: 100%` for accessibility, respecting user browser preferences.

### Responsive Headings
All headings use `clamp()` for fluid scaling from mobile to desktop:

```css
h1 { font-size: clamp(2.5rem, 6vw, 4rem); }      /* 40-64px */
h2 { font-size: clamp(2rem, 4.5vw, 3rem); }      /* 32-48px */
h3 { font-size: clamp(1.5rem, 3vw, 2.25rem); }   /* 24-36px */
```

This automatically prevents disproportion and line-breaking issues on mobile devices.

### Text Sizes
Available CSS variables for body text:
- `--text-xs`: clamp(0.6875rem, 0.65rem + 0.15vw, 0.75rem)
- `--text-sm`: clamp(0.8125rem, 0.75rem + 0.25vw, 0.875rem)
- `--text-base`: clamp(0.875rem, 0.8125rem + 0.25vw, 0.9375rem)
- `--text-md`: clamp(0.9375rem, 0.875rem + 0.25vw, 1rem)
- `--text-lg`: clamp(1rem, 0.9375rem + 0.25vw, 1.125rem)
- `--text-xl`: clamp(1.125rem, 1rem + 0.5vw, 1.25rem)
- `--text-2xl`: clamp(1.25rem, 1.125rem + 0.5vw, 1.5rem)
- `--text-3xl`: clamp(1.5rem, 1.25rem + 1vw, 1.875rem)

## Modular Spacing System

### Semantic Spacing Variables (rem-based)
```css
--space-xs:  0.5rem;   /* 8px */
--space-sm:  0.75rem;  /* 12px */
--space-md:  1rem;     /* 16px */
--space-lg:  1.5rem;   /* 24px */
--space-xl:  2rem;     /* 32px */
--space-2xl: 3rem;     /* 48px */
--space-3xl: 4rem;     /* 64px */
```

### Utility Classes
```html
<!-- Padding -->
<div class="p-xs">Extra small padding</div>
<div class="p-sm">Small padding</div>
<div class="p-md">Medium padding</div>
<div class="p-lg">Large padding</div>
<div class="p-xl">Extra large padding</div>

<!-- Margin -->
<div class="m-xs">Extra small margin</div>
<div class="m-md">Medium margin</div>
<div class="m-xl">Extra large margin</div>

<!-- Gap (for flexbox/grid) -->
<div class="flex gap-sm">Small gap</div>
<div class="grid gap-lg">Large gap</div>
```

### Updated Container Classes
All container classes now use semantic rem-based spacing:
```css
.container {
  padding-left: var(--space-md);   /* Mobile */
  padding-right: var(--space-md);
}

@media (min-width: 640px) {
  .container {
    padding-left: var(--space-lg);  /* Tablet */
    padding-right: var(--space-lg);
  }
}

@media (min-width: 768px) {
  .container {
    padding-left: var(--space-xl);  /* Desktop */
    padding-right: var(--space-xl);
  }
}
```

## WCAG Compliant Dark Mode

### Activation
Dark mode is controlled via the `data-theme` attribute on the HTML element:

```typescript
// Toggle dark mode
document.documentElement.setAttribute('data-theme', 'dark');

// Toggle light mode
document.documentElement.setAttribute('data-theme', 'light');
```

### Using the Theme Toggle Component
```tsx
import ThemeToggle from './components/ThemeToggle';

function App() {
  return (
    <div>
      <ThemeToggle />
      {/* Your app content */}
    </div>
  );
}
```

### Contrast Ratios (WCAG 2.1 AA Compliant)

#### Light Mode
- Primary text on white: **16.69:1** (far exceeds 4.5:1 minimum)
- Secondary text on white: **7.9:1**
- Tertiary text on white: **4.9:1**

#### Dark Mode
- Primary text on dark bg: **17.69:1** (far exceeds 4.5:1 minimum)
- Secondary text on dark bg: **11.63:1**
- Tertiary text on dark bg: **6.38:1**

### Semantic Color Variables
These automatically adapt to light/dark mode:

```css
/* Backgrounds */
--color-bg-primary
--color-bg-secondary
--color-bg-tertiary

/* Text */
--color-text-primary
--color-text-secondary
--color-text-tertiary
--color-text-inverse

/* Borders */
--color-border-primary
--color-border-secondary
--color-border-focus

/* Accents */
--color-accent-primary
--color-accent-hover
--color-accent-active
```

### Utility Classes for Dark Mode
```html
<!-- Text colors (automatically adapt) -->
<p class="text-primary">Primary text</p>
<p class="text-secondary">Secondary text</p>
<p class="text-tertiary">Tertiary text</p>

<!-- Background colors (automatically adapt) -->
<div class="bg-primary">Primary background</div>
<div class="bg-secondary">Secondary background</div>
<div class="bg-tertiary">Tertiary background</div>

<!-- Borders (automatically adapt) -->
<div class="border border-primary">Primary border</div>
<div class="border border-secondary">Secondary border</div>
```

## Color System

### Light Mode Colors
- **Background Primary**: `#ffffff` (white)
- **Background Secondary**: `#f9fafb` (light gray)
- **Text Primary**: `#111827` (near black)
- **Text Secondary**: `#4b5563` (medium gray)

### Dark Mode Colors (Finary Style)
- **Background Primary**: `#0f1419` (deep charcoal)
- **Background Secondary**: `#1a1f28` (slightly lighter)
- **Text Primary**: `#f9fafb` (near white)
- **Text Secondary**: `#d1d5db` (light gray)

## Implementation Example

```tsx
import { useEffect } from 'react';
import { initTheme } from './utils/theme';
import ThemeToggle from './components/ThemeToggle';

function App() {
  useEffect(() => {
    // Initialize theme on app load
    initTheme();
  }, []);

  return (
    <div className="min-h-screen bg-secondary">
      <header className="p-lg">
        <div className="flex justify-between items-center">
          <h1>My Application</h1>
          <ThemeToggle />
        </div>
      </header>

      <main className="container p-xl">
        <h2>Responsive Heading</h2>
        <p className="text-secondary">
          This text automatically scales and adapts to dark mode.
        </p>
      </main>
    </div>
  );
}
```

## Benefits

1. **Fluid Typography**: Headings scale smoothly across all viewport sizes
2. **Accessibility**: 100% base font size respects user preferences
3. **Consistency**: Semantic spacing variables ensure uniform spacing
4. **WCAG Compliance**: All text meets AA contrast standards (4.5:1+)
5. **Professional**: Finary-style dark mode with proper shadows and colors
6. **Maintainable**: Easy to update spacing and colors via CSS variables
7. **Responsive**: All components automatically adapt to screen size and theme

## Testing

To test the implementation:

1. **Typography**: Resize browser window to see fluid scaling
2. **Dark Mode**: Toggle theme and verify all elements adapt properly
3. **Contrast**: Use browser DevTools to verify contrast ratios
4. **Accessibility**: Test with screen readers and keyboard navigation
