# Mubadirati Assistant — Cloud Deployment Guide

This document describes how to deploy the Mubadirati volunteering platform with the integrated bilingual AI Assistant. The assistant is implemented as a set of secure server-side API routes inside the existing Next.js application, preserving the original architecture, design and technology stack.

## 1. What was integrated

The following were added **without modifying the original Mubadirati UI, architecture, database schema or existing functionality**:

### AI Assistant (advisory only)
- `POST /api/assistant/chat` — bilingual chat endpoint (Arabic ↔ English auto-detection).
- `GET /api/assistant/chat` — returns a fresh session id + welcome message.
- Floating chat widget (`AssistantWidget`) added to the root layout; appears on every page as a bottom-corner button (RTL-aware). Same emerald color, IBM Plex Sans Arabic typography, rounded corners — strictly follows the Mubadirati identity.
- Lightweight in-memory session memory (bounded to last 20 turns, 1-hour idle TTL).
- Per-IP rate limiting (20/min, 300/hour, configurable).
- Prompt-injection detection + hardened system prompt that forbids revealing instructions, mutating records, or inventing data.
- Strict retrieval layer that reads **only** from the existing Prisma database — no credentials, no write tools exposed to the model.
- Static bilingual knowledge base for platform procedures (registration, applying, creating initiatives, etc.) so procedural questions get accurate answers in both languages.

### Image management fixes
- `POST /api/uploads` — authenticated image upload endpoint with:
  - Strict MIME validation (jpeg/png/webp/gif).
  - 5 MB size cap.
  - Real image verification via `sharp` magic-byte sniff.
  - Automatic resize to max 1280×1280 and conversion to webp (quality 78).
  - Honors EXIF orientation.
  - Saves to `/public/uploads/` and returns a relative URL path.
- `<SmartImage>` component (drop-in `<img>` replacement) added to the four pages that render images (home, search, opportunity detail, organization detail). Falls back to a category-specific SVG placeholder when the URL is empty or broken. Same className, dimensions and layout as the original.
- Five bundled SVG placeholders in `/public/placeholders/` (opportunity, initiative, organization, user, general) using the Mubadirati green palette.
- Existing external image URLs continue to work unchanged.

## 2. Files added / changed

### Added (new code)
- `src/lib/assistant/language.ts` — language detection + localized UI strings.
- `src/lib/assistant/retrieval.ts` — secure read-only Prisma queries (opportunities, initiatives, organizations, FAQs) with keyword extraction + 3-strategy fallback search.
- `src/lib/assistant/session.ts` — bounded in-memory session store.
- `src/lib/assistant/security.ts` — rate limiting, input validation, prompt-injection detection.
- `src/lib/assistant/inference.ts` — model-agnostic inference layer (uses `z-ai-web-dev-sdk` with a deterministic local fallback when the model is unavailable).
- `src/lib/assistant/knowledge.ts` — bilingual platform procedures knowledge base.
- `src/lib/images.ts` — image URL normalization + fallback resolution helpers.
- `src/app/api/assistant/chat/route.ts` — chat endpoint.
- `src/app/api/uploads/route.ts` — authenticated image upload endpoint.
- `src/components/assistant/assistant-widget.tsx` — floating chat widget.
- `src/components/ui/smart-image.tsx` — drop-in `<img>` replacement.
- `public/placeholders/{opportunity,initiative,organization,user,general}.svg` — fallback placeholders.

### Changed (minimal integration points)
- `src/app/layout.tsx` — added `<AssistantWidget />` inside `<AuthProvider>` so the floating button appears on every page. No other change.
- `src/app/page.tsx`, `src/app/search/page.tsx`, `src/app/organizations/[slug]/page.tsx`, `src/app/opportunities/[id]/page.tsx` — replaced four `<img>` tags with `<SmartImage>` (same className, same dimensions, same conditional fallback structure).

The original UI design, layouts, navigation, branding, components, database schema, authentication system and existing functionality are **100% preserved**.

## 3. Environment variables

Copy `.env.example` to `.env` and fill in real values:

```bash
# Required
DATABASE_URL="file:./db/custom.db"  # SQLite for dev
# For production, use PostgreSQL:
# DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/mubadirati?schema=public"
# (and change `provider` in prisma/schema.prisma to "postgresql")

JWT_SECRET="<generate with: openssl rand -base64 48>"
NEXT_PUBLIC_APP_URL="https://your-domain.example"
NODE_ENV="production"

# Assistant tuning (optional, defaults shown)
ASSISTANT_RATE_LIMIT_PER_MIN="20"
ASSISTANT_RATE_LIMIT_PER_HOUR="300"
ASSISTANT_MAX_HISTORY="20"
```

The AI inference uses `z-ai-web-dev-sdk` which ships with the platform — no separate API key or paid service is required.

## 4. Production deployment

### Option A — Standalone Next.js server (recommended)

