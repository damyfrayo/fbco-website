# AGENTS.md - First Baptist Church, Ojodu (website)

Context for any AI coding agent (Claude, Antigravity/Gemini, etc.) working in this repo.

## What this is

Public website + member registration + admin portal for **First Baptist Church, Ojodu** ("The Loving People"),
3/5 Church Street, Ojodu Abiodun, by Berger bus stop, Lagos, Nigeria. Founded 27 April 1980. Nigerian Baptist Convention.

- Lead Pastor: **Rev'd Dr. Godwin Samson Ayandare**
- Pastor (Mrs) **Ruth Ayandare** (wife of the Lead Pastor)
- Leadership = the Lead Pastor (shown with his wife) + the Diaconate (7 deacons and deaconesses, `DIACONATE` in lib/content.ts)
- Statement: "Extending the love of Christ to all nations by preaching the Gospel and through discipleship"
- All church times are Lagos time (`Africa/Lagos`, WAT, UTC+1)
- Adapted from a site originally built for another church; design inspiration: joincci.org, thelightnationchurch.com

## Stack

Next.js 16 (App Router, Turbopack) · React 19 · TypeScript · **Tailwind CSS v4** (CSS-first, tokens in `app/globals.css`) ·
shadcn/ui (Radix) · Framer Motion · Lenis smooth scroll · GSAP · three + @react-three/fiber ·
**Neon Postgres** via **Drizzle ORM** (`@neondatabase/serverless`, HTTP driver) · Zod validation.
Base template: github.com/xkintaro/kintarowwwards (MIT) - its shell (navbar, preloader, cursor, theme, UI primitives) is reused.

## Layout

```
app/
  layout.tsx            root: <html>, fonts, ThemeProvider only
  (site)/               PUBLIC site - has the animated shell (preloader, cursor, Lenis, shader page transition)
  (admin)/admin/        ADMIN portal - plain, NO animations
    login/              sign-in page
    (portal)/           protected area: dashboard, members, events, invitations, settings
components/
  animations/           page-transition, paper-reveal (Driftime), orbit-cards - all ported
  layout/ effects/ ui/ widgets/   from the template
  site/sections/        home sections: hero, welcome, pastor-letter, gatherings, ministries, events-rail, church-family, leadership, cta
  site/  admin/         feature components
db/schema.ts            members, events (with category), invitations, site_settings, admin_users
db/index.ts             await getDb(): Neon when DATABASE_URL is a postgres URL; PGlite (local folder) for pglite:// or when unset in dev
db/migrations/          SQL migrations (drizzle-kit generate); PGlite applies them automatically
db/seed-data.ts         sample events (auto-seeded into a fresh local DB; `npm run db:seed` for Neon)
lib/auth.ts             scrypt passwords + HMAC-signed session cookie; requireAdmin() in every admin page AND server action
lib/settings.ts         admin-editable JSON settings: contact, giving, counseling (getSetting / saveSetting)
lib/events.ts           public event queries; lib/time.ts: Lagos timezone helpers
lib/site.ts             static identity + NAV_LINKS
lib/validators.ts       Zod schemas shared by forms and server actions
lib/content.ts          public-site copy, service times, ministries, photo defaults
public/images/sample/   neutral stock photos (placeholders until real church photos arrive)
public/images/placeholder/  leader portrait placeholders + empty cut-out
public/images/church/   real church photos go here (WebP)
components/illustrations.tsx  original single-line SVG illustrations
_reference/             ORIGINAL source of the animation repos - read-only reference, excluded from tsc/eslint
```

## Rules

