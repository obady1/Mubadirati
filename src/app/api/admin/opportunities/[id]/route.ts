import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { z } from "zod";

const UpdateSchema = z.object({
  status: z.enum(["DRAFT", "OPEN", "CLOSED", "ARCHIVED"]).optional(),
  reason: z.string().trim().max(500).optional(),
});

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
    return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 });
  }

  // For archive actions, capture a reason if provided.
  const before = await db.opportunity.findUnique({
    where: { id },
    select: { status: true, title: true },
  });
  if (!before) {
    return NextResponse.json({ error: "الفرصة غير موجودة" }, { status: 404 });
  }

  const updated = await db.opportunity.update({
    where: { id },
    data: {
      ...(parsed.data.status !== undefined && { status: parsed.data.status }),
    },
    select: { id: true, status: true },
  });

  // Audit log — include before/after status + the optional reason.
  await db.auditLog.create({
    data: {
      actorId: user.id,
      action: "OPPORTUNITY_STATUS_UPDATE",
      entity: "OPPORTUNITY",
      entityId: id,
      meta: JSON.stringify({
        title: before.title,
        before: before.status,
        after: updated.status,
        ...(parsed.data.reason ? { reason: parsed.data.reason } : {}),
      }),
    },
  });

  return NextResponse.json(updated);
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

  const before = await db.opportunity.findUnique({
    where: { id },
    select: { title: true, status: true },
  });
  if (!before) {
    return NextResponse.json({ error: "الفرصة غير موجودة" }, { status: 404 });
  }

  await db.opportunity.delete({ where: { id } });

  await db.auditLog.create({
    data: {
      actorId: user.id,
      action: "OPPORTUNITY_DELETE",
      entity: "OPPORTUNITY",
      entityId: id,
      meta: JSON.stringify({ title: before.title, status: before.status }),
    },
  });

  return NextResponse.json({ ok: true });
}
