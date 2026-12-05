<p align="center">
  <img src="public/logo.svg" alt="Mubadirati logo" width="64" height="64" />
</p>

<h1 align="center">Mubadirati — مبادرتي</h1>

<p align="center">
  An independent, fully self-owned Arabic platform for volunteering and community initiatives.
  <br />
  Built from scratch as a clean reimplementation of the idea behind
  <code>engage.pointsoflight.org</code> — none of the original code, data, or external services are reused.
</p>

<p align="center">
  <a href="https://nextjs.org"><img alt="Next.js 16" src="https://img.shields.io/badge/Next.js-16-black" /></a>
  <a href="https://www.typescriptlang.org"><img alt="TypeScript 5" src="https://img.shields.io/badge/TypeScript-5-blue" /></a>
  <a href="https://www.prisma.io"><img alt="Prisma ORM" src="https://img.shields.io/badge/Prisma-6-2D3748" /></a>
  <a href="https://tailwindcss.com"><img alt="Tailwind CSS 4" src="https://img.shields.io/badge/Tailwind-4-06B6D4" /></a>
  <a href="https://ui.shadcn.com"><img alt="shadcn/ui (New York)" src="https://img.shields.io/badge/shadcn%2Fui-New_York-000000" /></a>
  <img alt="RTL Arabic" src="https://img.shields.io/badge/RTL-Arabic-059669" />
</p>

---

## Project Overview

**Mubadirati (مبادرتي)** is an Arabic-first, RTL web platform that connects three audiences:

| Role (Arabic) | Role (English) | Capabilities |
|---|---|---|
| متطوّع | `VOLUNTEER` | Search and apply to volunteering opportunities; launch personal initiatives; receive in-app notifications |
| مسؤول مؤسسة | `ORG_ADMIN` | Register an organization; publish / edit / close opportunities; review and accept or reject applicants |
| مدير | `ADMIN` / `SUPER_ADMIN` | Manage all users, organizations, opportunities, and contact messages from a dedicated admin console |

The platform is fully independent of the original `engage.pointsoflight.org` site. All original external dependencies (Algolia search, Google Maps, AWS S3, Google Tag Manager, Bugsnag, reCAPTCHA, Laravel/Livewire/Nova) were removed and replaced with self-hosted or built-in equivalents. Every line of code, every string of UI copy, and every database row lives under your full control.

> [!NOTE]
> A bilingual **advisory-only AI assistant** is integrated as a floating chat widget. It answers questions about opportunities, initiatives, organizations, and platform procedures — strictly read-only, never mutates records. Built on the bundled `z-ai-web-dev-sdk` with a deterministic local fallback when the inference service is unavailable.

---

## Key Features

### For visitors (anonymous)
- Home page with live platform statistics and instant search
- Advanced search page with filters: keyword, city, category, virtual-only
- Public detail pages for opportunities, organizations, and initiatives
- Contact-us form and FAQs

### For volunteers
- Account registration and JWT-based authentication (bcrypt-hashed passwords, httpOnly cookies)
- Apply to opportunities; track application status (`PENDING` / `ACCEPTED` / `REJECTED` / `WITHDRAWN`)
- Withdraw applications
- Launch personal initiatives and accept joiners
- In-app notifications (application status, initiative joins)

### For organizations
- Organization registration tied to an `ORG_ADMIN` account (auto-creates the org profile)
- Full CRUD on volunteering opportunities (`DRAFT` / `OPEN` / `CLOSED` / `ARCHIVED`)
- Review and accept/reject incoming applications
- Public organization profile page (by slug)

### For admins
- Dashboard with aggregate stats (users, opportunities, organizations, initiatives, applications, contact messages)
- User management: change role, activate/deactivate (with self-demotion and self-deactivation safeguards)
- Opportunity management: status changes, deletion
- Organization verification
- Contact-message inbox

### Cross-cutting
- Image upload via `sharp` (magic-byte validation, resize to 1280px, webp conversion, EXIF-aware)
- Bilingual AI assistant (Arabic ↔ English auto-detection, per-IP rate limiting, prompt-injection detection)
- SQLite for development, PostgreSQL for production (one-line `provider` switch)
- Standalone Next.js output for minimal-footprint deployment

