/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        'golf-green': '#40AA54',
        'golf-pink': '#FF6B9D',
        'golf-yellow': '#FFD93D',
        'golf-blue': '#4A90E2',
        'golf-orange': '#FF8A65',
      },
    },
  },
  plugins: [],
}
