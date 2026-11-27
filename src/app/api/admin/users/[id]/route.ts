import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { z } from "zod";

const UpdateSchema = z.object({
  role: z.enum(["VOLUNTEER", "ORG_ADMIN", "ADMIN"]).optional(),
  isActive: z.boolean().optional(),
});

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "غير مصرّح" }, { status: 403 });
  }
  const body = await req.json();
  const parsed = UpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 });
  }

  // Prevent self-demotion
  if (id === user.id && parsed.data.role !== undefined && parsed.data.role !== "ADMIN") {
    return NextResponse.json(
      { error: "لا يمكنك تخفيض دورك الخاص" },
      { status: 400 }
    );
  }
  if (id === user.id && parsed.data.isActive === false) {
    return NextResponse.json(
      { error: "لا يمكنك تعطيل حسابك الخاص" },
      { status: 400 }
    );
  }

  const updated = await db.user.update({
    where: { id },
    data: {
      ...(parsed.data.role !== undefined && { role: parsed.data.role }),
      ...(parsed.data.isActive !== undefined && { isActive: parsed.data.isActive }),
    },
    select: { id: true, name: true, email: true, role: true, isActive: true },
  });
  return NextResponse.json(updated);
}
