import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();
  if (!user || (user.role !== "ADMIN" && user.role !== "SUPER_ADMIN")) {
    return NextResponse.json({ error: "غير مصرّح" }, { status: 403 });
  }
  const items = await db.organization.findMany({
    include: {
      owner: { select: { id: true, name: true, email: true } },
      _count: { select: { opportunities: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ items });
}
