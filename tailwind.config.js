/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      colors: {
        ada: {
          // Paleta principal oficial
          purple: '#5B2DBD',
          'purple-light': '#7C4DFF',
          'purple-hover': '#46248E',
          'purple-pressed': '#2A1560',
          'purple-disabled': '#ECEAFD',
          teal: '#18AFA5',
          'teal-accessible': '#087A75',
          yellow: '#FFC857',
          night: '#202033',

          // Fondos y textos
          bg: '#F5F4FE',
          'bg-secondary': '#ECEAFD',
          text: '#202033',
          'text-secondary': '#6B667A',

          // Estados semánticos de la guía
          success: '#237A45',
          'success-bg': '#E8F7EE',
          'success-text': '#176B3A',

          error: '#C9363E',
          'error-bg': '#FDECEC',
          'error-text': '#9F1F2D',

          warning: '#FFC857',
          'warning-bg': '#FFF4D6',
          'warning-text': '#8A5A00',

          info: '#087A75',
          'info-bg': '#E6F7F5',
          'info-text': '#075F5A',
        },
      },
      fontFamily: {
        display: ['Poppins', 'sans-serif'],
        body: ['Atkinson Hyperlegible', 'sans-serif'],
      }
    },
  },
  plugins: [],
}