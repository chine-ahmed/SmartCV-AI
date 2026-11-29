import { eq } from 'drizzle-orm'
import { headers } from 'next/headers'
import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { smartcvProfile } from '@/lib/db/schema'
import { getProfileData, normalizeProfileData } from '@/lib/profile-data'

export const runtime = 'nodejs'
export const dynamic = 'force-dynamic'

async function getSession() {
  return auth.api.getSession({ headers: await headers() })
}

export async function GET() {
  const session = await getSession()
  if (!session?.user) return NextResponse.json({ error: 'Non autorisé.' }, { status: 401 })
  if (!session.user.emailVerified) return NextResponse.json({ error: 'Vérifiez votre adresse e-mail avant de continuer.' }, { status: 403 })

  try {
    const data = await getProfileData(session.user.id, {
      name: session.user.name,
      email: session.user.email,
      phone: session.user.phone,
      city: session.user.city,
      jobTitle: session.user.jobTitle,
    })
    return NextResponse.json(data, { headers: { 'Cache-Control': 'private, no-store' } })
  } catch {
    return NextResponse.json({ error: 'Impossible de charger le profil.' }, { status: 503 })
  }
}

export async function PUT(request: Request) {
  const session = await getSession()
  if (!session?.user) return NextResponse.json({ error: 'Non autorisé.' }, { status: 401 })
  if (!session.user.emailVerified) return NextResponse.json({ error: 'Vérifiez votre adresse e-mail avant de continuer.' }, { status: 403 })
  if (!request.headers.get('content-type')?.includes('application/json')) {
    return NextResponse.json({ error: 'Format de requête invalide.' }, { status: 415 })
  }

  const raw = await request.text()
  if (raw.length > 750_000) return NextResponse.json({ error: 'Le profil est trop volumineux.' }, { status: 413 })

  let body: unknown
  try {
    body = JSON.parse(raw)
  } catch {
    return NextResponse.json({ error: 'Données invalides.' }, { status: 400 })
  }

  const identity = {
    name: session.user.name,
    email: session.user.email,
    phone: session.user.phone,
    city: session.user.city,
    jobTitle: session.user.jobTitle,
  }
  const data = normalizeProfileData(body, identity)
  if (!data) return NextResponse.json({ error: 'Profil invalide.' }, { status: 400 })

  try {
    await db
      .insert(smartcvProfile)
      .values({ userId: session.user.id, data })
      .onConflictDoUpdate({
        target: smartcvProfile.userId,
        set: { data, updatedAt: new Date() },
      })
    return NextResponse.json(data, { headers: { 'Cache-Control': 'private, no-store' } })
  } catch {
    return NextResponse.json({ error: 'Impossible d’enregistrer le profil.' }, { status: 503 })
  }
}
