-- Migration: Notifications system (Phase 3)
-- Adds broadcast notifications with per-recipient read state.
--
-- Schema changes:
--   1) Make Notification.userId nullable (broadcast notifications have
--      no single recipient).
--   2) Add Notification.sentById (the admin who sent a broadcast).
--   3) Add Notification.targetAudience (ALL | ORGANIZATIONS |
--      VOLUNTEERS | GOVERNORATE) and Notification.targetGovernorate.
--   4) Add the NotificationRecipient table: one row per
--      (notification, user) pair, with its own isRead / readAt state
--      and a unique pair constraint.
-- All additive on top of the existing Notification table; legacy
-- direct notifications keep their userId populated and their isRead
-- flag continues to drive the recipient's read state.
--
-- NOTE: The actual schema sync happens via `prisma db push` (see
-- package.json `db:push`). This file documents the intended changes
-- for migration history.

ALTER TABLE "Notification" ADD COLUMN "sentById"          TEXT;
ALTER TABLE "Notification" ADD COLUMN "targetAudience"    TEXT NOT NULL DEFAULT 'ALL';
ALTER TABLE "Notification" ADD COLUMN "targetGovernorate" TEXT;

CREATE INDEX "Notification_sentById_idx"       ON "Notification" ("sentById");
CREATE INDEX "Notification_targetAudience_idx" ON "Notification" ("targetAudience");

CREATE TABLE "NotificationRecipient" (
  "id"             TEXT NOT NULL PRIMARY KEY,
  "notificationId" TEXT NOT NULL,
  "userId"         TEXT NOT NULL,
  "isRead"         BOOLEAN NOT NULL DEFAULT false,
  "readAt"         DATETIME,
  "createdAt"      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY ("notificationId") REFERENCES "Notification"("id") ON DELETE CASCADE,
  FOREIGN KEY ("userId")         REFERENCES "User"("id")         ON DELETE CASCADE
);

CREATE UNIQUE INDEX "NotificationRecipient_notificationId_userId_key"
  ON "NotificationRecipient" ("notificationId", "userId");
CREATE INDEX "NotificationRecipient_userId_isRead_idx"
  ON "NotificationRecipient" ("userId", "isRead");
