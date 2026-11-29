'use client'

import Link from 'next/link'
import { useState, useSyncExternalStore } from 'react'
import { ArrowLeft, Clapperboard, Film } from 'lucide-react'
import { asset } from '@/lib/base-path'
import { cn } from '@/lib/utils'
import { useLanguage } from '@/lib/i18n'
import { PreferenceControls } from '@/components/ui/preference-controls'
import { AnimatedPromo } from './animated-promo'

/** Drop your MP4 at public/video/promo.mp4 — it is played here automatically. */
export const PROMO_VIDEO_PATH = '/video/promo.mp4'

const noopSubscribe = () => () => {}

type Mode = 'video' | 'animation'

export function PromoPlayer() {
  const { t } = useLanguage()
  const mounted = useSyncExternalStore(noopSubscribe, () => true, () => false)
  const [videoMissing, setVideoMissing] = useState(false)
  const [mode, setMode] = useState<Mode>('video')
  const showVideo = mode === 'video' && !videoMissing

  if (!mounted) return <div className="aspect-video w-full max-w-5xl rounded-2xl bg-muted/30" aria-busy="true" />

  return (
    <div className="relative mx-auto w-full max-w-5xl">
      <div className="fixed top-4 left-4 z-30">
        <PreferenceControls />
      </div>
      {!videoMissing && (
        <div className="fixed top-16 right-4 z-20 flex gap-1 rounded-full bg-black/40 p-1 backdrop-blur sm:top-4" role="group" aria-label={t('Choisir la version')}>
          <ModeButton active={mode === 'video'} onClick={() => setMode('video')} icon={<Film className="size-4" />} label={t('Vidéo')} />
          <ModeButton active={mode === 'animation'} onClick={() => setMode('animation')} icon={<Clapperboard className="size-4" />} label={t('Version animée')} />
        </div>
      )}

      {showVideo ? (
        <section className="flex w-full flex-col items-center text-foreground">
          <h1 className="sr-only">{t('Vidéo promotionnelle SmartCV AI')}</h1>
          <div className="relative aspect-video w-full overflow-hidden rounded-2xl bg-black shadow-2xl">
            <video
              src={asset(PROMO_VIDEO_PATH)}
              poster={asset('/logo-full.svg')}
              controls
              autoPlay
              playsInline
              preload="metadata"
              onError={() => setVideoMissing(true)}
              className="absolute inset-0 size-full bg-black object-contain"
            >
              {t('Votre navigateur ne prend pas en charge la lecture de vidéos.')}
            </video>
          </div>
          <div className="mt-4 flex h-11 w-full items-center justify-center">
            <Link href="/" className="inline-flex items-center gap-2 text-sm text-foreground/75 hover:text-foreground">
              <ArrowLeft className="size-4" /> {t('Retour au site')}
            </Link>
          </div>
        </section>
      ) : (
        <AnimatedPromo />
      )}
    </div>
  )
}

function ModeButton({ active, onClick, icon, label }: { active: boolean; onClick: () => void; icon: React.ReactNode; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn('inline-flex min-h-9 items-center justify-center gap-1.5 rounded-full px-3 text-xs font-medium text-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/70', active ? 'bg-white/25' : 'hover:bg-white/10')}
    >
      {icon}
      {label}
    </button>
  )
}
