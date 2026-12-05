-- Migration: Add district column to User, Organization, Opportunity, Initiative
ALTER TABLE "User" ADD COLUMN "district" TEXT;
ALTER TABLE "Organization" ADD COLUMN "district" TEXT;
ALTER TABLE "Opportunity" ADD COLUMN "district" TEXT;
ALTER TABLE "Initiative" ADD COLUMN "district" TEXT;
