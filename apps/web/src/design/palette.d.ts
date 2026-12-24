export type Rgb = [number, number, number]
export type Theme = 'blue' | 'violet' | 'indigo' | 'sky' | 'plum' | 'slate'
export type Mode = 'light' | 'dark'
export type Token =
  | 'page'
  | 'surface'
  | 'soft'
  | 'line'
  | 'edge'
  | 'ink'
  | 'muted'
  | 'action'
  | 'on-action'
  | 'quiet'
  | 'accent'
  | 'on-accent'
  | 'accent-soft'
  | 'accent-line'
  | 'danger'
  | 'danger-soft'
  | 'hero'
  | 'on-hero'
  | 'hero-soft'

interface MainColor {
  h: number
  s: number
  b: number
}

export const THEMES: Record<Theme, MainColor>
export const TOKENS: Token[]
export function goldenPalette(main: MainColor): Record<'primary' | 'accent' | 'light' | 'dark', Rgb>
export function tokensOf(main: MainColor): Record<Mode, Record<Token, Rgb>>
export function variables(theme: Theme, mode: Mode): Record<`--${Token}`, string>
