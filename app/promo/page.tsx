import type { Metadata } from 'next'
import { PromoPlayer } from '@/components/promo/promo-player'

export const metadata: Metadata = {
  title: 'Vidéo promotionnelle — SmartCV AI',
  description: 'Découvrez SmartCV AI en 30 secondes.',
}

export default function PromoPage() {
  return (
    <main className="flex min-h-dvh w-full items-center justify-center bg-background px-4 py-16 text-foreground sm:px-8">
      <PromoPlayer />
    </main>
  )
}
