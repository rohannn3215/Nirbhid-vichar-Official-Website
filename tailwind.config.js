/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  darkMode: 'class',
  theme: {
    extend: {
      fontFamily: {
        hindi: ['"Noto Sans Devanagari"', '"Tiro Devanagari Marathi"', 'sans-serif'],
        marathi: ['"Noto Sans Devanagari"', '"Tiro Devanagari Marathi"', 'sans-serif'],
      },
      colors: {
        brand: {
          red: '#e8192c',
          'red-dark': '#c0001f',
          'red-light': '#ff3347',
        },
      },
      animation: {
        ticker: 'ticker 45s linear infinite',
        'fade-in': 'fadeIn 0.4s ease-out',
        'slide-up': 'slideUp 0.3s ease-out',
        spin: 'spin 1s linear infinite',
      },
      keyframes: {
        ticker: {
          '0%': { transform: 'translateX(0)' },
          '100%': { transform: 'translateX(-50%)' },
        },
        fadeIn: {
          '0%': { opacity: '0' },
          '100%': { opacity: '1' },
        },
        slideUp: {
          '0%': { opacity: '0', transform: 'translateY(10px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
      },
    },
  },
  plugins: [],
};
