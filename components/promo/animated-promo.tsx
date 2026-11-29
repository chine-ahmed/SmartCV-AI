'use client'

import Link from 'next/link'
import { useEffect, useState } from 'react'
import { ArrowLeft, Pause, Play, RotateCcw } from 'lucide-react'
import { LogoMark } from '@/components/brand/logo'
import { cn } from '@/lib/utils'
import { buttonVariants } from '@/components/ui/button'
import { useLanguage } from '@/lib/i18n'

const SCENES = [
  { kicker: 'Vous cherchez un emploi ?', title: 'Votre CV a 6 secondes pour convaincre.', body: 'C\u2019est le temps moyen qu\u2019un recruteur y consacre.' },
  { kicker: 'Présentation', title: 'SmartCV AI', body: 'Le gestionnaire intelligent de CV propulsé par l\u2019IA.', logo: true },
  { kicker: '01 — Créer', title: 'Un CV professionnel en minutes.', body: '4 modèles élégants, couleurs personnalisées, export PDF.', stat: '4 modèles' },
  { kicker: '02 — Analyser', title: 'Un score sur 100, des conseils concrets.', body: 'Verbes d\u2019action, résultats chiffrés, compétences reconnues.', stat: '87/100' },
  { kicker: '03 — Adapter', title: 'Le bon CV pour chaque offre.', body: 'Correspondance, mots-clés ATS manquants, résumé réécrit.', stat: '92 % match' },
  { kicker: '04 — Postuler', title: 'Lettres de motivation & suivi.', body: 'Générez vos lettres, suivez vos candidatures en kanban.', stat: '3 tons' },
  { kicker: 'Gratuit · Sans installation', title: 'Décrochez le poste de vos rêves.', body: 'SmartCV AI — essayez-le dès maintenant.', logo: true, cta: true },
]
const DURATION = 4500

export function AnimatedPromo() {
  const { t } = useLanguage()
  const [i, setI] = useState(0)
  const [playing, setPlaying] = useState(true)
  const [tick, setTick] = useState(0)

  useEffect(() => {
    if (!playing) return
    const start = performance.now() - tick
    let raf = 0
    const loop = (now: number) => {
      const t = now - start
      if (t >= DURATION) {
        setTick(0)
        setI((x) => {
          if (x >= SCENES.length - 1) {
            setPlaying(false)
            return x
          }
          return x + 1
        })
        return
      }
      setTick(t)
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(raf)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [playing, i])

  const s = SCENES[i]
  const ended = !playing && i === SCENES.length - 1

  return (
    <div className="w-full max-w-5xl">
      <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-sidebar text-sidebar-foreground shadow-2xl">
        <div className="absolute -top-1/3 -right-1/4 size-[70%] rounded-full bg-accent/25 blur-3xl" aria-hidden />
        <div className="absolute -bottom-1/3 -left-1/4 size-[60%] rounded-full bg-white/10 blur-3xl" aria-hidden />

        <div key={i} className="relative flex h-full flex-col items-center justify-center px-6 text-center sm:px-16">
          {s.logo && <LogoMark className="mb-4 size-14 animate-in rounded-2xl duration-700 zoom-in-50 sm:size-20" />}
          <p className="animate-in text-xs font-semibold tracking-[0.25em] text-accent uppercase duration-500 fade-in slide-in-from-bottom-2 sm:text-sm">{t(s.kicker)}</p>
          <h1 className="mt-3 max-w-3xl animate-in font-heading text-2xl leading-tight font-bold text-balance delay-150 duration-700 fill-mode-both fade-in slide-in-from-bottom-4 sm:text-5xl">
            {t(s.title)}
          </h1>
          <p className="mt-4 max-w-xl animate-in text-sm text-sidebar-foreground/80 delay-300 duration-700 fill-mode-both fade-in sm:text-lg">{t(s.body)}</p>
          {s.stat && (
            <p className="mt-6 animate-in rounded-full border border-white/20 bg-white/10 px-5 py-2 font-heading text-lg font-bold text-accent delay-500 duration-700 fill-mode-both zoom-in-75 sm:text-2xl">
              {t(s.stat)}
            </p>
          )}
          {s.cta && (
            <Link
              href="/inscription/"
              className={cn(buttonVariants({ size: 'lg', className: 'mt-6 animate-in rounded-full bg-accent px-6 text-accent-foreground delay-500 duration-700 fill-mode-both fade-in hover:bg-accent/90' }))}
            >
              {t('Créer mon CV gratuitement')}
            </Link>
          )}
        </div>

        <div className="absolute inset-x-0 bottom-0 flex gap-1 p-3">
          {SCENES.map((_, k) => (
            <button type="button" key={k} onClick={() => { setI(k); setTick(0); setPlaying(true) }} aria-label={`${t('Scène')} ${k + 1}`} className="h-1 flex-1 overflow-hidden rounded-full bg-white/20 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-sidebar">
              <span className="block h-full bg-white" style={{ width: k < i ? '100%' : k === i ? `${ended ? 100 : (tick / DURATION) * 100}%` : '0%' }} />
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 flex h-11 w-full items-center justify-between text-foreground">
        <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-foreground/70 hover:text-foreground">
          <ArrowLeft className="size-4" /> {t('Retour au site')}
        </Link>
        <button
          type="button"
          onClick={() => {
            if (ended) {
              setI(0)
              setTick(0)
              setPlaying(true)
            } else setPlaying((p) => !p)
          }}
          className={cn(buttonVariants({ variant: 'secondary', size: 'lg', className: 'rounded-full bg-background px-4 text-foreground hover:bg-background/90' }))}
        >
          {ended ? <RotateCcw className="size-4" /> : playing ? <Pause className="size-4" /> : <Play className="size-4" />}
          {t(ended ? 'Rejouer' : playing ? 'Pause' : 'Lecture')}
        </button>
      </div>
    </div>
  )
}
