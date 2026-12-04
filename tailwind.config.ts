import type { Config } from 'tailwindcss';

const config: Config = {
  darkMode: 'class',
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans Variable"', 'system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'sans-serif'],
      },
      colors: {
        // Diambil daripada logo rasmi: teal "Teras Jernang", hijau zaitun "FLOOREKA", lime figura, oren "POLIKLINIK"
        brand: {
          50: '#effaf8', 100: '#d6f2ee', 200: '#ade4dc', 300: '#7dcfc4', 400: '#4fb4a8',
          500: '#33998d', 600: '#277c73', 700: '#22645d', 800: '#1f514c', 900: '#1d4440', 950: '#0b2826',
        },
        leaf: { 50: '#f7faea', 100: '#eef4cf', 200: '#dceaa2', 300: '#c3da69', 400: '#abc83c', 500: '#8fad21', 600: '#728a17', 700: '#576a17', 800: '#465518', 900: '#3b4819' },
        sunset: { 50: '#fff5ed', 100: '#ffe8d4', 200: '#ffcda8', 300: '#ffa970', 400: '#fb7f3c', 500: '#f05f1a', 600: '#e14710', 700: '#ba3410' },
        ink: { 50: '#f6f7f7', 100: '#e2e5e5', 200: '#c5cbcb', 300: '#a0a9a9', 400: '#7b8686', 500: '#606b6b', 600: '#4c5555', 700: '#3f4646', 800: '#353a3a', 900: '#2b3030', 950: '#171a1a' },
      },
      boxShadow: {
        soft: '0 1px 2px rgb(16 40 38 / 0.04), 0 8px 24px -8px rgb(16 40 38 / 0.10)',
        lift: '0 2px 4px rgb(16 40 38 / 0.05), 0 18px 40px -12px rgb(16 40 38 / 0.18)',
      },
      borderRadius: { '4xl': '2rem' },
      keyframes: {
        floaty: { '0%,100%': { transform: 'translateY(0)' }, '50%': { transform: 'translateY(-8px)' } },
        pop: { '0%': { transform: 'scale(.6)', opacity: '0' }, '80%': { transform: 'scale(1.06)' }, '100%': { transform: 'scale(1)', opacity: '1' } },
        fadeup: { '0%': { transform: 'translateY(12px)', opacity: '0' }, '100%': { transform: 'translateY(0)', opacity: '1' } },
        wiggle: { '0%,100%': { transform: 'rotate(0)' }, '25%': { transform: 'rotate(-12deg)' }, '75%': { transform: 'rotate(12deg)' } },
        confetti: { '0%': { transform: 'translateY(-10vh) rotate(0)', opacity: '1' }, '100%': { transform: 'translateY(110vh) rotate(720deg)', opacity: '0.9' } },
      },
      animation: {
        floaty: 'floaty 5s ease-in-out infinite',
        pop: 'pop .35s ease-out both',
        fadeup: 'fadeup .5s ease-out both',
        wiggle: 'wiggle .5s ease-in-out',
      },
    },
  },
  plugins: [],
};
export default config;
