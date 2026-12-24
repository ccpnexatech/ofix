'use client'

import { type FormEvent, type KeyboardEvent, useEffect, useRef, useState } from 'react'
import { useText } from '@/shared/text/text-provider'
import { Dialog } from '@/shared/ui/dialog'
import { CONTROL } from '@/shared/ui/field'
import { Icon } from '@/shared/ui/icon'
import { ProblemNotice } from '@/shared/ui/notice'
import type { useFia } from '../model/use-fia'
import { RichText } from './rich-text'

const IDEAS = ['fia.idea.late', 'fia.idea.status', 'fia.idea.warranty'] as const

interface Props {
  fia: ReturnType<typeof useFia>
  onClose: () => void
}

export function FiaDialog({ fia: { turns, busy, problem, ask, stop }, onClose }: Props) {
  const { t } = useText()
  const [question, setQuestion] = useState('')
  const end = useRef<HTMLDivElement>(null)
  const waiting = busy && turns.at(-1)?.role === 'user'

  // biome-ignore lint/correctness/useExhaustiveDependencies: follows the answer while it grows
  useEffect(() => {
    // In braces: new browsers answer with a promise, and React would take it for a cleanup.
    end.current?.scrollIntoView({ block: 'end' })
  }, [turns, problem])

  function submit() {
    const text = question.trim()
    if (!text || busy) return
    setQuestion('')
    void ask(text)
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault()
    submit()
  }

  /** Enter sends and Shift + Enter breaks the line, as in every chat. */
  function handleKeyDown(event: KeyboardEvent) {
    if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return
    event.preventDefault()
    submit()
  }

  return (
    <Dialog place="side" title={t('fia.title')} hint={t('fia.hint')} onClose={onClose}>
      <div className="flex-1 space-y-5" aria-live="polite" aria-busy={busy}>
        {turns.length === 0 ? (
          <ul className="space-y-2">
            {IDEAS.map((idea) => (
              <li key={idea}>
                <button
                  type="button"
                  onClick={() => ask(t(idea))}
                  className="min-h-12 w-full rounded-control bg-soft px-4 py-3 text-left transition-colors hover:bg-line"
                >
                  {t(idea)}
                </button>
              </li>
            ))}
          </ul>
        ) : null}
        {turns.map(({ id, role, content }) =>
          role === 'user' ? (
            <p
              key={id}
              className="ml-auto w-fit max-w-[85%] whitespace-pre-line rounded-card bg-action px-4 py-3 text-on-action"
            >
              {content}
            </p>
          ) : (
            <RichText key={id}>{content}</RichText>
          ),
        )}
        {waiting ? <p className="text-muted">{t('fia.thinking')}</p> : null}
        {problem ? <ProblemNotice>{problem}</ProblemNotice> : null}
        <div ref={end} />
      </div>
      <form
        onSubmit={handleSubmit}
        className="sticky bottom-0 -mx-6 mt-6 -mb-6 flex items-end gap-2 bg-surface px-6 pt-2 pb-6 sm:-mx-8 sm:-mb-8 sm:px-8 sm:pb-8"
      >
        <textarea
          rows={1}
          value={question}
          aria-label={t('fia.ask')}
          placeholder={t('fia.ask')}
          onChange={(event) => setQuestion(event.target.value)}
          onKeyDown={handleKeyDown}
          maxLength={2000}
          className={`field-sizing-content max-h-40 min-h-12 flex-1 resize-none py-3 placeholder:text-muted ${CONTROL} mt-0`}
        />
        <button
          type={busy ? 'button' : 'submit'}
          onClick={busy ? stop : undefined}
          aria-label={t(busy ? 'fia.stop' : 'fia.send')}
          className="grid size-12 shrink-0 place-items-center rounded-control bg-action text-on-action transition-[scale,opacity] hover:opacity-90 active:scale-97"
        >
          <Icon name={busy ? 'close' : 'send'} />
        </button>
      </form>
    </Dialog>
  )
}
