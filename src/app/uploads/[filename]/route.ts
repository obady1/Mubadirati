// =====================================================================
//  Dynamic image serving for /uploads/<filename>
//
//  WHY: Next.js dev server caches the `public/` directory at startup.
//  Files written to `public/uploads/` during runtime (user uploads)
//  are NOT served until the server restarts — so freshly uploaded
//  images show as broken/placeholder. This route handler reads the
//  file from disk on EVERY request, bypassing the static cache.
//
//  In production (standalone build), this route also works and adds
//  a Cache-Control header so the browser caches images client-side
//  while the server stays fresh.
// =====================================================================
import { NextRequest, NextResponse } from "next/server";
import { promises as fs } from "fs";
import path from "path";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const UPLOADS_DIR = path.join(process.cwd(), "public", "uploads");

const MIME_BY_EXT: Record<string, string> = {
  webp: "image/webp",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  gif: "image/gif",
  svg: "image/svg+xml",
};

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ filename: string }> }
) {
  const { filename } = await params;

  // Strict filename validation — prevent path traversal.
  // Only allow alphanumeric, dash, underscore, dot.
  if (!/^[\w\-.]+\.(webp|jpe?g|png|gif|svg)$/i.test(filename)) {
    return NextResponse.json({ error: "INVALID_FILENAME" }, { status: 400 });
  }

  const filePath = path.join(UPLOADS_DIR, filename);

  // Prevent path traversal: resolve and check it's still under UPLOADS_DIR.
  const resolved = path.resolve(filePath);
  if (!resolved.startsWith(path.resolve(UPLOADS_DIR) + path.sep)) {
    return NextResponse.json({ error: "FORBIDDEN" }, { status: 403 });
  }

  try {
    const buffer = await fs.readFile(resolved);
    const ext = path.extname(resolved).slice(1).toLowerCase();
    const contentType = MIME_BY_EXT[ext] || "application/octet-stream";

    return new NextResponse(buffer, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "public, max-age=86400, immutable",
        "Content-Length": String(buffer.length),
      },
    });
  } catch {
    return NextResponse.json({ error: "NOT_FOUND" }, { status: 404 });
  }
}
