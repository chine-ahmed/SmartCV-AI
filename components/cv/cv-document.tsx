import { Briefcase as Linkedin, Globe, Mail, MapPin, Phone } from 'lucide-react'
import { formatPeriod } from '@/lib/ai/text'
import type { CVData, CVTemplate } from '@/lib/types'
import { cn } from '@/lib/utils'
import { useLanguage } from '@/lib/i18n'

function bullets(text: string) {
  return text
    .split('\n')
    .map((l) => l.replace(/^[-•*]\s*/, '').trim())
    .filter(Boolean)
}

function Contacts({ cv, className }: { cv: CVData; className?: string }) {
  const items = [
    { icon: Mail, v: cv.email },
    { icon: Phone, v: cv.telephone },
    { icon: MapPin, v: cv.ville },
    { icon: Linkedin, v: cv.linkedin },
    { icon: Globe, v: cv.site },
  ].filter((i) => i.v)
  return (
    <ul className={className}>
      {items.map((i) => (
        <li key={i.v} className="flex items-center gap-1.5 break-all">
          <i.icon className="size-3 shrink-0" aria-hidden />
          {i.v}
        </li>
      ))}
    </ul>
  )
}

function H({ children, accent, variant }: { children: React.ReactNode; accent: string; variant: CVTemplate }) {
  const { t } = useLanguage()
  const label = typeof children === 'string' ? t(children) : children
  if (variant === 'classique')
    return (
      <h3 className="mb-2 border-b pb-1 text-[11px] font-bold tracking-[0.2em] uppercase" style={{ borderColor: accent, color: accent }}>
        {label}
      </h3>
    )
  if (variant === 'minimal') return <h3 className="mb-2 text-[10px] font-semibold tracking-[0.25em] text-neutral-400 uppercase">{label}</h3>
  return (
    <h3 className="mb-2 flex items-center gap-2 text-xs font-bold tracking-wider uppercase" style={{ color: accent }}>
      <span className="h-3 w-1 rounded-full" style={{ background: accent }} />
      {label}
    </h3>
  )
}

