import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { z } from "zod";

// Roles that an ADMIN can assign (cannot grant SUPER_ADMIN).
const ADMIN_ASSIGNABLE = ["VOLUNTEER", "ORG_ADMIN", "ADMIN"] as const;
// Roles that only SUPER_ADMIN can assign.
const SUPER_ASSIGNABLE = ["VOLUNTEER", "ORG_ADMIN", "ADMIN", "SUPER_ADMIN"] as const;

const UpdateSchema = z.object({
  role: z.enum(SUPER_ASSIGNABLE).optional(),
  isActive: z.boolean().optional(),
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

  // Only SUPER_ADMIN can grant/revoke SUPER_ADMIN.
  if (parsed.data.role === "SUPER_ADMIN" && user.role !== "SUPER_ADMIN") {
    return NextResponse.json(
      { error: "فقط المدير العام يمكنه منح صلاحية مدير عام" },
      { status: 403 }
    );
  }

  // Prevent self-demotion / self-deactivation.
  const currentRole = user.role;
  if (id === user.id) {
    if (parsed.data.role !== undefined && parsed.data.role !== currentRole) {
      return NextResponse.json(
        { error: "لا يمكنك تغيير دورك الخاص" },
        { status: 400 }
      );
    }
    if (parsed.data.isActive === false) {
      return NextResponse.json(
        { error: "لا يمكنك تعطيل حسابك الخاص" },
        { status: 400 }
      );
    }
  }

  // Fetch target user to log the change.
  const before = await db.user.findUnique({ where: { id }, select: { role: true, isActive: true } });
  if (!before) {
    return NextResponse.json({ error: "المستخدم غير موجود" }, { status: 404 });
  }

  const updated = await db.user.update({
    where: { id },
    data: {
      ...(parsed.data.role !== undefined && { role: parsed.data.role }),
      ...(parsed.data.isActive !== undefined && { isActive: parsed.data.isActive }),
    },
    select: { id: true, name: true, email: true, role: true, isActive: true },
  });

  // Audit log
  await db.auditLog.create({
    data: {
      actorId: user.id,
      action: "USER_UPDATE",
      entity: "USER",
      entityId: id,
      meta: JSON.stringify({
        before: { role: before.role, isActive: before.isActive },
        after: { role: updated.role, isActive: updated.isActive },
      }),
    },
  });

  return NextResponse.json(updated);
}
