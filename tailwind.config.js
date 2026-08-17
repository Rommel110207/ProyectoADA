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
          // Paleta principal
          purple: '#5B2DBD',          // Morado principal / predeterminado
          'purple-light': '#7C4DFF',  // Morado interactivo / enfoque
          'purple-hover': '#46248E',  // Al pasar
          'purple-pressed': '#2A1560', // Presionado
          'purple-disabled': '#ECEAFD', // Deshabilitado
          turquoise: '#18AFA5',
          'turquoise-accessible': '#087A75',
          yellow: '#FFC857',
          night: '#202033',

          // Fondos y textos
          bg: '#F5F4FE',            // Fondo general
          'bg-secondary': '#ECEAFD', // Fondo secundario
          text: '#202033',          // Texto principal
          'text-secondary': '#6B667A', // Texto secundario

          // Estado: éxito (verde)
          success: '#237A45',
          'success-bg': '#E8F7EE',
          'success-text': '#176B3A',

          // Estado: error (rojo)
          error: '#C9363E',
          'error-bg': '#FDECEC',
          'error-text': '#9F1F2D',

          // Estado: aviso (amarillo)
          warning: '#FFC857',
          'warning-bg': '#FFF4D6',
          'warning-text': '#8A5A00',

          // Estado: información (turquesa accesible)
          info: '#087A75',
          'info-bg': '#E6F7F5',
          'info-text': '#075F5A',
        },
      },
    },
  },
  plugins: [],
}

