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
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { uploadImage } from "@/lib/storage";
import {
  ALLOWED_MIME,
  MAX_UPLOAD_BYTES,
  extFromMime,
} from "@/lib/images";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_DIMENSION = 1280;
const QUALITY = 78;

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
    // Use sharp's metadata as a strict validator: if the buffer isn't
    // a real decodable image, sharp will throw and we reject.
    const meta = await sharp(rawBuf).metadata();
    if (!meta || !meta.format) {
      return NextResponse.json({ error: "INVALID_IMAGE" }, { status: 422 });
    }

    // Decide output format: prefer webp (smaller, modern), fall back
    // to the original format for animated gifs.
    const useWebp = meta.format !== "gif";
    const outExt = useWebp ? "webp" : extFromMime(mime);

    let pipeline = sharp(rawBuf, { failOn: "truncated" })
      .rotate()
      .resize({
        width: MAX_DIMENSION,
        height: MAX_DIMENSION,
        fit: "inside",
        withoutEnlargement: true,
      });
    if (useWebp) {
      pipeline = pipeline.webp({ quality: QUALITY, effort: 4 });
    } else {
      pipeline = pipeline.gif();
    }

    // Optimize to a buffer, then hand to the storage abstraction
    // (Supabase when configured, local filesystem otherwise).
    const optimizedBuf = await pipeline.toBuffer();
    const result = await uploadImage(optimizedBuf, entity, outExt);

    // Track the upload in the gallery table so the user can reuse it
    // later via the Gallery Picker. Non-fatal: if the DB insert fails
    // (e.g. schema not yet pushed), we still return the successful upload.
    try {
      await db.upload.create({
        data: {
          url: result.url,
          title: String(form.get("title") || "").slice(0, 80) || null,
          userId: user.id,
          entity,
          bytes: result.bytes,
          width: meta.width ?? null,
          height: meta.height ?? null,
        },
      });
    } catch (e) {
      console.error("[uploads] gallery record failed (non-fatal):", e);
    }

    return NextResponse.json({
      url: result.url,
      width: meta.width,
      height: meta.height,
      bytes: result.bytes,
      optimized: true,
      provider: result.provider,
    });
  } catch (err) {
    console.error("[uploads] sharp error:", err);
    return NextResponse.json(
      { error: "IMAGE_PROCESSING_FAILED" },
      { status: 422 }
    );
  }
}

// GET — list the current user's previously uploaded images (for the
// Gallery Picker). Returns the most recent 60 uploads, newest first.
export async function GET() {
  let user;
  try {
    user = await getCurrentUser();
  } catch {
    user = null;
  }
  if (!user) {
    return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  }
  const items = await db.upload.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 60,
    select: {
      id: true,
      url: true,
      title: true,
      entity: true,
      bytes: true,
      width: true,
      height: true,
      createdAt: true,
    },
  });
  return NextResponse.json({
    items,
    accept: ALLOWED_MIME,
    maxBytes: MAX_UPLOAD_BYTES,
  });
}