function Main({ cv, accent, variant }: { cv: CVData; accent: string; variant: CVTemplate }) {
  return (
    <div className="space-y-5">
      {cv.resume && (
        <section>
          <H accent={accent} variant={variant}>Profil</H>
          <p className="text-[11.5px] leading-relaxed text-neutral-700">{cv.resume}</p>
        </section>
      )}
      {cv.experiences.length > 0 && (
        <section>
          <H accent={accent} variant={variant}>Expérience professionnelle</H>
          <div className="space-y-3.5">
            {cv.experiences.map((e) => (
              <article key={e.id} className="break-inside-avoid">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <p className="text-[12.5px] font-semibold text-neutral-900">{e.poste}</p>
                  <p className="text-[10.5px] text-neutral-500">{formatPeriod(e.debut, e.fin)}</p>
                </div>
                <p className="text-[11px] font-medium" style={{ color: accent }}>
                  {[e.entreprise, e.lieu].filter(Boolean).join(' · ')}
                </p>
                {bullets(e.description).length > 0 && (
                  <ul className="mt-1 space-y-0.5 text-[11px] leading-relaxed text-neutral-700">
                    {bullets(e.description).map((b, i) => (
                      <li key={i} className="flex gap-1.5">
                        <span className="mt-[7px] size-1 shrink-0 rounded-full bg-neutral-400" />
                        {b}
                      </li>
                    ))}
                  </ul>
                )}
              </article>
            ))}
          </div>
        </section>
      )}
      {cv.formations.length > 0 && (
        <section>
          <H accent={accent} variant={variant}>Formation</H>
          <div className="space-y-2.5">
            {cv.formations.map((f) => (
              <article key={f.id} className="break-inside-avoid">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                  <p className="text-[12px] font-semibold text-neutral-900">{f.diplome}</p>
                  <p className="text-[10.5px] text-neutral-500">{formatPeriod(f.debut, f.fin)}</p>
                </div>
                <p className="text-[11px] text-neutral-600">{f.etablissement}</p>
                {f.description && <p className="text-[11px] text-neutral-500 italic">{f.description}</p>}
              </article>
            ))}
          </div>
        </section>
      )}
      {cv.projets.length > 0 && (
        <section>
          <H accent={accent} variant={variant}>Projets</H>
          <div className="space-y-2">
            {cv.projets.map((p) => (
              <article key={p.id} className="break-inside-avoid text-[11px]">
                <p className="font-semibold text-neutral-900">
                  {p.nom} {p.lien && <span className="font-normal text-neutral-500">— {p.lien}</span>}
                </p>
                <p className="leading-relaxed text-neutral-700">{p.description}</p>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  )
}

function Side({ cv, accent, variant, dark }: { cv: CVData; accent: string; variant: CVTemplate; dark?: boolean }) {
  const { t } = useLanguage()
  const chip = dark ? 'bg-white/15 text-white' : 'text-neutral-800'
  return (
    <div className="space-y-5">
      {cv.competences.length > 0 && (
        <section>
          <H accent={dark ? '#ffffff' : accent} variant={variant}>Compétences</H>
          <div className="flex flex-wrap gap-1">
            {cv.competences.map((s) => (
              <span key={s} className={cn('rounded px-1.5 py-0.5 text-[10.5px] font-medium', chip)} style={dark ? undefined : { background: `${accent}18` }}>
                {s}
              </span>
            ))}
          </div>
        </section>
      )}
      {cv.langues.length > 0 && (
        <section>
          <H accent={dark ? '#ffffff' : accent} variant={variant}>Langues</H>
          <ul className="space-y-1 text-[11px]">
            {cv.langues.map((l) => (
              <li key={l.id} className="flex justify-between gap-2">
                <span className="font-medium">{l.nom}</span>
                <span className={dark ? 'text-white/70' : 'text-neutral-500'}>{t(l.niveau)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
      {cv.certifications.length > 0 && (
        <section>
          <H accent={dark ? '#ffffff' : accent} variant={variant}>Certifications</H>
          <ul className="space-y-1 text-[11px]">
            {cv.certifications.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
        </section>
      )}
      {cv.interets.length > 0 && (
        <section>
          <H accent={dark ? '#ffffff' : accent} variant={variant}>Centres d&apos;intérêt</H>
          <p className="text-[11px] leading-relaxed">{cv.interets.join(' · ')}</p>
        </section>
      )}
    </div>
  )
}

function Avatar({ cv, accent, className }: { cv: CVData; accent: string; className?: string }) {
  if (cv.photo) return <img src={cv.photo} alt="" className={cn('rounded-full object-cover', className)} />
  const initials = `${cv.prenom[0] ?? ''}${cv.nom[0] ?? ''}`.toUpperCase()
  return (
    <span className={cn('flex items-center justify-center rounded-full font-bold text-white', className)} style={{ background: accent }}>
      {initials}
    </span>
  )
}

export function CVDocument({ cv, template, accent }: { cv: CVData; template: CVTemplate; accent: string }) {
  const { t } = useLanguage()
  const name = `${cv.prenom} ${cv.nom}`.trim() || t('Votre nom')
  const base = 'cv-page mx-auto aspect-[210/297] w-full max-w-[794px] overflow-hidden bg-white font-sans text-neutral-900 shadow-xl'

  if (template === 'moderne') {
    return (
      <div className={cn(base, 'grid grid-cols-[34%_1fr]')}>
        <aside className="space-y-6 p-7 text-white" style={{ background: accent }}>
          <Avatar cv={cv} accent="rgba(255,255,255,.2)" className="size-24 text-2xl ring-4 ring-white/30" />
          <Contacts cv={cv} className="space-y-1.5 text-[10.5px] text-white/90" />
          <Side cv={cv} accent={accent} variant={template} dark />
        </aside>
        <div className="p-8">
          <h2 className="font-heading text-[28px] leading-tight font-bold">{name}</h2>
          <p className="mb-6 text-sm font-medium" style={{ color: accent }}>{cv.titre}</p>
          <Main cv={cv} accent={accent} variant={template} />
        </div>
      </div>
    )
  }

  if (template === 'creatif') {
    return (
      <div className={base}>
        <header className="relative flex items-center gap-5 px-9 pt-9 pb-7" style={{ background: `${accent}14` }}>
          <div className="absolute top-0 left-0 h-2 w-full" style={{ background: accent }} />
          <Avatar cv={cv} accent={accent} className="size-20 text-xl" />
          <div className="flex-1">
            <h2 className="font-heading text-[28px] leading-tight font-bold">{name}</h2>
            <p className="text-sm font-semibold" style={{ color: accent }}>{cv.titre}</p>
            <Contacts cv={cv} className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-[10.5px] text-neutral-600" />
          </div>
        </header>
        <div className="grid grid-cols-[1fr_30%] gap-7 px-9 py-7">
          <Main cv={cv} accent={accent} variant={template} />
          <Side cv={cv} accent={accent} variant={template} />
        </div>
      </div>
    )
  }

  if (template === 'classique') {
    return (
      <div className={cn(base, 'px-12 py-10')}>
        <header className="mb-6 border-b-2 pb-5 text-center" style={{ borderColor: accent }}>
          <h2 className="font-serif text-[30px] tracking-wide">{name}</h2>
          <p className="mt-0.5 text-sm tracking-widest text-neutral-600 uppercase">{cv.titre}</p>
          <Contacts cv={cv} className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-1 text-[10.5px] text-neutral-600" />
        </header>
        <div className="space-y-5">
          <Main cv={cv} accent={accent} variant={template} />
          <div className="grid grid-cols-2 gap-6">
            <Side cv={cv} accent={accent} variant={template} />
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className={cn(base, 'px-12 py-11')}>
      <header className="mb-8">
        <h2 className="font-heading text-[34px] leading-none font-light tracking-tight">{name}</h2>
        <p className="mt-2 text-sm text-neutral-500">{cv.titre}</p>
        <Contacts cv={cv} className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-[10.5px] text-neutral-500" />
      </header>
      <div className="grid grid-cols-[1fr_28%] gap-9">
        <Main cv={cv} accent={accent} variant={template} />
        <Side cv={cv} accent={accent} variant={template} />
      </div>
    </div>
  )
}
