const plugin = require('tailwindcss/plugin')
const { THEMES, variables } = require('./src/design/palette')

/** Every theme in both modes. The attributes go on <html>, or on any element to preview one. */
const themes = plugin(({ addBase }) => {
  for (const theme of Object.keys(THEMES)) {
    const here = `[data-color="${theme}"]`
    const inside = (mode) => `[data-mode="${mode}"]${here}, [data-mode="${mode}"] ${here}`
    addBase({ [here]: variables(theme, 'light'), [inside('dark')]: variables(theme, 'dark') })
    addBase({
      '@media (prefers-color-scheme: dark)': { [inside('system')]: variables(theme, 'dark') },
    })
  }
})

/** @type {import('tailwindcss').Config} */
module.exports = { presets: [require('./src/design/tailwind-preset')], plugins: [themes] }
