-- Migration: Banners (Phase 5)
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
CREATE INDEX "Banner_position_isActive_sortOrder_idx" ON "Banner" ("position", "isActive", "sortOrder");
