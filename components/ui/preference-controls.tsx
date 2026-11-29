'use client'

import { useEffect, useState } from 'react'
import { useTheme } from 'next-themes'
import { Moon, Sun } from 'lucide-react'
import { useLanguage } from '@/lib/i18n'
import { cn } from '@/lib/utils'

export function PreferenceControls() {
  const { locale, setLocale, t } = useLanguage()
  const { resolvedTheme, setTheme } = useTheme()
  const [mounted, setMounted] = useState(false)

  useEffect(() => setMounted(true), [])

  const isDark = mounted && resolvedTheme === 'dark'

  return (
    <div className="flex shrink-0 items-center gap-2">
      <div role="group" aria-label={t('Langue')} className="inline-flex items-center gap-1 rounded-xl border border-border/80 bg-card/80 p-1 shadow-sm">
        <button
          type="button"
          aria-label="Français"
          aria-pressed={locale === 'fr'}
          onClick={() => setLocale('fr')}
          className={cn(
            'smartcv-interactive inline-flex size-10 items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            locale === 'fr' ? 'bg-primary/10 shadow-sm ring-1 ring-primary/20' : 'text-muted-foreground hover:bg-muted',
          )}
        >
          <svg aria-hidden="true" viewBox="0 0 24 16" className="h-[15px] w-[22px] overflow-hidden rounded-[3px] shadow-sm ring-1 ring-black/10">
            <rect width="8" height="16" fill="#002395" />
            <rect x="8" width="8" height="16" fill="#fff" />
            <rect x="16" width="8" height="16" fill="#ed2939" />
          </svg>
        </button>
        <button
          type="button"
          aria-label="English"
          aria-pressed={locale === 'en'}
          onClick={() => setLocale('en')}
          className={cn(
            'smartcv-interactive inline-flex size-10 items-center justify-center rounded-lg transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
            locale === 'en' ? 'bg-primary/10 shadow-sm ring-1 ring-primary/20' : 'text-muted-foreground hover:bg-muted',
          )}
        >
          <svg aria-hidden="true" viewBox="0 0 24 16" className="h-[15px] w-[22px] overflow-hidden rounded-[3px] shadow-sm ring-1 ring-black/10">
            <rect width="24" height="16" fill="#012169" />
            <path d="M0 0 24 16M24 0 0 16" stroke="#fff" strokeWidth="3.5" />
            <path d="M0 0 24 16M24 0 0 16" stroke="#c8102e" strokeWidth="1.5" />
            <path d="M12 0v16M0 8h24" stroke="#fff" strokeWidth="5" />
            <path d="M12 0v16M0 8h24" stroke="#c8102e" strokeWidth="2.7" />
          </svg>
        </button>
      </div>
      <button
        type="button"
        aria-label={t(isDark ? 'Passer en mode clair' : 'Passer en mode sombre')}
        aria-pressed={mounted && isDark}
        title={t(isDark ? 'Mode clair' : 'Mode sombre')}
        disabled={!mounted}
        onClick={() => setTheme(isDark ? 'light' : 'dark')}
        className="smartcv-interactive inline-flex size-10 items-center justify-center rounded-xl border border-border/80 bg-card/80 text-foreground shadow-sm transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-60"
      >
        {isDark ? <Sun className="size-4" aria-hidden /> : <Moon className="size-4" aria-hidden />}
      </button>
    </div>
  )
}
