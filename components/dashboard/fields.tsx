'use client'

import { useState } from 'react'
import { X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { cn } from '@/lib/utils'
import { useLanguage } from '@/lib/i18n'

export function Field({
  id,
  label,
  value,
  onChange,
  type = 'text',
  placeholder,
  className,
  multiline,
  rows = 4,
  hint,
}: {
  id: string
  label: string
  value: string
  onChange: (v: string) => void
  type?: string
  placeholder?: string
  className?: string
  multiline?: boolean
  rows?: number
  hint?: string
}) {
  const { t } = useLanguage()
  return (
    <div className={cn('space-y-1.5', className)}>
      <Label htmlFor={id}>{t(label)}</Label>
      {multiline ? (
        <Textarea id={id} value={value} rows={rows} placeholder={placeholder ? t(placeholder) : undefined} onChange={(e) => onChange(e.target.value)} className="leading-relaxed" />
      ) : (
        <Input id={id} type={type} value={value} placeholder={placeholder ? t(placeholder) : undefined} onChange={(e) => onChange(e.target.value)} className="h-10" />
      )}
      {hint && <p className="text-xs text-muted-foreground">{t(hint)}</p>}
    </div>
  )
}

export function TagInput({
  id,
  label,
  values,
  onChange,
  placeholder,
}: {
  id: string
  label: string
  values: string[]
  onChange: (v: string[]) => void
  placeholder?: string
}) {
  const { t } = useLanguage()
  const [draft, setDraft] = useState('')
  function add(raw: string) {
    const items = raw
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean)
      .filter((s) => !values.some((v) => v.toLowerCase() === s.toLowerCase()))
    if (items.length) onChange([...values, ...items])
    setDraft('')
  }
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{t(label)}</Label>
      <div className="flex min-h-10 flex-wrap items-center gap-1.5 rounded-lg border border-input bg-transparent p-1.5 focus-within:border-ring focus-within:ring-3 focus-within:ring-ring/50">
        {values.map((v) => (
          <span key={v} className="inline-flex items-center gap-1 rounded-md bg-secondary py-0.5 pr-1 pl-2 text-sm text-secondary-foreground">
            {v}
            <button
              type="button"
              onClick={() => onChange(values.filter((x) => x !== v))}
              aria-label={`${t('Retirer')} ${v}`}
              className="inline-flex size-7 shrink-0 items-center justify-center rounded-md transition-colors hover:bg-primary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X className="size-3" />
            </button>
          </span>
        ))}
        <input
          id={id}
          value={draft}
          placeholder={values.length ? '' : placeholder ? t(placeholder) : undefined}
          onChange={(e) => setDraft(e.target.value)}
          onBlur={() => draft && add(draft)}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing || e.keyCode === 229) return
            if (e.key === 'Enter' || e.key === ',') {
              e.preventDefault()
              add(draft)
            } else if (e.key === 'Backspace' && !draft && values.length) {
              onChange(values.slice(0, -1))
            }
          }}
          className="h-7 min-w-32 flex-1 bg-transparent px-1.5 text-sm outline-none"
        />
      </div>
      <p className="text-xs text-muted-foreground">{t('Appuyez sur Entrée ou virgule pour ajouter.')}</p>
    </div>
  )
}

export function SectionCard({ title, description, actions, children }: { title: string; description?: string; actions?: React.ReactNode; children: React.ReactNode }) {
  const { t } = useLanguage()
  return (
    <section className="rounded-2xl border bg-card p-5 sm:p-6">
      <div className="mb-5 flex flex-wrap items-start justify-between gap-3 sm:items-center">
        <div>
          <h2 className="text-lg font-semibold">{t(title)}</h2>
          {description && <p className="mt-0.5 text-sm text-muted-foreground">{t(description)}</p>}
        </div>
        {actions}
      </div>
      {children}
    </section>
  )
}
