'use client'

import { createContext, type ReactNode, useContext, useMemo } from 'react'
import { createText, type Locale, type Messages, type Text } from '@/design/text'

const TextContext = createContext<Text | null>(null)

interface Props {
  locale: Locale
  messages: Messages
  children: ReactNode
}

export function TextProvider({ locale, messages, children }: Props) {
  const text = useMemo(() => createText(locale, messages), [locale, messages])
  return <TextContext value={text}>{children}</TextContext>
}

export function useText(): Text {
  const text = useContext(TextContext)
  if (!text) throw new Error('useText needs a TextProvider above it.')
  return text
}
