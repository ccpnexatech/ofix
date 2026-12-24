import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it } from 'vitest'
import { goldenPalette, type Mode, type Rgb, THEMES, type Token, tokensOf } from '@/design/palette'

function luminance(color: Rgb): number {
  const [r, g, b] = color.map((value) => {
    const channel = value / 255
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4
  }) as Rgb
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

function contrast(one: Rgb, other: Rgb): number {
  const [dim, bright] = [luminance(one), luminance(other)].sort((a, b) => a - b) as [number, number]
  return (bright + 0.05) / (dim + 0.05)
}

// Half a step of tolerance: 178.5 may be written as b2 or b3.
it.each([
  ['primary', [0, 59, 178]],
  ['accent', [151, 242, 0]],
  ['light', [79, 121, 207]],
  ['dark', [0, 23, 68]],
] as const)('matches the reference example for %s', (name, expected) => {
  goldenPalette({ h: 220, s: 1, b: 0.7 })[name].forEach((value, channel) => {
    expect(Math.abs(value - (expected[channel] ?? 0))).toBeLessThan(0.51)
  })
})

const TEXT: [Token, Token][] = [
  ['ink', 'page'],
  ['ink', 'soft'],
  ['ink', 'accent-soft'],
  ['muted', 'page'],
  ['muted', 'soft'],
  ['on-action', 'action'],
  ['action', 'surface'],
  ['on-accent', 'accent'],
  ['danger', 'surface'],
  ['danger', 'danger-soft'],
  ['on-hero', 'hero'],
  ['on-hero', 'hero-soft'],
]
const SHAPES: [Token, Token][] = [
  ['quiet', 'page'],
  ['edge', 'page'],
  ['edge', 'surface'],
  ['accent-line', 'page'],
]
const cases = Object.entries(THEMES).flatMap(([name, main]) =>
  (['light', 'dark'] as Mode[]).map((mode) => [name, mode, tokensOf(main)[mode]] as const),
)

describe.each(cases)('%s %s', (_name, _mode, tokens) => {
  it.each(TEXT)('keeps %s readable on %s', (text, background) => {
    expect(contrast(tokens[text], tokens[background])).toBeGreaterThanOrEqual(4.5)
  })

  it.each(SHAPES)('keeps %s visible on %s', (shape, background) => {
    expect(contrast(tokens[shape], tokens[background])).toBeGreaterThanOrEqual(3)
  })
})

/** The rules of the design system that a person forgets first. */
describe('design rules', () => {
  const files = readdirSync('src', { recursive: true, encoding: 'utf8' })
    .filter(
      (file) =>
        /\.(tsx?|css)$/.test(file) && !file.includes('.test.') && !file.startsWith('design'),
    )
    .map((file) => [file, readFileSync(join('src', file), 'utf8')] as const)
  const find = (pattern: RegExp, only = /./) =>
    files.flatMap(([file, code]) =>
      only.test(file) ? (code.match(pattern) ?? []).map((found) => `${file}: ${found.trim()}`) : [],
    )

  it('takes every color from the tokens', () => {
    expect(find(/#[0-9a-f]{3,8}\b|\b(?:rgba?|hsla?|hwb|oklab|oklch)\((?!var)/gi)).toEqual([])
  })

  it('animates only what does not move the layout', () => {
    expect(
      find(
        /transition-all|transition-\[[^\]]*\b(?:width|height|top|left|margin|padding)\b[^\]]*\]/g,
      ),
    ).toEqual([])
  })

  it('keeps the sentences in the language files', () => {
    expect(find(/^\s+[A-ZÀ-Ú][a-zà-ú]+(?: [a-zà-ú,.]+)*\s*$/gm, /\.tsx$/)).toEqual([])
    expect(find(/(?:aria-label|title|placeholder|label)="[^"]+"/g, /\.tsx$/)).toEqual([])
  })
})
