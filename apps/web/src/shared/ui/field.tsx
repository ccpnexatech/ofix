import { type ComponentProps, type ReactNode, useId } from 'react'
import { Icon } from './icon'

export const CONTROL =
  'mt-1.5 block w-full rounded-control bg-page px-4 ring-1 ring-edge ring-inset transition-shadow hover:ring-ink aria-invalid:bg-danger-soft aria-invalid:ring-2 aria-invalid:ring-danger'

interface Labels {
  label: string
  /** Says what to write, when the label is not enough. */
  hint?: string | undefined
  error?: string | undefined
  /** Set on the few optional fields, so nobody wonders. */
  optional?: string | undefined
}

/** Label always visible, and the problem right under the field that has it. */
function Frame({
  id,
  label,
  hint,
  error,
  optional,
  children,
}: Labels & { id: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="font-medium">
        {label}
        {optional ? <span className="font-normal text-muted"> ({optional})</span> : null}
      </label>
      {hint ? (
        <p id={`${id}-hint`} className="text-muted text-sm">
          {hint}
        </p>
      ) : null}
      {children}
      {error ? (
        <p id={`${id}-error`} className="mt-2 flex items-start gap-2 text-danger text-sm">
          <Icon name="alert" className="size-5" />
          {error}
        </p>
      ) : null}
    </div>
  )
}

function described(id: string, { hint, error }: Labels) {
  const ids = [hint && `${id}-hint`, error && `${id}-error`].filter(Boolean).join(' ')
  return { id, 'aria-invalid': error ? true : undefined, 'aria-describedby': ids || undefined }
}

export function Field({
  label,
  hint,
  error,
  optional,
  className = '',
  ...input
}: Labels & ComponentProps<'input'>) {
  const id = useId()
  const labels = { label, hint, error, optional }
  return (
    <Frame id={id} {...labels}>
      <input {...described(id, labels)} className={`min-h-12 ${CONTROL} ${className}`} {...input} />
    </Frame>
  )
}

export function TextArea({
  label,
  hint,
  error,
  optional,
  ...input
}: Labels & ComponentProps<'textarea'>) {
  const id = useId()
  const labels = { label, hint, error, optional }
  return (
    <Frame id={id} {...labels}>
      <textarea rows={4} {...described(id, labels)} className={`py-3 ${CONTROL}`} {...input} />
    </Frame>
  )
}

export function Select({
  label,
  hint,
  error,
  optional,
  children,
  ...input
}: Labels & ComponentProps<'select'>) {
  const id = useId()
  const labels = { label, hint, error, optional }
  return (
    <Frame id={id} {...labels}>
      <select {...described(id, labels)} className={`min-h-12 ${CONTROL}`} {...input}>
        {children}
      </select>
    </Frame>
  )
}

interface Choice {
  value: string
  label: string
  hint?: string
}

/** For two to five options: all in sight, one touch. */
export function Choices({
  label,
  name,
  options,
  value,
  onChange,
}: {
  label: string
  name: string
  options: Choice[]
  value: string
  onChange: (value: string) => void
}) {
  return (
    <fieldset>
      <legend className="font-medium">{label}</legend>
      <div className="mt-1.5 flex flex-wrap gap-2">
        {options.map((option) => (
          <label
            key={option.value}
            className="flex min-h-12 cursor-pointer flex-col justify-center rounded-control border border-line bg-surface px-4 py-2 transition-colors hover:bg-soft has-checked:border-action has-checked:bg-soft has-focus-visible:outline-2 has-focus-visible:outline-action has-focus-visible:outline-offset-2"
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={option.value === value}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            <span className="font-semibold">{option.label}</span>
            {option.hint ? <span className="text-muted text-sm">{option.hint}</span> : null}
          </label>
        ))}
      </div>
    </fieldset>
  )
}
