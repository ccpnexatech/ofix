import type { ReactNode } from 'react'

const MARK = /(\*\*[^*]+\*\*|`[^`]+`)/

function inline(line: string): ReactNode[] {
  return line.split(MARK).map((part, index) => {
    const key = `${index}-${part}`
    if (part.startsWith('**') && part.length > 4)
      return <strong key={key}>{part.slice(2, -2)}</strong>
    if (part.startsWith('`') && part.length > 2)
      return <strong key={key}>{part.slice(1, -1)}</strong>
    return part
  })
}

/** Paragraphs, lists and bold: all that Fia uses. It never becomes HTML, so nothing can be injected. */
export function RichText({ children }: { children: string }) {
  const blocks: { list: boolean; lines: string[] }[] = []
  for (const line of children.split('\n').map((each) => each.trim())) {
    if (!line) continue
    const list = /^([-*]|\d+\.)\s/.test(line)
    const last = blocks.at(-1)
    if (list && last?.list) last.lines.push(line)
    else blocks.push({ list, lines: [line] })
  }
  return (
    <div className="space-y-2">
      {blocks.map(({ list, lines }, index) => {
        const key = `${index}-${lines[0]}`
        if (!list) return <p key={key}>{inline(lines[0]?.replace(/^#+\s/, '') ?? '')}</p>
        return (
          <ul key={key} className="list-disc space-y-1 pl-5">
            {lines.map((line) => (
              <li key={line}>{inline(line.replace(/^([-*]|\d+\.)\s/, ''))}</li>
            ))}
          </ul>
        )
      })}
    </div>
  )
}
