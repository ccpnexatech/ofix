/**
 * Golden palette: each theme is one main color in HSB, and the rest is calculated.
 *   accent  hue - 137.5 degrees, same saturation, brightness 95%. When that lands on green,
 *           which reads as "done", the same angle is taken to the other side
 *   light   same hue, saturation 61.8%, brightness 81%
 *   dark    same hue and saturation, brightness x 0.382
 * The same file serves the web and the app, so both show the same colors.
 */
const THEMES = require('./themes.json')

const WHITE = [255, 255, 255]
const BLACK = [0, 0, 0]
/** The only color outside the palette. Reserved for what went wrong. */
const DANGER = [186, 38, 42]

function fromHsb(hue, saturation, brightness) {
  const channel = (offset) => {
    const k = (offset + (((hue % 360) + 360) % 360) / 60) % 6
    return brightness * (1 - saturation * Math.max(0, Math.min(k, 4 - k, 1))) * 255
  }
  return [channel(5), channel(3), channel(1)]
}

const GOLDEN_ANGLE = 137.5

function accentHue(hue) {
  const before = (hue - GOLDEN_ANGLE + 360) % 360
  return before > 90 && before < 170 ? (hue + GOLDEN_ANGLE) % 360 : before
}

function goldenPalette({ h, s, b }) {
  return {
    primary: fromHsb(h, s, b),
    accent: fromHsb(accentHue(h), s, 0.95),
    light: fromHsb(h, 0.618, 0.81),
    dark: fromHsb(h, s, b * 0.382),
  }
}

const toLinear = (value) =>
  value <= 10.31 ? value / 255 / 12.92 : ((value / 255 + 0.055) / 1.055) ** 2.4
const fromLinear = (value) =>
  Math.min(1, Math.max(0, value <= 0.0031308 ? value * 12.92 : 1.055 * value ** (1 / 2.4) - 0.055))

function toOklab(color) {
  const [r, g, b] = color.map(toLinear)
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ]
}

function fromOklab([lightness, a, b]) {
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map((value) => Math.round(fromLinear(value) * 255))
}

/** Mixes the way the eye sees it: the steps look even and never muddy. */
function mix(color, percent, other) {
  const [one, two] = [toOklab(color), toOklab(other)]
  return fromOklab(
    one.map((value, index) => (value * percent + two[index] * (100 - percent)) / 100),
  )
}

/** Every color a component can use, in both modes, as [red, green, blue]. */
function tokensOf(main) {
  const { primary, accent, light, dark } = goldenPalette(main)
  const deep = mix(dark, 62, BLACK)
  return {
    light: {
      page: mix(light, 5, WHITE),
      surface: mix(light, 1, WHITE),
      soft: mix(light, 13, WHITE),
      line: mix(light, 22, WHITE),
      edge: mix(dark, 56, WHITE),
      ink: mix(dark, 100, WHITE),
      muted: mix(dark, 74, WHITE),
      action: mix(primary, 100, WHITE),
      'on-action': WHITE,
      quiet: mix(primary, 80, WHITE),
      accent: mix(accent, 100, WHITE),
      'on-accent': deep,
      'accent-soft': mix(accent, 26, WHITE),
      'accent-line': mix(accent, 48, dark),
      danger: DANGER,
      'danger-soft': mix(DANGER, 8, WHITE),
      hero: mix(primary, 100, WHITE),
      'on-hero': WHITE,
      'hero-soft': mix(primary, 84, BLACK),
    },
    dark: {
      page: deep,
      surface: mix(light, 8, deep),
      soft: mix(light, 17, deep),
      line: mix(light, 26, deep),
      edge: mix(WHITE, 52, deep),
      ink: mix(light, 8, WHITE),
      muted: mix(WHITE, 72, deep),
      action: mix(light, 72, WHITE),
      'on-action': deep,
      quiet: mix(light, 92, WHITE),
      accent: mix(accent, 88, WHITE),
      'on-accent': deep,
      'accent-soft': mix(accent, 20, deep),
      'accent-line': mix(accent, 100, WHITE),
      danger: mix(DANGER, 52, WHITE),
      'danger-soft': mix(DANGER, 30, deep),
      hero: mix(primary, 52, deep),
      'on-hero': WHITE,
      'hero-soft': mix(primary, 30, deep),
    },
  }
}

/** The tokens as CSS variables: "--action": "72 101 189". */
function variables(theme, mode) {
  const tokens = tokensOf(THEMES[theme])[mode]
  return Object.fromEntries(
    Object.entries(tokens).map(([name, color]) => [`--${name}`, color.join(' ')]),
  )
}

const TOKENS = Object.keys(tokensOf(THEMES.blue).light)

module.exports = { THEMES, TOKENS, goldenPalette, tokensOf, variables }
