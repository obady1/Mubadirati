-- Migration: Add SUPER_ADMIN role and promote existing admin
-- The role column is a String (SQLite), so no schema change is needed.
-- This migration promotes any existing ADMIN user to SUPER_ADMIN so the
-- platform has at least one super admin after the upgrade.

UPDATE "User"
SET role = 'SUPER_ADMIN'
WHERE email = 'admin@mubadirati.org' AND role = 'ADMIN';
