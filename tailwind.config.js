/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        serif: ['Playfair Display', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        rose: {
          50: '#fff5f7',
          100: '#ffe4ea',
          200: '#ffc2d0',
          300: '#f9a8b8',
          400: '#f07090',
          500: '#e84d72',
          600: '#d63260',
          700: '#b82250',
          800: '#8f1a3e',
          900: '#6b1230',
        },
      },
    },
  },
  plugins: [],
};