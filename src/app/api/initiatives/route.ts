import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { z } from "zod";
import { locationSchema } from "@/lib/validations/location";
import { findGovernorate, findDistrict } from "@/lib/locations";
import { validateDateRange, toDateISO } from "@/lib/datetime";
import { buildInitiativeSearchText, normalizeQuery } from "@/lib/search";

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const q = url.searchParams.get("q")?.trim() ?? "";
  const city = url.searchParams.get("city")?.trim() ?? "";
  const categoryId = url.searchParams.get("categoryId") ?? "";
  const page = Math.max(1, parseInt(url.searchParams.get("page") ?? "1", 10));
  const pageSize = Math.min(50, Math.max(1, parseInt(url.searchParams.get("pageSize") ?? "12", 10)));

  const where: any = { status: "OPEN" };
  if (q) {
    where.searchText = { contains: normalizeQuery(q) };
  }
  if (city) where.city = { contains: city };
  if (categoryId) where.categoryId = categoryId;

  const [total, items] = await Promise.all([
    db.initiative.count({ where }),
    db.initiative.findMany({
      where,
      include: {
        owner: { select: { id: true, name: true } },
        category: true,
        _count: { select: { participants: true } },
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
  district: z.string().optional(),
  isVirtual: z.boolean().optional(),
  startDate: z.string().optional(),
  endDate: z.string().optional(),
  capacity: z.number().int().min(0).optional(),
  imageUrl: z.string().optional(),
  imageTitle: z.string().min(3).max(80).optional(),
  imageCaption: z.string().max(200).optional(),
});

export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "يجب تسجيل الدخول" }, { status: 401 });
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

  // Cross-validate governorate + district against the official Yemen list.
  const loc = locationSchema.safeParse({ city: d.city ?? null, district: d.district ?? null });
  if (!loc.success) {
    return NextResponse.json(
      { error: loc.error.issues[0]?.message ?? "موقع غير صالح" },
      { status: 400 }
    );
  }
  const cityCanon = d.city ? findGovernorate(d.city)?.ar ?? d.city : null;
  const govPcode = cityCanon ? findGovernorate(cityCanon)?.pcode ?? null : null;
  const districtCanon = d.district && govPcode ? findDistrict(govPcode, d.district)?.ar ?? d.district : null;

  const startISO = d.startDate ? toDateISO(d.startDate) : "";
  const endISO = d.endDate ? toDateISO(d.endDate) : "";
  const rangeErr = validateDateRange(startISO, endISO);
  if (rangeErr) {
    return NextResponse.json({ error: rangeErr }, { status: 400 });
  }

  const initiative = await db.initiative.create({
    data: {
      title: d.title,
      description: d.description,
      ownerId: user.id,
      categoryId: d.categoryId ?? null,
      location: d.location ?? null,
      city: cityCanon,
      district: districtCanon,
      isVirtual: d.isVirtual ?? false,
      startDate: startISO ? new Date(startISO) : null,
      endDate: endISO ? new Date(endISO) : null,
      capacity: d.capacity ?? 0,
      imageUrl: d.imageUrl ?? null,
      imageTitle: d.imageTitle ?? null,
      imageCaption: d.imageCaption ?? null,
      searchText: buildInitiativeSearchText({
        title: d.title,
        description: d.description,
        city: cityCanon,
        district: districtCanon,
        ownerName: user.name,
        imageTitle: d.imageTitle,
        imageCaption: d.imageCaption,
      }),
      status: "OPEN",
    },
    include: { owner: true, category: true },
  });
  return NextResponse.json(initiative, { status: 201 });
}
