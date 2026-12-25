/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', 'system-ui', 'sans-serif'],
        display: ['"Fraunces"', 'Georgia', 'serif'],
      },
      colors: {
        brand: {
          dark: '#062c22',
          emerald: '#0f5132',
        },
        navy: {
          base: '#071a2b',
          elevated: '#0c243b',
          border: '#183a59',
        },
      },
    },
  },
  plugins: [],
};