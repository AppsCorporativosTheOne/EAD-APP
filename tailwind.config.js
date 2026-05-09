/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{html,ts}'],
  darkMode: 'class',
  corePlugins: {
    preflight: false,
  },
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
        display: ['Outfit', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        ead: {
          canvas: 'var(--ead-canvas)',
          surface: 'var(--ead-surface)',
          elevated: 'var(--ead-elevated)',
          border: 'var(--ead-border)',
          fg: 'var(--ead-fg)',
          muted: 'var(--ead-muted)',
          subtle: 'var(--ead-subtle)',
          accent: 'var(--ead-accent)',
          'accent-dim': 'var(--ead-accent-dim)',
        },
      },
      boxShadow: {
        glass: 'var(--ead-shadow-glass)',
        glow: 'var(--ead-shadow-glow)',
      },
      backdropBlur: {
        glass: '24px',
      },
      transitionTimingFunction: {
        'out-expo': 'cubic-bezier(0.16, 1, 0.3, 1)',
      },
      keyframes: {
        'fade-up': {
          '0%': { opacity: '0', transform: 'translateY(12px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        shimmer: {
          '100%': { transform: 'translateX(100%)' },
        },
      },
      animation: {
        'fade-up': 'fade-up 0.55s cubic-bezier(0.16, 1, 0.3, 1) both',
        shimmer: 'shimmer 1.2s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
