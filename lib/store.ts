'use client'

import useSWR, { mutate as globalMutate } from 'swr'
import { authClient } from '@/lib/auth-client'
import { asset } from '@/lib/base-path'
import { defaultSettings, emptyCV } from './defaults'
import type { Application, CVData, Letter, ProfileData, PublicUser, UserSettings } from './types'

const PROFILE_PATH = asset('/api/profile')
let activeProfileKey: string | null = null
let saveQueue: Promise<void> = Promise.resolve()

async function fetchProfile(url: string): Promise<ProfileData> {
  const response = await fetch(url, { credentials: 'same-origin', cache: 'no-store' })
  if (!response.ok) throw new Error('Impossible de charger le profil.')
  return response.json() as Promise<ProfileData>
}

export function useAuth() {
  const { data: session, isPending: sessionPending } = authClient.useSession()
  const sessionUser = session?.user
  activeProfileKey = sessionUser ? `${PROFILE_PATH}?profile=${encodeURIComponent(sessionUser.id)}` : null
  const { data: profile, error: profileError } = useSWR(activeProfileKey, fetchProfile, {
    revalidateOnFocus: true,
    shouldRetryOnError: false,
  })

  const user: PublicUser | null = sessionUser && profile
    ? {
        id: sessionUser.id,
        email: sessionUser.email,
        name: sessionUser.name,
        createdAt: new Date(sessionUser.createdAt).toISOString(),
        ...profile,
      }
    : null

  return {
    user,
    ready: !sessionPending && (!sessionUser || profile !== undefined || profileError !== undefined),
    error: profileError,
  }
}

function persistProfile(key: string, profile: ProfileData) {
  const request = saveQueue.catch(() => undefined).then(async () => {
    const response = await fetch(PROFILE_PATH, {
      method: 'PUT',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(profile),
    })
    if (!response.ok) throw new Error('Profile save failed')
    const saved = (await response.json()) as ProfileData
    await globalMutate<ProfileData>(key, saved, { revalidate: false })
    return saved
  })
  saveQueue = request.then(() => undefined, () => undefined)
  return request
}

function mutateProfile(updater: (current: ProfileData) => ProfileData) {
  const key = activeProfileKey
  if (!key) return

  void globalMutate<ProfileData>(
    key,
    (current) => {
      if (!current) return current
      const next = updater(current)
      void persistProfile(key, next).catch((error: unknown) => {
        console.error('[SmartCV] Profile save failed:', error instanceof Error ? error.message : 'unknown error')
        void globalMutate(key)
      })
      return next
    },
    { revalidate: false },
  )
}

export function saveCV(cv: CVData, currentProfile: ProfileData) {
  const key = activeProfileKey
  if (!key) return Promise.reject(new Error('No active profile'))
  return persistProfile(key, { ...currentProfile, cv })
}

export function updateCV(patch: Partial<CVData> | ((cv: CVData) => CVData)) {
  mutateProfile((profile) => {
    const current = { ...emptyCV(), ...profile.cv }
    return {
      ...profile,
      cv: typeof patch === 'function' ? patch(current) : { ...current, ...patch },
    }
  })
}

export function updateApplications(fn: (apps: Application[]) => Application[]) {
  mutateProfile((profile) => ({ ...profile, applications: fn(profile.applications) }))
}

export function updateLetters(fn: (letters: Letter[]) => Letter[]) {
  mutateProfile((profile) => ({ ...profile, letters: fn(profile.letters) }))
}

export function updateSettings(patch: Partial<UserSettings>) {
  mutateProfile((profile) => ({
    ...profile,
    settings: { ...defaultSettings(), ...profile.settings, ...patch },
  }))
}

export async function logout() {
  const key = activeProfileKey
  await authClient.signOut()
  if (key) await globalMutate<ProfileData>(key, undefined, { revalidate: false })
}

export async function changePassword(current: string, next: string) {
  const result = await authClient.changePassword({ currentPassword: current, newPassword: next })
  if (result.error) throw new Error('Mot de passe actuel incorrect ou nouveau mot de passe non accepté.')
}

export function exportUserData(user: PublicUser) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
    cv: user.cv,
    applications: user.applications,
    letters: user.letters,
    settings: user.settings,
    exportedAt: new Date().toISOString(),
    app: 'SmartCV AI',
  }
}

export async function importUserData(data: unknown) {
  if (!data || typeof data !== 'object' || !('cv' in data) || !data.cv) {
    throw new Error('Ce fichier ne contient pas de CV SmartCV AI.')
  }
  const imported = data as Partial<ProfileData>
  mutateProfile((profile) => ({
    ...profile,
    cv: { ...emptyCV(), ...imported.cv },
    applications: Array.isArray(imported.applications) ? imported.applications : profile.applications,
    letters: Array.isArray(imported.letters) ? imported.letters : profile.letters,
  }))
}

export async function deleteAccount() {
  const key = activeProfileKey
  const response = await fetch(asset('/api/account'), { method: 'DELETE', credentials: 'same-origin' })
  if (!response.ok) throw new Error('Impossible de supprimer le compte. Réessayez.')
  await authClient.signOut()
  if (key) await globalMutate<ProfileData>(key, undefined, { revalidate: false })
}
