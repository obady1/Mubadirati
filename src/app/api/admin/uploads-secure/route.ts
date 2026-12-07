// =====================================================================
//  Mubadirati — Secure uploads API for verification documents.
//  POST /api/admin/uploads-secure
//    Any authenticated user uploads a verification document. The file is
//    stored in a PRIVATE directory (NOT under /public) so it cannot be
//    served by Next's static file server. Access is gated through the
//    GET endpoint below.
//
//    The returned `url` is a relative path of the form
//      /api/admin/uploads-secure/<filename>
//    which the browser can use directly in <img src> tags — the auth
//    cookie is sent with the request and the GET endpoint enforces
//    admin-or-owner access control.
//
//  GET /api/admin/uploads-secure
//    Returns the current user's previously uploaded verification docs
//    (used by the Gallery Picker).
// =====================================================================
import { NextRequest, NextResponse } from "next/server";
import sharp from "sharp";
import { promises as fs } from "fs";
import path from "path";
import { getCurrentUser } from "@/lib/auth";
import { db } from "@/lib/db";
import {
  ALLOWED_MIME,
  MAX_UPLOAD_BYTES,
  extFromMime,
} from "@/lib/images";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const PRIVATE_DIR = path.join(process.cwd(), "private", "verification-docs");
const URL_PREFIX = "/api/admin/uploads-secure";

const MAX_DIMENSION = 1280;
const QUALITY = 78;

function randomName(ext: string): string {
  const ts = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 10);
  const safeExt = ext.replace(/[^a-z0-9]/gi, "").toLowerCase().slice(0, 5) || "jpg";
  return `verif-${ts}-${rand}.${safeExt}`;
}

export async function POST(req: NextRequest) {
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
  const entity = String(form.get("entity") || "verification").slice(0, 24);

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

  const rawBuf = Buffer.from(await file.arrayBuffer());

  try {
    const meta = await sharp(rawBuf).metadata();
    if (!meta || !meta.format) {
      return NextResponse.json({ error: "INVALID_IMAGE" }, { status: 422 });
    }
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

    const optimizedBuf = await pipeline.toBuffer();
    const filename = randomName(outExt);
    await fs.mkdir(PRIVATE_DIR, { recursive: true });
    await fs.writeFile(path.join(PRIVATE_DIR, filename), optimizedBuf);
    const url = `${URL_PREFIX}/${filename}`;

    try {
      await db.upload.create({
        data: {
          url,
          title: String(form.get("title") || "").slice(0, 80) || null,
          userId: user.id,
          entity,
          bytes: optimizedBuf.length,
          width: meta.width ?? null,
          height: meta.height ?? null,
        },
      });
    } catch (e) {
      console.error("[uploads-secure] gallery record failed (non-fatal):", e);
    }

    return NextResponse.json({
      url,
      width: meta.width,
      height: meta.height,
      bytes: optimizedBuf.length,
      optimized: true,
      provider: "local-private",
    });
  } catch (err) {
    console.error("[uploads-secure] sharp error:", err);
    return NextResponse.json(
      { error: "IMAGE_PROCESSING_FAILED" },
      { status: 422 }
    );
  }
}

// GET — list the current user's previously uploaded verification docs.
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
    where: {
      userId: user.id,
      url: { startsWith: URL_PREFIX },
    },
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
