/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        // Warm, earthy palette for home goods
        primary: {
          50: '#faf6f3',
          100: '#f5ebe3',
          200: '#e8d4c4',
          300: '#d9b89e',
          400: '#c69777',
          500: '#b87d5a',
          600: '#a5684a',
          700: '#89533e',
          800: '#714537',
          900: '#5e3a30',
          950: '#321d18',
        },
        secondary: {
          50: '#f6f7f6',
          100: '#e3e5e2',
          200: '#c6cbc5',
          300: '#a2aaa0',
          400: '#7d877a',
          500: '#636c60',
          600: '#4e564c',
          700: '#41463f',
          800: '#363a35',
          900: '#2f322e',
          950: '#181a17',
        },
        accent: {
          50: '#fdf8ed',
          100: '#f9ebcc',
          200: '#f3d694',
          300: '#ecbc5c',
          400: '#e7a535',
          500: '#de881d',
          600: '#c46616',
          700: '#a34816',
          800: '#853918',
          900: '#6e3017',
          950: '#3f1708',
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        display: ['Playfair Display', 'Georgia', 'serif'],
      },
      spacing: {
        '18': '4.5rem',
        '88': '22rem',
        '112': '28rem',
        '128': '32rem',
      },
    },
  },
  plugins: [],
}
