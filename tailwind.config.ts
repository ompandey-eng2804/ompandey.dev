import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        void: 'var(--bg-void)',
        band: 'var(--bg-band)',
        surface: 'var(--bg-surface)',
        elevated: 'var(--bg-elevated)',
        hairline: 'var(--border-hairline)',
        'border-active': 'var(--border-active)',
        'text-primary': 'var(--text-primary)',
        'text-secondary': 'var(--text-secondary)',
        'text-proof': 'var(--text-proof)',
        'text-muted': 'var(--text-muted)',
        accent: 'var(--accent)',
        'accent-soft': 'var(--accent-soft)',
        'status-live': 'var(--status-live)',
      },
      borderColor: {
        DEFAULT: 'var(--border-hairline)',
        hairline: 'var(--border-hairline)',
        active: 'var(--border-active)',
      },
      fontFamily: {
        display: ['var(--font-display)'],
        sans: ['var(--font-sans)'],
        mono: ['var(--font-mono)'],
      },
      transitionTimingFunction: {
        tactical: 'var(--ease-tactical)',
      },
      transitionDuration: {
        fast: 'var(--duration-fast)',
        base: 'var(--duration-base)',
        slow: 'var(--duration-slow)',
      },
      spacing: {
        header: 'var(--header-height)',
      },
      maxWidth: {
        container: 'var(--container-max)',
      },
      zIndex: {
        base: 'var(--z-base)',
        sticky: 'var(--z-sticky)',
        header: 'var(--z-header)',
        drawer: 'var(--z-drawer)',
        overlay: 'var(--z-overlay)',
        palette: 'var(--z-palette)',
        toast: 'var(--z-toast)',
      },
    },
  },
  plugins: [],
};

export default config;
