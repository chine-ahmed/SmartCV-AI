'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { ArrowLeft, CheckCircle2, KeyRound, Loader2 } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Logo } from '@/components/brand/logo'
import { PreferenceControls } from '@/components/ui/preference-controls'
import { authClient } from '@/lib/auth-client'
import { useLanguage } from '@/lib/i18n'

type ResetPasswordFormProps = {
  token: string
  invalidToken?: boolean
  completed?: boolean
}

export function ResetPasswordForm({ token, invalidToken = false, completed = false }: ResetPasswordFormProps) {
  const router = useRouter()
  const { t } = useLanguage()
  const [password, setPassword] = useState('')
  const [confirmation, setConfirmation] = useState('')
  const [passwordError, setPasswordError] = useState('')
  const [confirmationError, setConfirmationError] = useState('')
  const [formError, setFormError] = useState('')
  const [saving, setSaving] = useState(false)
  const [finished, setFinished] = useState(completed)
  const hasValidToken = Boolean(token) && !invalidToken

  async function resetPassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setPasswordError('')
    setConfirmationError('')
    setFormError('')

    if (password.length < 8) {
      setPasswordError('Le mot de passe doit contenir au moins 8 caractères.')
      return
    }
    if (password.length > 128) {
      setPasswordError('Le mot de passe ne peut pas dépasser 128 caractères.')
      return
    }
    if (password !== confirmation) {
      setConfirmationError('Les mots de passe ne correspondent pas.')
      return
    }

    setSaving(true)
    try {
      const result = await authClient.resetPassword({ newPassword: password, token })
      if (result.error) {
        setFormError('Lien invalide ou expiré. Demandez un nouveau lien de réinitialisation.')
        return
      }

      setPassword('')
      setConfirmation('')
      setFinished(true)
      router.replace('/reinitialiser-mot-de-passe/?status=success')
    } catch {
      setFormError('Impossible de réinitialiser le mot de passe pour le moment. Réessayez plus tard.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <main className="flex min-h-dvh items-center justify-center bg-background px-4 py-10">
      <div className="w-full max-w-md">
        <header className="mb-8 flex items-center justify-between gap-3">
          <Logo className="shrink-0 gap-2 [&>img]:size-8 sm:[&>img]:size-9" />
          <PreferenceControls />
        </header>
        <section aria-labelledby="reset-password-title" className="rounded-3xl border border-border/70 bg-card/80 p-6 shadow-lg shadow-primary/5 backdrop-blur-sm sm:p-8">
          <div className="mb-5 flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            {finished ? <CheckCircle2 aria-hidden="true" className="size-6" /> : <KeyRound aria-hidden="true" className="size-6" />}
          </div>
          <h1 id="reset-password-title" className="text-3xl font-bold">
            {finished ? t('Mot de passe réinitialisé') : t('Réinitialiser votre mot de passe')}
          </h1>

          {finished ? (
            <>
              <p className="mt-2 text-muted-foreground">{t('Votre mot de passe a été mis à jour. Vous pouvez maintenant vous connecter.')}</p>
              <Button className="mt-6 h-11 w-full text-base" render={<Link href="/connexion/" />}>
                {t('Retour à la connexion')}
              </Button>
            </>
          ) : !hasValidToken ? (
            <>
              <p role="alert" className="mt-3 rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {t('Lien invalide ou expiré. Demandez un nouveau lien de réinitialisation.')}
              </p>
              <Button className="mt-6 h-11 w-full text-base" render={<Link href="/mot-de-passe-oublie/" />}>
                {t('Demander un nouveau lien')}
              </Button>
            </>
          ) : (
            <>
              <p className="mt-2 text-muted-foreground">{t('Entrez un nouveau mot de passe pour votre compte.')}</p>
              <form onSubmit={resetPassword} className="mt-6 flex flex-col gap-4" noValidate>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="new-password">{t('Nouveau mot de passe')}</Label>
                  <Input
                    id="new-password"
                    type="password"
                    required
                    minLength={8}
                    maxLength={128}
                    autoComplete="new-password"
                    value={password}
                    className="h-10"
                    aria-invalid={Boolean(passwordError)}
                    aria-describedby={passwordError ? 'new-password-error' : undefined}
                    onChange={(event) => {
                      setPassword(event.target.value)
                      setPasswordError('')
                      setFormError('')
                    }}
                  />
                  <p className="text-xs text-muted-foreground">{t('8 caractères minimum.')}</p>
                  {passwordError && <p id="new-password-error" role="alert" className="text-xs text-destructive">{t(passwordError)}</p>}
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="confirm-new-password">{t('Confirmer le nouveau mot de passe')}</Label>
                  <Input
                    id="confirm-new-password"
                    type="password"
                    required
                    minLength={8}
                    maxLength={128}
                    autoComplete="new-password"
                    value={confirmation}
                    className="h-10"
                    aria-invalid={Boolean(confirmationError)}
                    aria-describedby={confirmationError ? 'confirm-new-password-error' : undefined}
                    onChange={(event) => {
                      setConfirmation(event.target.value)
                      setConfirmationError('')
                      setFormError('')
                    }}
                  />
                  {confirmationError && <p id="confirm-new-password-error" role="alert" className="text-xs text-destructive">{t(confirmationError)}</p>}
                </div>
                {formError && <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">{t(formError)}</p>}
                <Button type="submit" size="lg" className="h-11 w-full text-base" disabled={saving} aria-busy={saving}>
                  {saving && <Loader2 className="animate-spin" data-icon="inline-start" />}
                  {t(saving ? 'Envoi en cours…' : 'Enregistrer le nouveau mot de passe')}
                </Button>
              </form>
            </>
          )}

          {!finished && (
            <Link href="/connexion/" className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-primary hover:underline">
              <ArrowLeft aria-hidden="true" className="size-4" />
              {t('Retour à la connexion')}
            </Link>
          )}
        </section>
      </div>
    </main>
  )
}
