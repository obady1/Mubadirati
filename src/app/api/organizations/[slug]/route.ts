import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ slug: string }> }
) {
  const { slug } = await params;
  const org = await db.organization.findUnique({
    where: { slug },
    include: {
      owner: {
        select: { id: true, name: true, email: true, phone: true },
      },
      opportunities: {
        where: { status: "OPEN" },
        include: { category: true, _count: { select: { applications: true } } },
        orderBy: { createdAt: "desc" },
      },
      _count: { select: { opportunities: true } },
    },
  });
  if (!org) {
    return NextResponse.json({ error: "المؤسسة غير موجودة" }, { status: 404 });
  }
  return NextResponse.json(org);
}
