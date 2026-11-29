import type { Metadata, Viewport } from 'next'
import { Inter, Space_Grotesk } from 'next/font/google'
import { cookies } from 'next/headers'
import { Toaster } from '@/components/ui/sonner'
import { ChatWidget } from '@/components/chat/chat-widget'
import { AppProviders } from '@/components/providers'
import './globals.css'

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' })
const grotesk = Space_Grotesk({ subsets: ['latin'], variable: '--font-grotesk' })

export const metadata: Metadata = {
  title: 'SmartCV AI — Le gestionnaire intelligent de CV',
  description:
    'Créez, analysez et adaptez votre CV avec l\u2019intelligence artificielle. Score sur 100, adaptation aux offres, lettres de motivation et suivi des candidatures.',
  keywords: ['CV', 'intelligence artificielle', 'lettre de motivation', 'emploi', 'ISET Djerba', 'SmartCV AI'],
}

export const viewport: Viewport = {
  colorScheme: 'light dark',
  themeColor: '#334e68',
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  const savedLocale = (await cookies()).get('smartcv-locale')?.value
  const locale = savedLocale === 'en' ? 'en' : 'fr'

  return (
    <html lang={locale} className={`${inter.variable} ${grotesk.variable} bg-background`} suppressHydrationWarning>
      <body className="font-sans antialiased">
        <AppProviders initialLocale={locale}>
          {children}
          <ChatWidget />
          <Toaster position="top-center" richColors />
        </AppProviders>
      </body>
    </html>
  )
}
