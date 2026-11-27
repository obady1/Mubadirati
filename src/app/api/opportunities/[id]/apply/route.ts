import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { z } from "zod";

const ApplySchema = z.object({
  message: z.string().max(1000).optional(),
});

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "يجب تسجيل الدخول للتقديم" }, { status: 401 });
  }
  if (user.role !== "VOLUNTEER" && user.role !== "ADMIN") {
    return NextResponse.json(
      { error: "هذه العملية متاحة للمتطوعين" },
      { status: 403 }
    );
  }

  const opp = await db.opportunity.findUnique({ where: { id } });
  if (!opp) {
    return NextResponse.json({ error: "الفرصة غير موجودة" }, { status: 404 });
  }
  if (opp.status !== "OPEN") {
    return NextResponse.json({ error: "الفرصة غير مفتوحة للتقديم" }, { status: 400 });
  }

  const existing = await db.application.findUnique({
    where: { opportunityId_userId: { opportunityId: id, userId: user.id } },
  });
  if (existing) {
    return NextResponse.json(
      { error: "لقد قدّمت على هذه الفرصة مسبقاً" },
      { status: 409 }
    );
  }

  const body = await req.json().catch(() => ({}));
  const parsed = ApplySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "بيانات غير صالحة" },
      { status: 400 }
    );
  }

  const application = await db.application.create({
    data: {
      opportunityId: id,
      userId: user.id,
      message: parsed.data.message ?? null,
      status: "PENDING",
    },
    include: { opportunity: true },
  });

  // Notify opportunity owner
  await db.notification.create({
    data: {
      userId: opp.ownerId,
      type: "APPLICATION_RECEIVED",
      title: "تقديم جديد على فرصتك",
      body: `${user.name} قدّم على فرصة: ${opp.title}`,
      link: `/dashboard/opportunities/${id}`,
    },
  });

  return NextResponse.json(application, { status: 201 });
}
