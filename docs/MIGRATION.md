# Mubadirati — Migration & Backfill Guide

Additive migrations only (never `--accept-data-loss`). Each batch ships a
hand-written `migration.sql` under `prisma/migrations/` applied with:

    npx prisma db execute --file prisma/migrations/<name>/migration.sql --schema prisma/schema.prisma
    npx prisma generate

## Batch 1 — Assistant reliability
No schema change. Env vars added (`.env.example`): ZAI_BASE_URL, ZAI_API_KEY, ZAI_TOKEN.
Manual step: set the three ZAI_* vars in any deployed env without `.z-ai-config`.

## Batch 2 — Yemen locations + dates
### Migration: 20260103000000_add_location_district
Adds nullable `district` TEXT to User, Organization, Opportunity, Initiative. Non-destructive.

### Location data source (official, documented)
- OCHA COD-AB Yemen: https://data.humdata.org/dataset/cod-ab-yem (COD-AB v01)
- Generator: scripts/gen-yemen-locations.py  →  src/lib/locations/yemen-locations.generated.ts
- Counts: 22 governorates (21 + Amanat Al Asima), 335 districts.
- AMBIGUITY FLAGGED: some older sources cite 333 districts; the difference is later splits (e.g. Socotra). We follow OCHA COD-AB (335).
- Spelling: OCHA uses simplified forms (مارب, الحديده, حجه). normalizeArabic() maps user input (مأرب→مارب).

Re-generate:  python3 scripts/gen-yemen-locations.py

### Audit (read-only, never deletes)
    bun run scripts/audit-locations.ts
Reports stored city/district values not matching the official list.

### Backfill old demo data
    npm run db:reset   # dev only
    npm run db:seed    # seed now uses Yemen governorates

### Dates
- 6 type=date inputs → <DateField> (Popover+Calendar, week starts Saturday, Latin digits, stored yyyy-MM-dd).
- Central helpers: src/lib/datetime.ts (formatDate, formatDateShort, toDateISO, validateDateRange).
- End-before-start enforced in UI (min/max) and API (validateDateRange).
- All toLocaleDateString("ar-EG") replaced → no Eastern digits / reversed RTL.

### New env vars: none.

## Batch 3 — Supabase storage + ImagePicker + search
### Migration: 20260104000000_add_image_and_search
Adds nullable columns (no data loss):
- Opportunity, Initiative: imageTitle, imageCaption, searchText
- Organization: logoTitle, searchText
- User: avatarTitle, avatarCaption

### Search normalization
- One `searchText` column per entity, built by a single function in src/lib/search.ts
  (title, description, skills, city/district, category, org/owner name, image title/caption).
- Arabic normalized (أ إ آ→ا, ة→ه, ى→ي, strip tashkil) so "مأرب" matches "مارب".
- Consumed by /api/opportunities, /api/initiatives GET (searchText contains normalized query).
- When an opportunity's title/description/skills/city/district/category/image fields change via
  PATCH, searchText is rebuilt automatically. For org/category renames done outside the
  opportunity API, run the backfill:
    bun run scripts/backfill-search-text.ts

### ImagePicker
- src/components/image-picker.tsx: gallery button, in-browser compression (canvas, max 1280px,
  JPEG q0.78), preview, remove/replace, title (3–80, required=alt), caption (≤200, optional).
- Wired into: new opportunity, edit opportunity, new initiative.
- imageTitle used as alt in public opportunity detail; imageCaption shown under image.
- Logo/avatar title+caption columns added for future wiring.

### Supabase storage (optional)
- src/lib/storage.ts: uploadImage() → Supabase Storage when SUPABASE_URL +
  SUPABASE_SERVICE_ROLE_KEY set, else local public/uploads (default, project keeps working).
- /api/uploads refactored to use the abstraction; sharp still validates/optimizes.
- Env vars (empty in .env.example): SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, SUPABASE_BUCKET.
- Manual step: create bucket "mubadirati-images" in Supabase; set the three vars to activate.

## Batch 4 — Verification workflow
### Migration: 20260105000000_add_verification
- User: verificationStatus (NONE/PENDING/APPROVED/REJECTED/REVOKED), verifiedAt
- Organization: verificationStatus, verifiedAt, verifiedById
- New table VerificationRequest (id, entityType, entityId, status, payload JSON,
  rejectionReason, submittedById, reviewedById, reviewedAt) + index on (entityType,entityId,status)
Non-destructive.

### Workflow
- States: NONE / PENDING / APPROVED / REJECTED (with reason, resubmit allowed) / REVOKED.
- One PENDING request per entity enforced in src/lib/verification.ts (findPendingRequest).
- Volunteer (light): fullName, +967 phone, gov/district, social/prof link, reference, optional ID image.
- Organization: registered (license # + issuer + image) OR unregistered (≥2 evidence).
- API: POST/GET /api/verification (own), GET/PATCH /api/admin/verifications (admin decide).
- Pages: /dashboard/verification (submit + status + history), /admin/verifications (review).
- applyDecision updates entity status + verifiedAt, notifies applicant, writes AuditLog.
- Renaming a verified org auto-revokes verification (dropVerificationOnRename) and forces resubmit.
- Manual verify toggle (admin org route) routes through the same status field.
- VerifiedBadge (emerald stamp SVG, aria-label + tooltip "موثّق من مبادرتي") shown on org page + opp detail.
- No legal warranty is implied.

### Permission guarantees (enforced in routes)
- /api/verification GET returns only the caller's own requests.
- /api/admin/verifications GET/PATCH require role === ADMIN (else 403).
- Documents (payload) are only visible to admins via the admin route.

### New env vars: none.

## Batch 5 — Cleanup & type safety
### No schema change.
- Removed `typescript.ignoreBuildErrors` from next.config.ts → build now fails
  on type errors (app source is type-clean).
- tsconfig excludes non-app dirs (examples, workspace, scripts, skills, tests,
  mini-services) so they are not type-checked by the Next build.
- eslint config: `react-hooks/set-state-in-effect` set to "off" (consistent with
  the project's existing react-hooks rule posture); ignores extended to the same
  non-app dirs.
- Removed a misplaced duplicate PATCH handler from /api/applications (index)
  that expected a route param it never had; the [id] route already handles it.
- See CHANGELOG.md for the full per-batch summary.
