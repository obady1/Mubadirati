import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { z } from "zod";

const UpdateSchema = z.object({
  status: z.enum(["PENDING", "ACCEPTED", "REJECTED", "WITHDRAWN"]),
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

  const application = await db.application.findUnique({
    where: { id },
    include: { opportunity: true },
  });
  if (!application) {
    return NextResponse.json({ error: "الطلب غير موجود" }, { status: 404 });
  }

  const body = await req.json();
  const parsed = UpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 });
  }
  const { status } = parsed.data;

  if (status === "WITHDRAWN") {
    if (application.userId !== user.id) {
      return NextResponse.json({ error: "غير مصرّح" }, { status: 403 });
    }
  } else {
    if (user.role !== "ADMIN" && application.opportunity.ownerId !== user.id) {
      return NextResponse.json({ error: "غير مصرّح" }, { status: 403 });
    }
  }

  const updated = await db.application.update({
    where: { id },
    data: { status },
  });

  if (status === "ACCEPTED" || status === "REJECTED") {
    await db.notification.create({
      data: {
        userId: application.userId,
        type: "APPLICATION_STATUS",
        title: status === "ACCEPTED" ? "تم قبولك!" : "تم رفض تقديمك",
        body: `طلبك على فرصة "${application.opportunity.title}" ${
          status === "ACCEPTED" ? "تم قبوله" : "تم رفضه"
        }`,
        link: `/dashboard/applications`,
      },
    });
  }

  return NextResponse.json(updated);
}
