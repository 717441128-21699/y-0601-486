/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        primary: {
          50: '#E8F0FE',
          100: '#C7D9FB',
          200: '#97BAF7',
          300: '#5D94F2',
          400: '#1A73E8',
          500: '#1557B0',
          600: '#0F3460',
          700: '#0A2647',
          800: '#071A33',
          900: '#040F1F',
        },
        dark: {
          900: '#0F1629',
          800: '#1A2332',
          700: '#242D3D',
          600: '#2D3748',
          500: '#4A5568',
          400: '#718096',
          300: '#A0AEC0',
          200: '#CBD5E0',
          100: '#E2E8F0',
        },
        accent: {
          orange: '#FF6B35',
          teal: '#2DD4BF',
          purple: '#8B5CF6',
        },
        status: {
          success: '#2ECC71',
          warning: '#F39C12',
          critical: '#E74C3C',
          info: '#3498DB',
        },
      },
      fontFamily: {
        display: ['Orbitron', 'sans-serif'],
        mono: ['JetBrains Mono', 'monospace'],
        sans: ['Noto Sans SC', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        'glow': '0 0 20px rgba(26, 115, 232, 0.3)',
        'glow-critical': '0 0 20px rgba(231, 76, 60, 0.4)',
        'glow-warning': '0 0 20px rgba(243, 156, 18, 0.3)',
        'glow-success': '0 0 20px rgba(46, 204, 113, 0.3)',
        'card': '0 4px 6px -1px rgba(0, 0, 0, 0.3), 0 2px 4px -1px rgba(0, 0, 0, 0.2)',
        'card-hover': '0 10px 25px -5px rgba(0, 0, 0, 0.4), 0 10px 10px -5px rgba(0, 0, 0, 0.3)',
      },
      animation: {
        'pulse-slow': 'pulse 3s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'float': 'float 6s ease-in-out infinite',
        'shimmer': 'shimmer 2s linear infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px)' },
          '50%': { transform: 'translateY(-10px)' },
        },
        shimmer: {
          '0%': { backgroundPosition: '-200% 0' },
          '100%': { backgroundPosition: '200% 0' },
        },
      },
    },
  },
  plugins: [],
};
