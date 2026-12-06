// =====================================================================
//  Mubadirati — Image storage abstraction
//  Uploads user images to Supabase Storage when configured, otherwise
//  falls back to the local `public/uploads` directory (the original
//  behaviour). The public URL contract is always a relative path so the
//  same DB record works across domains.
// =====================================================================
import { createClient } from "@supabase/supabase-js";
import { promises as fs } from "fs";
import path from "path";

const SUPABASE_URL = process.env.SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;
const SUPABASE_BUCKET = process.env.SUPABASE_BUCKET || "mubadirati-images";

const LOCAL_UPLOAD_DIR = path.join(process.cwd(), "public", "uploads");
const LOCAL_PUBLIC_PREFIX = "/uploads";

export function isSupabaseConfigured(): boolean {
  return !!(SUPABASE_URL && SUPABASE_KEY);
}

/**
 * Create a short-lived signed URL for a Supabase object. Used for
 * verification documents so links expire (e.g. after 15 minutes) and
 * cannot be shared/permanent. Returns null when Supabase isn't configured
 * or the key is invalid.
 */
export async function createSignedUrl(
  bucketKey: string,
  expiresInSec = 900
): Promise<string | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = createClient(SUPABASE_URL!, SUPABASE_KEY!, {
    auth: { persistSession: false },
  });
  const { data, error } = await supabase.storage
    .from(SUPABASE_BUCKET)
    .createSignedUrl(bucketKey, expiresInSec);
  if (error || !data?.signedUrl) return null;
  return data.signedUrl;
}

/**
 * Parse a Supabase public object URL back to its bucket key, so we can
 * re-sign it as an expiring URL. Returns null for non-Supabase URLs.
 */
export function extractBucketKeyFromUrl(url: string): string | null {
  if (!SUPABASE_URL) return null;
  try {
    const u = new URL(url);
    const expected = new URL(SUPABASE_URL);
    if (u.host !== expected.host) return null;
    // Public URL pattern: /storage/v1/object/public/<bucket>/<key>
    const m = u.pathname.match(/\/storage\/v1\/object\/public\/[^/]+\/(.+)$/);
    return m ? decodeURIComponent(m[1]) : null;
  } catch {
    return null;
  }
}

function randomName(entity: string, ext: string): string {
  const ts = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 8);
  return `${entity}-${ts}-${rand}.${ext}`;
}

export interface UploadResult {
  url: string;
  bytes: number;
  provider: "supabase" | "local";
}

/**
 * Store an image buffer. Returns a relative URL path.
 * `ext` should already reflect the optimized format (e.g. "webp", "jpg").
 */
export async function uploadImage(
  buffer: Buffer,
  entity: string,
  ext: string
): Promise<UploadResult> {
  const safeEntity = (entity || "general").slice(0, 24);
  const filename = randomName(safeEntity, ext);

  if (isSupabaseConfigured()) {
    const supabase = createClient(SUPABASE_URL!, SUPABASE_KEY!, {
      auth: { persistSession: false },
    });
    const key = `${safeEntity}/${filename}`;
    const contentType =
      ext === "webp" ? "image/webp" : ext === "png" ? "image/png" : "image/jpeg";
    const { error } = await supabase.storage
      .from(SUPABASE_BUCKET)
      .upload(key, buffer, { contentType, upsert: false });
    if (error) {
      throw new Error(`supabase upload failed: ${error.message}`);
    }
    // Return a relative path routed through /uploads so the URL stays
    // domain-agnostic. A tiny route (or rewrite) can proxy this to
    // Supabase; or set NEXT_PUBLIC_SUPABASE_URL to use absolute URLs.
    const { data } = supabase.storage.from(SUPABASE_BUCKET).getPublicUrl(key);
    return { url: data.publicUrl, bytes: buffer.length, provider: "supabase" };
  }

  // Local fallback
  await fs.mkdir(LOCAL_UPLOAD_DIR, { recursive: true });
  const dest = path.join(LOCAL_UPLOAD_DIR, filename);
  await fs.writeFile(dest, buffer);
  return {
    url: `${LOCAL_PUBLIC_PREFIX}/${filename}`,
    bytes: buffer.length,
    provider: "local",
  };
}
