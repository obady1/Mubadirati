import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { verifyPassword, setAuthCookie } from "@/lib/auth";
import { consumeRateLimit } from "@/lib/assistant/security";

const LoginSchema = z.object({
  email: z.string().email("بريد إلكتروني غير صالح"),
  password: z.string().min(1, "كلمة المرور مطلوبة"),
});

function getClientIp(req: NextRequest): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "unknown";
}

export async function POST(req: NextRequest) {
  // Rate limit per IP to slow brute-force / credential-stuffing attacks.
  const rl = consumeRateLimit(`login:${getClientIp(req)}`);
  if (!rl.ok) {
    return NextResponse.json(
      { error: "محاولات كثيرة جداً، حاول بعد دقيقة" },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
    );
  }
  try {
    const body = await req.json();
    const parsed = LoginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "بيانات غير صالحة" },
        { status: 400 }
      );
    }
    const { email, password } = parsed.data;

    const user = await db.user.findUnique({
      where: { email: email.toLowerCase() },
      include: { organization: true },
    });
    if (!user || !user.isActive) {
      return NextResponse.json(
        { error: "بيانات الدخول غير صحيحة" },
        { status: 401 }
      );
    }

    const ok = await verifyPassword(password, user.passwordHash);
    if (!ok) {
      return NextResponse.json(
        { error: "بيانات الدخول غير صحيحة" },
        { status: 401 }
      );
    }

    await setAuthCookie({
      sub: user.id,
      email: user.email,
      role: user.role as "VOLUNTEER" | "ORG_ADMIN" | "ADMIN",
      name: user.name,
    });

    return NextResponse.json({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        phone: user.phone,
        city: user.city,
        bio: user.bio,
        avatarUrl: user.avatarUrl,
        verificationStatus: user.verificationStatus,
        organization: user.organization
          ? {
              id: user.organization.id,
              name: user.organization.name,
              slug: user.organization.slug,
              verificationStatus: user.organization.verificationStatus,
            }
          : null,
      },
    });
  } catch (err) {
    console.error("[login] error:", err);
    return NextResponse.json(
      { error: "حدث خطأ غير متوقع، حاول لاحقاً" },
      { status: 500 }
    );
  }
}
