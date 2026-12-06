import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { normalizeQuery } from "@/lib/search";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 20;
const VALID_STATUSES = ["DRAFT", "OPEN", "CLOSED", "ARCHIVED"];

// =====================================================================
//  GET /api/admin/initiatives
//    Query params:
//      q=<title search>
//      status=<DRAFT|OPEN|CLOSED|ARCHIVED>   (initiatives use OPEN/CLOSED
//      ownerId=<id>                              but we also accept ARCHIVED
//      page=<n>                                  for admin hide actions)
// =====================================================================
export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || (user.role !== "ADMIN" && user.role !== "SUPER_ADMIN")) {
    return NextResponse.json({ error: "غير مصرّح" }, { status: 403 });
  }
  const url = new URL(req.url);
  const q = (url.searchParams.get("q") ?? "").trim();
  const statusParam = url.searchParams.get("status") ?? "";
  const ownerParam = url.searchParams.get("ownerId") ?? "";
  const pageParam = parseInt(url.searchParams.get("page") ?? "1", 10);

  const status = VALID_STATUSES.includes(statusParam) ? statusParam : "";
  const page = Number.isFinite(pageParam) && pageParam > 0 ? pageParam : 1;

  const where: {
    searchText?: { contains: string };
    status?: string;
    ownerId?: string;
  } = {};
  if (q) where.searchText = { contains: normalizeQuery(q) };
  if (status) where.status = status;
  if (ownerParam) where.ownerId = ownerParam;

  const [total, items] = await Promise.all([
    db.initiative.count({ where }),
    db.initiative.findMany({
      where,
      include: {
        owner: { select: { id: true, name: true } },
        category: true,
        _count: { select: { participants: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
  ]);

  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  return NextResponse.json({
    items: items.map((i) => ({
      ...i,
      createdAt: i.createdAt instanceof Date ? i.createdAt.toISOString() : i.createdAt,
    })),
    total,
    page,
    pages,
    pageSize: PAGE_SIZE,
  });
}
