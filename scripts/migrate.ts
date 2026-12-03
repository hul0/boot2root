import { readdir, readFile } from "node:fs/promises"
import path from "node:path"
import { Pool } from "pg"

async function runMigrations() {
  const databaseUrl = process.env.DATABASE_URL
  if (!databaseUrl) {
    console.error("ERROR: DATABASE_URL environment variable is required.")
    process.exit(1)
  }

  const pool = new Pool({
    connectionString: databaseUrl,
    ssl: process.env.PG_SSL === "true" ? { rejectUnauthorized: false } : undefined,
  })

  try {
    const migrationsDir = path.resolve(process.cwd(), "db/migrations")
    const files = (await readdir(migrationsDir))
      .filter((f) => f.endsWith(".sql"))
      .sort()

    if (files.length === 0) {
      console.log("No migration files found.")
      return
    }

    await pool.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        version TEXT PRIMARY KEY,
        applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      )
    `)

    const appliedRes = await pool.query<{ version: string }>(
      "SELECT version FROM schema_migrations"
    )
    const applied = new Set(appliedRes.rows.map((r) => r.version))

    for (const file of files) {
      if (applied.has(file)) {
        console.log(`Skipping already applied migration: ${file}`)
        continue
      }

      const fullPath = path.join(migrationsDir, file)
      const sql = await readFile(fullPath, "utf8")

      const client = await pool.connect()
      try {
        await client.query("BEGIN")
        await client.query(sql)
        await client.query(
          "INSERT INTO schema_migrations (version) VALUES ($1) ON CONFLICT (version) DO NOTHING",
          [file]
        )
        await client.query("COMMIT")
        console.log(`Applied migration: ${file}`)
      } catch (err) {
        await client.query("ROLLBACK")
        console.error(`Failed migration ${file}:`, err)
        process.exit(1)
      } finally {
        client.release()
      }
    }

    console.log("All migrations applied successfully.")
  } finally {
    await pool.end()
  }
}

runMigrations().catch((err) => {
  console.error("Migration runner error:", err)
  process.exit(1)
})
