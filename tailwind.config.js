/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          blue: '#0038A8',
          'blue-light': '#1a50c8',
          'blue-dark': '#002888',
          red: '#CE1126',
          'red-light': '#e02030',
          gold: '#FCD116',
          'gold-dark': '#e6bc00',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: {
        '2xl': '1rem',
        '3xl': '1.5rem',
      },
    },
  },
  plugins: [],
}
