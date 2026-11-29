'use client'

import Link from 'next/link'
import { useState } from 'react'
import { ArrowLeft, Loader2, MailCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Logo } from '@/components/brand/logo'
import { PreferenceControls } from '@/components/ui/preference-controls'
import { authClient } from '@/lib/auth-client'
import { asset } from '@/lib/base-path'
import { useLanguage } from '@/lib/i18n'

export function ForgotPasswordForm() {
  const { t } = useLanguage()
  const [email, setEmail] = useState('')
  const [sending, setSending] = useState(false)
  const [message, setMessage] = useState('')
  const isError = message === 'Impossible d’envoyer l’e-mail pour le moment. Réessayez plus tard.'

  async function requestReset(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSending(true)
    setMessage('')

    try {
      const redirectTo = new URL(asset('/reinitialiser-mot-de-passe/'), window.location.origin).toString()
      const result = await authClient.requestPasswordReset({
        email: email.trim().toLowerCase(),
        redirectTo,
      })
      setMessage(result.error
        ? 'Impossible d’envoyer l’e-mail pour le moment. Réessayez plus tard.'
        : 'Si un compte existe pour cette adresse, un lien de réinitialisation a été envoyé. Consultez votre boîte de réception et vos courriers indésirables.')
    } catch {
      setMessage('Impossible d’envoyer l’e-mail pour le moment. Réessayez plus tard.')
    } finally {
      setSending(false)
    }
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-md">
        <header className="mb-8 flex items-center justify-between gap-3">
          <Logo className="shrink-0 gap-2 [&>img]:size-8 sm:[&>img]:size-9" />
          <PreferenceControls />
        </header>
        <section aria-labelledby="forgot-password-title" className="rounded-3xl border border-border/70 bg-card/80 p-6 shadow-lg shadow-primary/5 backdrop-blur-sm sm:p-8">
          <div className="mb-5 flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <MailCheck aria-hidden="true" className="size-6" />
          </div>
          <h1 id="forgot-password-title" className="text-3xl font-bold">{t('Réinitialiser votre mot de passe')}</h1>
          <p className="mt-2 text-muted-foreground">{t('Demandez un lien sécurisé pour choisir un nouveau mot de passe.')}</p>

          <form onSubmit={requestReset} className="mt-6 flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <Label htmlFor="forgot-password-email">{t('Adresse e-mail')}</Label>
              <Input
                id="forgot-password-email"
                type="email"
                required
                maxLength={254}
                autoComplete="email"
                value={email}
                className="h-10"
                aria-invalid={Boolean(message && isError)}
                aria-describedby={message ? 'forgot-password-message' : undefined}
                onChange={(event) => {
                  setEmail(event.target.value)
                  setMessage('')
                }}
              />
            </div>
            {message && (
              <p
                id="forgot-password-message"
                role={isError ? 'alert' : 'status'}
                aria-live={isError ? 'assertive' : 'polite'}
                className={isError ? 'rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive' : 'rounded-lg bg-muted px-3 py-2 text-sm text-muted-foreground'}
              >
                {t(message)}
              </p>
            )}
            <Button type="submit" size="lg" className="h-11 w-full text-base" disabled={sending || !email.trim()} aria-busy={sending}>
              {sending && <Loader2 className="animate-spin" data-icon="inline-start" />}
              {t(sending ? 'Envoi en cours…' : 'Envoyer le lien de réinitialisation')}
            </Button>
          </form>

          <Link href="/connexion/" className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline">
            <ArrowLeft aria-hidden="true" className="size-4" />
            {t('Retour à la connexion')}
          </Link>
        </section>
      </div>
    </main>
  )
}
