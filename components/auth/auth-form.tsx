'use client'

import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useState } from 'react'
import { ChevronDown, Eye, EyeOff, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { Logo } from '@/components/brand/logo'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/utils'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { authClient } from '@/lib/auth-client'
import { useLanguage } from '@/lib/i18n'
import { PreferenceControls } from '@/components/ui/preference-controls'
import { VerificationPrompt } from '@/components/auth/verification-prompt'
import { BASE_PATH } from '@/lib/base-path'

type FieldErrors = Record<string, string>
type AuthMode = 'login' | 'register'

function FieldError({ id, message }: { id: string; message?: string }) {
  const { t } = useLanguage()
  return message ? <p id={id} className="text-xs text-destructive">{t(message)}</p> : null
}

function authFailureMessage(mode: AuthMode) {
  return mode === 'login'
    ? 'Adresse e-mail ou mot de passe incorrect. Si vous n’avez pas encore de compte, créez-en un.'
    : 'Impossible de créer le compte avec ces informations. Vérifiez les champs ou connectez-vous.'
}

export function AuthForm({ mode, initialVerificationPending = false }: { mode: AuthMode; initialVerificationPending?: boolean }) {
  const router = useRouter()
  const { t } = useLanguage()
  const { data: session } = authClient.useSession()
  const [loading, setLoading] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({})
  const [formError, setFormError] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [additionalDetailsOpen, setAdditionalDetailsOpen] = useState(false)
  const [pendingVerificationEmail, setPendingVerificationEmail] = useState<string | null>(initialVerificationPending ? '' : null)
  const isRegister = mode === 'register'

  useEffect(() => {
    if (!session?.user) return
    if (!session.user.emailVerified) {
      setPendingVerificationEmail((current) => current ?? session.user.email)
      return
    }
    router.replace(isRegister ? '/dashboard/profil/' : '/dashboard/')
  }, [session?.user, isRegister, router])

  function clearFieldError(field: string) {
    setFieldErrors((current) => {
      if (!(field in current)) return current
      const next = { ...current }
      delete next[field]
      return next
    })
    setFormError('')
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const fd = new FormData(e.currentTarget)
    const prenom = String(fd.get('prenom') || '').trim()
    const nom = String(fd.get('nom') || '').trim()
    const username = String(fd.get('username') || '').trim().toLowerCase()
    const email = String(fd.get('email') || '').trim().toLowerCase()
    const password = String(fd.get('password') || '')
    const confirm = String(fd.get('confirm') || '')
    const phone = String(fd.get('phone') || '').trim()
    const city = String(fd.get('city') || '').trim()
    const jobTitle = String(fd.get('jobTitle') || '').trim()
    const validation: FieldErrors = {}

    if (isRegister) {
      if (!prenom) validation.prenom = 'Saisissez votre prénom.'
      if (!nom) validation.nom = 'Saisissez votre nom.'
      if (!username) validation.username = 'Choisissez un nom d’utilisateur.'
      else if (!/^[a-z0-9_-]{3,24}$/.test(username)) {
        validation.username = 'Utilisez 3 à 24 lettres, chiffres, tirets ou tirets bas.'
      }
      if (phone && !/^[+\d().\s-]{7,40}$/.test(phone)) {
        validation.phone = 'Saisissez un numéro de téléphone valide.'
      }
      if (city.length > 120) validation.city = 'La ville doit contenir 120 caractères maximum.'
      if (jobTitle.length > 120) validation.jobTitle = 'Le poste doit contenir 120 caractères maximum.'
    }

    if (!email) validation.email = 'Saisissez votre adresse e-mail.'
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      validation.email = 'Saisissez une adresse e-mail valide.'
    }
    if (!password) validation.password = 'Saisissez votre mot de passe.'
    else if (isRegister && password.length < 8) {
      validation.password = 'Le mot de passe doit contenir au moins 8 caractères.'
    } else if (password.length > 128) {
      validation.password = 'Le mot de passe ne peut pas dépasser 128 caractères.'
    }
    if (isRegister && !confirm) validation.confirm = 'Confirmez votre mot de passe.'
    else if (isRegister && password !== confirm) {
      validation.confirm = 'Les mots de passe ne correspondent pas.'
    }

    setFieldErrors(validation)
    setFormError('')
    if (Object.keys(validation).length > 0) return

    setLoading(true)
    try {
      const result = isRegister
        ? await authClient.signUp.email({
            email,
            password,
            name: `${prenom} ${nom}`,
            username,
            phone,
            city,
            jobTitle,
            callbackURL: `${BASE_PATH}/dashboard/profil/`,
          })
        : await authClient.signIn.email({ email, password })

      if (result.error) {
        const code = String(result.error.code || '').toUpperCase()
        if (!isRegister && code.includes('EMAIL_NOT_VERIFIED')) {
          setPendingVerificationEmail(email)
        } else if (code.includes('USERNAME')) {
          setFieldErrors({ username: 'Ce nom d’utilisateur est déjà utilisé. Choisissez-en un autre.' })
        } else if (code === 'INVALID_EMAIL') {
          setFieldErrors({ email: 'Saisissez une adresse e-mail valide.' })
        } else {
          setFormError(authFailureMessage(mode))
        }
        return
      }

      if (isRegister) {
        setPendingVerificationEmail(email)
        return
      }

      toast.success(t('Connexion réussie'))
      router.push('/dashboard/')
      router.refresh()
    } catch {
      setFormError('Service indisponible pour le moment. Vérifiez votre connexion et réessayez.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="grid min-h-dvh w-full bg-background lg:grid-cols-2">
      <div className="flex flex-col px-4 py-6 sm:px-12 sm:py-8">
        <div className="smartcv-enter flex items-center justify-between gap-3">
          <Logo showName={false} className="shrink-0" />
          <PreferenceControls />
        </div>
        <div className="smartcv-enter-delayed mx-auto my-auto flex w-full max-w-sm flex-col justify-center rounded-3xl border border-border/70 bg-card/85 px-5 py-7 shadow-xl shadow-primary/5 backdrop-blur-xl sm:px-8 sm:py-8">
          {pendingVerificationEmail !== null ? (
            <VerificationPrompt initialEmail={pendingVerificationEmail} />
          ) : (
            <>
              <h1 className="font-heading text-3xl font-bold tracking-tight text-balance">{t(isRegister ? 'Créer votre compte' : 'Bon retour !')}</h1>
              <p className="mt-2 max-w-sm leading-relaxed text-muted-foreground">
                {t(isRegister ? 'Commencez à construire un CV qui se démarque.' : 'Connectez-vous pour retrouver votre CV.')}
              </p>

              <form onSubmit={onSubmit} className="smartcv-auth-fields mt-8 flex flex-col gap-4" noValidate>
            {isRegister && (
              <>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="prenom">{t('Prénom')}</Label>
                    <Input
                      id="prenom"
                      name="prenom"
                      required
                      maxLength={80}
                      autoComplete="given-name"
                      className="h-10"
                      aria-invalid={Boolean(fieldErrors.prenom)}
                      aria-describedby={fieldErrors.prenom ? 'prenom-error' : undefined}
                      onChange={() => clearFieldError('prenom')}
                    />
                    <FieldError id="prenom-error" message={fieldErrors.prenom} />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="nom">{t('Nom')}</Label>
                    <Input
                      id="nom"
                      name="nom"
                      required
                      maxLength={80}
                      autoComplete="family-name"
                      className="h-10"
                      aria-invalid={Boolean(fieldErrors.nom)}
                      aria-describedby={fieldErrors.nom ? 'nom-error' : undefined}
                      onChange={() => clearFieldError('nom')}
                    />
                    <FieldError id="nom-error" message={fieldErrors.nom} />
                  </div>
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="username">{t('Nom d’utilisateur')}</Label>
                  <Input
                    id="username"
                    name="username"
                    required
                    minLength={3}
                    maxLength={24}
                    autoComplete="username"
                    placeholder="amina_dev"
                    className="h-10"
                    aria-invalid={Boolean(fieldErrors.username)}
                    aria-describedby={fieldErrors.username ? 'username-help username-error' : 'username-help'}
                    onChange={() => clearFieldError('username')}
                  />
                  <p id="username-help" className="text-xs text-muted-foreground">
                    {t('3 à 24 caractères : lettres, chiffres, tirets et tirets bas.')}
                  </p>
                  <FieldError id="username-error" message={fieldErrors.username} />
                </div>
              </>
            )}

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="email">{t('Adresse e-mail')}</Label>
              <Input
                id="email"
                name="email"
                type="email"
                required
                autoComplete="email"
                placeholder={t('vous@exemple.com')}
                className="h-10"
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? 'email-error' : undefined}
                onChange={() => clearFieldError('email')}
              />
              <FieldError id="email-error" message={fieldErrors.email} />
            </div>

            <div className={isRegister ? 'grid grid-cols-1 gap-3 sm:grid-cols-2' : ''}>
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="password">{t('Mot de passe')}</Label>
                <div className="relative">
                  <Input
                    id="password"
                    name="password"
                    type={showPw ? 'text' : 'password'}
                    required
                    minLength={isRegister ? 8 : undefined}
                    maxLength={128}
                    autoComplete={isRegister ? 'new-password' : 'current-password'}
                    className="h-10 pr-10"
                    aria-invalid={Boolean(fieldErrors.password)}
                    aria-describedby={fieldErrors.password ? 'password-error' : isRegister ? 'password-help' : undefined}
                    onChange={() => clearFieldError('password')}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPw((current) => !current)}
                    aria-label={t(showPw ? 'Masquer le mot de passe' : 'Afficher le mot de passe')}
                    className="absolute inset-y-0 right-0 flex w-10 items-center justify-center rounded-r-lg text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring"
                  >
                    {showPw ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                  </button>
                </div>
                {isRegister && <p id="password-help" className="text-xs text-muted-foreground">{t('8 caractères minimum.')}</p>}
                {!isRegister && (
                  <Link href="/mot-de-passe-oublie/" className="self-end text-sm font-medium text-primary hover:underline">
                    {t('Mot de passe oublié ?')}
                  </Link>
                )}
                <FieldError id="password-error" message={fieldErrors.password} />
              </div>
              {isRegister && (
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="confirm">{t('Confirmation')}</Label>
                  <Input
                    id="confirm"
                    name="confirm"
                    type={showPw ? 'text' : 'password'}
                    required
                    maxLength={128}
                    autoComplete="new-password"
                    className="h-10"
                    aria-invalid={Boolean(fieldErrors.confirm)}
                    aria-describedby={fieldErrors.confirm ? 'confirm-error' : undefined}
                    onChange={() => clearFieldError('confirm')}
                  />
                  <FieldError id="confirm-error" message={fieldErrors.confirm} />
                </div>
              )}
            </div>

            {isRegister && (
              <section className="border-t border-border/70 pt-4">
                <button
                  type="button"
                  aria-expanded={additionalDetailsOpen}
                  aria-controls="auth-optional-fields"
                  onClick={() => setAdditionalDetailsOpen((open) => !open)}
                  className="group flex w-full items-center justify-between gap-3 rounded-lg text-left text-sm font-semibold text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-card"
                >
                  <span>{t('Informations complémentaires (facultatif)')}</span>
                  <ChevronDown aria-hidden className={cn('size-4 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none', additionalDetailsOpen && 'rotate-180')} />
                </button>
                <div
                  id="auth-optional-fields"
                  aria-hidden={!additionalDetailsOpen}
                  className={cn('grid transition-[grid-template-rows,opacity] duration-300 ease-out motion-reduce:transition-none', additionalDetailsOpen ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0')}
                >
                  <div className="min-h-0 overflow-hidden" inert={!additionalDetailsOpen}>
                    <p className="mb-3 mt-3 text-xs text-muted-foreground">{t('Elles préremplissent votre CV et restent modifiables.')}</p>
                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div className="flex flex-col gap-1.5">
                        <Label htmlFor="phone">{t('Téléphone')}</Label>
                        <Input
                          id="phone"
                          name="phone"
                          type="tel"
                          maxLength={40}
                          autoComplete="tel"
                          className="h-10"
                          aria-invalid={Boolean(fieldErrors.phone)}
                          aria-describedby={fieldErrors.phone ? 'phone-error' : undefined}
                          onChange={() => clearFieldError('phone')}
                        />
                        <FieldError id="phone-error" message={fieldErrors.phone} />
                      </div>
                      <div className="flex flex-col gap-1.5">
                        <Label htmlFor="city">{t('Ville')}</Label>
                        <Input
                          id="city"
                          name="city"
                          maxLength={120}
                          autoComplete="address-level2"
                          className="h-10"
                          aria-invalid={Boolean(fieldErrors.city)}
                          aria-describedby={fieldErrors.city ? 'city-error' : undefined}
                          onChange={() => clearFieldError('city')}
                        />
                        <FieldError id="city-error" message={fieldErrors.city} />
                      </div>
                    </div>
                    <div className="flex flex-col gap-1.5">
                      <Label htmlFor="jobTitle">{t('Poste recherché')}</Label>
                      <Input
                        id="jobTitle"
                        name="jobTitle"
                        maxLength={120}
                        autoComplete="organization-title"
                        placeholder={t('Ex. Développeuse web')}
                        className="h-10"
                        aria-invalid={Boolean(fieldErrors.jobTitle)}
                        aria-describedby={fieldErrors.jobTitle ? 'jobTitle-error' : undefined}
                        onChange={() => clearFieldError('jobTitle')}
                      />
                      <FieldError id="jobTitle-error" message={fieldErrors.jobTitle} />
                    </div>
                  </div>
                </div>
              </section>
            )}

            {Object.keys(fieldErrors).length > 0 && (
              <div role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
                <p className="font-medium">{t('Corrigez les champs suivants :')}</p>
                <ul className="mt-1 list-inside list-disc">
                  {Object.entries(fieldErrors).map(([field, message]) => <li key={field}>{t(message)}</li>)}
                </ul>
              </div>
            )}
            {formError && (
              <p role="alert" className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive">
                {t(formError)}
              </p>
            )}

            <Button type="submit" size="lg" className="smartcv-interactive h-11 w-full text-base shadow-sm shadow-primary/10 hover:shadow-md" disabled={loading}>
              {loading && <Loader2 className="animate-spin" data-icon="inline-start" />}
              {t(isRegister ? 'Créer mon compte' : 'Se connecter')}
            </Button>
          </form>

              <p className="mt-8 text-center text-sm text-muted-foreground">
                {t(isRegister ? 'Déjà inscrit ?' : 'Pas encore de compte ?')}{' '}
                <Link href={isRegister ? '/connexion/' : '/inscription/'} className="font-medium text-primary hover:underline">
                  {t(isRegister ? 'Se connecter' : 'Créer un compte')}
                </Link>
              </p>
            </>
          )}
        </div>
      </div>

      <aside className="relative hidden min-h-dvh flex-col justify-between overflow-hidden bg-sidebar p-12 text-sidebar-foreground lg:sticky lg:top-0 lg:flex lg:h-dvh lg:self-start">
        <div aria-hidden className="smartcv-auth-ambient smartcv-auth-ambient-primary absolute -top-24 -right-24 size-96 rounded-full bg-primary/40 blur-3xl" />
        <div aria-hidden className="smartcv-auth-ambient smartcv-auth-ambient-accent absolute -bottom-32 -left-16 size-80 rounded-full bg-accent/20 blur-3xl" />
        <p className="smartcv-enter relative text-sm font-semibold tracking-wider text-accent uppercase">SmartCV AI</p>
        <blockquote className="smartcv-auth-quote relative max-w-xl">
          <p className="font-heading text-3xl leading-snug font-semibold text-balance">
            {t('« Mon score est passé de 48 à 91. Trois semaines plus tard, j’avais deux entretiens. »')}
          </p>
          <footer className="mt-6 text-sm text-sidebar-foreground/70">{t('Amine K. — Étudiant en Licence Informatique')}</footer>
        </blockquote>
        <ul className="relative grid grid-cols-3 gap-4 text-sm">
          {[
            ['100', 'Score max'],
            ['4', 'Modèles de CV'],
            ['3', 'Tons de lettre'],
          ].map(([n, l]) => (
            <li key={l} className="smartcv-auth-stat rounded-2xl border border-sidebar-border/80 bg-sidebar-accent/40 p-4">
              <p className="font-heading text-2xl font-bold text-accent">{n}</p>
              <p className="text-sidebar-foreground/70">{t(l)}</p>
            </li>
          ))}
        </ul>
      </aside>
    </div>
  )
}
