import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { z } from "zod";

const ProfileSchema = z.object({
  name: z.string().min(2, "الاسم قصير جداً").optional(),
  phone: z.string().nullable().optional(),
  city: z.string().nullable().optional(),
  bio: z.string().nullable().optional(),
  avatarUrl: z.string().nullable().optional(),
  avatarTitle: z.string().max(80).nullable().optional(),
  avatarCaption: z.string().max(200).nullable().optional(),
});

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "يجب تسجيل الدخول" }, { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const parsed = ProfileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "بيانات غير صالحة" },
      { status: 400 }
    );
  }
  const d = parsed.data;

  const updated = await db.user.update({
    where: { id: user.id },
    data: {
      ...(d.name !== undefined && { name: d.name }),
      ...(d.phone !== undefined && { phone: d.phone }),
      ...(d.city !== undefined && { city: d.city }),
      ...(d.bio !== undefined && { bio: d.bio }),
      ...(d.avatarUrl !== undefined && { avatarUrl: d.avatarUrl }),
      ...(d.avatarTitle !== undefined && { avatarTitle: d.avatarTitle }),
      ...(d.avatarCaption !== undefined && { avatarCaption: d.avatarCaption }),
    },
    include: { organization: true },
  });

  return NextResponse.json({
    user: {
      id: updated.id,
      email: updated.email,
      name: updated.name,
      role: updated.role,
      phone: updated.phone,
      city: updated.city,
      bio: updated.bio,
      avatarUrl: updated.avatarUrl,
      avatarTitle: updated.avatarTitle,
      avatarCaption: updated.avatarCaption,
      organization: updated.organization
        ? {
            id: updated.organization.id,
            name: updated.organization.name,
            slug: updated.organization.slug,
          }
        : null,
    },
  });
}
