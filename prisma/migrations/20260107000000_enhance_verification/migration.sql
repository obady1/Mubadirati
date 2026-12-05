-- Migration: Enhance verification system (Phase 2)
-- Adds: rejectionCode, infoMessage columns + VerificationHistory table
ALTER TABLE "VerificationRequest" ADD COLUMN "rejectionCode" TEXT;
ALTER TABLE "VerificationRequest" ADD COLUMN "infoMessage"   TEXT;
CREATE TABLE "VerificationHistory" (
  "id"          TEXT NOT NULL PRIMARY KEY,
  "requestId"   TEXT NOT NULL,
  "actorId"     TEXT,
  "fromStatus"  TEXT,
  "toStatus"    TEXT NOT NULL,
  "code"        TEXT,
  "note"        TEXT,
  "createdAt"   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "VerificationHistory_requestId_idx" ON "VerificationHistory" ("requestId");
