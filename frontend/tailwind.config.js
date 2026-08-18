/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        gold: {
          50: '#fbf7ef',
          100: '#f7edd8',
          200: '#eed9a8',
          300: '#e4c277',
          400: '#d9a94a',
          500: '#c8912b',
          600: '#a9741f',
          700: '#85571c',
          800: '#6c471d',
          900: '#5c3c1d',
        },
        ink: {
          900: '#1a1a1a',
          700: '#333333',
          500: '#666666',
        },
      },
      fontFamily: {
        serif: ['Georgia', 'Cambria', 'Times New Roman', 'serif'],
        sans: ['Inter', 'system-ui', 'Avenir', 'Helvetica', 'Arial', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
