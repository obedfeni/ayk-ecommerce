/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        'ayk-primary': '#d97706',
        'ayk-primary-dark': '#b45309',
        'ayk-primary-light': '#fef3c7',
        'ayk-accent': '#f59e0b',
        'ayk-danger': '#dc2626',
        'ayk-success': '#16a34a',
        'ayk-bg': '#fffbf5',
        'ayk-surface': '#fff8ee',
        'ayk-border': '#fde68a',
        'ayk-text': '#1c1917',
        'ayk-text-soft': '#57534e',
        'ayk-text-muted': '#a8a29e',
      },
      fontFamily: {
        serif: ['Cormorant Garamond', 'Georgia', 'serif'],
        sans: ['Inter', 'system-ui', 'sans-serif'],
      },
      borderRadius: { '2xl': '1rem', '3xl': '1.5rem', '4xl': '2rem' },
    },
  },
  plugins: [],
};
