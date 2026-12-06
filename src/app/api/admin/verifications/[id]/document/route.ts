import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { createSignedUrl, extractBucketKeyFromUrl } from "@/lib/storage";

// GET /api/admin/verifications/[id]/document?field=licenseImageUrl
// Admin-only. Returns a short-lived signed URL for a Supabase-stored
// verification document (expires in 15 min), or the raw URL for
// local/external docs (still admin-gated). This prevents permanent,
// shareable links to verification documents.
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user || (user.role !== "ADMIN" && user.role !== "SUPER_ADMIN")) {
    return NextResponse.json({ error: "غير مصرّح" }, { status: 403 });
  }
  const { id } = await params;
  const field = new URL(req.url).searchParams.get("field") ?? "";
  if (!field) {
    return NextResponse.json({ error: "field مطلوب" }, { status: 400 });
  }

  const req2 = await db.verificationRequest.findUnique({ where: { id } });
  if (!req2) {
    return NextResponse.json({ error: "غير موجود" }, { status: 404 });
  }

  let payload: any = {};
  try { payload = JSON.parse(req2.payload); } catch {}

  // Resolve nested field paths like "evidence[0].url" or "a.b.c".
  function resolvePath(obj: any, path: string): any {
    const parts = path
      .replace(/\[(\d+)\]/g, ".$1")
      .split(".")
      .filter(Boolean);
    let cur = obj;
    for (const p of parts) {
      if (cur == null) return undefined;
      cur = cur[p];
    }
    return cur;
  }

  const raw: string | undefined = resolvePath(payload, field);
  if (!raw || typeof raw !== "string") {
    return NextResponse.json({ error: "لا توجد مستند لهذا الحقل" }, { status: 404 });
  }

  // If it's a Supabase object URL, re-sign it as a short-lived URL.
  const bucketKey = extractBucketKeyFromUrl(raw);
  if (bucketKey) {
    const signed = await createSignedUrl(bucketKey, 900); // 15 minutes
    if (signed) {
      return NextResponse.json({ url: signed, expiresInSeconds: 900, signed: true });
    }
  }

  // Local or external URL — still only reachable by an admin through this endpoint.
  return NextResponse.json({ url: raw, expiresInSeconds: 0, signed: false });
}
