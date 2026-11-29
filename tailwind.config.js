/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        ground: 'var(--bg)',
        surface: 'var(--surface)',
        ink: 'var(--ink)',
        muted: 'var(--muted)',
        accent: 'var(--accent)',
        'accent-ink': 'var(--accent-ink)',
        frame: 'var(--frame)',
        sheet: 'var(--sheet)',
        line: 'var(--line)',
        subtle: 'var(--subtle)',
        control: 'var(--control)',
        positive: 'var(--positive)',
        negative: 'var(--negative)',
      },
      fontFamily: {
        sans: ['var(--font-public)'],
        display: ['Anton', 'Impact', 'sans-serif'],
        app: ['var(--font-app)'],
        mono: ['ui-monospace', 'monospace'],
      },
      maxWidth: {
        page: '1440px',
      },
    },
  },
  plugins: [],
}
