/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#483478',
          light: '#5d4a99',
          lighter: '#7a68ab',
          dark: '#322350',
          darker: '#251a3c',
          50: '#f5f0ff',
          100: '#ece3ff',
          200: '#d9c9f7',
          300: '#b9a4e8',
          400: '#9b59b6',
        },
      },
      boxShadow: {
        soft: '0 4px 20px rgba(72, 52, 120, 0.08)',
        card: '0 2px 12px rgba(72, 52, 120, 0.1)',
        hover: '0 8px 30px rgba(72, 52, 120, 0.16)',
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
    },
  },
  plugins: [],
};
