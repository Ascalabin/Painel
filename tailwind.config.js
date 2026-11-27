/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        display: ['"Space Grotesk"', 'sans-serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      colors: {
        'verde-fio': '#1E3A2B',
        'verde-musgo': '#4F7048',
        'verde-salvia': '#AFC0A0',
        argila: '#B4643C',
        'areia-linho': '#DDD0B8',
        'creme-algodao': '#F4EFE6',
        grafite: '#1B1E1A',
      },
    },
  },
  plugins: [],
};
