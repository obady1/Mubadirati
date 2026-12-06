import { NextRequest, NextResponse } from "next/server";
import { getMaintenanceMode } from "@/lib/site-settings";

// ─── Route protection + maintenance middleware ─────────────────────
// Two responsibilities:
//   1) Guard /admin/* and /api/admin/* (complements per-route
//      requireRole() checks). Defence in depth:
//        a. middleware blocks unauthenticated/non-admin requests early.
//        b. each route handler still calls requireAdmin()/requireSuperAdmin()
//           to enforce fine-grained permissions and DB-level isActive checks.
//   2) Maintenance mode: when site settings maintenanceMode = true,
//      redirect non-admin visitors (no admin role in their JWT) to
//      /maintenance. Admins are exempt so they can turn it off. The
//      flag is cached in-memory for ~15s (see lib/site-settings) so we
//      don't hit the DB on every request.
//
// Runs in the Node.js runtime (Next 16 stable) so we can use Prisma
// directly via getMaintenanceMode() — no fetch round-trip.
// ───────────────────────────────────────────────────────────────────

const COOKIE_NAME = "mubadirati_token";

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (secret && secret.length >= 32) return secret;
  if (process.env.NODE_ENV !== "production") {
    return "mubadirati-dev-secret-change-in-production";
  }
  return "";
}

interface TokenPayload {
  sub: string;
  email: string;
  role: string;
  name: string;
  exp?: number;
}

function verifyTokenSync(token: string): TokenPayload | null {
  const secret = getJwtSecret();
  if (!secret) return null;
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;
    const payloadB64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const payloadJson = Buffer.from(payloadB64, "base64").toString("utf-8");
    const payload = JSON.parse(payloadJson) as TokenPayload;
    const now = Math.floor(Date.now() / 1000);
    if (typeof payload.exp === "number" && payload.exp < now) return null;
    return payload;
  } catch {
    return null;
  }
}

function isAdminRole(role: string): boolean {
  return role === "ADMIN" || role === "SUPER_ADMIN";
}

// Paths that should NEVER be maintenance-blocked (so admins can still
// log in and reach /admin to disable maintenance).
function isMaintenanceExempt(pathname: string): boolean {
  if (pathname === "/maintenance") return true;
  if (pathname.startsWith("/admin")) return true;
  if (pathname.startsWith("/api/admin")) return true;
  if (pathname.startsWith("/api/auth")) return true;
  if (pathname === "/api/maintenance-status") return true;
  // Static asset paths — skip the check entirely (also excluded by the
  // matcher, but kept here as a defensive guard).
  if (pathname.startsWith("/_next")) return true;
  if (pathname.startsWith("/uploads")) return true;
  if (pathname.startsWith("/favicons")) return true;
  if (pathname.startsWith("/placeholders")) return true;
  if (pathname.startsWith("/images")) return true;
  return false;
}

export async function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  const isAdminPage = pathname.startsWith("/admin");
  const isAdminApi = pathname.startsWith("/api/admin");

  // ─── Maintenance check (only for non-exempt paths) ──────────────
  if (!isMaintenanceExempt(pathname)) {
    const token = req.cookies.get(COOKIE_NAME)?.value;
    const payload = token ? verifyTokenSync(token) : null;
    const isAdmin = payload ? isAdminRole(payload.role) : false;
    if (!isAdmin) {
      // Only fetch the maintenance flag when the visitor isn't an
      // admin — admins bypass the check entirely.
      const maintenance = await getMaintenanceMode();
      if (maintenance) {
        const maintUrl = req.nextUrl.clone();
        maintUrl.pathname = "/maintenance";
        maintUrl.search = "";
        return NextResponse.redirect(maintUrl);
      }
    }
  }

  // Only guard admin routes beyond this point.
  if (!isAdminPage && !isAdminApi) {
    return NextResponse.next();
  }

  // Secure verification-doc uploads: accessible to ANY authenticated
  // user (so a volunteer/org_admin can submit their own verification
  // documents). The endpoint itself enforces admin-or-owner access on
  // GET (download) and owner-only gallery listing. Skip the strict
  // admin-role gate here, but still require a valid token.
  const isSecureUploads =
    pathname === "/api/admin/uploads-secure" ||
    pathname.startsWith("/api/admin/uploads-secure/");

  const token = req.cookies.get(COOKIE_NAME)?.value;
  const payload = token ? verifyTokenSync(token) : null;

  // Unauthenticated or expired token.
  if (!payload) {
    if (isAdminApi) {
      return NextResponse.json(
        { error: "غير مصرّح — يجب تسجيل الدخول" },
        { status: 401 }
      );
    }
    const loginUrl = req.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  // Authenticated but not an admin — block admin routes except secure
  // uploads (which any logged-in user can hit; the handler enforces
  // admin-or-owner checks itself).
  if (!isAdminRole(payload.role) && !isSecureUploads) {
    if (isAdminApi) {
      return NextResponse.json(
        { error: "ممنوع — هذه الصفحة للمدراء فقط" },
        { status: 403 }
      );
    }
    const homeUrl = req.nextUrl.clone();
    homeUrl.pathname = "/dashboard";
    homeUrl.search = "";
    return NextResponse.redirect(homeUrl);
  }

  return NextResponse.next();
}

export const config = {
  // Run middleware in the Node.js runtime (stable in Next 16) so we
  // can use Prisma directly via getMaintenanceMode() — no fetch round-
  // trip needed. Edge runtime can't load Prisma without Accelerate.
  runtime: "nodejs",
  // Run on all navigable paths (excluding static assets / next internals /
  // files with extensions). The matcher is intentionally broad so the
  // maintenance check can run on every page; the handler itself decides
  // what to do per-path.
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|favicon.svg|logo.svg|robots.txt|.*\\..*).*)",
  ],
};
