/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ['./src/**/*.{js,ts,jsx,tsx,mdx}'],
  theme: {
    extend: {
      fontFamily: {
        mono: ['JetBrains Mono', 'Fira Code', 'monospace'],
        sans: ['DM Sans', 'system-ui', 'sans-serif'],
      },
      colors: {
        vault: {
          bg: '#0d0f14',
          surface: '#141720',
          border: '#1e2330',
          accent: '#6366f1',
          'accent-dim': '#4f52c4',
          muted: '#3d4460',
          text: '#e2e8f0',
          'text-dim': '#8892b0',
        },
      },
    },
  },
  plugins: [],
};
