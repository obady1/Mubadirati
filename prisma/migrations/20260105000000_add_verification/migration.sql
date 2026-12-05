-- Migration: Add verification workflow
ALTER TABLE "User" ADD COLUMN "verificationStatus" TEXT NOT NULL DEFAULT 'NONE';
ALTER TABLE "User" ADD COLUMN "verifiedAt" DATETIME;
ALTER TABLE "Organization" ADD COLUMN "verificationStatus" TEXT NOT NULL DEFAULT 'NONE';
ALTER TABLE "Organization" ADD COLUMN "verifiedAt" DATETIME;
ALTER TABLE "Organization" ADD COLUMN "verifiedById" TEXT;
CREATE TABLE "VerificationRequest" (
  "id" TEXT NOT NULL PRIMARY KEY,
  "entityType" TEXT NOT NULL,
  "entityId" TEXT NOT NULL,
  "status" TEXT NOT NULL DEFAULT 'PENDING',
  "payload" TEXT NOT NULL,
  "rejectionReason" TEXT,
  "submittedById" TEXT NOT NULL,
  "reviewedById" TEXT,
  "reviewedAt" DATETIME,
  "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX "VerificationRequest_entityType_entityId_status_idx" ON "VerificationRequest" ("entityType", "entityId", "status");
