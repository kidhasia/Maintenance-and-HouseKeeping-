/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          orange: '#ff5d00',
          blue: '#004791',
          'blue-dark': '#003366',
        },
      },
      fontFamily: {
        sans: ['"DM Sans"', 'system-ui', 'sans-serif'],
      },
      boxShadow: {
        card: '0 4px 24px -4px rgba(0, 71, 145, 0.12), 0 8px 16px -8px rgba(255, 93, 0, 0.08)',
      },
    },
  },
  plugins: [],
}
