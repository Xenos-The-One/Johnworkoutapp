/** @type {import('tailwindcss').Config} */
export default {
  content: [
    "./index.html",
    "./src/**/*.{js,ts,jsx,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        charcoal: {
          900: '#0f0f0f',
          800: '#161616',
          700: '#1e1e1e',
          600: '#262626',
          500: '#2e2e2e',
        },
        // Accent is driven by CSS custom properties so theme switching
        // (dark / light / ocean / forest / sunset / rose) can swap a single
        // variable instead of overriding every utility class. The `<alpha-value>`
        // placeholder lets Tailwind's opacity modifiers (`bg-amber/20` etc)
        // keep working.
        amber: {
          DEFAULT: 'rgb(var(--accent-rgb) / <alpha-value>)',
          light: 'rgb(var(--accent-light-rgb) / <alpha-value>)',
          dark: 'rgb(var(--accent-dark-rgb) / <alpha-value>)',
          glow: 'rgba(var(--accent-rgb), 0.15)',
        }
      },
      fontFamily: {
        heading: ['Fraunces', 'serif'],
        body: ['DM Sans', 'sans-serif'],
      },
    },
  },
  plugins: [],
}
