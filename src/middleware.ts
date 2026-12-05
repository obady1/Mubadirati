import { NextRequest, NextResponse } from "next/server";
import { getMaintenanceMode } from "@/lib/site-settings";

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

function isMaintenanceExempt(pathname: string): boolean {
  if (pathname === "/maintenance") return true;
  if (pathname.startsWith("/admin")) return true;
  if (pathname.startsWith("/api/admin")) return true;
  if (pathname.startsWith("/api/auth")) return true;
  if (pathname === "/api/maintenance-status") return true;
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

  if (!isMaintenanceExempt(pathname)) {
    const token = req.cookies.get(COOKIE_NAME)?.value;
    const payload = token ? verifyTokenSync(token) : null;
    const isAdmin = payload ? isAdminRole(payload.role) : false;
    if (!isAdmin) {
      const maintenance = await getMaintenanceMode();
      if (maintenance) {
        const maintUrl = req.nextUrl.clone();
        maintUrl.pathname = "/maintenance";
        maintUrl.search = "";
        return NextResponse.redirect(maintUrl);
      }
    }
  }

  if (!isAdminPage && !isAdminApi) {
    return NextResponse.next();
  }

  const isSecureUploads =
    pathname === "/api/admin/uploads-secure" ||
    pathname.startsWith("/api/admin/uploads-secure/");

  const token = req.cookies.get(COOKIE_NAME)?.value;
  const payload = token ? verifyTokenSync(token) : null;

  if (!payload) {
    if (isAdminApi) {
      return NextResponse.json({ error: "غير مصرّح" }, { status: 401 });
    }
    const loginUrl = req.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("next", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (!isAdminRole(payload.role) && !isSecureUploads) {
    if (isAdminApi) {
      return NextResponse.json({ error: "ممنوع" }, { status: 403 });
    }
    const homeUrl = req.nextUrl.clone();
    homeUrl.pathname = "/dashboard";
    homeUrl.search = "";
    return NextResponse.redirect(homeUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*", "/api/admin/:path*"],
};
