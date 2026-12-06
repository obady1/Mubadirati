import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { consumeRateLimit } from "@/lib/assistant/security";
import { z } from "zod";

const Schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  subject: z.string().min(2),
  message: z.string().min(5),
});

function getClientIp(req: NextRequest): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "unknown";
}

export async function POST(req: NextRequest) {
  // Rate limit per IP to prevent contact-form spam/abuse.
  const rl = consumeRateLimit(`contact:${getClientIp(req)}`);
  if (!rl.ok) {
    return NextResponse.json(
      { error: "محاولات كثيرة جداً، حاول بعد دقيقة" },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
    );
  }
  const body = await req.json();
  const parsed = Schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "بيانات غير صالحة" },
      { status: 400 }
    );
  }
  const user = await getCurrentUser();
  const created = await db.contactMessage.create({
    data: {
      ...parsed.data,
    },
  });
  // optional: tag with user id later
  return NextResponse.json({ ok: true, id: created.id });
}

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "غير مصرّح" }, { status: 403 });
  }
  const items = await db.contactMessage.findMany({
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ items });
}
