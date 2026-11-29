'use client'

import Link from 'next/link'
import { usePathname, useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import {
  FileText,
  Gauge,
  KanbanSquare,
  LayoutDashboard,
  LogOut,
  Menu,
  PenLine,
  Settings,
  Target,
  UserRound,
  X,
} from 'lucide-react'
import { Logo } from '@/components/brand/logo'
import { logout, useAuth } from '@/lib/store'
import { cn } from '@/lib/utils'
import { useLanguage } from '@/lib/i18n'
import { PreferenceControls } from '@/components/ui/preference-controls'

const NAV = [
  { href: '/dashboard/', label: 'Tableau de bord', icon: LayoutDashboard },
  { href: '/dashboard/profil/', label: 'Mon profil & CV', icon: UserRound },
  { href: '/dashboard/cv/', label: 'Générer le CV', icon: FileText },
  { href: '/dashboard/analyse/', label: 'Analyse IA', icon: Gauge },
  { href: '/dashboard/adapter/', label: 'Adapter à une offre', icon: Target },
  { href: '/dashboard/lettre/', label: 'Lettre de motivation', icon: PenLine },
  { href: '/dashboard/candidatures/', label: 'Candidatures', icon: KanbanSquare },
  { href: '/dashboard/parametres/', label: 'Paramètres', icon: Settings },
]

export function DashboardShell({ children }: { children: React.ReactNode }) {
  const { user, ready, error } = useAuth()
  const { t } = useLanguage()
  const router = useRouter()
  const pathname = usePathname()
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (ready && !user && !error) router.replace('/connexion/')
  }, [ready, user, error, router])

  useEffect(() => setOpen(false), [pathname])

  if (error) {
    return (
      <main className="flex min-h-dvh items-center justify-center px-6 text-center">
        <p role="alert" className="max-w-md text-sm text-destructive">
          {t('Impossible de charger votre profil. Vérifiez votre connexion, puis rechargez la page.')}
        </p>
      </main>
    )
  }

  if (!ready || !user) {
    return (
      <div className="flex min-h-dvh items-center justify-center">
        <div className="size-8 animate-spin rounded-full border-4 border-primary border-t-transparent" aria-label={t('Chargement')} />
      </div>
    )
  }

  const normalized = pathname.endsWith('/') ? pathname : `${pathname}/`
  const initials = `${user.cv.prenom[0] ?? ''}${user.cv.nom[0] ?? ''}`.toUpperCase() || 'U'

  const sidebar = (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <div className="flex h-16 items-center justify-between px-5">
        <Logo light href="/dashboard/" />
        <button
          type="button"
          className="inline-flex size-10 items-center justify-center rounded-lg transition-colors hover:bg-sidebar-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring lg:hidden"
          onClick={() => setOpen(false)}
          aria-label={t('Fermer le menu')}
        >
          <X className="size-5" />
        </button>
      </div>
      <nav aria-label={t('Espace personnel')} className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {NAV.map((n) => {
          const active = normalized === n.href || normalized.endsWith(n.href)
          return (
            <Link
              key={n.href}
              href={n.href}
              aria-current={active ? 'page' : undefined}
              className={cn(
                'flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                active ? 'bg-sidebar-accent text-sidebar-accent-foreground' : 'text-sidebar-foreground/70 hover:bg-sidebar-accent/50 hover:text-sidebar-foreground',
              )}
            >
              <n.icon className={cn('size-4', active && 'text-sidebar-primary')} aria-hidden />
              {t(n.label)}
            </Link>
          )
        })}
      </nav>
      <div className="border-t border-sidebar-border p-3">
        <div className="flex items-center gap-3 rounded-lg px-2 py-2">
          {user.cv.photo ? (
            <img src={user.cv.photo} alt="" className="size-9 rounded-full object-cover" />
          ) : (
            <span className="flex size-9 items-center justify-center rounded-full bg-sidebar-primary text-sm font-bold text-sidebar-primary-foreground">
              {initials}
            </span>
          )}
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{`${user.cv.prenom} ${user.cv.nom}`.trim() || t('Utilisateur')}</p>
            <p className="truncate text-xs text-sidebar-foreground/60">{user.email}</p>
          </div>
          <button
            type="button"
            onClick={async () => {
              await logout()
              window.location.assign('/')
            }}
            aria-label={t('Se déconnecter')}
            className="inline-flex size-9 items-center justify-center rounded-lg text-sidebar-foreground/60 transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
          >
            <LogOut className="size-4" />
          </button>
        </div>
      </div>
    </div>
  )

  return (
    <div className="min-h-dvh lg:pl-64">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 lg:block print:hidden">{sidebar}</aside>
      {open && (
        <div className="fixed inset-0 z-40 lg:hidden print:hidden">
          <button type="button" className="absolute inset-0 bg-foreground/40" aria-label={t('Fermer le menu')} onClick={() => setOpen(false)} />
          <aside className="relative h-full w-72">{sidebar}</aside>
        </div>
      )}
      <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-3 border-b bg-background/90 px-4 backdrop-blur print:hidden">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setOpen(true)}
            aria-label={t('Ouvrir le menu')}
            className="inline-flex size-10 items-center justify-center rounded-lg transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:hidden"
          >
            <Menu className="size-5" />
          </button>
          <Logo href="/dashboard/" className="lg:hidden" />
        </div>
        <PreferenceControls />
      </header>
      <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8">{children}</main>
    </div>
  )
}

export function PageHeader({ title, description, actions }: { title: string; description?: string; actions?: React.ReactNode }) {
  const { t } = useLanguage()
  return (
    <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between print:hidden">
      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">{t(title)}</h1>
        {description && <p className="mt-1.5 max-w-2xl text-muted-foreground">{t(description)}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  )
}
