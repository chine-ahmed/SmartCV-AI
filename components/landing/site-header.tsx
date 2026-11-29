'use client'

import Link from 'next/link'
import { Logo } from '@/components/brand/logo'
import { buttonVariants } from '@/components/ui/button'
import { useAuth } from '@/lib/store'
import { cn } from '@/lib/utils'
import { useLanguage } from '@/lib/i18n'
import { PreferenceControls } from '@/components/ui/preference-controls'

const NAV = [
  { href: '/#fonctionnalites', label: 'Fonctionnalités' },
  { href: '/#comment', label: 'Comment ça marche' },
  { href: '/#video-guide', label: 'Guide vidéo' },
  { href: '/#about-us', label: 'À propos' },
]

function NavigationLinks({ mobile = false }: { mobile?: boolean }) {
  const { t } = useLanguage()

  return (
    <nav
      aria-label={t('Navigation principale')}
      className={mobile
        ? 'mx-auto flex w-full max-w-7xl gap-0.5 overflow-x-auto px-4 pb-2 sm:px-6 md:hidden'
        : 'hidden items-center gap-1 rounded-2xl border border-border/60 bg-card/50 p-1 md:flex lg:gap-1.5'}
    >
      {NAV.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className={cn(
            'shrink-0 whitespace-nowrap rounded-xl text-xs font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background',
            mobile ? 'px-1.5 py-2 text-[11px]' : 'px-2 py-2 lg:px-3 lg:text-[13px]',
          )}
        >
          {t(item.label)}
        </Link>
      ))}
    </nav>
  )
}

export function SiteHeader() {
  const { user, ready } = useAuth()
  const { t } = useLanguage()
  return (
    <header className="smartcv-enter sticky top-0 z-40 border-b border-border/70 bg-background/85 shadow-sm shadow-foreground/[0.025] backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:h-[72px] sm:gap-2 lg:gap-5 sm:px-6 lg:px-8">
        <Logo showName={false} className="shrink-0" />
        <NavigationLinks />
        <div className={cn('ml-auto flex shrink-0 items-center gap-1.5 transition-opacity sm:gap-2', ready ? 'opacity-100' : 'opacity-0')}>
          <PreferenceControls />
          {user ? (
            <Link href="/dashboard/" className={buttonVariants({ size: 'lg', className: 'h-9 rounded-xl px-3 text-xs sm:px-4 sm:text-sm' })}>
              {t('Mon espace')}
            </Link>
          ) : (
            <>
              <Link href="/connexion/" className={buttonVariants({ variant: 'ghost', size: 'lg', className: 'smartcv-interactive h-9 shrink-0 whitespace-nowrap rounded-xl px-2 text-xs lg:px-3 lg:text-sm' })}>
                <span className="lg:hidden">{t('Connexion')}</span>
                <span className="hidden lg:inline">{t('Se connecter')}</span>
              </Link>
              <Link href="/inscription/" className={buttonVariants({ size: 'lg', className: 'smartcv-interactive h-9 shrink-0 whitespace-nowrap rounded-xl px-2.5 text-xs shadow-sm lg:px-4 lg:text-sm' })}>
                <span className="lg:hidden">{t('Inscription')}</span>
                <span className="hidden lg:inline">{t('Créer un compte')}</span>
              </Link>
            </>
          )}
        </div>
      </div>
      <NavigationLinks mobile />
    </header>
  )
}
