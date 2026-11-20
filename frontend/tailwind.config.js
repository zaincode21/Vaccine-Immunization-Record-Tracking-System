/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        paper: 'var(--paper)',
        surface: 'var(--surface)',
        rail: 'var(--rail)',
        ink: {
          DEFAULT: 'var(--ink)',
          soft: 'var(--ink-2)',
        },
        muted: 'var(--muted)',
        faint: 'var(--faint)',
        line: {
          DEFAULT: 'var(--line)',
          soft: 'var(--line-2)',
        },
        pine: {
          DEFAULT: 'var(--pine)',
          deep: 'var(--pine-2)',
          tint: 'var(--pine-tint)',
        },
        alert: {
          DEFAULT: 'var(--alert)',
          tint: 'var(--alert-tint)',
        },
        ochre: 'var(--ochre)',
      },
      fontFamily: {
        sans: ['"Public Sans"', 'system-ui', 'sans-serif'],
        serif: ['Newsreader', 'Georgia', 'serif'],
        mono: ['"Roboto Mono"', 'ui-monospace', 'monospace'],
      },
      borderRadius: {
        DEFAULT: '6px',
      },
    },
  },
  plugins: [],
};
