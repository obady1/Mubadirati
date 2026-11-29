// =====================================================================
//  Mubadirati — Image utility helpers
//  - normalizeImageUrl(): turns an uploaded path, a public URL, or a
//    relative URL into a stable, fetchable src for <img> tags.
//  - resolveImageWithFallback(): pairs an existing image URL with a
//    category-based SVG placeholder so broken images always degrade
//    gracefully. No layout shift, no external dependencies.
//  - imageCategories: deterministic fallback mapping by entity kind.
//
//  Preserves the existing imageUrl semantics (external URLs still work)
//  and adds first-class support for our local upload paths.
// =====================================================================

export type ImageCategory =
  | "opportunity"
  | "initiative"
  | "organization"
  | "user"
  | "general";

const FALLBACK_PATHS: Record<ImageCategory, string> = {
  opportunity: "/placeholders/opportunity.svg",
  initiative: "/placeholders/initiative.svg",
  organization: "/placeholders/organization.svg",
  user: "/placeholders/user.svg",
  general: "/placeholders/general.svg",
};

/**
 * Normalizes whatever image value is stored in the DB into a fetchable URL.
 * - Absolute http(s) URLs are returned as-is (preserves existing behavior).
 * - Paths starting with "/uploads/" are treated as local uploads.
 * - Relative paths without a leading slash are prefixed with one.
 * - Empty/null/undefined returns null so callers can render a fallback.
 */
export function normalizeImageUrl(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const v = String(raw).trim();
  if (!v) return null;
  if (/^https?:\/\//i.test(v)) return v;
  if (/^data:image\//i.test(v)) return v;
  if (v.startsWith("/")) return v;
  return "/" + v;
}

/**
 * Returns the final src to use in an <img> plus a deterministic fallback.
 * If the stored value is empty, the fallback is used as the src itself.
 */
export function resolveImageWithFallback(
  raw: string | null | undefined,
  category: ImageCategory = "general"
): { src: string; fallback: string } {
  const src = normalizeImageUrl(raw);
  const fallback = FALLBACK_PATHS[category] || FALLBACK_PATHS.general;
  return { src: src ?? fallback, fallback };
}

/**
 * Allowed MIME types for uploads. We only accept common web image formats
 * to keep validation strict and avoid serving harmful content.
 */
export const ALLOWED_MIME = ["image/jpeg", "image/png", "image/webp", "image/gif"] as const;
export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5 MB

/**
 * Generates a stable, collision-resistant filename for an uploaded image.
 * Format: <entity>-<timestamp>-<random>.<ext>
 */
export function generateUploadFilename(entity: string, ext: string): string {
  const ts = Date.now().toString(36);
  const rand = Math.random().toString(36).slice(2, 8);
  const safeEntity = entity.replace(/[^a-z0-9-]/gi, "-").toLowerCase().slice(0, 24) || "img";
  const safeExt = ext.replace(/[^a-z0-9]/gi, "").toLowerCase().slice(0, 5) || "jpg";
  return `${safeEntity}-${ts}-${rand}.${safeExt}`;
}

/**
 * Maps a MIME type to a file extension.
 */
export function extFromMime(mime: string): string {
  switch (mime) {
    case "image/jpeg":
      return "jpg";
    case "image/png":
      return "png";
    case "image/webp":
      return "webp";
    case "image/gif":
      return "gif";
    default:
      return "jpg";
  }
}
