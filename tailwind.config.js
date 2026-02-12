/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './src/**/*.{js,ts,jsx,tsx}',
  ],
  theme: {
    extend: {
      colors: {
        primaryGreen: '#16a34a',
        primaryYellow: '#eab308',
        primaryRed: '#dc2626',
        backgroundLight: '#f8fafc',
        textDark: '#0f172a',
      },
    },
  },
  plugins: [],
};