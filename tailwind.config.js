/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        forest: { 50: '#eef3ef', 100: '#d6e3d9', 200: '#aac6b1', 500: '#2f6a47', 700: '#1c4a30', 800: '#14382a', 900: '#0d2a1e', 950: '#081c13' },
        cream: { 50: '#fdfaf3', 100: '#f8f2e4', 200: '#efe5cc', 300: '#e2d3ac' },
        clay: { 500: '#b8723c', 600: '#9c5c2c' },
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      letterSpacing: { wider2: '0.18em' },
    },
  },
  plugins: [],
};
