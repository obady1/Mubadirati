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

  const before = await db.initiative.findUnique({
    where: { id },
    select: { status: true, title: true },
  });
  if (!before) {
    return NextResponse.json({ error: "المبادرة غير موجودة" }, { status: 404 });
  }

  const updated = await db.initiative.update({
    where: { id },
    data: {
      ...(parsed.data.status !== undefined && { status: parsed.data.status }),
    },
    select: { id: true, status: true },
  });

  await db.auditLog.create({
    data: {
      actorId: user.id,
      action: "INITIATIVE_STATUS_UPDATE",
      entity: "INITIATIVE",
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