---

## Technology Stack

| Layer | Technology | Version |
|---|---|---|
| Framework | Next.js (App Router, standalone output) | 16.5 |
| UI runtime | React | 19.3 |
| Language | TypeScript (`strict: true`) | 5.x |
| Styling | Tailwind CSS + shadcn/ui (New York style) | 4.x |
| ORM | Prisma | 6.19 |
| Database | SQLite (dev) / PostgreSQL (prod) | — |
| Auth | `bcryptjs` + `jsonwebtoken` + httpOnly cookies | 3.0 / 9.0 |
| Input validation | Zod | 4.6 |
| Image processing | `sharp` | 0.34 |
| AI inference | `z-ai-web-dev-sdk` (bundled) | 0.0.18 |
| Icons | Lucide React | — |
| Font | IBM Plex Sans Arabic (Google Fonts, RTL) | — |
| Runtime | Bun (scripts + production start) | 1.x |
| Reverse proxy (sample) | Caddy | — |

### Replacements vs. the original site

| Original dependency | Mubadirati replacement |
|---|---|
| `engage.pointsoflight.org` hosting | Self-hosted on your domain |
| Algolia Search | Local Prisma `contains()` queries with 3-strategy fallback |
| Google Maps Places API | Plain-text city field |
| AWS S3 (`pol-public`) | Local `/public/uploads/` filesystem |
| Google Tag Manager / Bugsnag | Not bundled (add later if needed) |
| Laravel / Livewire / Nova | Next.js API Routes + Prisma |
| reCAPTCHA | Not bundled (add later if needed) |

---

## Architecture Overview

```
┌──────────────────────────────────────────────────────────────────┐
│                       Browser (RTL Arabic UI)                    │
│   Public pages · Dashboard · Admin · AssistantWidget (floating)  │
└─────────────────────────┬────────────────────────────────────────┘
                          │ HTTPS (JWT cookie)
┌─────────────────────────▼────────────────────────────────────────┐
│            Next.js 16 App Router (Node.js runtime)               │
│  ┌─────────────┐  ┌─────────────┐  ┌──────────────────────────┐  │
│  │  /api/auth  │  │ /api/admin  │  │ /api/opportunities,      │  │
│  │  login, me, │  │ users, ops, │  │   applications,          │  │
│  │  register,  │  │   orgs      │  │   initiatives,           │  │
│  │  logout,    │  │             │  │   notifications,         │  │
│  │  profile    │  │             │  │   uploads, contact       │  │
│  └──────┬──────┘  └──────┬──────┘  └────────────┬─────────────┘  │
│         │                │                      │                │
│         └────────────────┴──────────────────────┘                │
│                          │                                       │
│  ┌───────────────────────▼────────────────────────────────────┐  │
│  │  src/lib/                                                  │  │
│  │   auth.ts (bcrypt + JWT + cookies + requireRole)           │  │
│  │   db.ts   (Prisma client singleton)                        │  │
│  │   images.ts (normalize + fallback)                         │  │
│  │   assistant/{security,session,retrieval,inference,         │  │
│  │              knowledge,language}.ts                        │  │
│  └───────────────────────┬────────────────────────────────────┘  │
└──────────────────────────┼───────────────────────────────────────┘
                           │ Prisma Client
              ┌────────────▼────────────┐
              │  SQLite (dev)           │
              │  PostgreSQL (prod)      │
              └─────────────────────────┘
                           │
              ┌────────────▼────────────┐
              │  z-ai-web-dev-sdk       │
              │  (advisory AI inference)│
              └─────────────────────────┘
```

