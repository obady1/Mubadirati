import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { cookies } from "next/headers";
import { db } from "@/lib/db";

// A dev fallback is allowed only outside production. In production the
// JWT_SECRET env var MUST be set; otherwise token signing/verification
// refuses to run rather than silently using a known-public default.
//
// Resolution is LAZY (done at sign/verify time, not at module load) so
// that `next build`'s page-data collection — which evaluates modules
// with NODE_ENV=production — does not crash when the secret is not yet
// injected. The throw fires only when the app actually signs/verifies
// a token in production without a configured secret.
const DEV_FALLBACK_SECRET = "mubadirati-dev-secret-change-in-production";
function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (secret && secret.length >= 32) return secret;
  if (process.env.NODE_ENV === "production") {
    throw new Error(
      "FATAL: JWT_SECRET is not set or is too short (<32 chars). Set a strong JWT_SECRET env var before running in production."
    );
  }
  return DEV_FALLBACK_SECRET;
}
const COOKIE_NAME = "mubadirati_token";
const TOKEN_TTL_DAYS = 7;

export type Role = "VOLUNTEER" | "ORG_ADMIN" | "ADMIN" | "SUPER_ADMIN";

/** Roles that can access the admin dashboard. */
export const ADMIN_ROLES: Role[] = ["ADMIN", "SUPER_ADMIN"];

/** Roles allowed to manage other admins and critical site settings. */
export const SUPER_ROLES: Role[] = ["SUPER_ADMIN"];

export interface JwtPayload {
  sub: string;
  email: string;
  role: Role;
  name: string;
}

export async function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, 10);
}

export async function verifyPassword(
  plain: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(plain, hash);
}

export function signToken(payload: JwtPayload): string {
  return jwt.sign(payload, getJwtSecret(), { expiresIn: `${TOKEN_TTL_DAYS}d` });
}

export function verifyToken(token: string): JwtPayload | null {
  try {
    return jwt.verify(token, getJwtSecret()) as JwtPayload;
  } catch {
    return null;
  }
}

export async function setAuthCookie(payload: JwtPayload) {
  const token = signToken(payload);
  const cookieStore = await cookies();
  cookieStore.set(COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * TOKEN_TTL_DAYS,
  });
}

export async function clearAuthCookie() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}

export async function getAuthToken(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get(COOKIE_NAME)?.value;
}

export async function getCurrentUser() {
  const token = await getAuthToken();
  if (!token) return null;
  const payload = verifyToken(token);
  if (!payload) return null;
  const user = await db.user.findUnique({
    where: { id: payload.sub },
    include: { organization: true },
  });
  if (!user || !user.isActive) return null;
  return user;
}

export async function requireAuth() {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error("UNAUTHORIZED");
  }
  return user;
}

export async function requireRole(...roles: Role[]) {
  const user = await requireAuth();
  if (!roles.includes(user.role as Role)) {
    throw new Error("FORBIDDEN");
  }
  return user;
}

/** Require any admin role (ADMIN or SUPER_ADMIN). */
export async function requireAdmin() {
  return requireRole("ADMIN", "SUPER_ADMIN");
}

/** Require SUPER_ADMIN only. */
export async function requireSuperAdmin() {
  return requireRole("SUPER_ADMIN");
}

/** True if the user can manage other admins / critical settings. */
export function isSuperAdmin(role: string): boolean {
  return role === "SUPER_ADMIN";
}

/** True if the user can access the admin dashboard. */
export function isAdmin(role: string): boolean {
  return role === "ADMIN" || role === "SUPER_ADMIN";
}

export const AUTH_COOKIE_NAME = COOKIE_NAME;
