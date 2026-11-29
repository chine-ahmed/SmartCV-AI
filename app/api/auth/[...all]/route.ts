import { sql } from 'drizzle-orm'
import { toNextJsHandler } from 'better-auth/next-js'
import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { db } from '@/lib/db'
import { authUser } from '@/lib/db/schema'

export const runtime = 'nodejs'
export const maxDuration = 30

const handlers = toNextJsHandler(auth)
export const GET = handlers.GET

function readString(value: unknown) {
  return typeof value === 'string' ? value.trim() : ''
}

export async function POST(request: Request) {
  if (!new URL(request.url).pathname.endsWith('/sign-up/email')) {
    return handlers.POST(request)
  }

  let body: unknown
  try {
    body = await request.clone().json()
  } catch {
    return NextResponse.json({ code: 'INVALID_SIGNUP_DATA' }, { status: 400 })
  }

  if (typeof body !== 'object' || body === null || Array.isArray(body)) {
    return NextResponse.json({ code: 'INVALID_SIGNUP_DATA' }, { status: 400 })
  }

  const payload = body as Record<string, unknown>
  const email = readString(payload.email).toLowerCase()
  const name = readString(payload.name)
  const username = readString(payload.username).toLowerCase()
  const phone = readString(payload.phone)
  const city = readString(payload.city)
  const jobTitle = readString(payload.jobTitle)

  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return NextResponse.json({ code: 'INVALID_EMAIL' }, { status: 400 })
  }
  if (name.length < 2 || name.length > 161) {
    return NextResponse.json({ code: 'INVALID_NAME' }, { status: 400 })
  }
  if (!/^[a-z0-9_-]{3,24}$/.test(username)) {
    return NextResponse.json({ code: 'INVALID_USERNAME' }, { status: 400 })
  }
  if ((phone && !/^[+\d().\s-]{7,40}$/.test(phone)) || city.length > 120 || jobTitle.length > 120) {
    return NextResponse.json({ code: 'INVALID_PROFILE_DETAILS' }, { status: 400 })
  }

  try {
    const [existingUsername] = await db
      .select({ id: authUser.id })
      .from(authUser)
      .where(sql`lower(${authUser.username}) = ${username}`)
      .limit(1)

    if (existingUsername) {
      return NextResponse.json({ code: 'USERNAME_TAKEN' }, { status: 409 })
    }
  } catch {
    return NextResponse.json({ code: 'SIGN_UP_UNAVAILABLE' }, { status: 503 })
  }

  const headers = new Headers(request.headers)
  headers.delete('content-length')
  headers.delete('transfer-encoding')

  const normalizedRequest = new Request(request.url, {
    method: request.method,
    headers,
    body: JSON.stringify({ ...payload, email, name, username, phone, city, jobTitle }),
  })

  return handlers.POST(normalizedRequest)
}
