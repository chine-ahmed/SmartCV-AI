const buckets = new Map<string, number[]>()

export function takeRateLimit(key: string, limit: number, windowMs: number) {
  const now = Date.now()
  const recent = (buckets.get(key) ?? []).filter((timestamp) => now - timestamp < windowMs)
  if (recent.length >= limit) {
    buckets.set(key, recent)
    return false
  }

  recent.push(now)
  buckets.set(key, recent)
  if (buckets.size > 5_000) {
    for (const [bucketKey, timestamps] of buckets) {
      if (!timestamps.some((timestamp) => now - timestamp < windowMs)) buckets.delete(bucketKey)
    }
  }
  return true
}
