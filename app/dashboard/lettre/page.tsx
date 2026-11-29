'use client'

import { useState } from 'react'
import { Copy, Download, Loader2, Save, Sparkles, Trash2 } from 'lucide-react'
import { toast } from 'sonner'
import { PageHeader } from '@/components/dashboard/shell'
import { Field, SectionCard } from '@/components/dashboard/fields'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { generateLetterAI } from '@/lib/ai/client'
import type { LetterTone } from '@/lib/ai/letter'
import { uid } from '@/lib/base-path'
import { updateLetters, useAuth } from '@/lib/store'
import { cn } from '@/lib/utils'
import { useLanguage } from '@/lib/i18n'

const TONES: { id: LetterTone; label: string }[] = [
  { id: 'formel', label: 'Formel' },
  { id: 'enthousiaste', label: 'Enthousiaste' },
  { id: 'concis', label: 'Concis' },
]

function downloadTxt(name: string, content: string) {
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' })
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  a.click()
  URL.revokeObjectURL(a.href)
}

export default function LettrePage() {
  const { user } = useAuth()
  const { t, locale } = useLanguage()
  const [entreprise, setEntreprise] = useState('')
  const [poste, setPoste] = useState('')
  const [destinataire, setDestinataire] = useState('')
  const [offre, setOffre] = useState('')
  const [ton, setTon] = useState<LetterTone>('formel')
  const [content, setContent] = useState('')
  const [loading, setLoading] = useState(false)
  if (!user) return null

  return (
    <>
      <PageHeader title="Lettre de motivation" description="Générée à partir de votre CV et de l'offre visée. Modifiez-la librement avant de l'envoyer." />

      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        <SectionCard title="Paramètres">
          <div className="space-y-4">
            <Field id="l-entreprise" label="Entreprise" value={entreprise} onChange={setEntreprise} />
            <Field id="l-poste" label="Poste visé" value={poste} onChange={setPoste} />
            <Field id="l-dest" label="Destinataire (facultatif)" value={destinataire} onChange={setDestinataire} placeholder="Ex. Mme Trabelsi" />
            <Field id="l-offre" label="Extrait de l'offre (facultatif)" value={offre} onChange={setOffre} multiline rows={5} />
            <fieldset>
              <legend className="mb-2 text-sm font-medium">{t('Ton')}</legend>
              <div className="grid grid-cols-3 gap-1 rounded-lg bg-muted p-1">
                {TONES.map((toneOption) => (
                  <button key={toneOption.id} onClick={() => setTon(toneOption.id)} aria-pressed={ton === toneOption.id} className={cn('rounded-md py-1.5 text-sm font-medium', ton === toneOption.id ? 'bg-card shadow-sm' : 'text-muted-foreground')}>
                    {t(toneOption.label)}
                  </button>
                ))}
              </div>
            </fieldset>
            <Button
              size="lg"
              className="w-full"
              disabled={loading || (!entreprise.trim() && !poste.trim())}
              onClick={async () => {
                setLoading(true)
                try {
                  setContent(await generateLetterAI({ entreprise, poste, destinataire, offre, ton }))
                  toast.success(t('Lettre générée avec Gemini'))
                } catch (err) {
                  toast.error(err instanceof Error ? t(err.message) : t('Génération impossible.'))
                } finally {
                  setLoading(false)
                }
              }}
            >
              {loading ? <Loader2 className="animate-spin" data-icon="inline-start" /> : <Sparkles data-icon="inline-start" />}
                  {t(loading ? 'Génération...' : 'Générer la lettre')}
            </Button>
          </div>
        </SectionCard>

        <div className="space-y-6">
          <SectionCard
            title="Aperçu"
            actions={
              content && (
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" size="sm" onClick={() => navigator.clipboard.writeText(content).then(() => toast.success(t('Copiée')))}>
                    <Copy data-icon="inline-start" />
                    {t('Copier')}
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => downloadTxt(`Lettre-${entreprise || 'motivation'}.txt`, content)}>
                    <Download data-icon="inline-start" />
                    .txt
                  </Button>
                  <Button
                    size="sm"
                    onClick={() => {
                      updateLetters((l) => [{ id: uid(), entreprise: entreprise || 'Sans entreprise', poste, contenu: content, date: new Date().toISOString() }, ...l])
                      toast.success(t('Lettre enregistrée'))
                    }}
                  >
                    <Save data-icon="inline-start" />
                    {t('Enregistrer')}
                  </Button>
                </div>
              )
            }
          >
            {content ? (
              <Textarea aria-label={t('Contenu de la lettre')} value={content} onChange={(e) => setContent(e.target.value)} rows={22} className="font-serif text-[15px] leading-relaxed" />
            ) : (
              <p className="rounded-xl border border-dashed p-10 text-center text-sm text-muted-foreground">{t('Renseignez l’entreprise et le poste, puis cliquez sur « Générer la lettre ».')}</p>
            )}
          </SectionCard>

          {user.letters.length > 0 && (
            <SectionCard title="Lettres enregistrées">
              <ul className="divide-y">
                {user.letters.map((l) => (
                  <li key={l.id} className="flex items-center justify-between gap-3 py-3">
                    <button className="min-w-0 text-left" onClick={() => { setContent(l.contenu); setEntreprise(l.entreprise); setPoste(l.poste) }}>
                      <p className="truncate font-medium hover:text-primary">{l.entreprise}</p>
                      <p className="truncate text-sm text-muted-foreground">
                        {l.poste} · {new Date(l.date).toLocaleDateString(locale === 'en' ? 'en-US' : 'fr-FR')}
                      </p>
                    </button>
                    <Button variant="ghost" size="icon-sm" aria-label={t('Supprimer la lettre')} onClick={() => updateLetters((ls) => ls.filter((x) => x.id !== l.id))}>
                      <Trash2 />
                    </Button>
                  </li>
                ))}
              </ul>
            </SectionCard>
          )}
        </div>
      </div>
    </>
  )
}
