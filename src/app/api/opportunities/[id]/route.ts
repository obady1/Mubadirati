import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { z } from "zod";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const opp = await db.opportunity.findUnique({
    where: { id },
    include: {
      organization: true,
      category: true,
      _count: { select: { applications: true } },
    },
  });
  if (!opp) {
    return NextResponse.json({ error: "الفرصة غير موجودة" }, { status: 404 });
  }
  return NextResponse.json(opp);
}

const UpdateSchema = z.object({
  title: z.string().min(3).optional(),
  description: z.string().min(10).optional(),
  categoryId: z.string().nullable().optional(),
  location: z.string().nullable().optional(),
  city: z.string().nullable().optional(),
  isVirtual: z.boolean().optional(),
  startDate: z.string().nullable().optional(),
  endDate: z.string().nullable().optional(),
  skillsNeeded: z.string().nullable().optional(),
  capacity: z.number().int().min(0).nullable().optional(),
  imageUrl: z.string().nullable().optional(),
  status: z.enum(["DRAFT", "OPEN", "CLOSED", "ARCHIVED"]).optional(),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "يجب تسجيل الدخول" }, { status: 401 });
  }
  const opp = await db.opportunity.findUnique({ where: { id } });
  if (!opp) {
    return NextResponse.json({ error: "الفرصة غير موجودة" }, { status: 404 });
  }
  const isOwner = opp.ownerId === user.id;
  const isAdmin = user.role === "ADMIN";
  if (!isOwner && !isAdmin) {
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
  const d = parsed.data;

  const updated = await db.opportunity.update({
    where: { id },
    data: {
      ...(d.title !== undefined && { title: d.title }),
      ...(d.description !== undefined && { description: d.description }),
      ...(d.categoryId !== undefined && { categoryId: d.categoryId }),
      ...(d.location !== undefined && { location: d.location }),
      ...(d.city !== undefined && { city: d.city }),
      ...(d.isVirtual !== undefined && { isVirtual: d.isVirtual }),
      ...(d.startDate !== undefined && {
        startDate: d.startDate ? new Date(d.startDate) : null,
      }),
      ...(d.endDate !== undefined && {
        endDate: d.endDate ? new Date(d.endDate) : null,
      }),
      ...(d.skillsNeeded !== undefined && { skillsNeeded: d.skillsNeeded }),
      ...(d.capacity !== undefined && { capacity: d.capacity }),
      ...(d.imageUrl !== undefined && { imageUrl: d.imageUrl }),
      ...(d.status !== undefined && { status: d.status }),
    },
    include: { organization: true, category: true },
  });
  return NextResponse.json(updated);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "يجب تسجيل الدخول" }, { status: 401 });
  }
  const opp = await db.opportunity.findUnique({ where: { id } });
  if (!opp) {
    return NextResponse.json({ error: "الفرصة غير موجودة" }, { status: 404 });
  }
  const isOwner = opp.ownerId === user.id;
  const isAdmin = user.role === "ADMIN";
  if (!isOwner && !isAdmin) {
    return NextResponse.json({ error: "غير مصرّح" }, { status: 403 });
  }
  await db.opportunity.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
