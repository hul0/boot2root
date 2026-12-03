# Boot2Root — GDGoC NSEC

Event management and cybersecurity learning platform for **Boot2Root: Four-Week Hands-On Cybersecurity Programme**, organised by Google Developer Groups on Campus (GDGoC), Netaji Subhash Engineering College (NSEC).

## Tech Stack

- **Frontend**: Next.js (App Router), React 19, TypeScript (strict), Tailwind CSS v4, shadcn/ui (`base-luma`), Lucide icons
- **Authentication**: Firebase Authentication (Google Sign-In) + Firebase Admin SDK `HttpOnly` session cookies
- **Database**: Local PostgreSQL accessed exclusively via `node-postgres` (`pg`) with parameterized raw SQL (no ORM)

## Development Setup

1. Install dependencies:
   ```bash
   pnpm install
   ```

2. Copy environment configuration:
   ```bash
   cp .env.example .env
   ```
   Fill in `DATABASE_URL`, `SESSION_SECRET`, `FLAG_HMAC_SECRET`, `NEXT_PUBLIC_FIREBASE_*`, and `FIREBASE_*` Admin SDK credentials.

3. Create your local PostgreSQL database and run migrations + seed:
   ```bash
   pnpm db:migrate
   pnpm db:seed
   ```

4. Start the development server:
   ```bash
   pnpm dev
   ```

## Admin Bootstrap Procedure

There is no public endpoint to register as an administrator. Use either:

1. **Environment variable**: Add comma-separated verified Google emails to `BOOTSTRAP_ADMIN_EMAILS` in `.env` before signing in.
2. **CLI script**: After the user has signed in with Google once, run:
   ```bash
   pnpm admin:bootstrap --email organizer@example.com
   ```

## Verification Commands

- TypeScript check: `pnpm typecheck`
- ESLint: `pnpm lint`
- Security unit checks: `./node_modules/.bin/tsx scripts/verify-security.ts`
- Production build: `pnpm build`

## Security Checklist

- Keep `DATABASE_URL`, `FIREBASE_PRIVATE_KEY`, `FLAG_HMAC_SECRET`, `SESSION_SECRET`, and `CTFD_API_TOKEN` out of `NEXT_PUBLIC_*` variables.
- Run behind HTTPS in production so `HttpOnly`, `SameSite=Lax`, `Secure` session cookies are enforced.
- Rotate `FLAG_HMAC_SECRET` only when re-seeding challenge flags.
