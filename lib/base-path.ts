export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || ''

export function asset(path: string) {
  return `${BASE_PATH}${path}`
}

export function uid() {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) return crypto.randomUUID()
  return Math.random().toString(36).slice(2) + Date.now().toString(36)
}
