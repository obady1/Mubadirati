import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function POST(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "يجب تسجيل الدخول" }, { status: 401 });
  }

  const initiative = await db.initiative.findUnique({ where: { id } });
  if (!initiative) {
    return NextResponse.json({ error: "المبادرة غير موجودة" }, { status: 404 });
  }
  if (initiative.status !== "OPEN") {
    return NextResponse.json({ error: "المبادرة غير مفتوحة" }, { status: 400 });
  }

  const existing = await db.initiativeParticipant.findUnique({
    where: { initiativeId_userId: { initiativeId: id, userId: user.id } },
  });
  if (existing) {
    return NextResponse.json({ error: "أنت مسجّل في هذه المبادرة" }, { status: 409 });
  }

  const participant = await db.initiativeParticipant.create({
    data: { initiativeId: id, userId: user.id, status: "ACCEPTED" },
  });

  await db.notification.create({
    data: {
      userId: initiative.ownerId,
      type: "INITIATIVE_JOINED",
      title: "مشارك جديد في مبادرتك",
      body: `${user.name} انضم إلى مبادرتك: ${initiative.title}`,
      link: `/initiatives/${id}`,
    },
  });

  return NextResponse.json(participant, { status: 201 });
}
