import type { Config } from 'tailwindcss'

export default {
  content: ['./index.html', './src/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      colors: {
        kinetic: {
          orange: '#F15A24',
        },
      },
    },
  },
  plugins: [],
} satisfies Config
