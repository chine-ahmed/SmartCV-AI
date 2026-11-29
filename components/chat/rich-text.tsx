import { Fragment } from 'react'

function inline(text: string) {
  return text.split(/(\*\*[^*]+\*\*|_[^_]+_)/g).map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) return <strong key={i}>{part.slice(2, -2)}</strong>
    if (part.startsWith('_') && part.endsWith('_') && part.length > 2)
      return (
        <em key={i} className="opacity-70">
          {part.slice(1, -1)}
        </em>
      )
    return <Fragment key={i}>{part}</Fragment>
  })
}

export function RichText({ text }: { text: string }) {
  const blocks = text.split(/\n{2,}/)
  return (
    <div className="space-y-2">
      {blocks.map((block, bi) => {
        const lines = block.split('\n')
        const bullets = lines.filter((l) => /^\s*[-*]\s+/.test(l))
        if (bullets.length && bullets.length === lines.length) {
          return (
            <ul key={bi} className="list-disc space-y-1 pl-4">
              {lines.map((l, li) => (
                <li key={li}>{inline(l.replace(/^\s*[-*]\s+/, ''))}</li>
              ))}
            </ul>
          )
        }
        if (bullets.length) {
          const head = lines.filter((l) => !/^\s*[-*]\s+/.test(l))
          return (
            <div key={bi} className="space-y-1">
              {head.map((h, hi) => (
                <p key={hi}>{inline(h)}</p>
              ))}
              <ul className="list-disc space-y-1 pl-4">
                {bullets.map((l, li) => (
                  <li key={li}>{inline(l.replace(/^\s*[-*]\s+/, ''))}</li>
                ))}
              </ul>
            </div>
          )
        }
        return <p key={bi}>{inline(lines.join(' '))}</p>
      })}
    </div>
  )
}
