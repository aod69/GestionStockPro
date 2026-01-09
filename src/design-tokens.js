export const designTokens = {
  colors: {
    neutral: {
      white: '#FFFFFF',
      gray: {
        50: '#F8FAFC',
        100: '#F1F5F9',
        200: '#E2E8F0',
        300: '#CBD5E1',
        400: '#94A3B8',
        500: '#64748B',
        600: '#475569',
        700: '#334155',
        800: '#1E293B',
        900: '#0F172A',
      },
    },
    accent: {
      blue: {
        primary: '#3B82F6',
        bg: '#EFF6FF',
        light: '#DBEAFE',
        dark: '#2563EB',
      },
      green: {
        success: '#10B981',
        bg: '#ECFDF5',
        light: '#D1FAE5',
        dark: '#059669',
      },
      purple: {
        primary: '#8B5CF6',
        bg: '#F5F3FF',
        light: '#EDE9FE',
        dark: '#7C3AED',
      },
      orange: {
        warning: '#F59E0B',
        bg: '#FFF7ED',
        light: '#FED7AA',
        dark: '#D97706',
      },
      red: {
        error: '#EF4444',
        bg: '#FEF2F2',
        light: '#FECACA',
        dark: '#DC2626',
      },
    },
  },

  spacing: {
    xs: '4px',    // 0.25rem - gap icône-texte
    sm: '8px',    // 0.5rem - padding badges
    md: '12px',   // 0.75rem - gap entre éléments proches
    lg: '16px',   // 1rem - padding cards
    xl: '20px',   // 1.25rem - margin sections
    '2xl': '24px', // 1.5rem - padding page
    '3xl': '32px', // 2rem - espacement sections majeures
    '4xl': '40px', // 2.5rem
    '5xl': '48px', // 3rem
  },

  typography: {
    fontFamily: {
      primary: "'Inter', -apple-system, BlinkMacSystemFont, 'SF Pro Display', sans-serif",
    },
    fontSize: {
      pageTitle: {
        size: '28px',      // 1.75rem
        lineHeight: '1.2',
        fontWeight: '700',
        color: '#0F172A',
      },
      subtitle: {
        size: '15px',      // 0.9375rem
        lineHeight: '1.5',
        fontWeight: '400',
        color: '#64748B',
      },
      cardLabel: {
        size: '11px',      // 0.6875rem
        lineHeight: '1.4',
        fontWeight: '600',
        color: '#64748B',
        textTransform: 'uppercase',
        letterSpacing: '0.05em',
      },
      amount: {
        size: '24px',      // 1.5rem
        lineHeight: '1.1',
        fontWeight: '700',
        color: '#0F172A',
      },
      description: {
        size: '13px',      // 0.8125rem
        lineHeight: '1.4',
        fontWeight: '500',
        color: '#64748B',
      },
      body: {
        size: '14px',      // 0.875rem
        lineHeight: '1.5',
        fontWeight: '400',
        color: '#0F172A',
      },
      badge: {
        size: '10px',      // 0.625rem
        lineHeight: '1.2',
        fontWeight: '600',
        letterSpacing: '0.025em',
      },
    },
    fontWeight: {
      light: '300',
      normal: '400',
      medium: '500',
      semibold: '600',
      bold: '700',
    },
  },

  radius: {
    sm: '8px',   // badges
    md: '12px',  // boutons, icônes
    lg: '16px',  // cards
    xl: '20px',  // conteneurs
    '2xl': '24px',
    full: '9999px',
  },

  shadows: {
    sm: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
    md: '0 4px 6px -1px rgb(0 0 0 / 0.08)',
    lg: '0 8px 16px 0 rgb(0 0 0 / 0.06)',
    hover: '0 8px 16px rgb(0 0 0 / 0.06)',
    none: 'none',
  },

  transitions: {
    fast: '150ms cubic-bezier(0.4, 0, 0.2, 1)',
    base: '200ms cubic-bezier(0.4, 0, 0.2, 1)',
    slow: '300ms cubic-bezier(0.4, 0, 0.2, 1)',
  },

  icons: {
    container: {
      size: '40px',     // w-10 h-10
      radius: '12px',   // rounded-xl
    },
    icon: {
      size: '20px',     // w-5 h-5
      strokeWidth: '2',
    },
    small: {
      size: '16px',     // w-4 h-4
      strokeWidth: '2',
    },
  },

  components: {
    card: {
      padding: '16px',
      radius: '16px',
      border: '1px solid #F1F5F9',
      background: '#FFFFFF',
      shadow: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
      shadowHover: '0 8px 16px rgb(0 0 0 / 0.06)',
    },
    button: {
      padding: {
        sm: '6px 12px',
        md: '10px 16px',
        lg: '12px 24px',
      },
      radius: '12px',
      fontSize: {
        sm: '13px',
        md: '14px',
        lg: '15px',
      },
    },
    badge: {
      padding: '4px 8px',
      radius: '8px',
      fontSize: '10px',
    },
  },
};

export default designTokens;
