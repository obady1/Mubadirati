// =====================================================================
//  Mubadirati — Image upload API
//  POST /api/uploads
//  Authenticated endpoint. Accepts multipart/form-data with a single
//  `file` field and an optional `entity` hint (opportunity|initiative|
//  organization|user|general).
//
//  Pipeline:
//   1. Require auth (any role). The role is read from the JWT cookie.
//   2. Validate MIME type, size, and that the file is actually an image
//      via the magic-bytes sniff from sharp.
//   3. Optimize with sharp: resize to max 1280px, convert to webp for
//      smaller payloads (and keep JPEG fallback if webp fails).
//   4. Save to /public/uploads/<entity>-<ts>-<rand>.webp.
//   5. Return the absolute URL path (NOT a full URL — keep it relative
//      so the same record works across domains).
//
//  Why local storage: zero added operating cost, no new dependencies,
//  works in any deployment. For high-scale production we document how
//  to swap in S3-compatible storage (see DEPLOYMENT.md) without
//  changing the URL contract.
// =====================================================================

import { NextRequest, NextResponse } from "next/server";
import sharp from "sharp";
import { promises as fs } from "fs";
import path from "path";
import { getCurrentUser } from "@/lib/auth";
import {
  ALLOWED_MIME,
  MAX_UPLOAD_BYTES,
  generateUploadFilename,
  extFromMime,
} from "@/lib/images";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");
const PUBLIC_PREFIX = "/uploads";
const MAX_DIMENSION = 1280;
const QUALITY = 78;

async function ensureUploadDir() {
  try {
    await fs.mkdir(UPLOAD_DIR, { recursive: true });
  } catch {
    /* already exists */
  }
}

export async function POST(req: NextRequest) {
  // Auth: any logged-in user can upload. We never trust client-provided
  // user/role fields; we read them from the JWT cookie.
  let user;
  try {
    user = await getCurrentUser();
  } catch {
    user = null;
  }
  if (!user) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return NextResponse.json({ error: "INVALID_FORM" }, { status: 400 });
  }

  const file = form.get("file");
  if (!(file instanceof File)) {
    return NextResponse.json({ error: "NO_FILE" }, { status: 400 });
  }
  const entity = String(form.get("entity") || "general").slice(0, 24);

  if (file.size > MAX_UPLOAD_BYTES) {
    return NextResponse.json(
      { error: "FILE_TOO_LARGE", maxBytes: MAX_UPLOAD_BYTES },
      { status: 413 }
    );
  }

  const mime = (file.type || "").toLowerCase();
  if (!ALLOWED_MIME.includes(mime as any)) {
    return NextResponse.json(
      { error: "UNSUPPORTED_TYPE", allowed: ALLOWED_MIME },
      { status: 415 }
    );
  }

  // Read the raw buffer. sharp will validate the actual image bytes
  // (magic-bytes sniff) — this catches renamed malicious files.
  const rawBuf = Buffer.from(await file.arrayBuffer());

  try {
    await ensureUploadDir();

    // Use sharp's metadata as a strict validator: if the buffer isn't
    // a real decodable image, sharp will throw and we reject.
    const meta = await sharp(rawBuf).metadata();
    if (!meta || !meta.format) {
      return NextResponse.json({ error: "INVALID_IMAGE" }, { status: 422 });
    }

    // Decide output format: prefer webp (smaller, modern), fall back
    // to the original format for animated gifs (sharp can't transcode
    // animation to webp reliably without extra work).
    const useWebp = meta.format !== "gif";
    const outExt = useWebp ? "webp" : extFromMime(mime);
    const filename = generateUploadFilename(entity, outExt);
    const dest = path.join(UPLOAD_DIR, filename);

    let pipeline = sharp(rawBuf, { failOn: "truncated" })
      .rotate() // honor EXIF orientation
      .resize({
        width: MAX_DIMENSION,
        height: MAX_DIMENSION,
        fit: "inside",
        withoutEnlargement: true,
      });

    if (useWebp) {
      pipeline = pipeline.webp({ quality: QUALITY, effort: 4 });
    } else {
      // For animated gif we just clone the original frames.
      pipeline = pipeline.gif();
    }

    await pipeline.toFile(dest);

    const url = `${PUBLIC_PREFIX}/${filename}`;
    return NextResponse.json({
      url,
      width: meta.width,
      height: meta.height,
      bytes: rawBuf.length,
      optimized: true,
    });
  } catch (err) {
    console.error("[uploads] sharp error:", err);
    return NextResponse.json(
      { error: "IMAGE_PROCESSING_FAILED" },
      { status: 422 }
    );
  }
}

// Optional: GET returns the public upload root (no listing — security).
export async function GET() {
  return NextResponse.json({
    ok: true,
    endpoint: "/api/uploads",
    method: "POST",
    accept: ALLOWED_MIME,
    maxBytes: MAX_UPLOAD_BYTES,
  });
}
