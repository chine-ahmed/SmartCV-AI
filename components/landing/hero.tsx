'use client'

import Link from 'next/link'
import { ArrowRight, CheckCircle2, FileCheck2, Sparkles } from 'lucide-react'
import { buttonVariants } from '@/components/ui/button'
import { useLanguage } from '@/lib/i18n'

export function Hero() {
  const { t } = useLanguage()
  return (
    <section className="relative overflow-hidden">
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(55%_70%_at_88%_8%,color-mix(in_oklch,var(--primary)_9%,transparent),transparent)]" />
      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-6 py-14 sm:py-16 md:grid-cols-[1.05fr_0.95fr] md:gap-8 lg:px-8 lg:py-20">
        <div className="smartcv-enter">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary/15 bg-card px-3 py-1.5 text-xs font-medium text-primary">
            <Sparkles className="size-3.5" aria-hidden />
            {t('Un espace clair pour préparer vos candidatures')}
          </span>
          <h1 className="mt-6 max-w-2xl text-balance text-4xl leading-[1.08] font-semibold sm:text-5xl lg:text-6xl">
            {t('Un CV clair.')} <span className="text-primary">{t('Une candidature solide.')}</span>
          </h1>
          <p className="mt-5 max-w-xl text-pretty text-base leading-7 text-muted-foreground sm:text-lg">
            {t('Créez un CV professionnel, améliorez-le grâce à des conseils personnalisés, puis adaptez chaque candidature et suivez son avancement depuis un seul espace.')}
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Link href="/inscription/" className={buttonVariants({ size: 'lg', className: 'smartcv-interactive text-base' })}>
              {t('Créer mon CV')}
              <ArrowRight data-icon="inline-end" />
            </Link>
          </div>
          <ul className="mt-7 flex flex-wrap gap-x-4 gap-y-2.5 text-sm text-muted-foreground">
            {['Espace privé', 'Conseils personnalisés', 'Export PDF'].map((text) => (
              <li key={text} className="flex items-center gap-2">
                <CheckCircle2 className="size-4 text-primary" aria-hidden />
                {t(text)}
              </li>
            ))}
          </ul>
        </div>

        <HeroMockup />
      </div>
    </section>
  )
}

function HeroMockup() {
  const { t } = useLanguage()
  return (
    <div className="smartcv-enter-delayed relative mx-auto w-full max-w-lg" aria-hidden>
      <div className="rounded-3xl border border-border/80 bg-card p-5 shadow-2xl shadow-primary/5 sm:p-7">
        <div className="flex items-center justify-between gap-4 border-b border-border/70 pb-4">
          <div>
            <p className="text-[11px] font-semibold tracking-[0.14em] text-muted-foreground uppercase">{t('Espace professionnel')}</p>
            <p className="mt-1 text-sm font-semibold">{t('Aperçu du profil')}</p>
          </div>
          <span className="rounded-full bg-secondary px-2.5 py-1 text-[11px] font-medium text-secondary-foreground">{t('Exemple')}</span>
        </div>

        <div className="mt-6 flex items-start gap-3 sm:gap-4">
          <div className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-primary text-sm font-semibold text-primary-foreground sm:size-14">
            YB
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate font-heading text-base font-semibold sm:text-lg">Yasmine Ben Salem</p>
            <p className="mt-1 text-sm text-muted-foreground">{t('Développeuse Full-Stack Junior')}</p>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {['React', 'TypeScript', 'Node.js'].map((skill) => (
                <span key={skill} className="rounded-md bg-secondary px-2 py-1 text-[11px] font-medium text-secondary-foreground">
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 rounded-2xl bg-secondary/70 p-4 sm:p-5">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="relative flex size-12 items-center justify-center">
                <svg viewBox="0 0 36 36" className="size-12 -rotate-90">
                  <circle cx="18" cy="18" r="15.5" fill="none" className="stroke-border" strokeWidth="3" />
                  <circle cx="18" cy="18" r="15.5" fill="none" className="stroke-primary" strokeWidth="3" strokeDasharray="97.4" strokeDashoffset="12.7" strokeLinecap="round" />
                </svg>
                <span className="absolute text-xs font-semibold">87</span>
              </div>
              <div>
                <p className="text-sm font-semibold">{t('Profil bien structuré')}</p>
                <p className="mt-0.5 text-xs text-muted-foreground">{t('Exemple de score de complétude')}</p>
              </div>
            </div>
            <FileCheck2 className="size-5 shrink-0 text-primary" aria-hidden />
          </div>
          <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-background">
            <div className="h-full w-[87%] rounded-full bg-primary" />
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between gap-3 text-xs text-muted-foreground">
          <span>{t('Expériences et formations')}</span>
          <span className="font-medium text-foreground">{t('2 expériences · 1 formation')}</span>
        </div>
      </div>
    </div>
  )
}
