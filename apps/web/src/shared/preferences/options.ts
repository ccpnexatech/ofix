import type { Theme } from '@/design/palette'
import themes from '@/design/themes.json'

export const MODES = ['system', 'light', 'dark'] as const
export type ModeChoice = (typeof MODES)[number]

export const THEME_IDS = Object.keys(themes) as Theme[]

/** The color of OFIX while the person has not chosen another. */
export const DEFAULT_THEME: Theme = 'indigo'

export const isMode = (value: unknown): value is ModeChoice => MODES.some((mode) => mode === value)
export const isTheme = (value: unknown): value is Theme => THEME_IDS.some((id) => id === value)
