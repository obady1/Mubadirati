import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { z } from "zod";

const UpdateSchema = z.object({
  verified: z.boolean().optional(),
  name: z.string().min(2).optional(),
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
  const updated = await db.organization.update({
    where: { id },
    data: {
      ...(parsed.data.verified !== undefined && { verified: parsed.data.verified }),
      ...(parsed.data.name !== undefined && { name: parsed.data.name }),
    },
  });
  return NextResponse.json(updated);
}