1. **Animations only under `(site)`.** Never import preloader/cursor/Lenis/shader transition into `/admin`.
2. Internal links on the public site use `TransitionLink` (components/animations/page-transition.tsx), not `next/link`.
3. Every animation must respect `prefers-reduced-motion`, clean up on unmount (`gsap.context().revert()`, dispose three.js resources), and be a `"use client"` component.
4. Use semantic Tailwind tokens (`bg-background`, `text-primary`, `border-border`, …) - not hard-coded hex - so light/dark both work. Brand colours: `navy-*`, `brand-*` (logo blue), `gold-*` (bell).
5. DB access only in server code (`db/` is `server-only`). Validate all input with Zod on the server, even if the client validated too.
6. Never commit `.env.local`. Add new env vars to `.env.example`.
7. Admin-editable content (address, service times, socials, hero text) goes in `site_settings`, not hard-coded.
8. The church's short name is **FBC Ojodu**. **Never use em dashes** in copy, code comments or docs (owner's rule).
9. Visual style (owner's direction): white/light by default, navy "islands" via the `dark` class (pastor letter, CTA, footer, photo overlays).
   Headings use **Anton** (`font-display` / `.title`), UPPERCASE (applied in globals.css), with ONE key phrase coloured `text-highlight` (logo blue on white, gold on navy) - the joincci.org / thelightnationchurch.com pattern.
   Photo-led layout like those sites: full-bleed photo hero with a flat navy overlay, labelled photo cards, service times as photo cards, a solid brand-blue CTA band.
   Section backgrounds are solid tints (`bg-tint-blue`, `bg-tint-cream`). **No decorative gradients, glows or blurred blobs** - they read as "vibe-coded".
   Use plenty of photos (rounded-3xl) and the line illustrations in `components/illustrations.tsx` (bell, Bible, dove).
    The church logo (blue ring, red heart, open Bible, "The Loving People", Psalm 133:1) is in /public/logo.png; original in _reference/brand/logo-original.png.
10. Next.js 16 notes: `params`/`searchParams` are async; `middleware.ts` was renamed `proxy.ts` - check the Next docs before relying on either.

## Commands

`npm run dev` · `npm run build` · `npm run lint` · `npm run typecheck` ·
`npm run db:generate` / `db:migrate` / `db:push` / `db:studio` (need `DATABASE_URL` in `.env.local`)

## Admin portal (/admin)

- **First-run setup (/admin/setup):** for a brand-new Neon database. Needs `SETUP_TOKEN` (16+ chars) in the environment.
  Enter the token, your name and email: it runs every SQL migration in db/migrations (Neon HTTP migrator), then
  creates the first admin invite and opens it. Refuses once any admin exists. Remove SETUP_TOKEN afterwards.
  db/index.ts only runs ensureNewTables on Neon when admin_users already exists, so early visits can't block setup.
- **No public sign-up.** /admin/login is sign-in only. Accounts are created ONLY by accepting an invite
  (admin_invites table, lib/invites.ts, /admin/invite/[token]). Invites: Admin > Team (admin role only) or
  `npm run admin:invite -- email "Name"` for the first admin. Tokens are stored as SHA-256 hashes, single use, 7 days.
- Roles: `admin` (everything, incl. Team and Giving settings) and `editor` (members, events, counseling, contact settings, own password). Always keep >= 1 admin.
- Sections: Dashboard, Members (search, CSV export, delete), Events (create/edit/publish/feature/delete),
  Counseling (on/off toggle, session times, resident pastor contact), Invitations (placeholder), Team (invite, roles, remove), Settings (contact and own password for editors; Giving for admins only).
- Admin forms use `useFormAction` (components/admin/use-form-action.ts), not `<form action>`, so React doesn't reset them after submit.

## Status / roadmap

- [x] Project scaffold, brand tokens, shell, shader page transition, DB schema, admin skeleton
- [ ] Neon connected via Vercel integration, AUTH_SECRET + SETUP_TOKEN set, /admin/setup run
- [x] Admin auth: invite-only accounts (Team page + CLI), roles, sign in/out, rate-limited, route protection
- [x] Public site: home, about, events (+ detail), join, contact, give, counseling
- [x] Member registration form + server action (+ duplicate-email handling)
- [x] Admin: members list/search/export, events CMS, counseling, settings
- [x] Port Driftime paper-reveal (pastor's letter) and ORBITS-CARDS (gallery)
- [x] Leaders' photos (Lead Pastor and wife) in /public/images/church, incl. couple cut-outs
- [x] Spam protection (lib/spam.ts): honeypot, signed time trap, link check, DB rate limits,
      optional Google reCAPTCHA or Cloudflare Turnstile; admin sign-in rate limited
- [x] SEO (lib/seo.ts): metadata + canonicals per page, OG/Twitter image, robots.txt,
      sitemap.xml (pages + events), manifest, Church + Event JSON-LD, security headers
- [ ] Admin: Invitations page = emails to MEMBERS about programs (Resend, same keys as team invites)
- [ ] Event image uploads (currently a path or URL)
- [x] Real church logo
- [ ] Real church photos to replace the stock photos
- [ ] Giving details (bank account / online link) in Admin > Settings
- [x] Rebranded from PCCG Indianapolis to FBC Ojodu (identity, copy, service times, contact, timezone, SEO)
- [x] Sermons page (/sermons): latest uploads from the YouTube channel feed (lib/youtube.ts, cached 1h), embedded player, falls back to a channel link
- [x] Prayer requests: public /prayer form (same spam protection as Join) -> prayer_requests table -> Admin > Prayer requests (mark prayed, delete); dashboard count; optional email to the contact address via Resend
- [x] Ministries page (/ministries) from MINISTRIES in lib/content.ts (optional leader / meets / details per ministry)
- [ ] History timeline on About: fill HISTORY in lib/content.ts (shows once it has 2+ milestones)
- [ ] Domain + deploy (Vercel + Neon), NEXT_PUBLIC_SITE_URL, Google Search Console

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
