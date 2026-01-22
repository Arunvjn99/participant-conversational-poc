/**
 * AI Assistant Design Tokens
 * Centralized tokens for AI Assistant components
 */

export const assistantTokens = {
  colors: {
    primary: '#0A2B6B',
    accent: '#00B37E',
    background: 'rgba(255, 255, 255, 0.92)',
    bgGradient: 'linear-gradient(135deg, #E9F3FF 0%, #F0FFF4 100%)',
    text: {
      primary: '#111827',
      secondary: '#6B7280',
      muted: '#9CA3AF',
    },
    border: 'rgba(229, 231, 235, 0.8)',
  },
  shadows: {
    pill: '0 4px 16px rgba(10, 43, 107, 0.12)',
    pillHover: '0 8px 24px rgba(10, 43, 107, 0.18)',
    panel: '0 12px 36px rgba(10, 43, 107, 0.06)',
    dropdown: '0 8px 24px rgba(0, 0, 0, 0.08)',
  },
  borderRadius: {
    pill: '9999px',
    card: '12px',
    input: '12px',
  },
  spacing: {
    pillSize: '48px',
    panelWidth: {
      desktop: '480px',
      mobile: '100%',
    },
    searchBarMaxWidth: '880px',
  },
  animations: {
    panelSlide: '280ms ease',
    pillHover: '200ms ease',
  },
  zIndex: {
    pill: 50,
    searchBar: 40,
    panel: 60,
    dropdown: 45,
  },
} as const;

