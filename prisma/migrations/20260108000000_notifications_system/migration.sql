-- Migration: Notifications system (Phase 3)
ALTER TABLE "Notification" ADD COLUMN "sentById"          TEXT;
ALTER TABLE "Notification" ADD COLUMN "targetAudience"    TEXT NOT NULL DEFAULT 'ALL';
ALTER TABLE "Notification" ADD COLUMN "targetGovernorate" TEXT;
CREATE INDEX "Notification_sentById_idx" ON "Notification" ("sentById");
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
CREATE UNIQUE INDEX "NotificationRecipient_notificationId_userId_key" ON "NotificationRecipient" ("notificationId", "userId");
CREATE INDEX "NotificationRecipient_userId_isRead_idx" ON "NotificationRecipient" ("userId", "isRead");
