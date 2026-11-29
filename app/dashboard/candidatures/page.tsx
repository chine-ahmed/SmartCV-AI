'use client'

import { useState } from 'react'
import { ExternalLink, Plus, Trash2, X } from 'lucide-react'
import { PageHeader } from '@/components/dashboard/shell'
import { Field } from '@/components/dashboard/fields'
import { Button } from '@/components/ui/button'
import { uid } from '@/lib/base-path'
import { updateApplications, useAuth } from '@/lib/store'
import type { Application, ApplicationStatus } from '@/lib/types'
import { cn } from '@/lib/utils'
import { useLanguage } from '@/lib/i18n'

const COLUMNS: { id: ApplicationStatus; label: string; dot: string }[] = [
  { id: 'a_postuler', label: 'À postuler', dot: 'bg-muted-foreground' },
  { id: 'postule', label: 'Postulé', dot: 'bg-primary' },
  { id: 'entretien', label: 'Entretien', dot: 'bg-[oklch(0.72_0.15_60)]' },
  { id: 'offre', label: 'Offre', dot: 'bg-accent' },
  { id: 'refuse', label: 'Refusé', dot: 'bg-destructive' },
]

const blank = (): Application => ({ id: uid(), entreprise: '', poste: '', lien: '', lieu: '', statut: 'a_postuler', date: new Date().toISOString().slice(0, 10), notes: '' })

export default function CandidaturesPage() {
  const { user } = useAuth()
  const { t, locale } = useLanguage()
  const [editing, setEditing] = useState<Application | null>(null)
  const [over, setOver] = useState<ApplicationStatus | null>(null)
  if (!user) return null
  const apps = user.applications

  const move = (id: string, statut: ApplicationStatus) => updateApplications((a) => a.map((x) => (x.id === id ? { ...x, statut } : x)))

  return (
    <>
      <PageHeader
        title="Suivi des candidatures"
        description="Glissez-déposez les cartes entre les colonnes pour mettre à jour leur statut."
        actions={
          <Button size="lg" onClick={() => setEditing(blank())}>
            <Plus data-icon="inline-start" />
            {t('Nouvelle candidature')}
          </Button>
        }
      />

      <div className="-mx-4 overflow-x-auto px-4 pb-4 sm:-mx-8 sm:px-8">
        <div className="grid min-w-[1000px] grid-cols-5 gap-4">
          {COLUMNS.map((col) => {
            const items = apps.filter((a) => a.statut === col.id)
            return (
              <section
                key={col.id}
                aria-label={t(col.label)}
                onDragOver={(e) => {
                  e.preventDefault()
                  setOver(col.id)
                }}
                onDragLeave={() => setOver(null)}
                onDrop={(e) => {
                  move(e.dataTransfer.getData('text/plain'), col.id)
                  setOver(null)
                }}
                className={cn('min-h-80 rounded-2xl bg-muted/60 p-3 transition-colors', over === col.id && 'bg-secondary ring-2 ring-primary/30')}
              >
                <h2 className="mb-3 flex items-center gap-2 px-1 text-sm font-semibold">
                  <span className={cn('size-2 rounded-full', col.dot)} />
                  {t(col.label)}
                  <span className="ml-auto text-xs text-muted-foreground">{items.length}</span>
                </h2>
                <ul className="space-y-2">
                  {items.map((a) => (
                    <li
                      key={a.id}
                      draggable
                      onDragStart={(e) => e.dataTransfer.setData('text/plain', a.id)}
                      className="cursor-grab rounded-xl border bg-card p-3 shadow-sm active:cursor-grabbing"
                    >
                      <button type="button" className="w-full rounded-md text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring" onClick={() => setEditing(a)}>
                        <p className="text-sm font-semibold">{a.poste || t('Sans titre')}</p>
                        <p className="text-xs text-muted-foreground">{a.entreprise}</p>
                      </button>
                      <div className="mt-2 flex items-center justify-between gap-2">
                        <span className="text-[11px] text-muted-foreground">{a.date && new Date(a.date).toLocaleDateString(locale === 'en' ? 'en-US' : 'fr-FR')}</span>
                        {typeof a.match === 'number' && <span className="rounded-full bg-secondary px-2 py-0.5 text-[11px] font-semibold text-secondary-foreground">{a.match} %</span>}
                      </div>
                      <label className="sr-only" htmlFor={`st-${a.id}`}>
                        {t('Statut')}
                      </label>
                      <select id={`st-${a.id}`} value={a.statut} onChange={(e) => move(a.id, e.target.value as ApplicationStatus)} className="mt-2 w-full rounded-md border bg-background px-1.5 py-1 text-xs">
                        {COLUMNS.map((c) => (
                          <option key={c.id} value={c.id}>
                            {t(c.label)}
                          </option>
                        ))}
                      </select>
                    </li>
                  ))}
                </ul>
              </section>
            )
          })}
        </div>
      </div>

      {editing && <EditDialog app={editing} isNew={!apps.some((a) => a.id === editing.id)} onClose={() => setEditing(null)} />}
    </>
  )
}

function EditDialog({ app, isNew, onClose }: { app: Application; isNew: boolean; onClose: () => void }) {
  const { t } = useLanguage()
  const [d, setD] = useState(app)
  const set = (k: keyof Application) => (v: string) => setD((x) => ({ ...x, [k]: v }))
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center p-4 sm:items-center" role="dialog" aria-modal="true" aria-labelledby="dlg-title">
      <button type="button" className="absolute inset-0 bg-foreground/40" aria-label={t('Fermer')} onClick={onClose} />
      <form
        className="relative w-full max-w-lg space-y-4 rounded-2xl bg-card p-6 shadow-2xl"
        onSubmit={(e) => {
          e.preventDefault()
          updateApplications((a) => (isNew ? [d, ...a] : a.map((x) => (x.id === d.id ? d : x))))
          onClose()
        }}
      >
        <div className="flex items-center justify-between">
          <h2 id="dlg-title" className="text-lg font-semibold">
            {t(isNew ? 'Nouvelle candidature' : 'Modifier la candidature')}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t('Fermer')}
            className="inline-flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="size-5" />
          </button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="a-poste" label="Poste" value={d.poste} onChange={set('poste')} />
          <Field id="a-ent" label="Entreprise" value={d.entreprise} onChange={set('entreprise')} />
          <Field id="a-lieu" label="Lieu" value={d.lieu} onChange={set('lieu')} />
          <Field id="a-date" label="Date" type="date" value={d.date} onChange={set('date')} />
          <Field id="a-lien" label="Lien de l'offre" value={d.lien} onChange={set('lien')} className="sm:col-span-2" />
          <Field id="a-notes" label="Notes" value={d.notes} onChange={set('notes')} multiline rows={3} className="sm:col-span-2" />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2 pt-2">
          <div className="flex gap-2">
            {!isNew && (
              <Button
                type="button"
                variant="ghost"
                className="text-destructive hover:text-destructive"
                onClick={() => {
                  updateApplications((a) => a.filter((x) => x.id !== d.id))
                  onClose()
                }}
              >
                <Trash2 data-icon="inline-start" />
                        {t('Supprimer')}
              </Button>
            )}
            {d.lien && (
              <a href={d.lien.startsWith('http') ? d.lien : `https://${d.lien}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 px-2 text-sm text-primary hover:underline">
                {t('Ouvrir')} <ExternalLink className="size-3.5" />
              </a>
            )}
          </div>
          <Button type="submit">{t('Enregistrer')}</Button>
        </div>
      </form>
    </div>
  )
}
