import { SiteHeader } from '@/components/landing/site-header'
import { Hero } from '@/components/landing/hero'
import { Features, FinalCta, HowItWorks, Problem, PromoTeaser, SiteFooter } from '@/components/landing/sections'

export default function HomePage() {
  return (
    <>
      <SiteHeader />
      <main>
        <Hero />
        <Problem />
        <Features />
        <HowItWorks />
        <PromoTeaser />
        <FinalCta />
      </main>
      <SiteFooter />
    </>
  )
}
