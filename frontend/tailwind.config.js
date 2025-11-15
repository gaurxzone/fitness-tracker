/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: '#008A8D',
          dark: '#006B6E',
          light: '#00A9AC',
        },
        heading: '#0B0B0B',
        subheading: '#636363',
        background: '#FFFFFF',
      },
    },
  },
  plugins: [],
}

