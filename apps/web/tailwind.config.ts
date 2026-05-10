import type { Config } from 'tailwindcss';

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      colors: {
        status: {
          urgent: { DEFAULT: '#dc2626', light: '#fef2f2', dark: '#7f1d1d' },
          action: { DEFAULT: '#d97706', light: '#fffbeb', dark: '#78350f' },
          review: { DEFAULT: '#2563eb', light: '#eff6ff', dark: '#1e3a8a' },
          approved: { DEFAULT: '#16a34a', light: '#f0fdf4', dark: '#14532d' },
          needs: { DEFAULT: '#7c3aed', light: '#f5f3ff', dark: '#4c1d95' },
          draft: { DEFAULT: '#64748b', light: '#f8fafc', dark: '#1e293b' },
          waiting: { DEFAULT: '#0891b2', light: '#ecfeff', dark: '#164e63' },
          merged: { DEFAULT: '#6d28d9', light: '#f5f3ff', dark: '#4c1d95' },
          watching: { DEFAULT: '#0284c7', light: '#f0f9ff', dark: '#0c4a6e' },
          stale: { DEFAULT: '#6b7280', light: '#f9fafb', dark: '#1f2937' },
          closed: { DEFAULT: '#9ca3af', light: '#f9fafb', dark: '#1f2937' },
        },
      },
      animation: {
        'fade-in': 'fadeIn 0.2s ease-in-out',
        'slide-down': 'slideDown 0.2s ease-out',
        'pulse-slow': 'pulse 3s ease-in-out infinite',
      },
      keyframes: {
        fadeIn: { '0%': { opacity: '0' }, '100%': { opacity: '1' } },
        slideDown: { '0%': { transform: 'translateY(-8px)', opacity: '0' }, '100%': { transform: 'translateY(0)', opacity: '1' } },
      },
    },
  },
  plugins: [],
} satisfies Config;
