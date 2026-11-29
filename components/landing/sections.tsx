'use client'

import Link from 'next/link'
import {
  Bot,
  Briefcase,
  FileText,
  Gauge,
  KanbanSquare,
  PenLine,
  Play,
  Target,
  UserRound,
  XCircle,
} from 'lucide-react'
import { Logo, LogoMark } from '@/components/brand/logo'
import { buttonVariants } from '@/components/ui/button'
import { useLanguage } from '@/lib/i18n'

const PROBLEMS = [
  { stat: 'Un seul CV', text: 'Un document générique ne met pas toujours en valeur votre adéquation à chaque offre.' },
  { stat: 'Des détails clés', text: 'Les compétences et réalisations importantes sont parfois difficiles à repérer.' },
  { stat: 'Un suivi dispersé', text: 'Les échanges et relances se perdent facilement entre plusieurs outils.' },
]

const FEATURES = [
  { icon: UserRound, title: 'Profil & compte sécurisé', text: 'Inscription, connexion, et saisie guidée de toutes les rubriques de votre CV.', tag: 'Votre espace' },
  { icon: FileText, title: 'Génération automatique de CV', text: '4 modèles professionnels, couleur personnalisable, export PDF en un clic.', tag: 'Création' },
  { icon: Gauge, title: 'Analyse intelligente', text: 'Un score sur 100 détaillé par section, avec des conseils concrets pour progresser.', tag: 'Conseils' },
  { icon: Target, title: 'Adaptation à une offre', text: 'Collez une annonce : taux de correspondance, mots-clés ATS manquants, résumé ciblé.', tag: 'Ciblage' },
  { icon: PenLine, title: 'Lettre de motivation', text: 'Rédigée à partir de votre CV et de l’offre, en ton formel, enthousiaste ou concis.', tag: 'Rédaction' },
  { icon: KanbanSquare, title: 'Suivi des candidatures', text: 'Un tableau Kanban glisser-déposer pour ne jamais perdre le fil de vos démarches.', tag: 'Organisation' },
]

const STEPS = [
  { n: '01', title: 'Créez votre profil', text: 'Inscrivez-vous et remplissez vos informations, ou importez un profil existant.' },
  { n: '02', title: 'Laissez l\u2019IA vous guider', text: 'Score, conseils, résumé généré automatiquement et verbes d\u2019action améliorés.' },
  { n: '03', title: 'Postulez avec confiance', text: 'Adaptez le CV à chaque offre, téléchargez-le en PDF et suivez vos candidatures.' },
]

