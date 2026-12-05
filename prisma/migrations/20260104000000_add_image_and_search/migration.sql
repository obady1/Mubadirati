-- Migration: Add image metadata + search text columns
ALTER TABLE "Opportunity" ADD COLUMN "imageTitle" TEXT;
ALTER TABLE "Opportunity" ADD COLUMN "imageCaption" TEXT;
ALTER TABLE "Opportunity" ADD COLUMN "searchText" TEXT;
ALTER TABLE "Initiative" ADD COLUMN "imageTitle" TEXT;
ALTER TABLE "Initiative" ADD COLUMN "imageCaption" TEXT;
ALTER TABLE "Initiative" ADD COLUMN "searchText" TEXT;
ALTER TABLE "Organization" ADD COLUMN "logoTitle" TEXT;
ALTER TABLE "Organization" ADD COLUMN "searchText" TEXT;
ALTER TABLE "User" ADD COLUMN "avatarTitle" TEXT;
ALTER TABLE "User" ADD COLUMN "avatarCaption" TEXT;
