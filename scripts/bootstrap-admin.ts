import { Pool } from "pg"

function parseEmailArg(): string | null {
  const args = process.argv.slice(2)
  const idx = args.indexOf("--email")
  if (idx !== -1 && args[idx + 1]) {
    return args[idx + 1]!.trim().toLowerCase()
  }
  const eq = args.find((a) => a.startsWith("--email="))
  if (eq) {
    return eq.slice("--email=".length).trim().toLowerCase()
  }
  return null
}

async function bootstrapAdmin() {
  const email = parseEmailArg()
  if (!email) {
    console.error("Usage: pnpm admin:bootstrap --email user@example.com")
    process.exit(1)
  }

  const databaseUrl = process.env.DATABASE_URL
  if (!databaseUrl) {
    console.error("ERROR: DATABASE_URL is required.")
    process.exit(1)
  }

  const pool = new Pool({
    connectionString: databaseUrl,
    ssl: process.env.PG_SSL === "true" ? { rejectUnauthorized: false } : undefined,
  })

  const client = await pool.connect()
  try {
    await client.query("BEGIN")

    const userRes = await client.query<{ id: string }>(
      "SELECT id FROM users WHERE LOWER(email) = $1",
      [email]
    )

    const user = userRes.rows[0]
    if (!user) {
      await client.query("ROLLBACK")
      console.error(
        `No user found with email "${email}". Have them sign in with Google at least once first, or add them to BOOTSTRAP_ADMIN_EMAILS.`
      )
      process.exit(1)
    }

    await client.query(
      `
      INSERT INTO user_roles (user_id, role_id)
      SELECT $1, r.id FROM roles r WHERE r.name = 'admin'
      ON CONFLICT (user_id, role_id) DO NOTHING
      `,
      [user.id]
    )

    await client.query(
      `
      INSERT INTO audit_logs (actor_user_id, action, target_type, target_id, metadata)
      VALUES ($1, 'admin.cli_bootstrapped', 'user', $2, $3::jsonb)
      `,
      [user.id, user.id, JSON.stringify({ email })]
    )

    await client.query("COMMIT")
    console.log(`Granted admin role to ${email} (${user.id}).`)
  } catch (err) {
    await client.query("ROLLBACK")
    console.error("Admin bootstrap failed:", err)
    process.exit(1)
  } finally {
    client.release()
    await pool.end()
  }
}

bootstrapAdmin().catch((err) => {
  console.error("Bootstrap error:", err)
  process.exit(1)
})
