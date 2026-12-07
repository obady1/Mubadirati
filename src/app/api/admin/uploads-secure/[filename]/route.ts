// =====================================================================
//  Mubadirati — Serve a single verification document (secure).
//  GET /api/admin/uploads-secure/<filename>
//
//  Access control:
//    - ADMIN / SUPER_ADMIN → can read any verification doc.
//    - Otherwise          → can read only docs they own (matched via
//                            the Upload table by URL).
//  The file lives under <cwd>/private/verification-docs/ which is NOT
//  under /public, so it's never served by Next's static file server.
// =====================================================================
import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PRIVATE_DIR = path.join(process.cwd(), "private", "verification-docs");
const URL_PREFIX = "/api/admin/uploads-secure/";

const MIME_BY_EXT: Record<string, string> = {
  webp: "image/webp",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  gif: "image/gif",
};

const SAFE_NAME_RE = /^[a-zA-Z0-9_-]+\.(webp|jpe?g|png|gif)$/i;

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ filename: string }> }
) {
  let user;
  try {
    user = await getCurrentUser();
  } catch {
    user = null;
  }
  if (!user) {
    return new NextResponse("Unauthorized", { status: 401 });
  }

  const { filename } = await params;
  if (!SAFE_NAME_RE.test(filename)) {
    return new NextResponse("Not Found", { status: 404 });
  }

  // Path traversal guard: resolve and confirm the resolved path is still
  // inside PRIVATE_DIR.
  const resolved = path.resolve(PRIVATE_DIR, filename);
  if (!resolved.startsWith(PRIVATE_DIR + path.sep)) {
    return new NextResponse("Not Found", { status: 404 });
  }

  const isAdmin = user.role === "ADMIN" || user.role === "SUPER_ADMIN";
  if (!isAdmin) {
    // Owner check: look up an Upload row whose URL matches.
    const owned = await db.upload.findFirst({
      where: { userId: user.id, url: `${URL_PREFIX}${filename}` },
      select: { id: true },
    });
    if (!owned) {
      return new NextResponse("Forbidden", { status: 403 });
    }
  }

  let buf: Buffer;
  try {
    buf = await fs.readFile(resolved);
  } catch {
    return new NextResponse("Not Found", { status: 404 });
  }
  const ext = path.extname(filename).slice(1).toLowerCase();
  const contentType = MIME_BY_EXT[ext] || "application/octet-stream";

  // Cache-bust: signed/admin-gated, so don't let proxies cache it long.
  return new NextResponse(new Uint8Array(buf), {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Cache-Control": "private, no-store, max-age=0",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