export function Problem() {
  const { t } = useLanguage()
  return (
    <section className="border-y bg-sidebar text-sidebar-foreground">
      <div className="mx-auto max-w-6xl px-5 py-16">
        <p className="text-sm font-semibold tracking-wider text-accent uppercase">{t('Une démarche structurée')}</p>
        <h2 className="mt-3 max-w-2xl text-balance text-3xl font-semibold sm:text-4xl">
          {t('Des candidatures plus claires, du CV au suivi.')}
        </h2>
        <div className="mt-10 grid gap-6 sm:grid-cols-3">
          {PROBLEMS.map((p) => (
            <div key={t(p.stat)} className="rounded-2xl border border-sidebar-border bg-sidebar-accent/50 p-6">
              <XCircle className="size-5 text-accent" aria-hidden />
              <p className="mt-4 font-heading text-2xl font-semibold sm:text-3xl">{t(p.stat)}</p>
              <p className="mt-2 text-sm leading-relaxed text-sidebar-foreground/75">{t(p.text)}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

export function Features() {
  const { t } = useLanguage()
  return (
    <section id="fonctionnalites" className="mx-auto max-w-6xl scroll-mt-20 px-5 py-20">
      <p className="text-sm font-semibold tracking-wider text-primary uppercase">{t('Fonctionnalités')}</p>
      <h2 className="mt-3 max-w-2xl text-balance text-3xl font-semibold sm:text-4xl">{t('Tous vos outils de candidature, réunis.')}</h2>
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {FEATURES.map((f) => (
          <article key={t(f.title)} className="group rounded-2xl border bg-card p-6 transition-shadow hover:shadow-lg hover:shadow-primary/5">
            <div className="flex items-center justify-between">
              <span className="flex size-11 items-center justify-center rounded-xl bg-secondary text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                <f.icon className="size-5" aria-hidden />
              </span>
              <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-muted-foreground">{t(f.tag)}</span>
            </div>
            <h3 className="mt-5 text-lg font-semibold">{t(f.title)}</h3>
            <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t(f.text)}</p>
          </article>
        ))}
        <article className="rounded-2xl border border-primary/30 bg-primary p-6 text-primary-foreground sm:col-span-2 lg:col-span-3 lg:flex lg:items-center lg:justify-between lg:gap-8">
          <div className="flex items-start gap-4">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
              <Bot className="size-5" aria-hidden />
            </span>
            <div>
              <h3 className="text-lg font-semibold">{t('Smarty, votre assistant IA')}</h3>
              <p className="mt-1 max-w-2xl text-sm leading-relaxed text-primary-foreground/80">
                {t('Un chatbot disponible sur toutes les pages : il répond à vos questions sur l’application, analyse votre CV et vous conseille pour vos entretiens. Essayez-le en bas à droite.')}
              </p>
            </div>
          </div>
        </article>
      </div>
    </section>
  )
}

export function HowItWorks() {
  const { t } = useLanguage()
  return (
    <section id="comment" className="scroll-mt-20 bg-secondary/50">
      <div className="mx-auto max-w-6xl px-5 py-20">
        <p className="text-sm font-semibold tracking-wider text-primary uppercase">{t('Comment ça marche')}</p>
        <h2 className="mt-3 text-balance text-3xl font-semibold sm:text-4xl">{t('Un parcours clair, en trois étapes.')}</h2>
        <ol className="mt-10 grid gap-5 md:grid-cols-3">
          {STEPS.map((s) => (
            <li key={s.n} className="rounded-2xl border bg-card p-6">
              <span className="font-heading text-3xl font-bold text-primary/25">{s.n}</span>
              <h3 className="mt-3 text-lg font-semibold">{t(s.title)}</h3>
              <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{t(s.text)}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}

export function PromoTeaser() {
  const { t } = useLanguage()
  return (
    <section id="video-guide" className="mx-auto max-w-6xl scroll-mt-24 px-5 py-20">
      <div className="grid items-center gap-10 overflow-hidden rounded-3xl bg-sidebar p-8 text-sidebar-foreground md:grid-cols-2 md:p-12">
        <div>
          <p className="text-sm font-semibold tracking-wider text-accent uppercase">{t('Guide vidéo')}</p>
          <h2 className="mt-3 text-balance text-3xl font-semibold">{t('Découvrez SmartCV AI.')}</h2>
          <p className="mt-3 leading-relaxed text-sidebar-foreground/75">
            {t('Une présentation rapide des outils pour créer un CV, adapter vos candidatures et suivre chaque étape.')}
          </p>
          <Link href="/promo/" className={buttonVariants({ size: 'lg', className: 'smartcv-interactive mt-6 bg-accent text-accent-foreground hover:bg-accent/90' })}>
            <Play data-icon="inline-start" />
            {t('Regarder la vidéo')}
          </Link>
        </div>
        <Link
          href="/promo/"
          className="group relative flex aspect-video items-center justify-center rounded-2xl bg-primary transition-[transform,box-shadow] duration-300 ease-out hover:-translate-y-0.5 hover:shadow-xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-sidebar"
          aria-label={t('Lire la vidéo publicitaire')}
        >
          <LogoMark className="size-24 rounded-2xl" />
          <span className="absolute right-4 bottom-4 flex size-12 items-center justify-center rounded-full bg-accent text-accent-foreground shadow-lg transition-transform duration-300 group-hover:scale-105">
            <Play className="size-5 fill-current" aria-hidden />
          </span>
        </Link>
      </div>
    </section>
  )
}

export function FinalCta() {
  const { t } = useLanguage()
  return (
    <section className="mx-auto max-w-6xl px-5 pb-24">
      <div className="rounded-3xl border bg-card px-6 py-14 text-center md:px-12">
        <LogoMark alt="Logo SmartCV AI" className="mx-auto size-16 rounded-2xl" />
        <h2 className="mx-auto mt-6 max-w-xl text-balance text-3xl font-semibold sm:text-4xl">{t('Préparez votre prochaine candidature avec confiance.')}</h2>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/inscription/" className={buttonVariants({ size: 'lg', className: 'text-base' })}>
            <Briefcase data-icon="inline-start" />
            {t('Commencer maintenant')}
          </Link>
        </div>
      </div>
    </section>
  )
}

export function SiteFooter() {
  const { t } = useLanguage()
  const footerLinkClass = 'rounded-sm text-sm text-sidebar-foreground/75 transition-colors hover:text-sidebar-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-sidebar'

  return (
    <footer id="about-us" aria-labelledby="about-us-heading" className="scroll-mt-24 border-t border-sidebar-border bg-sidebar text-sidebar-foreground">
      <div className="mx-auto max-w-7xl px-5 py-12 sm:px-6 sm:py-14 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_0.8fr_0.8fr] lg:gap-12">
          <div className="max-w-sm">
            <Logo light />
            <p className="mt-4 text-sm leading-relaxed text-sidebar-foreground/70">
              {t('Un espace dédié à chaque candidature.')}
            </p>
          </div>

          <div>
            <h2 id="about-us-heading" className="text-sm font-semibold tracking-wide">{t('À propos')}</h2>
            <p className="mt-4 text-sm leading-relaxed text-sidebar-foreground/70">
              {t('SmartCV AI réunit les outils essentiels pour créer un CV clair, l’adapter à chaque offre et suivre ses candidatures depuis un seul espace.')}
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold tracking-wide">{t('Explorer')}</h3>
            <ul className="mt-4 flex flex-col gap-3">
              <li><Link className={footerLinkClass} href="/#fonctionnalites">{t('Fonctionnalités')}</Link></li>
              <li><Link className={footerLinkClass} href="/#comment">{t('Comment ça marche')}</Link></li>
              <li><Link className={footerLinkClass} href="/#video-guide">{t('Guide vidéo')}</Link></li>
              <li><a className={footerLinkClass} href="https://github.com/chine-ahmed/SmartCV-AI">GitHub</a></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold tracking-wide">{t('Votre compte')}</h3>
            <ul className="mt-4 flex flex-col gap-3">
              <li><Link className={footerLinkClass} href="/connexion/">{t('Se connecter')}</Link></li>
              <li><Link className={footerLinkClass} href="/inscription/">{t('Créer un compte')}</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-2 border-t border-sidebar-border pt-6 text-xs text-sidebar-foreground/60 sm:flex-row sm:items-center sm:justify-between sm:pr-16">
          <p>© 2026 SmartCV AI</p>
          <p>{t('Créé par Ahmed Chine et Hamza Andolsi.')}</p>
        </div>
      </div>
    </footer>
  )
}
