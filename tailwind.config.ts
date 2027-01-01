import type { Config } from 'tailwindcss';

export default {
  content: ['./src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        paper: '#f2f5f4',
        ink: '#14211f',
        muted: '#52615e',
        line: '#d5dedb',
        brand: { DEFAULT: '#0e5a52', dark: '#0a443e', soft: '#dfeeeb' },
      },
    },
  },
} satisfies Config;
