import { cn } from '@/lib/utils'

export function scoreColor(score: number) {
  if (score >= 80) return 'stroke-[oklch(0.68_0.16_162)] text-[oklch(0.5_0.14_162)]'
  if (score >= 60) return 'stroke-primary text-primary'
  if (score >= 40) return 'stroke-[oklch(0.72_0.15_60)] text-[oklch(0.55_0.15_60)]'
  return 'stroke-destructive text-destructive'
}

export function ScoreRing({ score, size = 140, label }: { score: number; size?: number; label?: string }) {
  const r = 15.5
  const c = 2 * Math.PI * r
  const color = scoreColor(score)
  return (
    <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }} role="img" aria-label={`Score ${score} sur 100`}>
      <svg viewBox="0 0 36 36" className="size-full -rotate-90">
        <circle cx="18" cy="18" r={r} fill="none" className="stroke-muted" strokeWidth="3" />
        <circle
          cx="18"
          cy="18"
          r={r}
          fill="none"
          className={cn('transition-[stroke-dashoffset] duration-700', color)}
          strokeWidth="3"
          strokeLinecap="round"
          strokeDasharray={c}
          strokeDashoffset={c - (c * score) / 100}
        />
      </svg>
      <div className="absolute text-center">
        <p className={cn('font-heading font-bold leading-none', color)} style={{ fontSize: size * 0.28 }}>
          {score}
        </p>
        {label && <p className="mt-1 text-xs text-muted-foreground">{label}</p>}
      </div>
    </div>
  )
}