### Auth flow
1. `POST /api/auth/login` verifies email + bcrypt-hashed password.
2. On success, a JWT (`sub`, `email`, `role`, `name`; 7-day TTL) is signed with `JWT_SECRET` and set as an `httpOnly`, `sameSite=lax`, `Secure` (in production) cookie.
3. Every protected API route calls `getCurrentUser()` from `src/lib/auth.ts`, which calls `jwt.verify` and loads the user (with their organization) from the database.
4. `src/middleware.ts` gates `/admin/*` and `/api/admin/*` for `ADMIN` and `SUPER_ADMIN` roles.
5. `requireRole(...roles)` enforces role-based access inside route handlers.

### Assistant flow
1. `POST /api/assistant/chat` reads the JWT cookie (no client-claim trust), validates input, applies per-IP rate limiting (`20/min`, `300/hour`, configurable).
2. `retrieval.ts` queries the Prisma database (opportunities, initiatives, organizations, FAQs) using a 3-strategy fallback: full-query `contains` → per-keyword OR → latest open items.
3. `inference.ts` builds a hardened bilingual system prompt + the structured DB context + recent session history, then calls `z-ai-web-dev-sdk`. If the SDK errors, a deterministic local fallback reply is generated from real DB data (no invented content).
4. Session memory is in-process, bounded to 20 turns, 1-hour idle TTL, swept every 5 minutes.

---

## Project Structure

```
mubadirati/
├── prisma/
│   ├── schema.prisma                       # 14 models (User, Organization, Category, Opportunity,
│   │                                       #   Application, Initiative, InitiativeParticipant,
│   │                                       #   Notification, NotificationRecipient, ContactMessage,
│   │                                       #   FaqEntry, AuditLog, VerificationRequest,
│   │                                       #   VerificationHistory, Upload, SiteSettings, Banner)
│   └── migrations/                         # 9 SQL migrations (2026-01-03 → 2026-01-11)
├── public/
│   ├── favicon.svg
│   ├── logo.svg                            # Animated (CSS breathe) Z-mark
│   ├── robots.txt
│   ├── placeholders/                       # 5 category fallback SVGs
│   │   ├── opportunity.svg
│   │   ├── initiative.svg
│   │   ├── organization.svg
│   │   ├── user.svg
│   │   └── general.svg
│   └── uploads/                            # User-uploaded images (created at runtime)
├── scripts/
│   ├── seed.ts                             # Seeds 10 categories, 5 demo accounts, 3 demo orgs,
│   │                                       #   6 demo opportunities, 1 demo initiative, 8 FAQs
│   ├── init-git.sh                         # One-shot git init helper
│   └── pack-for-github.sh                  # One-shot ZIP packager for GitHub upload
├── src/
│   ├── app/
│   │   ├── layout.tsx                      # Root layout: IBM Plex Sans Arabic, AuthProvider,
│   │   │                                   #   AssistantWidget, Toaster
│   │   ├── page.tsx                        # Home (server component: live stats + featured)
│   │   ├── globals.css                     # Tailwind v4 + emerald identity tokens
│   │   ├── (public pages)/                 # login, register, search, faqs, terms, contact-us,
│   │   │                                   #   opportunities/[id], organizations/[slug],
│   │   │                                   #   initiatives/[id], initiatives/new
│   │   ├── dashboard/                      # Volunteer/Org admin dashboard
│   │   │   ├── layout.tsx                  # Role-aware sidebar (volunteerNav vs orgNav)
│   │   │   ├── page.tsx                    # Overview
│   │   │   ├── applications/page.tsx       # My applications + received (org)
│   │   │   ├── opportunities/              # Org: list, new, [id]
│   │   │   ├── organization/page.tsx       # Org profile editor
│   │   │   └── profile/page.tsx            # Account settings
│   │   ├── admin/                          # ADMIN-only console
│   │   │   ├── layout.tsx                  # Role gate (redirects non-ADMIN)
│   │   │   ├── page.tsx                    # Stats overview
│   │   │   ├── users/page.tsx
│   │   │   ├── opportunities/page.tsx
│   │   │   ├── organizations/page.tsx
│   │   │   └── messages/page.tsx           # Contact inbox
│   │   └── api/                            # 24 route handlers (see API Documentation)
│   ├── components/
│   │   ├── ui/                             # 49 shadcn/ui primitives + custom SmartImage
│   │   ├── layout/{navbar,footer}.tsx
│   │   ├── providers/auth-provider.tsx     # React Context for client-side auth state
│   │   ├── assistant/assistant-widget.tsx  # Floating bilingual chat widget
│   │   ├── initiatives/join-card.tsx
│   │   └── opportunities/apply-button.tsx
│   ├── lib/
│   │   ├── auth.ts                         # bcrypt + JWT + cookie + requireRole
│   │   ├── db.ts                           # Prisma client singleton
│   │   ├── images.ts                       # normalizeImageUrl, resolveImageWithFallback,
│   │   │                                   #   ALLOWED_MIME, MAX_UPLOAD_BYTES (5 MB)
│   │   ├── utils.ts                        # cn() Tailwind class merger
│   │   └── assistant/
│   │       ├── security.ts                 # Per-IP sliding-window rate limiter + injection regexes
│   │       ├── session.ts                  # In-memory bounded session store
│   │       ├── retrieval.ts                # Prisma search with 3-strategy fallback
│   │       ├── inference.ts                # z-ai-web-dev-sdk wrapper + local fallback
│   │       ├── knowledge.ts                # Bilingual static procedures knowledge base
│   │       └── language.ts                 # ar/en detection
│   ├── hooks/
│   │   ├── use-mobile.ts
│   │   └── use-toast.ts
│   └── middleware.ts                       # Gates /admin and /api/admin (ADMIN + SUPER_ADMIN)
├── README/                                 # In-depth Arabic docs
│   ├── ARCHITECTURE.md
│   ├── DEPLOYMENT.md                       # Vercel / VPS / Docker
│   ├── ASSISTANT_DEPLOYMENT.md             # AI assistant deployment guide
│   ├── MUBADIRATI_FULL_MANUAL.md           # Per-file developer manual
│   └── GITHUB.md                           # GitHub upload guide
├── mubadirati.postman_collection.json      # Manual API test collection
├── Caddyfile                               # Sample reverse-proxy config
├── .env.example
├── package.json
├── package-lock.json
├── next.config.ts                          # standalone output, serverExternalPackages
├── tsconfig.json                           # strict: true, @/* path alias
├── eslint.config.mjs
├── tailwind.config.ts
├── postcss.config.mjs
├── components.json                         # shadcn/ui config (New York, neutral baseColor)
└── README.md                               # This file
```

