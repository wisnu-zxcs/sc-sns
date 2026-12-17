# Specified Nihon-go Skills (SNS)

Private, single-user Japanese learning system. Next.js, Neon Postgres, Drizzle, Neon Auth, Vercel.
Design and plan: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Deploy (Vercel)

1. Add these files to the repository (replace the starter; delete `public/*.svg`).
2. In Vercel, **Settings → Environment Variables**, for Production:

   | Name | Value |
   | --- | --- |
   | `NEON_AUTH_BASE_URL` | Neon Console → production branch → Auth |
   | `NEON_AUTH_COOKIE_SECRET` | 32+ random characters (`openssl rand -base64 32`), mark Sensitive |
   | `ALLOWED_EMAIL` | your Google account's email |
   | `DATABASE_URL`, `DATABASE_URL_UNPOOLED` | already set by the Neon integration |

3. Deploy. The build applies database migrations first (`vercel-build`).
4. Open `https://sc-sns.vercel.app` and choose **Continue with Google**.

Neon Auth (production branch) has `https://sc-sns.vercel.app` as a trusted domain and email/password sign-up turned off.
Add any new site address to its trusted domains, or Google sign-in cannot return to it.

## Add lessons

Open **Content** (pencil icon). New content starts as a draft. To show a lesson under Curriculum, publish its course,
module and the lesson itself. Vercel Preview deployments have no database or sign-in variables, so they only prove
that a branch builds.

## Develop

```bash
cp .env.example .env.local   # fill in; use the Neon `vercel-dev` branch and its Auth URL
npm ci
set -a; . ./.env.local; set +a
npm run db:migrate
npm run dev
```

Checks: `npm test`, `npm run typecheck`, `npm run lint`, `npm run build`.
After changing `db/schema.ts`: `npm run db:generate` and commit `drizzle/`.

## Backups

Neon's restore window on the current plan is 6 hours. Before risky changes, create a snapshot or branch in the
Neon Console. Keep a periodic copy with `pg_dump "$DATABASE_URL_UNPOOLED" > sns-backup.sql`.
