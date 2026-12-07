import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { z } from "zod";
import { normalizeArabic } from "@/lib/locations";

export const dynamic = "force-dynamic";

// Allowed lucide icon names. Stored as-is (e.g. "Sprout"). Adding new
// icons only requires extending this list.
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

const CreateSchema = z.object({
  name: z.string().trim().min(2, "الاسم قصير جداً").max(80, "الاسم طويل جداً"),
  icon: z.enum(ALLOWED_ICONS).optional().nullable(),
});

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
  // Fallback: short hex hash of the normalized name.
  let h = 0;
  for (let i = 0; i < norm.length; i++) {
    h = ((h << 5) - h + norm.charCodeAt(i)) | 0;
  }
  return `cat-${(h >>> 0).toString(36)}`;
}

async function uniqueSlug(base: string, exceptId?: string): Promise<string> {
  let slug = base || "category";
  let i = 1;
  while (true) {
    const existing = await db.category.findUnique({ where: { slug } });
    if (!existing || (exceptId && existing.id === exceptId)) return slug;
    slug = `${base}-${i++}`;
    if (i > 999) return `${base}-${Date.now().toString(36)}`;
  }
}

// GET — list all categories with usage counts.
export async function GET() {
  const user = await getCurrentUser();
  if (!user || (user.role !== "ADMIN" && user.role !== "SUPER_ADMIN")) {
    return NextResponse.json({ error: "غير مصرّح" }, { status: 403 });
  }
  const items = await db.category.findMany({
    include: {
      _count: { select: { opportunities: true, initiatives: true } },
    },
    orderBy: { name: "asc" },
  });
  return NextResponse.json({
    items: items.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      icon: c.icon,
      opportunitiesCount: c._count.opportunities,
      initiativesCount: c._count.initiatives,
    })),
  });
}

// POST — create a new category.
export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || (user.role !== "ADMIN" && user.role !== "SUPER_ADMIN")) {
    return NextResponse.json({ error: "غير مصرّح" }, { status: 403 });
  }
  const body = await req.json();
  const parsed = CreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "بيانات غير صالحة" },
      { status: 400 }
    );
  }
  const d = parsed.data;
  const slug = await uniqueSlug(slugify(d.name));

  try {
    const created = await db.category.create({
      data: {
        name: d.name,
        slug,
        icon: d.icon ?? null,
      },
    });

    await db.auditLog.create({
      data: {
        actorId: user.id,
        action: "CATEGORY_CREATE",
        entity: "CATEGORY",
        entityId: created.id,
        meta: JSON.stringify({ name: created.name, icon: created.icon }),
      },
    });

    return NextResponse.json(
      {
        id: created.id,
        name: created.name,
        slug: created.slug,
        icon: created.icon,
        opportunitiesCount: 0,
        initiativesCount: 0,
      },
      { status: 201 }
    );
  } catch (err) {
    console.error("[categories] create error:", err);
    return NextResponse.json({ error: "تعذّر إنشاء التصنيف" }, { status: 500 });
  }
}