---

## Prerequisites

- **Runtime:** [Bun](https://bun.sh) ≥ 1.0 (recommended) **or** Node.js ≥ 18
- **Database:** any Prisma-supported provider (SQLite is the default; PostgreSQL is recommended for production)
- **OS:** Linux, macOS, or Windows (with WSL recommended for Caddy/Nginx setups)
- **For image uploads:** the `sharp` native binary is installed automatically with `bun install` / `npm install`

> [!IMPORTANT]
> The repository ships with a `package-lock.json` (npm v3 format). If you prefer Bun, run `bun install` to generate `bun.lock` from the manifest. Mixed bun/npm usage across team members should be avoided.

---

## Installation

```bash
# 1. Clone the repository
git clone <your-repo-url> mubadirati
cd mubadirati

# 2. Install dependencies
bun install
# or: npm install

# 3. Copy the environment template
cp .env.example .env
```

> [!WARNING]
> The `postinstall` hook runs `prisma generate`. If it fails (e.g. missing `prisma` binary), run `bun add prisma @prisma/client` or `npm install prisma @prisma/client` explicitly, then `bun run db:generate`.

---

## Configuration

Edit `.env` to match your environment:

```bash
# Required
DATABASE_URL="file:./db/custom.db"
# For production, use PostgreSQL:
# DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/mubadirati?schema=public"
# (and change `provider` in prisma/schema.prisma to "postgresql")

JWT_SECRET="<generate with: openssl rand -base64 48>"
NEXT_PUBLIC_APP_URL="http://localhost:3000"
NODE_ENV="development"

# AI assistant tuning (optional, defaults shown)
ASSISTANT_RATE_LIMIT_PER_MIN="20"
ASSISTANT_RATE_LIMIT_PER_HOUR="300"
ASSISTANT_MAX_HISTORY="20"

# Optional: external AI provider credentials (the bundled z-ai-web-dev-sdk
# works without these; only set if you swap the inference layer)
ZAI_BASE_URL=""
ZAI_API_KEY=""
ZAI_TOKEN=""
```

### Switching to PostgreSQL

1. In `prisma/schema.prisma`:

   ```diff
   datasource db {
   -  provider = "sqlite"
   +  provider = "postgresql"
      url      = env("DATABASE_URL")
   }
   ```

2. In `.env`:

   ```bash
   DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/mubadirati?schema=public"
   ```

3. Recreate the schema and seed:

   ```bash
   bun run db:push
   bun run db:seed
   ```

No other schema changes are required — column types are compatible with both providers.

---

## Usage

### Initialize the database

```bash
# Create tables from the Prisma schema
bun run db:push

# (Optional) seed demo data — 10 categories, 5 demo accounts, 3 demo orgs,
# 6 demo opportunities, 1 demo initiative, 8 FAQs
bun run db:seed
```

### Demo accounts (seeded)

| Role | Email | Password |
|---|---|---|
| Admin (مدير) | `admin@mubadirati.org` | `admin12345` |
| Volunteer (متطوّع) | `volunteer@example.com` | `volunteer123` |
| Org admin (مسؤول مؤسسة) | `info@nour-education.org` | `org12345` |
| Org admin (مسؤول مؤسسة) | `team@greenfuture.org` | `org12345` |
| Org admin (مسؤول مؤسسة) | `help@relief-hands.org` | `org12345` |

> [!WARNING]
> **Change these passwords immediately after deployment.** The seed script logs them to stdout. For production, either delete the demo accounts or rotate every password before exposing the platform publicly.

### Run the development server

```bash
bun run dev
# Open http://localhost:3000
```

### Build and run production

```bash
bun run build
NODE_ENV=production bun run start
```

The standalone bundle is emitted to `.next/standalone/` (the `build` script also copies `.next/static` and `public/` into it). Run it directly:

```bash
NODE_ENV=production bun .next/standalone/server.js
```

### All npm scripts

| Command | Description |
|---|---|
| `bun run dev` | Start the development server on port 3000 |
| `bun run build` | Build the standalone production bundle |
| `bun run start` | Run the production server (uses `.next/standalone/server.js`) |
| `bun run lint` | Run ESLint |
| `bun run test` | Test entrypoint (see Troubleshooting) |
| `bun run db:push` | Sync the Prisma schema to the database (`--accept-data-loss`) |
| `bun run db:generate` | Regenerate the Prisma Client |
| `bun run db:migrate` | Create and apply a new migration (dev) |
| `bun run db:reset` | Drop and recreate the database (⚠️ destructive) |
| `bun run db:seed` | Seed demo data |

---

## API Documentation

All routes are under `/api`. A Postman collection (`mubadirati.postman_collection.json`) is included for manual testing — import it into Postman and set the `base_url` variable to `http://localhost:3000`.

### Authentication

| Method | Path | Auth | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | public | Register a `VOLUNTEER` or `ORG_ADMIN` (with org name) |
| `POST` | `/api/auth/login` | public | Email + password → sets JWT cookie |
| `POST` | `/api/auth/logout` | cookie | Clear the JWT cookie |
| `GET`  | `/api/auth/me` | cookie | Current user profile |
| `PATCH` | `/api/auth/profile` | cookie | Update profile (name, phone, city, bio, avatar) |

### Opportunities

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/api/opportunities` | public | List with filters: `q`, `city`, `categoryId`, `isVirtual`, `status`, `page`, `pageSize` |
| `GET` | `/api/opportunities/[id]` | public | Opportunity detail |
| `POST` | `/api/opportunities` | `ORG_ADMIN` / `ADMIN` | Create an opportunity |
| `PATCH` | `/api/opportunities/[id]` | owner / `ADMIN` | Update fields |
| `DELETE` | `/api/opportunities/[id]` | owner / `ADMIN` | Delete |
| `POST` | `/api/opportunities/[id]/apply` | `VOLUNTEER` / `ADMIN` | Apply (idempotent — duplicate returns 409) |

### Applications

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/api/applications?scope=mine` | cookie | My applications |
| `GET` | `/api/applications?scope=received` | `ORG_ADMIN` / `ADMIN` | Applications to my org's opportunities |
| `PATCH` | `/api/applications/[id]` | applicant / owner / `ADMIN` | `ACCEPT` / `REJECT` (owner or admin) or `WITHDRAW` (applicant) |

### Initiatives

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/api/initiatives` | public | List with filters: `q`, `city`, `categoryId`, `page`, `pageSize` |
| `POST` | `/api/initiatives` | cookie | Create an initiative |
| `POST` | `/api/initiatives/[id]/join` | cookie | Join an open initiative |

### Organizations

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/api/organizations` | public | List organizations |
| `GET` | `/api/organizations/[slug]` | public | Organization profile by slug |

### Assistant

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/api/assistant/chat` | optional | Returns a fresh `sessionId` and a welcome message |
| `POST` | `/api/assistant/chat` | optional | Send `{ message, sessionId?, lang? }` → `{ reply, sessionId, lang, meta }` |

Rate limited: 20 requests/minute, 300/hour per IP (configurable via `ASSISTANT_RATE_LIMIT_PER_MIN` / `ASSISTANT_RATE_LIMIT_PER_HOUR`).

### Uploads

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/api/uploads` | public | Returns endpoint metadata (allowed MIME, max bytes) |
| `POST` | `/api/uploads` | cookie | Multipart `file` + optional `entity` → `{ url, width, height, bytes, optimized }` |

Allowed MIME: `image/jpeg`, `image/png`, `image/webp`, `image/gif`. Max size: 5 MB. Files are validated via `sharp` magic-byte sniff, resized to max 1280×1280, and converted to webp (quality 78).

### Notifications

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/api/notifications` | cookie | List my notifications (latest 50) |
| `PATCH` | `/api/notifications` | cookie | `{ markAllRead: true }` → mark all as read |

### Categories & Contact

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/api/categories` | public | List all categories |
| `POST` | `/api/contact` | public | Send a contact message |
| `GET` | `/api/contact` | `ADMIN` | List all contact messages |

### Admin (`ADMIN` only — also gated by `src/middleware.ts`)

| Method | Path | Description |
|---|---|---|
| `GET` | `/api/admin/users` | List all users (with relation counts) |
| `PATCH` | `/api/admin/users/[id]` | Update role or `isActive` (self-demotion and self-deactivation blocked) |
| `GET` | `/api/admin/opportunities` | List all opportunities |
| `PATCH` | `/api/admin/opportunities/[id]` | Update status |
| `DELETE` | `/api/admin/opportunities/[id]` | Delete |
| `GET` | `/api/admin/organizations` | List all organizations |
| `PATCH` | `/api/admin/organizations/[id]` | Verify or rename |

### Example: register a volunteer

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "سارة المتطوّعة",
    "email": "sara@example.com",
    "password": "strong-password",
    "city": "جدة",
    "role": "VOLUNTEER"
  }'
