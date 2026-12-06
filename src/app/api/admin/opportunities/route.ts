import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { normalizeQuery } from "@/lib/search";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 20;
const VALID_STATUSES = ["DRAFT", "OPEN", "CLOSED", "ARCHIVED"];

// =====================================================================
//  GET /api/admin/opportunities
//    Query params:
//      q=<title search>
//      status=<DRAFT|OPEN|CLOSED|ARCHIVED>
//      organizationId=<id>
//      page=<n>
// =====================================================================
export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || (user.role !== "ADMIN" && user.role !== "SUPER_ADMIN")) {
    return NextResponse.json({ error: "غير مصرّح" }, { status: 403 });
  }
  const url = new URL(req.url);
  const q = (url.searchParams.get("q") ?? "").trim();
  const statusParam = url.searchParams.get("status") ?? "";
  const orgParam = url.searchParams.get("organizationId") ?? "";
  const pageParam = parseInt(url.searchParams.get("page") ?? "1", 10);

  const status = VALID_STATUSES.includes(statusParam) ? statusParam : "";
  const page = Number.isFinite(pageParam) && pageParam > 0 ? pageParam : 1;

  const where: {
    searchText?: { contains: string };
    status?: string;
    organizationId?: string;
  } = {};
  if (q) where.searchText = { contains: normalizeQuery(q) };
  if (status) where.status = status;
  if (orgParam) where.organizationId = orgParam;

  const [total, items] = await Promise.all([
    db.opportunity.count({ where }),
    db.opportunity.findMany({
      where,
      include: {
        organization: { select: { id: true, name: true, slug: true } },
        owner: { select: { id: true, name: true } },
        category: true,
        _count: { select: { applications: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
  ]);

  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  return NextResponse.json({
    items: items.map((o) => ({
      ...o,
      createdAt: o.createdAt instanceof Date ? o.createdAt.toISOString() : o.createdAt,
    })),
    total,
    page,
    pages,
    pageSize: PAGE_SIZE,
  });
}
