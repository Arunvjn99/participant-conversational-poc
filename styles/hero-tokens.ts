/**
 * Hero Readiness Panel Design Tokens
 * Export color, spacing, shadow tokens as JS constants
 */

/**
 * Design Tokens for Modern Dashboard Aesthetic
 * Betterment/Wealthfront/Stripe inspired
 */

export const heroTokens = {
  colors: {
    primary: '#0A2B6B',
    accent: '#00B37E',
    warning: '#F59E0B',
    danger: '#EF4444',
    // Glass card background
    cardBg: 'rgba(255, 255, 255, 0.92)',
    // Light gradient overlay
    gradientStart: 'rgba(233, 243, 255, 0.65)',
    gradientEnd: 'rgba(240, 255, 250, 0.55)',
    // Variant colors
    ontrack: {
      stroke: 'linear-gradient(135deg, #0A2B6B 0%, #00B37E 100%)',
      fill: 'rgba(10, 43, 107, 0.1)',
    },
    attention: {
      stroke: 'linear-gradient(135deg, #F59E0B 0%, #F97316 100%)',
      fill: 'rgba(245, 158, 11, 0.1)',
    },
    atrisk: {
      stroke: 'linear-gradient(135deg, #EF4444 0%, #DC2626 100%)',
      fill: 'rgba(239, 68, 68, 0.1)',
    },
  },
  spacing: {
    cardPadding: '2rem', // p-8
    cardGap: '1.5rem', // gap-6
    sectionGap: '2rem', // gap-8
    generous: '3rem', // gap-12
    widgetGap: '2rem', // gap-8 (32px) for widget spacing
    widgetMinHeight: {
      learning: '280px',
      simulator: '300px',
    },
  },
  borderRadius: {
    card: '0.75rem', // rounded-xl (12px)
    button: '0.625rem', // rounded-lg (10px)
    progress: '9999px', // rounded-full
  },
  shadows: {
    card: '0 12px 32px rgba(10, 43, 107, 0.06)',
    cardHover: '0 16px 40px rgba(10, 43, 107, 0.08)',
    ctaGlow: '0 8px 24px rgba(10, 43, 107, 0.12)',
    soft: '0 4px 16px rgba(0, 0, 0, 0.04)',
    inset: 'inset 0 2px 4px rgba(0, 0, 0, 0.02)',
  },
  typography: {
    balanceSize: '3rem', // text-5xl
    metricSize: '1.5rem', // text-2xl
    labelSize: '0.875rem', // text-sm
  },
  learning: {
    cardRadius: '0.75rem', // rounded-xl (12px)
    cardShadow: '0 14px 36px rgba(10, 43, 107, 0.06)',
    cardShadowHover: '0 20px 48px rgba(10, 43, 107, 0.12)',
    badgeBg: 'rgba(10, 43, 107, 0.06)',
    thumbnailGradient: 'linear-gradient(180deg, #F6FAFF, #F0FBFF)',
    cardMinWidth: '220px',
    thumbnailHeight: '140px',
  },
} as const;

