/** @type {import('tailwindcss').Config} */
export default {
  // Scan all React files for Tailwind classes
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      // Custom color palette for the app
      colors: {
        // Primary accent color for starred items and highlights
        accent: {
          50: '#fef9ec',
          100: '#fdf0c8',
          200: '#fae08c',
          300: '#f7cb50',
          400: '#f4b829',
          500: '#ed9a10',
          600: '#d2750a',
          700: '#ae530c',
          800: '#8e4110',
          900: '#753610',
        }
      },
      // Touch-friendly minimum sizes
      minHeight: {
        'touch': '44px',
      },
      minWidth: {
        'touch': '44px',
      }
    },
  },
  plugins: [],
}
