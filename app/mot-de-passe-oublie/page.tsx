import type { Metadata } from 'next'
import { ForgotPasswordForm } from '@/components/auth/forgot-password-form'

export const metadata: Metadata = {
  title: 'Mot de passe oublié — SmartCV AI',
  description: 'Demandez un lien sécurisé pour réinitialiser votre mot de passe SmartCV AI.',
}

export default function ForgotPasswordPage() {
  return <ForgotPasswordForm />
}
