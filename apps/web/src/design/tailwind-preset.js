/** What the web and the app share in Tailwind: colors, type, corners and motion. */
const { TOKENS } = require('./palette')

const colors = Object.fromEntries(
  TOKENS.map((name) => [name, `rgb(var(--${name}) / <alpha-value>)`]),
)

module.exports = {
  theme: {
    // Only the tokens. A color outside this list is a class that does not exist.
    colors: { transparent: 'transparent', current: 'currentColor', ...colors },
    // Each size is 1.25 times the previous one. The larger the text, the tighter the lines.
    fontSize: {
      xs: ['0.75rem', '1.125rem'],
      sm: ['0.875rem', '1.3125rem'],
      base: ['1rem', '1.5rem'],
      lg: ['1.25rem', '1.5625rem'],
      xl: ['1.5625rem', '1.9375rem'],
      '2xl': ['1.9375rem', '2.125rem'],
      '3xl': ['2.4375rem', '2.4375rem'],
    },
    extend: {
      borderRadius: { chip: '0.5rem', control: '0.625rem', group: '0.875rem', card: '1.25rem' },
      transitionDuration: { fast: '120ms', base: '180ms', slow: '240ms' },
      transitionTimingFunction: { out: 'cubic-bezier(0.16, 1, 0.3, 1)' },
    },
  },
}
