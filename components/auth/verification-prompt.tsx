'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Loader2, MailCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { authClient } from '@/lib/auth-client'
import { useLanguage } from '@/lib/i18n'
import { BASE_PATH } from '@/lib/base-path'

export function VerificationPrompt({ initialEmail }: { initialEmail: string }) {
  const { t } = useLanguage()
  const [email, setEmail] = useState(initialEmail)
  const [sending, setSending] = useState(false)
  const [message, setMessage] = useState('')

  async function resendVerificationEmail(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSending(true)
    setMessage('')

    try {
      const result = await authClient.sendVerificationEmail({
        email: email.trim().toLowerCase(),
        callbackURL: `${BASE_PATH}/dashboard/profil/`,
      })
      setMessage(result.error
        ? 'Impossible d’envoyer l’e-mail pour le moment. Réessayez plus tard.'
        : 'Si cette adresse correspond à un compte en attente de validation, un lien de vérification vient d’être envoyé.')
    } catch {
      setMessage('Impossible d’envoyer l’e-mail pour le moment. Réessayez plus tard.')
    } finally {
      setSending(false)
    }
  }

  return (
    <section aria-labelledby="verification-title" className="flex flex-col">
      <div className="mb-5 flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
        <MailCheck aria-hidden="true" className="size-6" />
      </div>
      <h1 id="verification-title" className="text-3xl font-bold">{t('Vérifiez votre adresse e-mail')}</h1>
      <p className="mt-2 text-muted-foreground">{t('Avant de continuer, confirmez votre adresse e-mail.')}</p>
      <p id="verification-help" className="mt-4 text-sm text-muted-foreground">
        {t('Consultez votre boîte de réception et vos courriers indésirables. Vous pouvez demander un nouvel e-mail ci-dessous.')}
      </p>

      <form onSubmit={resendVerificationEmail} className="mt-6 flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="verification-email">{t('Adresse e-mail')}</Label>
          <Input
            id="verification-email"
            type="email"
            required
            autoComplete="email"
            value={email}
            aria-describedby="verification-help"
            className="h-10"
            onChange={(event) => {
              setEmail(event.target.value)
              setMessage('')
            }}
          />
        </div>
        {message && <p role="status" aria-live="polite" className="rounded-lg bg-muted px-3 py-2 text-sm">{t(message)}</p>}
        <Button type="submit" size="lg" className="h-11 w-full text-base" disabled={sending || !email.trim()} aria-busy={sending}>
          {sending && <Loader2 className="animate-spin" data-icon="inline-start" />}
          {t(sending ? 'Envoi en cours…' : 'Renvoyer l’e-mail de vérification')}
        </Button>
      </form>

      <p className="mt-8 text-center text-sm text-muted-foreground">
        {t('Vous avez déjà vérifié votre adresse ?')}{' '}
        <Link href="/connexion/" className="font-medium text-primary hover:underline">{t('Se connecter')}</Link>
      </p>
    </section>
  )
}
