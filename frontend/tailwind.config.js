/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Geist', '"Plus Jakarta Sans"', 'Inter', 'system-ui', '-apple-system', 'sans-serif'],
        mono: ['"Geist Mono"', '"JetBrains Mono"', 'ui-monospace', 'SFMono-Regular', 'monospace'],
        serif: ['Geist', '"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
      },
      colors: {
        signal: {
          emerald: '#10B981',
          orange: '#FF5A1F',
          amber: '#F59E0B',
        },
        obsidian: {
          950: '#09090B',
          900: '#111114',
          800: '#18181B',
          700: '#27272A',
        },
        alabaster: {
          50: '#FFFFFF',
          100: '#F8F9FA',
          200: '#F1F2F4',
          300: '#E4E4E7',
        },
      },
      boxShadow: {
        'glass': '0 8px 32px -8px rgba(9, 9, 11, 0.08), inset 0 1px 0 rgba(255, 255, 255, 0.8)',
        'glass-dark': '0 12px 40px -12px rgba(0, 0, 0, 0.6), inset 0 1px 0 rgba(255, 255, 255, 0.06)',
        'card': '0 1px 2px rgba(9, 9, 11, 0.04), 0 8px 24px -12px rgba(9, 9, 11, 0.06)',
        'card-hover': '0 4px 12px rgba(9, 9, 11, 0.06), 0 20px 44px -16px rgba(9, 9, 11, 0.12)',
        'glow-emerald': '0 0 0 1px rgba(16, 185, 129, 0.35), 0 8px 30px -6px rgba(16, 185, 129, 0.3)',
        'glow-orange': '0 0 0 1px rgba(255, 90, 31, 0.35), 0 8px 30px -6px rgba(255, 90, 31, 0.25)',
      },
      animation: {
        'marquee': 'marquee 32s linear infinite',
        'marquee-reverse': 'marquee-reverse 36s linear infinite',
        'shimmer-sweep': 'shimmer-sweep 2.8s linear infinite',
        'border-beam-spin': 'border-beam-spin 6s linear infinite',
        'float-slow': 'float-slow 7s ease-in-out infinite',
        'pulse-ring': 'pulse-ring 2.2s cubic-bezier(0.4, 0, 0.6, 1) infinite',
      },
      keyframes: {
        marquee: {
          '0%': { transform: 'translateX(0%)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        'marquee-reverse': {
          '0%': { transform: 'translateX(-50%)' },
          '100%': { transform: 'translateX(0%)' },
        },
        'shimmer-sweep': {
          '0%': { transform: 'translateX(-120%) skewX(-20deg)' },
          '100%': { transform: 'translateX(220%) skewX(-20deg)' },
        },
        'border-beam-spin': {
          '0%': { transform: 'rotate(0deg)' },
          '100%': { transform: 'rotate(360deg)' },
        },
        'float-slow': {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-8px)' },
        },
        'pulse-ring': {
          '0%': { transform: 'scale(0.95)', opacity: '0.8' },
          '70%': { transform: 'scale(2.2)', opacity: '0' },
          '100%': { transform: 'scale(2.2)', opacity: '0' },
        },
      },
    },
  },
  plugins: [],
};
