# Sooper.Trading — AI-Powered Stock Trading Signals

Production-ready Next.js 15 app delivering AI-driven stock signal coverage, membership plans, and basic admin tooling.

- Live features: Homepage hero, coverage overview, details pages, plans, membership flow, FAQs
- Auth: Email/password (Better Auth) + bearer tokens; optional Reddit OAuth
- Data: Drizzle ORM (Turso/libSQL) for app data; MongoDB for coverage analytics; Supabase for profile sync
- Payments: Stripe Payment Links (Starter, Pro, Elite) via public envs
- Email: Resend for admin approval notifications

## Tech Stack
- Next.js 15 (App Router), React 19
- Tailwind CSS v4, shadcn/ui (Radix), lucide-react
- Drizzle ORM + Turso (libSQL)
- MongoDB (analytics/coverage)
- Supabase (profiles sync)
- better-auth (Bearer plugin)
- Stripe Payment Links
- Resend (email)

## Getting Started (Local)
1) Install deps
```bash
pnpm i  # or npm i / yarn / bun install
```

2) Create .env (see Environment Variables below)

3) Run the dev server
```bash
pnpm dev  # or npm run dev / yarn dev / bun dev
```

Open http://localhost:3000

## Scripts
- dev: next dev --turbopack
- build: next build
- start: next start
- lint: next lint

## Environment Variables
Set the variables you intend to use. The app is resilient: most external services are optional in local dev, but production should have them configured.

Core (recommended)
- TURSO_CONNECTION_URL — libSQL/Turso connection URL
- TURSO_AUTH_TOKEN — libSQL/Turso auth token
- RESEND_API_KEY — Resend API key (emails)
- RESEND_FROM — From address (e.g., contact@sooper.trading)
- NEXT_PUBLIC_STRIPE_PAYMENT_LINK_STARTER — Stripe Payment Link URL
- NEXT_PUBLIC_STRIPE_PAYMENT_LINK_PRO — Stripe Payment Link URL
- NEXT_PUBLIC_STRIPE_PAYMENT_LINK_ELITE — Stripe Payment Link URL
- NEXT_PUBLIC_SITE_URL — Public site origin used by auth client in SSR (e.g., http://localhost:3000)

MongoDB (coverage/analytics; optional in dev)
- MONGODB_URI — Mongo connection string
- MONGODB_DB — Database name (e.g., stock_data)

Supabase (profile sync; optional)
- SUPABASE_URL — Supabase project URL
- SUPABASE_SERVICE_ROLE_KEY — Service role key (server-side only)

Auth providers (optional)
- REDDIT_CLIENT_ID — Reddit OAuth client id
- REDDIT_CLIENT_SECRET — Reddit OAuth client secret

Admin tooling (optional)
- ADMIN_BOOTSTRAP_TOKEN — Token for admin bootstrap route

Notes
- Do not commit secrets. Ensure .env is gitignored.
- In production, set envs in your hosting provider (e.g., Vercel → Project → Settings → Environment Variables).

## Project Structure (key paths)
- src/app/page.tsx — Homepage (client component)
- src/app/faqs — FAQs page
- src/app/plans — Plans page
- src/app/membership — Membership page
- src/app/details/[symbol] — Details page
- src/app/api — API routes (auth, coverage, notifications, etc.)
- src/components — UI/components (including membership actions and stats)
- src/db — Drizzle schema/index

## Key Pages & Flows
- Homepage: Hero, CTA, coverage overview table, and quick links
- Plans: Uses Stripe Payment Links via envs
- Membership: Sets plan (free or direct set when no payment link)
- Auth: Email/password with bearer tokens. Login/register pages exist under /login and /register.

## API Routes (selected)
- GET /api/historical-accuracy — Returns grouped coverage stats from MongoDB
- GET /api/details/[symbol] — Details prefetch for a symbol
- POST /api/notifications/approval-email — Admin-only; sends approval using Resend
- Auth: /api/auth/[...all] — better-auth endpoints
- Supabase sync: /api/supabase/sync-user
- Admin bootstrap/users: /api/admin/* (guard appropriately in production)

## Payments
This project uses Stripe Payment Links. Configure these public envs:
- NEXT_PUBLIC_STRIPE_PAYMENT_LINK_STARTER
- NEXT_PUBLIC_STRIPE_PAYMENT_LINK_PRO
- NEXT_PUBLIC_STRIPE_PAYMENT_LINK_ELITE

Behavior
- If a paid plan has a Payment Link, users are redirected client-side to Stripe checkout.
- Free plan (or missing link) falls back to a direct membership upsert.

## Authentication
- Email/password auth via better-auth with Bearer plugin
- Client helper: src/lib/auth-client.ts (stores bearer_token in localStorage)
- Session hook: useSession() returns { data, isPending, error, refetch }
- Optional Reddit OAuth (set REDDIT_* envs to enable)

## Data Layer
- Drizzle + Turso (libSQL) at src/db/index.ts
- Mongo helpers at src/lib/mongo*.ts
- Supabase service client at src/lib/supabase.ts (profile sync in auth events)

## Email (Resend)
- POST /api/notifications/approval-email uses RESEND_API_KEY and RESEND_FROM
- Default fallback sender is contact@sooper.trading if RESEND_FROM is unset

## Deployment (Vercel)
1) Push to GitHub
2) Import the repo into Vercel
3) Framework: Next.js; Build: next build (default)
4) Set Environment Variables (see above) in Vercel
5) Deploy

Post-deploy checks
- Homepage loads and shows coverage (if Mongo envs are set)
- Plans redirect to the correct Stripe Payment Links
- Login/Register flows work; bearer token stored
- Details pages route correctly
- Admin email route works with Resend

## Troubleshooting
- Coverage empty locally: Set MONGODB_URI and MONGODB_DB, or the API returns an empty object by design
- Auth not persisting: Confirm NEXT_PUBLIC_SITE_URL and that bearer_token is being set
- Stripe redirect not happening: Ensure the NEXT_PUBLIC_STRIPE_PAYMENT_LINK_* values are valid https URLs
- Supabase sync errors: Ensure SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY are set; errors are best-effort and do not block auth

## Security
- Never expose service role keys or private DB tokens to the browser
- Bearer token is stored in localStorage for client calls; protect admin APIs server-side
- Keep ADMIN_* routes and tokens secret in production

## License
Proprietary. All rights reserved unless stated otherwise.