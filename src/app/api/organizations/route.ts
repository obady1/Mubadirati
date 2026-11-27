import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const q = url.searchParams.get("q")?.trim() ?? "";
  const where: any = {};
  if (q) {
    where.OR = [
      { name: { contains: q } },
      { description: { contains: q } },
      { city: { contains: q } },
    ];
  }
  const items = await db.organization.findMany({
    where,
    include: {
      _count: { select: { opportunities: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ items });
}
