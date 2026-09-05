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
          purple: '#5B46E0',
          'purple-light': '#8B7CF0',
          'purple-hover': '#4A36C4',
          'purple-pressed': '#3929A1',
          'purple-disabled': '#ECEAFD',
          teal: '#18AFA5',
          'teal-accessible': '#087A75',
          yellow: '#F59E0B',
          night: '#202033',

          // Fondos y textos
          bg: '#F8F9FD',
          'bg-secondary': '#EEF0F6',
          text: '#202033',
          'text-secondary': '#6B667A',

          // Estados semánticos de la guía
          success: '#10B981',
          'success-bg': '#ECFDF5',
          'success-text': '#047857',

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