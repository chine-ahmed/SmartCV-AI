import { asset } from '@/lib/base-path'
import type { CVData } from '@/lib/types'
import type { LetterInput } from './letter'
import type { MatchResult } from './match'

export type ChatTurn = { role: 'user' | 'assistant'; content: string }

async function post<T>(path: string, body: unknown): Promise<T> {
  const response = await fetch(asset(path), {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  })
  const payload = await response.json().catch(() => ({}))
  if (!response.ok) {
    throw new Error(typeof payload.error === 'string' ? payload.error : 'Une erreur est survenue. Réessayez.')
  }
  return payload as T
}

export async function sendChat(messages: ChatTurn[], locale: 'fr' | 'en' = 'fr') {
  const result = await post<{ text: string }>('/api/chat', { messages, locale })
  return result.text
}

export async function generateSummaryAI(cv: CVData) {
  const result = await post<{ text: string }>('/api/ai', { task: 'summary', cv: { ...cv, photo: '' } })
  return result.text
}

export async function improveBulletsAI(text: string) {
  const result = await post<{ text: string }>('/api/ai', { task: 'bullets', text })
  return result.text
}

export async function generateLetterAI(input: LetterInput) {
  const result = await post<{ text: string }>('/api/ai', { task: 'letter', input })
  return result.text
}

export async function matchJobAI(offer: string, poste: string) {
  const result = await post<{ result: MatchResult }>('/api/ai', { task: 'match', offer, poste })
  return result.result
}