```

### Example: ask the assistant

```bash
curl -X POST http://localhost:3000/api/assistant/chat \
  -H "Content-Type: application/json" \
  -d '{ "message": "ما هي فرص التطوع المتاحة في الرياض؟" }'
```

---

## Screenshots

> [!NOTE]
> No screenshots are bundled with this repository. To capture your own, run `bun run db:seed` and `bun run dev`, then visit:
>
> - `/` — home page with live stats and featured opportunities
> - `/search` — advanced search with filters
> - `/opportunities/[id]` — opportunity detail with apply button
> - `/dashboard` — role-aware dashboard (log in as `volunteer@example.com` or `info@nour-education.org`)
> - `/admin` — admin console (log in as `admin@mubadirati.org`)
> - The floating assistant widget is visible on every page (bottom-left in RTL).

---

## Troubleshooting

### `Cannot find module 'bcryptjs'` (or any other dependency)

The `postinstall` hook runs `prisma generate`, which requires dependencies to already be installed. If `bun install` / `npm install` failed midway, run it again. If the manifest is missing dependencies, run:

```bash
bun add bcryptjs jsonwebtoken @prisma/client prisma next react react-dom zod sharp z-ai-web-dev-sdk
bun add -D typescript @types/node @types/react @types/react-dom eslint eslint-config-next tailwindcss @tailwindcss/postcss
```

### `prisma: command not found` during install

The `prisma` CLI is a dev dependency. Install it explicitly:

```bash
bun add -D prisma
# or
npm install -D prisma
```

### `Database connection failed`

- Verify `DATABASE_URL` is correct in `.env`.
- For SQLite: ensure the parent directory of `file:./db/custom.db` exists (`mkdir -p db`).
- For PostgreSQL on managed providers (Supabase, Neon, Render): enable connection pooling and confirm your server IP is in the allowlist.
- For PostgreSQL on a VPS: confirm `pg_hba.conf` allows local connections.

### `JWT_SECRET is not defined` or auth fails in production

- Generate a strong secret: `openssl rand -base64 48`.
- Set `JWT_SECRET` in your deployment's environment variables.
- Restart the application.
- In production, the secret **must** be at least 32 characters — otherwise the middleware will reject all tokens (fail-closed).

### White page after deployment

- Check the runtime logs: `pm2 logs mubadirati` (VPS), Vercel dashboard, or `docker logs <container>`.
- Most often a missing or malformed environment variable (`DATABASE_URL`, `JWT_SECRET`, `NEXT_PUBLIC_APP_URL`).
- Confirm the database schema is initialized: `bun run db:push`.

### `bun run test` fails

The `test` script invokes `scripts/test.ts`, which is a placeholder for a future test harness. Automated tests are not yet bundled. Use the Postman collection for manual API testing in the meantime.

### Login works locally but not behind Caddy/Nginx

- Ensure the reverse proxy forwards `Host`, `X-Real-IP`, `X-Forwarded-For`, and `X-Forwarded-Proto` headers (the included `Caddyfile` does this).
- If running behind HTTPS, set `NODE_ENV=production` so the auth cookie is marked `Secure`.
- The included `Caddyfile` listens on `:81` for development. For production, switch the site block to your hostname on `:443` so Caddy auto-provisions TLS.

### Assistant returns "AI inference is temporarily unavailable"

- The `z-ai-web-dev-sdk` is bundled with the platform and needs no API key.
- If the SDK is unreachable, the assistant falls back to a deterministic local reply built from real database data — never invented content.
- Check server logs for `[assistant] inference error:` for the underlying cause.

### Uploaded images don't appear

- Confirm `public/uploads/` exists and is writable by the Next.js process.
- The upload endpoint returns a relative URL (`/uploads/<filename>`); ensure your reverse proxy serves the `/uploads/*` path from the Next.js origin.
- The `SmartImage` component falls back to a category-specific SVG placeholder when the URL is empty or the image fails to load.

### Want to reset everything

```bash
bun run db:reset   # ⚠️ drops all data
bun run db:push
bun run db:seed
```

---

## Limitations (current MVP)

The following are **not** implemented in this version:

- Email notifications (SMTP) — env vars are reserved in `.env.example`
- Email verification on registration
- Password reset via email
- Geographic search (distance between cities) — current search is text-only
- Volunteer certificates and hours tracking
- Direct messaging between volunteers and organizations
- Multi-language support (Arabic only; the assistant itself is bilingual)
- PWA / mobile app

The AI assistant session store is in-process. For multi-instance deployments, replace `src/lib/assistant/session.ts` with a Redis-backed store (the interface stays the same).

---

## License

This project is **Mubadirati (مبادرتي)** — fully owned by you. It does not use any copyrighted code or assets from the original `engage.pointsoflight.org` site. All UI copy is written from scratch. Demo images, where used, are from Unsplash (free license). The Z-mark logo and emerald color palette are original to this project.
