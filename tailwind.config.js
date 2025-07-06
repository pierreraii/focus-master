/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        // Core Colors
        'off-black': '#091717',
        'paper-white': '#FBFAF4',
        'true-turquoise': '#20808D',
        'true-turquoise-alt': '#218090',
        
        // Extended Accents
        'dark-teal': '#13343B',
        'medium-teal': '#2E565D',
        'bright-cyan': '#20B8CD',
        'light-teal': '#BADFDE',
        'cream-white': '#FCFAF6',
        'light-beige': '#E5E3D4',
        'peach': '#FFD2A6',
        'rust': '#A94B30',
        'burgundy': '#954456',
        
        // Semantic aliases
        primary: '#20808D',
        secondary: '#2E565D',
        success: '#20B8CD',
        warning: '#FFD2A6',
        error: '#A94B30',
        info: '#20808D',
      },
      fontFamily: {
        'mono': ['BerkeleyMono'],
        'sans': ['FKGrotesk'],
        'serif': ['InstrumentSerif-Regular'],
      },
    },
  },
  plugins: [],
}