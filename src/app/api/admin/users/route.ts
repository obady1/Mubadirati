import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || user.role !== "ADMIN") {
    return NextResponse.json({ error: "غير مصرّح" }, { status: 403 });
  }
  const items = await db.user.findMany({
    select: {
      id: true,
      email: true,
      name: true,
      role: true,
      city: true,
      isActive: true,
      createdAt: true,
      organization: { select: { id: true, name: true } },
      _count: {
        select: {
          opportunities: true,
          applications: true,
          initiatives: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ items });
}
