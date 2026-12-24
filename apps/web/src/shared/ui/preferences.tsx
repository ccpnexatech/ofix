import type { ReactNode } from 'react'
import { LOCALE_NAMES, LOCALES } from '@/design/text'
import { savePreference } from '../preferences/actions'
import { DEFAULT_THEME, MODES, THEME_IDS } from '../preferences/options'
import { readPreferences } from '../preferences/read'
import { readText } from '../text/server'
import { Icon } from './icon'

/** Language, color and appearance. Plain forms and a native popover, so it needs no JavaScript. */
export async function PreferencesMenu({ children }: { children?: ReactNode }) {
  const { t } = await readText()
  const { locale, theme, mode } = await readPreferences()
  const color = theme ?? DEFAULT_THEME

  return (
    <>
      <button
        type="button"
        popoverTarget="preferences"
        aria-label={t('nav.settings')}
        title={t('nav.settings')}
        className="grid size-11 place-items-center rounded-control text-muted transition-colors hover:bg-soft hover:text-ink active:bg-line"
      >
        <Icon name="settings" />
      </button>
      <div
        id="preferences"
        popover="auto"
        className="fixed inset-auto top-20 right-5 m-0 w-80 max-h-[calc(100dvh-6rem)] max-w-[calc(100%-2.5rem)] overflow-y-auto origin-top-right rounded-card border border-line bg-surface p-5 text-ink transition-[scale,opacity] duration-base lg:right-10 starting:open:scale-95 starting:open:opacity-0"
      >
        {children}
        <Group label={t('settings.language')}>
          {LOCALES.map((id) => (
            <Option key={id} name="locale" value={id} chosen={id === locale} lang={id}>
              {LOCALE_NAMES[id]}
            </Option>
          ))}
        </Group>
        <Group label={t('settings.mode')}>
          {MODES.map((id) => (
            <Option key={id} name="mode" value={id} chosen={id === mode}>
              {t(`mode.${id}`)}
            </Option>
          ))}
        </Group>
        <Group label={t('settings.theme')}>
          {THEME_IDS.map((id) => (
            <Option key={id} name="theme" value={id} chosen={id === color}>
              <span data-color={id} aria-hidden="true" className="size-4 rounded-full bg-action" />
              {t(`theme.${id}`)}
            </Option>
          ))}
        </Group>
        <p className="text-muted text-sm">{t('settings.hint')}</p>
      </div>
    </>
  )
}

function Group({ label, children }: { label: string; children: ReactNode }) {
  return (
    <form action={savePreference} className="mb-5">
      <fieldset className="flex flex-wrap gap-2">
        <legend className="mb-2 font-semibold text-sm">{label}</legend>
        {children}
      </fieldset>
    </form>
  )
}

interface OptionProps {
  name: string
  value: string
  chosen: boolean
  lang?: string
  children: ReactNode
}

function Option({ name, value, chosen, lang, children }: OptionProps) {
  return (
    <button
      type="submit"
      name={name}
      value={value}
      lang={lang}
      aria-pressed={chosen}
      className="inline-flex min-h-11 items-center gap-2 rounded-control border border-line px-3 text-sm transition-colors hover:bg-soft aria-pressed:border-action aria-pressed:bg-soft aria-pressed:font-semibold"
    >
      {children}
    </button>
  )
}
