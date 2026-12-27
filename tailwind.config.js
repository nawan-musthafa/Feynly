/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        white: '#FFFFFF',
        canvas: '#F5F5F7',
        ink: '#1D1D1F',
        'ink-2': '#6E6E73',
        'ink-3': '#86868B',
        'ink-4': '#C7C7CC',
        hairline: 'rgba(0,0,0,0.08)',
        indigo: { 50: '#EEF2FF', 100: '#E0E7FF', 500: '#6366F1', 600: '#4F46E5', 700: '#4338CA' },
        emerald: { 50: '#ECFDF5', 100: '#D1FAE5', 500: '#10B981', 600: '#059669' },
        danger: { DEFAULT: '#EF4444', soft: '#FEF2F2' },
        brass: { DEFAULT: '#C28E2B', soft: '#F6EEDC', muted: '#E8D5A8', deep: '#966A18' },
        phys: { soft: '#EFF6FF', DEFAULT: '#3B82F6', deep: '#1D4ED8' },
        chem: { soft: '#F5F3FF', DEFAULT: '#8B5CF6', deep: '#6D28D9' },
        math: { soft: '#FDF2F8', DEFAULT: '#EC4899', deep: '#BE185D' },
        success: { DEFAULT: '#10B981', soft: '#ECFDF5', border: '#A7F3D0' },
        /* Legacy aliases for LogoIntro */
        cream: '#FAF7F2',
        sand: '#EFE7D9',
        'ink-soft': '#3B4C5E',
        'ink-muted': '#6B7B8C',
        cyan: { DEFAULT: '#00D9F5', soft: '#E0FAFF', cta: '#CCF3FB', deep: '#00A8C8' },
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans Variable"', 'system-ui', 'sans-serif'],
        editorial: ['"Fraunces Variable"', 'Georgia', 'serif'],
        mono: ['"JetBrains Mono Variable"', 'monospace'],
      },
      boxShadow: {
        card: '0 1px 2px rgba(0,0,0,0.04), 0 8px 24px -8px rgba(0,0,0,0.08)',
        hero: '0 8px 32px -8px rgba(79,70,229,0.5), 0 2px 8px rgba(79,70,229,0.2)',
        emerald: '0 8px 32px -8px rgba(16,185,129,0.4), 0 2px 8px rgba(16,185,129,0.15)',
        lift: '0 12px 32px -8px rgba(0,0,0,0.12)',
        tactile: '0 1px 0 0 rgba(11, 27, 43, 0.08), 0 4px 16px -4px rgba(11, 27, 43, 0.06)',
      },
    },
  },
  plugins: [],
};
