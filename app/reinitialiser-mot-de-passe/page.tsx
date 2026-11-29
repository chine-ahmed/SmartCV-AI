import type { Metadata } from 'next'
import { ResetPasswordForm } from '@/components/auth/reset-password-form'

export const metadata: Metadata = {
  title: 'Réinitialiser le mot de passe — SmartCV AI',
  description: 'Choisissez un nouveau mot de passe pour votre compte SmartCV AI.',
}

type ResetPasswordPageProps = {
  searchParams: Promise<{
    token?: string | string[]
    error?: string | string[]
    status?: string | string[]
  }>
}

function firstValue(value?: string | string[]) {
  return Array.isArray(value) ? value[0] ?? '' : value ?? ''
}

export default async function ResetPasswordPage({ searchParams }: ResetPasswordPageProps) {
  const query = await searchParams
  const token = firstValue(query.token)
  const error = firstValue(query.error)
  const status = firstValue(query.status)

  return (
    <ResetPasswordForm
      token={token}
      invalidToken={error.toUpperCase() === 'INVALID_TOKEN'}
      completed={status === 'success'}
    />
  )
}
