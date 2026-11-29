'use client'

import { useState } from 'react'
import { CheckCircle2, Copy, KanbanSquare, Lightbulb, Sparkles, XCircle } from 'lucide-react'
import { toast } from 'sonner'
import { PageHeader } from '@/components/dashboard/shell'
import { Field, SectionCard } from '@/components/dashboard/fields'
import { ScoreRing } from '@/components/dashboard/score-ring'
import { Button } from '@/components/ui/button'
import { matchJobAI } from '@/lib/ai/client'
import type { MatchResult } from '@/lib/ai/match'
import { uid } from '@/lib/base-path'
import { updateApplications, updateCV, useAuth } from '@/lib/store'
import { useLanguage } from '@/lib/i18n'

const SAMPLE = `Développeur Front-End React (H/F) — Tunis
Nous recherchons un développeur front-end passionné pour rejoindre notre équipe produit.
Missions : développer des interfaces avec React et TypeScript, intégrer des API REST, écrire des tests, participer aux revues de code en méthode Agile/Scrum.
Profil : Bac+3 en informatique, 1 an d'expérience minimum, maîtrise de Git, Tailwind CSS appréciée, bon niveau d'anglais, esprit d'équipe et autonomie.`

function Chips({ items, tone }: { items: string[]; tone: 'ok' | 'miss' }) {
  const { t } = useLanguage()
  if (!items.length) return <p className="text-sm text-muted-foreground">{t('Aucun.')}</p>
  return (
    <div className="flex flex-wrap gap-1.5">
      {items.map((s) => (
        <span
          key={s}
          className={tone === 'ok' ? 'inline-flex items-center gap-1 rounded-md bg-accent/20 px-2 py-0.5 text-sm text-foreground' : 'inline-flex items-center gap-1 rounded-md bg-destructive/10 px-2 py-0.5 text-sm text-destructive'}
        >
          {tone === 'ok' ? <CheckCircle2 className="size-3" aria-hidden /> : <XCircle className="size-3" aria-hidden />}
          {s}
        </span>
      ))}
    </div>
  )
}

export default function AdapterPage() {
  const { user } = useAuth()
  const { t, locale } = useLanguage()
  const [offer, setOffer] = useState('')
  const [poste, setPoste] = useState('')
  const [entreprise, setEntreprise] = useState('')
  const [result, setResult] = useState<MatchResult | null>(null)
  const [loading, setLoading] = useState(false)
  if (!user) return null

  return (
    <>
      <PageHeader title="Adapter mon CV à une offre" description="Collez une annonce : l'IA calcule votre taux de correspondance, repère les mots-clés ATS manquants et réécrit votre résumé." />

      <div className="grid gap-6 lg:grid-cols-2">
        <SectionCard title="L'offre d'emploi" actions={<Button variant="ghost" size="sm" onClick={() => setOffer(SAMPLE)}>{t('Exemple')}</Button>}>
          <div className="space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="poste" label="Intitulé du poste" value={poste} onChange={setPoste} />
              <Field id="entreprise" label="Entreprise" value={entreprise} onChange={setEntreprise} />
            </div>
            <Field id="offre" label="Texte de l'annonce" value={offer} onChange={setOffer} multiline rows={12} placeholder="Collez ici le texte complet de l'offre..." />
            <Button
              size="lg"
              className="w-full"
              disabled={offer.trim().length < 40 || loading}
              onClick={async () => {
                setLoading(true)
                try {
                  setResult(await matchJobAI(offer, poste))
                  toast.success(t('Analyse terminée avec Gemini'))
                } catch (err) {
                  toast.error(err instanceof Error ? t(err.message) : t('Analyse impossible.'))
                } finally {
                  setLoading(false)
                }
              }}
            >
              <Sparkles data-icon="inline-start" />
              {t(loading ? 'Analyse en cours...' : 'Analyser la correspondance')}
            </Button>
          </div>
        </SectionCard>

        {result ? (
          <div className="space-y-5">
            <section className="flex items-center gap-5 rounded-2xl border bg-card p-6">
              <ScoreRing score={result.score} size={110} label="%" />
              <div>
                <p className="text-sm text-muted-foreground">{t('Taux de correspondance')}</p>
                <p className="font-heading text-xl font-bold">
                  {t(result.score >= 75 ? 'Excellent match' : result.score >= 50 ? 'Bon potentiel' : 'À renforcer')}
                </p>
                {result.yearsRequired !== null && <p className="mt-1 text-sm text-muted-foreground">{t('Expérience demandée')} : {result.yearsRequired} {locale === 'en' ? 'year(s)' : 'an(s)'}</p>}
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-3"
                  onClick={() => {
                    updateApplications((apps) => [
                      { id: uid(), entreprise: entreprise || 'Entreprise', poste: poste || result.suggestedTitle || 'Poste', lien: '', lieu: '', statut: 'a_postuler', date: new Date().toISOString().slice(0, 10), notes: '', match: result.score },
                      ...apps,
                    ])
                    toast.success(t('Ajouté à vos candidatures'))
                  }}
                >
                  <KanbanSquare data-icon="inline-start" />
                  {t('Suivre cette candidature')}
                </Button>
              </div>
            </section>

            <SectionCard title="Compétences">
              <div className="space-y-4">
                <div>
                  <p className="mb-2 text-sm font-medium">{t('Présentes dans votre CV')}</p>
                  <Chips items={result.matchedSkills} tone="ok" />
                </div>
                <div>
                  <p className="mb-2 text-sm font-medium">{t('Manquantes')}</p>
                  <Chips items={result.missingSkills} tone="miss" />
                </div>
                <div>
                  <p className="mb-2 text-sm font-medium">{t('Mots-clés ATS à intégrer')}</p>
                  <Chips items={result.missingKeywords.slice(0, 12)} tone="miss" />
                </div>
              </div>
            </SectionCard>

            <SectionCard
              title="Résumé ciblé"
              actions={
                <div className="flex gap-1">
                  <Button variant="ghost" size="icon-sm" aria-label={t('Copier')} onClick={() => navigator.clipboard.writeText(result.tailoredSummary).then(() => toast.success(t('Copié')))}>
                    <Copy />
                  </Button>
                </div>
              }
            >
              <p className="text-sm leading-relaxed">{result.tailoredSummary}</p>
              <Button
                className="mt-4"
                onClick={() => {
                  updateCV((cv) => ({
                    ...cv,
                    resume: result.tailoredSummary,
                    titre: result.suggestedTitle || cv.titre,
                    competences: result.reorderedSkills.length ? result.reorderedSkills : cv.competences,
                  }))
                  toast.success(t('CV adapté à cette offre'))
                }}
              >
                  {t('Appliquer à mon CV')}
              </Button>
            </SectionCard>

            {result.recommendations.length > 0 && (
              <SectionCard title="Recommandations">
                <ul className="space-y-2 text-sm">
                  {result.recommendations.map((r) => (
                    <li key={r} className="flex gap-2">
                      <Lightbulb className="mt-0.5 size-4 shrink-0 text-primary" aria-hidden />
                      {r}
                    </li>
                  ))}
                </ul>
              </SectionCard>
            )}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed p-10 text-center text-muted-foreground">
            <Sparkles className="size-8 text-primary" aria-hidden />
              <p className="mt-3 max-w-xs text-sm">{t('Les résultats de l’analyse apparaîtront ici. Essayez avec l’exemple.')}</p>
          </div>
        )}
      </div>
    </>
  )
}
