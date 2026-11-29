import { eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { smartcvProfile } from '@/lib/db/schema'
import { defaultSettings, emptyCV } from '@/lib/defaults'
import type { Application, CVData, Letter, ProfileData, UserSettings } from '@/lib/types'

export type ProfileIdentity = {
  name: string
  email: string
  phone?: string | null
  city?: string | null
  jobTitle?: string | null
}

type RecordValue = Record<string, unknown>

function isRecord(value: unknown): value is RecordValue {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function safeString(value: unknown, fallback = '', maxLength = 4000) {
  return typeof value === 'string' ? value.slice(0, maxLength) : fallback
}

function safeStringList(value: unknown, maxItems = 60) {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === 'string').slice(0, maxItems).map((item) => item.slice(0, 500))
    : []
}

function safeRecordList<T>(value: unknown, maxItems = 60) {
  return Array.isArray(value)
    ? value.filter(isRecord).slice(0, maxItems) as T[]
    : []
}

export function createInitialProfile(identity: ProfileIdentity): ProfileData {
  const [prenom = '', ...nom] = identity.name.trim().split(/\s+/)
  return {
    cv: {
      ...emptyCV(),
      prenom,
      nom: nom.join(' '),
      email: identity.email,
      telephone: safeString(identity.phone, '', 40),
      ville: safeString(identity.city, '', 120),
      titre: safeString(identity.jobTitle, '', 120),
    },
    applications: [],
    letters: [],
    settings: defaultSettings(),
  }
}

export function normalizeProfileData(value: unknown, identity: ProfileIdentity): ProfileData | null {
  if (!isRecord(value) || !isRecord(value.cv)) return null

  const base = createInitialProfile(identity)
  const rawCV = value.cv
  const cv: CVData = {
    ...base.cv,
    prenom: safeString(rawCV.prenom, base.cv.prenom, 100),
    nom: safeString(rawCV.nom, base.cv.nom, 100),
    titre: safeString(rawCV.titre, '', 180),
    email: safeString(rawCV.email, identity.email, 240),
    telephone: safeString(rawCV.telephone, '', 80),
    ville: safeString(rawCV.ville, '', 160),
    linkedin: safeString(rawCV.linkedin, '', 240),
    site: safeString(rawCV.site, '', 240),
    resume: safeString(rawCV.resume, '', 4000),
    photo: safeString(rawCV.photo, '', 250_000),
    competences: safeStringList(rawCV.competences),
    certifications: safeStringList(rawCV.certifications),
    interets: safeStringList(rawCV.interets),
    experiences: safeRecordList<CVData['experiences'][number]>(rawCV.experiences),
    formations: safeRecordList<CVData['formations'][number]>(rawCV.formations),
    langues: safeRecordList<CVData['langues'][number]>(rawCV.langues),
    projets: safeRecordList<CVData['projets'][number]>(rawCV.projets),
  }

  const rawSettings = isRecord(value.settings) ? value.settings : {}
  const template = ['moderne', 'classique', 'minimal', 'creatif'].includes(String(rawSettings.template))
    ? rawSettings.template as UserSettings['template']
    : base.settings.template
  const accent = /^#[\da-f]{6}$/i.test(safeString(rawSettings.accent)) ? String(rawSettings.accent) : base.settings.accent
  const settings: UserSettings = { template, accent }

  return {
    cv,
    applications: safeRecordList<Application>(value.applications),
    letters: safeRecordList<Letter>(value.letters),
    settings,
  }
}

export async function getProfileData(userId: string, identity: ProfileIdentity): Promise<ProfileData> {
  const [row] = await db
    .select({ data: smartcvProfile.data })
    .from(smartcvProfile)
    .where(eq(smartcvProfile.userId, userId))
    .limit(1)

  return normalizeProfileData(row?.data, identity) ?? createInitialProfile(identity)
}
