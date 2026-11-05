/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        'bg-primary': '#121418',
        'bg-secondary': '#1C1F26',
        'text-primary': '#F3F4F6',
        'text-secondary': '#9CA3AF',
        'accent-cta': '#E53E3E',
        'border-subtle': '#2D313E',
        zomato: {
          50: '#fff1f2',
          100: '#ffe4e6',
          200: '#fecdd3',
          300: '#fda4af',
          400: '#fb7185',
          500: '#e23744', // Classic Zomato Red
          600: '#cb202d',
          700: '#9f1239',
          800: '#881337',
          900: '#4c0519',
        },
        brand: {
          orange: '#FF5E1E',
          gold: '#FFB800',
          dark: '#0B0D13',
          surface: '#151922',
          card: '#1C2230',
          border: '#2A3346',
          muted: '#8B96A8',
        }
      },
      fontFamily: {
        manrope: ['"Manrope"', 'sans-serif'],
        jakarta: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        inter: ['"Inter"', 'system-ui', 'sans-serif'],
        sans: ['"Inter"', 'system-ui', 'sans-serif'],
        display: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        serif: ['"Merriweather"', 'Georgia', 'serif'],
      },
      animation: {
        'spin-slow': 'spin 15s linear infinite',
        'float': 'float 4s ease-in-out infinite',
        'pulse-subtle': 'pulseSubtle 2s ease-in-out infinite',
      },
      keyframes: {
        float: {
          '0%, 100%': { transform: 'translateY(0px) rotate(0deg)' },
          '50%': { transform: 'translateY(-10px) rotate(2deg)' },
        },
        pulseSubtle: {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.85' },
        }
      }
    },
  },
  plugins: [],
}
