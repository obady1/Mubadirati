-- Migration: Site Settings (Phase 4)
CREATE TABLE "SiteSettings" (
  "id"              TEXT NOT NULL PRIMARY KEY DEFAULT 'default',
  "siteName"        TEXT NOT NULL DEFAULT 'مبادرتي',
  "browserTitle"    TEXT NOT NULL DEFAULT 'مبادرتي — منصة التطوّع والمبادرات',
  "description"     TEXT NOT NULL DEFAULT 'منصة عربية للتطوّع والمبادرات المجتمعية',
  "faviconUrl"      TEXT,
  "faviconSizes"    TEXT,
  "ogImageUrl"      TEXT,
  "ogImageTitle"    TEXT,
  "socialTwitter"   TEXT,
  "socialFacebook"  TEXT,
  "socialInstagram" TEXT,
  "socialTelegram"  TEXT,
  "maintenanceMode" BOOLEAN NOT NULL DEFAULT false,
  "maintenanceMsg"  TEXT,
  "updatedAt"       DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