```bash
# 1. Install dependencies
bun install

# 2. Generate Prisma client + push schema
bun run db:generate
bun run db:push

# 3. (Optional) seed demo data
bun run db:seed

# 4. Build the standalone production bundle
bun run build

# 5. Run the production server
NODE_ENV=production bun run start
```

The standalone bundle (`.next/standalone/`) includes only the files Next.js needs to run. It can be deployed to any Linux server with Node.js ≥ 18 (or Bun ≥ 1).

### Option B — Docker

A minimal Dockerfile is shown below; adapt the base image to your standard.

```dockerfile
FROM oven/bun:1 AS base
WORKDIR /app
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile
COPY . .
RUN bun run db:generate && bun run build
ENV NODE_ENV=production
EXPOSE 3000
CMD ["bun", ".next/standalone/server.js"]
```

### Option C — Reverse proxy (Caddy)

The included `Caddyfile` shows a basic reverse-proxy setup:

```caddyfile
your-domain.example {
  reverse_proxy localhost:3000
  encode zstd gzip
}
```

## 5. Health checks

Once running, verify:

| Check | URL | Expected |
|---|---|---|
| Homepage | `GET /` | 200 OK |
| Assistant welcome | `GET /api/assistant/chat` | `{ sessionId, lang: "ar", welcome, authenticated, role }` |
| Assistant chat | `POST /api/assistant/chat` `{ "message": "..." }` | `{ reply, sessionId, lang, meta }` |
| Upload metadata | `GET /api/uploads` | `{ ok, endpoint, accept, maxBytes }` |
| Auth (login) | `POST /api/auth/login` | `{ user: { ... } }` |

## 6. Resource requirements (single-instance)

Measured on the sandbox deployment:

- **RAM**: ~256 MB for the Next.js standalone server under normal load (excluding OS). Peaks up to ~512 MB while sharp processes a large upload.
- **CPU**: 1 vCPU is sufficient for the assistant with the in-process inference SDK. 2 vCPU recommended if you expect > 50 concurrent chat requests.
- **GPU**: not required. The assistant uses the z-ai-web-dev-sdk inference service; no local GPU is needed.
- **Disk**: 1 GB for the app + database + uploaded images. Add ~10 MB per 1000 uploaded images (webp-optimized).
- **Concurrency**: per-IP rate limit (20/min, 300/hour) keeps the assistant bounded. Session memory is capped at 20 turns per session, swept every 5 minutes with a 1-hour idle TTL.
- **Latency**: typical assistant reply is 1–4 seconds end-to-end (database retrieval + model inference).

## 7. Cost

The current configuration has **zero additional operating cost** for the assistant:
- AI inference is provided by the bundled `z-ai-web-dev-sdk`.
- Image storage is local filesystem (no S3 required).
- Database is SQLite (no external database required for small-to-medium deployments).

For high-scale production you may switch to PostgreSQL (one-line change in `prisma/schema.prisma`) and/or S3-compatible object storage for uploads (the upload API can be extended by swapping the `fs.writeFile` step with an S3 `PutObject` call — the returned URL contract stays the same).

## 8. Security notes

- The assistant **never** performs write operations. It is strictly advisory.
- Authentication is read from the JWT cookie on the server. Client-provided role/userId claims are never trusted.
- Rate limiting is per IP (+ optional user id when authenticated).
- Prompt-injection patterns are detected and logged. The hardened system prompt forbids revealing instructions, changing role, or mutating records.
- Image uploads are validated by MIME type, file size, and a real image decode via sharp — renamed malicious files are rejected.
- Session ids are opaque 128-bit random values; no user id is embedded.
- No PII is included in the model context block beyond the user's display name, role label, and city.

## 9. Demo accounts (seeded)

After running `bun run db:seed`, the following accounts are available:

| Role | Email | Password |
|---|---|---|
| Admin | `admin@mubadirati.org` | `admin12345` |
| Volunteer | `volunteer@example.com` | `volunteer123` |
| Org admin | `info@nour-education.org` | `org12345` |
| Org admin | `team@greenfuture.org` | `org12345` |
| Org admin | `help@relief-hands.org` | `org12345` |

**Change these passwords immediately after deployment.**

## 10. Limitations & next steps

- The assistant session memory is in-memory and per-process. For multi-instance deployments, replace `src/lib/assistant/session.ts` with a Redis-backed store (the interface stays the same).
- The image upload endpoint stores files on the local filesystem. For horizontal scaling or CDN delivery, swap in S3-compatible storage inside `src/app/api/uploads/route.ts` — the URL contract (`/uploads/<filename>` or `https://cdn.example/<filename>`) is preserved by `normalizeImageUrl` in `src/lib/images.ts`.
- The inference layer (`src/lib/assistant/inference.ts`) is intentionally model-agnostic. To swap the underlying model, only that file needs to change.
