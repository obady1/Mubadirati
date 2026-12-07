import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { z } from "zod";
import { normalizeArabic } from "@/lib/locations";

const ALLOWED_ICONS = [
  "Sprout",
  "HandHeart",
  "GraduationCap",
  "Heart",
  "Stethoscope",
  "Trees",
  "Baby",
  "Users",
  "BookOpen",
  "Droplets",
  "Leaf",
  "Music",
  "Palette",
  "Code",
  "Wrench",
  "Truck",
  "ShoppingCart",
  "Utensils",
  "PawPrint",
  "Building2",
  "Globe",
  "Megaphone",
  "Camera",
  "PenTool",
  "Languages",
  "Briefcase",
  "Microscope",
  "FlaskConical",
  "Trophy",
  "Dumbbell",
] as const;

const UpdateSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  icon: z.enum(ALLOWED_ICONS).optional().nullable(),
});

function slugify(name: string): string {
  // Try ASCII chars from the name first; if none survive (e.g. fully
  // Arabic), fall back to a hash of the normalized name so slugs stay
  // URL-safe and unique-ish per name.
  const norm = normalizeArabic(name).replace(/\s+/g, "-");
  const ascii = norm.replace(/[^a-z0-9-]/gi, "");
  if (ascii && ascii !== "-") return ascii;
  let h = 0;
  for (let i = 0; i < norm.length; i++) {
    h = ((h << 5) - h + norm.charCodeAt(i)) | 0;
  }
  return `cat-${(h >>> 0).toString(36)}`;
}

async function uniqueSlug(base: string, exceptId: string): Promise<string> {
  let slug = base || "category";
  let i = 1;
  while (true) {
    const existing = await db.category.findUnique({ where: { slug } });
    if (!existing || existing.id === exceptId) return slug;
    slug = `${base}-${i++}`;
    if (i > 999) return `${base}-${Date.now().toString(36)}`;
  }
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user || (user.role !== "ADMIN" && user.role !== "SUPER_ADMIN")) {
    return NextResponse.json({ error: "غير مصرّح" }, { status: 403 });
  }
  const body = await req.json();
  const parsed = UpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "بيانات غير صالحة" },
      { status: 400 }
    );
  }

  const before = await db.category.findUnique({ where: { id } });
  if (!before) {
    return NextResponse.json({ error: "التصنيف غير موجود" }, { status: 404 });
  }

  const data: { name?: string; icon?: string | null; slug?: string } = {};
  if (parsed.data.name !== undefined && parsed.data.name !== before.name) {
    data.name = parsed.data.name;
    data.slug = await uniqueSlug(slugify(parsed.data.name), id);
  }
  if (parsed.data.icon !== undefined) {
    data.icon = parsed.data.icon ?? null;
  }

  if (Object.keys(data).length === 0) {
    return NextResponse.json({
      id: before.id,
      name: before.name,
      slug: before.slug,
      icon: before.icon,
    });
  }

  try {
    const updated = await db.category.update({
      where: { id },
      data,
    });

    await db.auditLog.create({
      data: {
        actorId: user.id,
        action: "CATEGORY_UPDATE",
        entity: "CATEGORY",
        entityId: id,
        meta: JSON.stringify({
          before: { name: before.name, icon: before.icon },
          after: { name: updated.name, icon: updated.icon },
        }),
      },
    });

    return NextResponse.json({
      id: updated.id,
      name: updated.name,
      slug: updated.slug,
      icon: updated.icon,
    });
  } catch (err) {
    console.error("[categories] update error:", err);
    return NextResponse.json({ error: "تعذّر تحديث التصنيف" }, { status: 500 });
  }
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user || (user.role !== "ADMIN" && user.role !== "SUPER_ADMIN")) {
    return NextResponse.json({ error: "غير مصرّح" }, { status: 403 });
  }

  const cat = await db.category.findUnique({
    where: { id },
    include: { _count: { select: { opportunities: true, initiatives: true } } },
  });
  if (!cat) {
    return NextResponse.json({ error: "التصنيف غير موجود" }, { status: 404 });
  }

  // Referential integrity check — refuse delete if any opportunity or
  // initiative still uses this category.
  if (cat._count.opportunities > 0 || cat._count.initiatives > 0) {
    return NextResponse.json(
      {
        error:
          "لا يمكن حذف هذا التصنيف لأنه مستخدم في فرص أو مبادرات. أعد تصنيفها أولاً.",
        counts: {
          opportunities: cat._count.opportunities,
          initiatives: cat._count.initiatives,
        },
      },
      { status: 409 }
    );
  }

  await db.category.delete({ where: { id } });

  await db.auditLog.create({
    data: {
      actorId: user.id,
      action: "CATEGORY_DELETE",
      entity: "CATEGORY",
      entityId: id,
      meta: JSON.stringify({ name: cat.name, slug: cat.slug }),
    },
  });

  return NextResponse.json({ ok: true });
}
