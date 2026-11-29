import { headers } from 'next/headers'
import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { chatSystemPrompt } from '@/lib/ai/chat'
import { generateWithGemini, type ChatTurn } from '@/lib/ai/llm'
import { takeRateLimit } from '@/lib/ai/rate-limit'
import { getProfileData } from '@/lib/profile-data'
import type { CVData } from '@/lib/types'

export const runtime = 'nodejs'
export const maxDuration = 30

function parseMessages(value: unknown): ChatTurn[] | null {
  if (!Array.isArray(value) || value.length === 0 || value.length > 20) return null
  const messages: ChatTurn[] = []
  let totalLength = 0

  for (const item of value) {
    if (typeof item !== 'object' || item === null || Array.isArray(item)) return null
    const message = item as Record<string, unknown>
    if ((message.role !== 'user' && message.role !== 'assistant') || typeof message.content !== 'string') return null
    const content = message.content.trim()
    if (!content || content.length > 2_000) return null
    totalLength += content.length
    if (totalLength > 12_000) return null
    messages.push({ role: message.role, content })
  }

  const firstUser = messages.findIndex((message) => message.role === 'user')
  return firstUser >= 0 ? messages.slice(firstUser) : null
}

export async function POST(request: Request) {
  if (!request.headers.get('content-type')?.includes('application/json')) {
    return NextResponse.json({ error: 'Format de requête invalide.' }, { status: 415 })
  }

  const forwarded = request.headers.get('x-real-ip')?.trim() || request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
  if (!takeRateLimit(`chat:${forwarded}`, 12, 60_000)) {
    return NextResponse.json({ error: 'Trop de messages. Réessayez dans une minute.' }, { status: 429 })
  }

  const raw = await request.text()
  if (raw.length > 16_000) return NextResponse.json({ error: 'Conversation trop volumineuse.' }, { status: 413 })

  let body: unknown
  try {
    body = JSON.parse(raw)
  } catch {
    return NextResponse.json({ error: 'Message invalide.' }, { status: 400 })
  }

  const requestBody = typeof body === 'object' && body !== null && !Array.isArray(body) ? body as Record<string, unknown> : null
  const messages = parseMessages(requestBody?.messages)
  const locale = requestBody?.locale === 'en' ? 'en' : 'fr'
  if (!messages) return NextResponse.json({ error: 'Conversation invalide.' }, { status: 400 })

  try {
    let cv: CVData | null = null
    try {
      const session = await auth.api.getSession({ headers: await headers() })
      if (session?.user?.emailVerified) {
        const profile = await getProfileData(session.user.id, {
          name: session.user.name,
          email: session.user.email,
          phone: session.user.phone,
          city: session.user.city,
          jobTitle: session.user.jobTitle,
        })
        cv = profile.cv
      }
    } catch {
      cv = null
    }

    const text = await generateWithGemini({
      system: chatSystemPrompt(cv, locale),
      messages,
      maxOutputTokens: 700,
    })
    if (!text) return NextResponse.json({ error: 'L’assistant n’a pas produit de réponse.' }, { status: 502 })
    return NextResponse.json({ text })
  } catch (error) {
    const message = error instanceof Error ? error.message : ''
    console.error('[SmartCV] Chat request failed:', message)
    const missingKey = !process.env.GEMINI_API_KEY
    return NextResponse.json(
      { error: missingKey ? 'Le service IA n’est pas configuré.' : 'Le service IA est momentanément indisponible.' },
      { status: missingKey ? 503 : 502 },
    )
  }
}
