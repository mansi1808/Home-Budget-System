/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        jakarta: ['"Plus Jakarta Sans"', 'Inter', 'ui-sans-serif', 'system-ui', 'sans-serif'],
      },
      colors: {
        brand: {
          50: '#eef9ff',
          100: '#d8f0ff',
          200: '#b9e5ff',
          300: '#8fd7ff',
          400: '#60c4ff',
          500: '#33adff',
          600: '#1d8fe5',
          700: '#1670b3',
          800: '#145b8f',
          900: '#124d78',
        },
      },
      boxShadow: {
        glass: '0 10px 30px rgba(2, 6, 23, 0.15)',
      },
      backgroundImage: {
        'mesh': 'radial-gradient(1200px 600px at 0% 0%, rgba(51, 173, 255, 0.20) 0%, rgba(51, 173, 255, 0) 60%), radial-gradient(800px 400px at 100% 0%, rgba(99, 102, 241, 0.18) 0%, rgba(99, 102, 241, 0) 60%), radial-gradient(1000px 500px at 50% 100%, rgba(16, 185, 129, 0.16) 0%, rgba(16, 185, 129, 0) 60%)',
      },
    },
  },
  plugins: [],
};
