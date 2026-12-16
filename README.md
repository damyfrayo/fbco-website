# Prayer Centre Church of God (PCCG), Indianapolis

Church website, member registration and admin portal. See **AGENTS.md** for architecture and conventions.

## Get started (local, no setup needed)
```bash
npm install
npm run dev          # http://localhost:3000   admin: http://localhost:3000/admin
```
With no `DATABASE_URL`, development uses a local database in `.data/pglite` (created and seeded automatically).
There is no sign-up page: admin accounts are created by invitation only. Create the first one from the terminal:
```bash
npm run admin:invite -- you@example.com "Your Name"     # prints a one-time link; open it to set your password
```
After that, admins invite everyone else from **Admin > Team**.

## Connect Neon (production)
```bash
cp .env.example .env.local    # set DATABASE_URL (Neon) and AUTH_SECRET
npm run db:migrate            # create/update tables in Neon
npm run db:seed               # optional: add the sample events
npm run admin:invite -- you@example.com "Your Name"   # first admin (run with the Neon DATABASE_URL)
```
Set the same `DATABASE_URL` and `AUTH_SECRET` in your hosting provider (e.g. Vercel).

## Scripts
`dev` · `build` · `start` · `lint` · `typecheck` · `db:generate` · `db:migrate` · `db:push` · `db:seed` · `db:studio` · `admin:invite`
