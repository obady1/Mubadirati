-- Migration: Banners (Phase 5)
-- Adds the Banner table used for hero / top-bar / page-level banners.
-- Position is a String enum-ish column with values:
--   home_hero | top_bar | opportunities_page
-- sortOrder drives drag-to-reorder within a position. Date range is
-- optional and only filters visibility when both set.
--
-- NOTE: The actual schema sync happens via `prisma db push` (see
-- package.json `db:push`). This file documents the intended changes
-- for migration history.

CREATE TABLE "Banner" (
  "id"          TEXT NOT NULL PRIMARY KEY,
  "imageUrl"    TEXT NOT NULL,
  "imageTitle"  TEXT,
  "title"       TEXT,
  "subtitle"    TEXT,
  "linkUrl"     TEXT,
  "linkLabel"   TEXT,
  "position"    TEXT NOT NULL DEFAULT 'home_hero',
  "sortOrder"   INTEGER NOT NULL DEFAULT 0,
  "startDate"   DATETIME,
  "endDate"     DATETIME,
  "isActive"    BOOLEAN NOT NULL DEFAULT true,
  "createdAt"   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt"   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX "Banner_position_isActive_sortOrder_idx"
  ON "Banner" ("position", "isActive", "sortOrder");
