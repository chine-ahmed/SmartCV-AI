import Link from 'next/link'
import { asset } from '@/lib/base-path'
import { cn } from '@/lib/utils'

export function LogoMark({ className, alt = '' }: { className?: string; alt?: string }) {
  return (
    <img
      src={asset('/logo-mark.svg')}
      alt={alt}
      aria-hidden={alt ? undefined : true}
      width={36}
      height={36}
      className={cn('block size-9 shrink-0 rounded-lg motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:scale-105', className)}
    />
  )
}

export function Logo({ className, light = false, href = '/', showName = true }: { className?: string; light?: boolean; href?: string; showName?: boolean }) {
  return (
    <Link
      href={href}
      className={cn('group inline-flex items-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring', showName && 'gap-2.5', className)}
      aria-label="SmartCV AI — Accueil"
    >
      <LogoMark />
      {showName && (
        <span className={cn('font-heading text-lg font-bold tracking-tight', light ? 'text-white' : 'text-foreground')}>
          SmartCV <span className={light ? 'text-accent' : 'text-primary'}>AI</span>
        </span>
      )}
    </Link>
  )
}
