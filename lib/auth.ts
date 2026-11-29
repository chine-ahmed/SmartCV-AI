import { after } from 'next/server'
import { betterAuth } from 'better-auth'
import { createPasswordResetEmailJob, createVerificationEmailJob } from '@/lib/email'
import { pool } from '@/lib/db'

function getOrigin(value?: string) {
  if (!value) return []
  try {
    return [new URL(value.includes('://') ? value : `https://${value}`).origin]
  } catch {
    return []
  }
}

const trustedOrigins = Array.from(new Set([
  ...getOrigin(process.env.BETTER_AUTH_URL),
  ...(process.env.NODE_ENV === 'development'
    ? [
        'http://localhost:3000',
        ...getOrigin(process.env.V0_RUNTIME_URL),
        ...getOrigin(process.env.V0_DEV_APP_URL),
        ...getOrigin(process.env.V0_BUILD_URL),
        ...getOrigin(process.env.V0_SANDBOX_URL),
      ]
    : []),
  ...(process.env.NODE_ENV === 'production'
    ? [
        ...getOrigin(process.env.VERCEL_URL),
        ...getOrigin(process.env.VERCEL_PROJECT_PRODUCTION_URL),
      ]
    : []),
]))

export const auth = betterAuth({
  database: pool,
  baseURL:
    process.env.BETTER_AUTH_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL
      ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
      : process.env.VERCEL_URL
        ? `https://${process.env.VERCEL_URL}`
        : process.env.V0_RUNTIME_URL),
  emailAndPassword: {
    enabled: true,
    autoSignIn: true,
    requireEmailVerification: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, url }) => {
      try {
        const sendEmail = createPasswordResetEmailJob(user.email, url, user.name)
        after(async () => {
          try {
            await sendEmail()
          } catch (error) {
            const code = error && typeof error === 'object' && 'code' in error ? String(error.code) : 'UNKNOWN'
            console.error('[SmartCV] Password reset email delivery failed:', code)
          }
        })
      } catch (error) {
        const code = error && typeof error === 'object' && 'code' in error ? String(error.code) : 'UNKNOWN'
        console.error('[SmartCV] Password reset email setup failed:', code)
      }
    },
  },
  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: true,
    sendVerificationEmail: async ({ user, url }) => {
      const sendEmail = createVerificationEmailJob(user.email, url, user.name)
      after(async () => {
        try {
          await sendEmail()
        } catch (error) {
          const code = error && typeof error === 'object' && 'code' in error ? String(error.code) : 'UNKNOWN'
          console.error('[SmartCV] Verification email delivery failed:', code)
        }
      })
    },
  },
  user: {
    additionalFields: {
      username: { type: 'string', required: true, input: true },
      phone: { type: 'string', required: false, input: true },
      city: { type: 'string', required: false, input: true },
      jobTitle: { type: 'string', required: false, input: true },
    },
  },
  trustedOrigins,
  session: {
    expiresIn: 60 * 60 * 24 * 7,
    updateAge: 60 * 60 * 24,
  },
  ...(process.env.NODE_ENV === 'development'
    ? {
        advanced: {
          defaultCookieAttributes: {
            sameSite: 'none' as const,
            secure: true,
          },
        },
      }
    : {}),
})
