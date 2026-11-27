import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { z } from "zod";

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const q = url.searchParams.get("q")?.trim() ?? "";
  const city = url.searchParams.get("city")?.trim() ?? "";
  const categoryId = url.searchParams.get("categoryId") ?? "";
  const isVirtual = url.searchParams.get("isVirtual");
  const status = url.searchParams.get("status") ?? "OPEN";
  const page = Math.max(1, parseInt(url.searchParams.get("page") ?? "1", 10));
  const pageSize = Math.min(50, Math.max(1, parseInt(url.searchParams.get("pageSize") ?? "12", 10)));

  const where: any = { status };
  if (q) {
    where.OR = [
      { title: { contains: q } },
      { description: { contains: q } },
      { skillsNeeded: { contains: q } },
    ];
  }
  if (city) where.city = { contains: city };
  if (categoryId) where.categoryId = categoryId;
  if (isVirtual === "true") where.isVirtual = true;
  if (isVirtual === "false") where.isVirtual = false;

  const [total, items] = await Promise.all([
    db.opportunity.count({ where }),
    db.opportunity.findMany({
      where,
      include: {
        organization: true,
        category: true,
        _count: { select: { applications: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  return NextResponse.json({
    items,
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  });
}

const CreateSchema = z.object({
  title: z.string().min(3, "العنوان قصير جداً"),
  description: z.string().min(10, "الوصف قصير جداً"),
  categoryId: z.string().optional(),
  location: z.string().optional(),
  city: z.string().optional(),
  isVirtual: z.boolean().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  skillsNeeded: z.string().optional(),
  capacity: z.number().int().min(0).optional(),
  imageUrl: z.string().optional(),
  status: z.enum(["DRAFT", "OPEN", "CLOSED"]).optional(),
});

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "يجب تسجيل الدخول" }, { status: 401 });
  }
  if (user.role !== "ORG_ADMIN" && user.role !== "ADMIN") {
    return NextResponse.json(
      { error: "هذه العملية متاحة فقط لإدارة المؤسسات" },
      { status: 403 }
    );
  }
  if (!user.organization) {
    return NextResponse.json(
      { error: "حسابك غير مرتبط بمؤسسة" },
      { status: 400 }
    );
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

  const opp = await db.opportunity.create({
    data: {
      title: d.title,
      description: d.description,
      organizationId: user.organization.id,
      ownerId: user.id,
      categoryId: d.categoryId ?? null,
      location: d.location ?? null,
      city: d.city ?? null,
      isVirtual: d.isVirtual ?? false,
      startDate: d.startDate ? new Date(d.startDate) : null,
      endDate: d.endDate ? new Date(d.endDate) : null,
      skillsNeeded: d.skillsNeeded ?? null,
      capacity: d.capacity ?? 0,
      imageUrl: d.imageUrl ?? null,
      status: d.status ?? "OPEN",
    },
    include: { organization: true, category: true },
  });

  return NextResponse.json(opp, { status: 201 });
}
