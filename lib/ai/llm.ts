import { createGoogleGenerativeAI } from '@ai-sdk/google'
import { generateText } from 'ai'
import { GEMINI_MODEL } from './config'

export type ChatTurn = { role: 'user' | 'assistant'; content: string }

type GenerateOptions = {
  system: string
  prompt?: string
  messages?: ChatTurn[]
  maxOutputTokens?: number
  temperature?: number
}

export async function generateWithGemini(options: GenerateOptions) {
  const apiKey = process.env.GEMINI_API_KEY?.trim()
  if (!apiKey) throw new Error('GEMINI_API_KEY is not configured')

  const google = createGoogleGenerativeAI({ apiKey })
  const common = {
    model: google(GEMINI_MODEL),
    system: options.system,
    maxOutputTokens: options.maxOutputTokens ?? 700,
    temperature: options.temperature ?? 0.6,
  }

  const result = options.messages?.length
    ? await generateText({ ...common, messages: options.messages })
    : await generateText({ ...common, prompt: options.prompt ?? '' })

  return result.text.trim()
}
