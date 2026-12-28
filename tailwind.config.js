/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter', '-apple-system', 'BlinkMacSystemFont', '"Helvetica Neue"', 'Arial', 'sans-serif'],
      },
      colors: {
        brand: {
          black: '#000000',
          charcoal: '#1A1A1A',
          slate: '#525252',
          muted: '#767677',
          border: '#E5E5E5',
          borderDark: '#111111',
          surface: '#F5F5F5',
          surfaceAlt: '#ECEFF1',
          white: '#FFFFFF',
          success: '#166534',
          successBg: '#ECFDF5',
          danger: '#991B1B',
          dangerBg: '#FEF2F2',
          warning: '#92400E',
          warningBg: '#FFFBEB',
        },
      },
      borderRadius: {
        none: '0px',
        xs: '2px',
      },
      transitionTimingFunction: {
        editorial: 'cubic-bezier(0.22, 1, 0.36, 1)',
      },
    },
  },
  plugins: [],
};
