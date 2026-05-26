/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        background: '#000000',
        surface: '#13131a',
        secondary: '#1c1c28',
        border: '#2a2a3d',
        accent: '#7fff6e',
        danger: '#ff6b6b',
        info: '#6eb5ff',
        'text-primary': '#e8e8f0',
        'text-muted': '#6b6b80',
      },
      fontFamily: {
        syne: ['Syne', 'sans-serif'],
        mono: ['DM Mono', 'monospace'],
      },
    },
  },
  plugins: [],
}
