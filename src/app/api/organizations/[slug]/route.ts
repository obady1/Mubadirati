import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { dropVerificationOnRename } from "@/lib/verification";

// GET — public organization profile by slug.
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const org = await db.organization.findUnique({
    where: { slug },
    include: {
      owner: {
        select: { id: true, name: true, email: true, phone: true },
      },
      opportunities: {
        where: { status: "OPEN" },
        include: { category: true, _count: { select: { applications: true } } },
        orderBy: { createdAt: "desc" },
      },
      _count: { select: { opportunities: true } },
    },
  });
  if (!org) {
    return NextResponse.json({ error: "المؤسسة غير موجودة" }, { status: 404 });
  }
  return NextResponse.json(org);
}

// PATCH — org owner updates their own profile (logo, phone, city, etc.).
// Admins can also update any org via /api/admin/organizations/[id].
const OrgUpdateSchema = z.object({
  name: z.string().min(2).max(120).optional(),
  description: z.string().max(2000).optional(),
  logoUrl: z.string().optional(),
  logoTitle: z.string().max(80).optional(),
  logoCaption: z.string().max(200).optional(),
  website: z.string().url().optional().or(z.literal("")),
  email: z.string().email().optional().or(z.literal("")),
  phone: z.string().optional(),
  city: z.string().optional(),
  district: z.string().optional(),
  address: z.string().max(300).optional(),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  let user;
  try {
    user = await getCurrentUser();
  } catch {
    user = null;
  }
  if (!user) {
    return NextResponse.json({ error: "يجب تسجيل الدخول" }, { status: 401 });
  }

  const org = await db.organization.findUnique({ where: { slug } });
  if (!org) {
    return NextResponse.json({ error: "المؤسسة غير موجودة" }, { status: 404 });
  }
  // Only the org owner or an admin can edit.
  if (org.ownerId !== user.id && user.role !== "ADMIN") {
    return NextResponse.json({ error: "غير مصرّح" }, { status: 403 });
  }

  const body = await req.json();
  const parsed = OrgUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "بيانات غير صالحة" },
      { status: 400 }
    );
  }

  // Renaming a verified org drops verification and forces a new review.
  if (parsed.data.name !== undefined && parsed.data.name !== org.name) {
    await dropVerificationOnRename(org.id, org.name, parsed.data.name);
  }

  // Normalize phone: strip leading +967 or 0, keep only the local number.
  // We store the full form (+967…) so it's unambiguous when displayed.
  const data: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(parsed.data)) {
    if (v === undefined) continue;
    if (k === "phone" && typeof v === "string" && v) {
      const local = v.replace(/^(\+?967|0)/, "").replace(/[\s-]/g, "");
      data.phone = local ? `+967${local}` : null;
    } else if (k === "website" || k === "email") {
      (data as any)[k] = v || null;
    } else {
      (data as any)[k] = v;
    }
  }

  const updated = await db.organization.update({
    where: { id: org.id },
    data,
    select: {
      id: true,
      name: true,
      slug: true,
      description: true,
      logoUrl: true,
      logoTitle: true,
      logoCaption: true,
      website: true,
      email: true,
      phone: true,
      city: true,
      district: true,
      address: true,
    },
  });
  return NextResponse.json(updated);
}
