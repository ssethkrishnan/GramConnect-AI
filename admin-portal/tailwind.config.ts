import type { Config } from 'tailwindcss';

const config: Config = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      colors: {
        brand: {
          50: '#f0f9f4',
          100: '#dcf1e3',
          500: '#1f8a4c',
          600: '#186e3c',
          700: '#14572f',
        },
      },
    },
  },
  plugins: [],
};

export default config;
