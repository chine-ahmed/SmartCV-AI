import { eq } from 'drizzle-orm'
import { headers } from 'next/headers'
import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { authUser, smartcvProfile } from '@/lib/db/schema'

export const runtime = 'nodejs'

export async function DELETE() {
  const session = await auth.api.getSession({ headers: await headers() })
  if (!session?.user) return NextResponse.json({ error: 'Non autorisé.' }, { status: 401 })

  try {
    await db.transaction(async (transaction) => {
      await transaction.delete(smartcvProfile).where(eq(smartcvProfile.userId, session.user.id))
      await transaction.delete(authUser).where(eq(authUser.id, session.user.id))
    })
    return NextResponse.json({ ok: true })
  } catch {
    return NextResponse.json({ error: 'Impossible de supprimer le compte.' }, { status: 503 })
  }
}
