import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import {
  hashPassword,
  setAuthCookie,
} from "@/lib/auth";

const RegisterSchema = z.object({
  name: z.string().min(2, "الاسم قصير جداً"),
  email: z.string().email("بريد إلكتروني غير صالح"),
  password: z.string().min(6, "كلمة المرور يجب أن تكون 6 أحرف على الأقل"),
  phone: z.string().optional(),
  city: z.string().optional(),
  role: z.enum(["VOLUNTEER", "ORG_ADMIN"]),
  organizationName: z.string().optional(),
  organizationCity: z.string().optional(),
});

function slugify(text: string): string {
  return text
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^\u0600-\u06FFa-zA-Z0-9-]/g, "")
    .toLowerCase();
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const parsed = RegisterSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "بيانات غير صالحة" },
        { status: 400 }
      );
    }
    const data = parsed.data;

    const existing = await db.user.findUnique({
      where: { email: data.email.toLowerCase() },
    });
    if (existing) {
      return NextResponse.json(
        { error: "البريد الإلكتروني مُسجّل مسبقاً" },
        { status: 409 }
      );
    }

    if (data.role === "ORG_ADMIN" && !data.organizationName) {
      return NextResponse.json(
        { error: "اسم المؤسسة مطلوب لتسجيل المؤسسات" },
        { status: 400 }
      );
    }

    const passwordHash = await hashPassword(data.password);

    const user = await db.user.create({
      data: {
        email: data.email.toLowerCase(),
        name: data.name,
        passwordHash,
        phone: data.phone ?? null,
        city: data.city ?? null,
        role: data.role,
      },
    });

    let organization = null;
    if (data.role === "ORG_ADMIN" && data.organizationName) {
      let slug = slugify(data.organizationName);
      const exists = await db.organization.findUnique({ where: { slug } });
      if (exists) slug = `${slug}-${user.id.slice(0, 6)}`;
      organization = await db.organization.create({
        data: {
          name: data.organizationName,
          slug,
          city: data.organizationCity ?? data.city ?? null,
          ownerId: user.id,
        },
      });
    }

    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role as "VOLUNTEER" | "ORG_ADMIN" | "ADMIN",
      name: user.name,
    };
    await setAuthCookie(payload);

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        phone: user.phone,
        city: user.city,
        organization: organization
          ? { id: organization.id, name: organization.name, slug: organization.slug }
          : null,
      },
    });
  } catch (err: any) {
    console.error("[register] error:", err);
    return NextResponse.json(
      { error: "حدث خطأ غير متوقع، حاول لاحقاً" },
      { status: 500 }
    );
  }
}
