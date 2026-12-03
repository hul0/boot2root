import { Pool, type PoolClient, type QueryResult, type QueryResultRow } from "pg"

declare global {
  var __boot2rootPgPool: Pool | undefined
}

function createPool(): Pool {
  const connectionString = process.env.DATABASE_URL
  if (!connectionString) {
    throw new Error("DATABASE_URL environment variable is not configured.")
  }

  const maxPool = Number.parseInt(process.env.PG_POOL_MAX ?? "10", 10)
  const useSsl = process.env.PG_SSL === "true"

  const pool = new Pool({
    connectionString,
    max: Number.isFinite(maxPool) && maxPool > 0 ? maxPool : 10,
    idleTimeoutMillis: 30_000,
    connectionTimeoutMillis: 5_000,
    ssl: useSsl ? { rejectUnauthorized: false } : undefined,
  })

  pool.on("error", (err) => {
    console.error("[pg] Unexpected idle client error:", err.message)
  })

  return pool
}

export function getPool(): Pool {
  if (!globalThis.__boot2rootPgPool) {
    globalThis.__boot2rootPgPool = createPool()
  }
  return globalThis.__boot2rootPgPool
}

export async function query<T extends QueryResultRow = QueryResultRow>(
  sql: string,
  params: readonly unknown[] = []
): Promise<QueryResult<T>> {
  const pool = getPool()
  return pool.query<T>(sql, params as unknown[])
}

export async function queryOne<T extends QueryResultRow = QueryResultRow>(
  sql: string,
  params: readonly unknown[] = []
): Promise<T | null> {
  const result = await query<T>(sql, params)
  return result.rows[0] ?? null
}

export async function withTransaction<T>(
  fn: (client: PoolClient) => Promise<T>
): Promise<T> {
  const client = await getPool().connect()
  try {
    await client.query("BEGIN")
    const result = await fn(client)
    await client.query("COMMIT")
    return result
  } catch (error) {
    try {
      await client.query("ROLLBACK")
    } catch (rollbackError) {
      console.error("[pg] Transaction rollback failed:", rollbackError)
    }
    throw error
  } finally {
    client.release()
  }
}

export function isDatabaseConfigured(): boolean {
  return Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.trim().length > 0)
}
