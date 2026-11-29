import type { Metadata } from 'next'
import { AuthForm } from '@/components/auth/auth-form'

export const metadata: Metadata = { title: 'Créer un compte — SmartCV AI' }

export default async function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ verification?: string | string[] }>
}) {
  const { verification } = await searchParams
  return <AuthForm mode="register" initialVerificationPending={verification === 'pending'} />
}
