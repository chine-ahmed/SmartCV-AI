'use client'

import Link from 'next/link'
import { useMemo } from 'react'
import { CheckCircle2, Lightbulb, PencilLine } from 'lucide-react'
import { PageHeader } from '@/components/dashboard/shell'
import { ScoreRing } from '@/components/dashboard/score-ring'
import { buttonVariants } from '@/components/ui/button'
import { analyzeCV } from '@/lib/ai/analyze'
import { useAuth } from '@/lib/store'
import { cn } from '@/lib/utils'
import { useLanguage } from '@/lib/i18n'

export default function AnalysePage() {
  const { user } = useAuth()
  const { t } = useLanguage()
  const a = useMemo(() => (user ? analyzeCV(user.cv) : null), [user])
  if (!user || !a) return null

  return (
    <>
      <PageHeader
        title="Analyse intelligente du CV"
        description="Notre moteur NLP évalue chaque section, détecte les verbes d'action, les résultats chiffrés et les compétences reconnues."
        actions={
          <Link href="/dashboard/profil/" className={buttonVariants({ size: 'lg' })}>
            <PencilLine data-icon="inline-start" />
            {t('Améliorer mon CV')}
          </Link>
        }
      />

      <div className="grid gap-5 lg:grid-cols-[320px_1fr]">
        <section className="flex flex-col items-center rounded-2xl border bg-card p-6 text-center">
          <ScoreRing score={a.score} size={180} label={t('sur 100')} />
          <p className="mt-4 font-heading text-2xl font-bold">{t(a.grade)}</p>
          <dl className="mt-6 grid w-full grid-cols-2 gap-2 text-left">
            {[
              ['Mots', a.stats.words],
              ['Verbes d\u2019action', a.stats.actionVerbs],
              ['Chiffres clés', a.stats.numbers],
              ['Compétences reconnues', a.stats.skills],
            ].map(([l, v]) => (
              <div key={l} className="rounded-xl bg-muted/60 p-3">
                <dt className="text-xs text-muted-foreground">{t(String(l))}</dt>
                <dd className="font-heading text-xl font-bold">{v}</dd>
              </div>
            ))}
          </dl>
        </section>

        <div className="space-y-5">
          <section className="rounded-2xl border bg-card p-6">
            <h2 className="mb-5 font-semibold">{t('Détail par section')}</h2>
            <ul className="space-y-5">
              {a.sections.map((s) => {
                const pct = Math.round((s.score / s.max) * 100)
                return (
                  <li key={s.key}>
                    <div className="mb-1.5 flex items-baseline justify-between text-sm">
                      <span className="font-medium">{t(s.label)}</span>
                      <span className="text-muted-foreground tabular-nums">
                        {s.score} / {s.max}
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full bg-muted" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={t(s.label)}>
                      <div
                        className={cn('h-full rounded-full transition-[width] duration-700', pct >= 80 ? 'bg-accent' : pct >= 50 ? 'bg-primary' : 'bg-destructive')}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    {s.tips.length > 0 && (
                      <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
                        {s.tips.map((tip) => (
                          <li key={tip} className="flex gap-2">
                            <Lightbulb className="mt-0.5 size-3.5 shrink-0 text-primary" aria-hidden />
                            {t(tip)}
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                )
              })}
            </ul>
          </section>

          {a.strengths.length > 0 && (
            <section className="rounded-2xl border bg-card p-6">
              <h2 className="mb-4 font-semibold">{t('Points forts')}</h2>
              <ul className="grid gap-2 sm:grid-cols-2">
                {a.strengths.map((strength) => (
                  <li key={strength} className="flex gap-2 text-sm">
                    <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
                    {t(strength)}
                  </li>
                ))}
              </ul>
            </section>
          )}
        </div>
      </div>
    </>
  )
}
