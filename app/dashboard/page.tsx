'use client'

import Link from 'next/link'
import { useMemo } from 'react'
import { ArrowRight, FileText, Gauge, KanbanSquare, PenLine, Target, UserRound } from 'lucide-react'
import { PageHeader } from '@/components/dashboard/shell'
import { ScoreRing } from '@/components/dashboard/score-ring'
import { buttonVariants } from '@/components/ui/button'
import { analyzeCV } from '@/lib/ai/analyze'
import { useAuth } from '@/lib/store'
import { useLanguage } from '@/lib/i18n'

const ACTIONS = [
  { href: '/dashboard/profil/', icon: UserRound, title: 'Compléter mon profil', text: 'Informations, expériences, compétences.' },
  { href: '/dashboard/cv/', icon: FileText, title: 'Générer mon CV', text: '4 modèles, export PDF.' },
  { href: '/dashboard/adapter/', icon: Target, title: 'Adapter à une offre', text: 'Correspondance et mots-clés ATS.' },
  { href: '/dashboard/lettre/', icon: PenLine, title: 'Écrire une lettre', text: 'Lettre de motivation sur mesure.' },
]

export default function DashboardPage() {
  const { user } = useAuth()
  const { t } = useLanguage()
  const analysis = useMemo(() => (user ? analyzeCV(user.cv) : null), [user])
  if (!user || !analysis) return null

  const apps = user.applications
  const count = (s: string) => apps.filter((a) => a.statut === s).length
  const stats = [
    { label: 'Candidatures', value: apps.length },
    { label: 'Entretiens', value: count('entretien') },
    { label: 'Offres', value: count('offre') },
    { label: 'Lettres', value: user.letters.length },
  ]

  return (
    <>
      <PageHeader
        title={`${t('Bonjour')}${user.cv.prenom ? `, ${user.cv.prenom}` : ''}`}
        description="Voici l'état de votre recherche d'emploi et les prochaines actions recommandées par l'IA."
      />

      <div className="grid gap-5 lg:grid-cols-3">
        <section className="flex flex-col items-center gap-6 rounded-2xl border bg-card p-6 sm:flex-row lg:col-span-2">
          <ScoreRing score={analysis.score} label="/ 100" />
          <div className="flex-1">
            <p className="text-sm font-medium text-muted-foreground">Score IA de votre CV</p>
            <p className="mt-1 font-heading text-2xl font-bold">{t(analysis.grade)}</p>
            {analysis.improvements.length > 0 && (
              <ul className="mt-3 space-y-1.5 text-sm text-muted-foreground">
                {analysis.improvements.slice(0, 3).map((tip) => (
                  <li key={tip} className="flex gap-2">
                    <span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-primary" />
                    {t(tip)}
                  </li>
                ))}
              </ul>
            )}
            <Link href="/dashboard/analyse/" className={buttonVariants({ variant: 'outline', className: 'mt-4' })}>
              <Gauge data-icon="inline-start" />
              {t('Voir l’analyse complète')}
            </Link>
          </div>
        </section>

        <section className="rounded-2xl border bg-card p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold">{t('Candidatures')}</h2>
            <Link href="/dashboard/candidatures/" className="text-sm text-primary hover:underline">
              {t('Tout voir')}
            </Link>
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-3">
            {stats.map((s) => (
              <div key={s.label} className="rounded-xl bg-muted/60 p-3">
                <dt className="text-xs text-muted-foreground">{t(s.label)}</dt>
                <dd className="font-heading text-2xl font-bold">{s.value}</dd>
              </div>
            ))}
          </dl>
        </section>
      </div>

      <h2 className="mt-10 mb-4 text-lg font-semibold">{t('Actions rapides')}</h2>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {ACTIONS.map((a) => (
          <Link key={a.href} href={a.href} className="group rounded-2xl border bg-card p-5 transition-colors hover:border-primary">
            <a.icon className="size-5 text-primary" aria-hidden />
            <p className="mt-4 font-semibold">{t(a.title)}</p>
            <p className="mt-1 text-sm text-muted-foreground">{t(a.text)}</p>
            <ArrowRight className="mt-3 size-4 text-muted-foreground transition-transform group-hover:translate-x-1 group-hover:text-primary" aria-hidden />
          </Link>
        ))}
      </div>

      {apps.length > 0 && (
        <section className="mt-10 rounded-2xl border bg-card">
          <h2 className="flex items-center gap-2 border-b px-6 py-4 font-semibold">
            <KanbanSquare className="size-4 text-primary" aria-hidden />
            {t('Dernières candidatures')}
          </h2>
          <ul className="divide-y">
            {apps.slice(0, 4).map((a) => (
              <li key={a.id} className="flex items-center justify-between gap-4 px-6 py-3 text-sm">
                <div className="min-w-0">
                  <p className="truncate font-medium">{a.poste}</p>
                  <p className="truncate text-muted-foreground">{a.entreprise}</p>
                </div>
                {typeof a.match === 'number' && <span className="shrink-0 rounded-full bg-secondary px-2.5 py-0.5 text-xs font-semibold text-secondary-foreground">{a.match} %</span>}
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}
