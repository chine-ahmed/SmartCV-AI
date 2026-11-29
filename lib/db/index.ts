import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import * as schema from './schema'

const globalForNeon = globalThis as typeof globalThis & { smartcvPool?: Pool }

export const pool =
  globalForNeon.smartcvPool ??
  new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 4,
    idleTimeoutMillis: 20_000,
  })

if (process.env.NODE_ENV !== 'production') globalForNeon.smartcvPool = pool

export const db = drizzle(pool, { schema })
