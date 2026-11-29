'use client'

import { inferAdditionalFields } from 'better-auth/client/plugins'
import { createAuthClient } from 'better-auth/react'
import { BASE_PATH } from '@/lib/base-path'
import type { auth } from '@/lib/auth'

const baseURL = typeof window === 'undefined' ? undefined : new URL(BASE_PATH || '/', window.location.origin).origin + BASE_PATH

export const authClient = createAuthClient({
  baseURL,
  plugins: [inferAdditionalFields<typeof auth>()],
})
