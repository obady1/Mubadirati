import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { z } from "zod";
import { dropVerificationOnRename } from "@/lib/verification";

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
  if (!user || (user.role !== "ADMIN" && user.role !== "SUPER_ADMIN")) {
    return NextResponse.json({ error: "غير مصرّح" }, { status: 403 });
  }
  const body = await req.json();
  const parsed = UpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "بيانات غير صالحة" }, { status: 400 });
  }

  // Renaming a verified org drops verification and forces a new review.
  if (parsed.data.name !== undefined) {
    const before = await db.organization.findUnique({ where: { id }, select: { name: true } });
    if (before) {
      await dropVerificationOnRename(id, before.name, parsed.data.name);
    }
  }

  // The manual verify toggle routes through the same status field so the
  // badge logic stays consistent (no separate "verified" truth).
  const data: any = {};
  if (parsed.data.name !== undefined) data.name = parsed.data.name;
  if (parsed.data.verified !== undefined) {
    data.verified = parsed.data.verified;
    data.verificationStatus = parsed.data.verified ? "APPROVED" : "REVOKED";
    data.verifiedAt = parsed.data.verified ? new Date() : null;
    data.verifiedById = parsed.data.verified ? user.id : null;
  }

  const updated = await db.organization.update({ where: { id }, data });
  return NextResponse.json(updated);
}
