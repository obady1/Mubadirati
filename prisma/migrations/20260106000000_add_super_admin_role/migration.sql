-- Migration: Add SUPER_ADMIN role and promote existing admin
UPDATE "User" SET role = 'SUPER_ADMIN' WHERE email = 'admin@mubadirati.org' AND role = 'ADMIN';
