import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 50;

// =====================================================================
//  GET /api/admin/audit-log  (SUPER_ADMIN only)
//    Query params:
//      action=<substring>     — exact match (e.g. USER_UPDATE)
//      entity=<exact>         — exact match (e.g. USER)
//      actorId=<id>           — exact match
//      q=<text>               — substring search in meta
//      from=<yyyy-MM-dd>      — createdAt >= start of day
//      to=<yyyy-MM-dd>        — createdAt <= end of day
//      page=<n>               — 1-based page index (50 per page)
// =====================================================================
export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || user.role !== "SUPER_ADMIN") {
    return NextResponse.json({ error: "غير مصرّح" }, { status: 403 });
  }

  const url = new URL(req.url);
  const action = (url.searchParams.get("action") ?? "").trim();
  const entity = (url.searchParams.get("entity") ?? "").trim();
  const actorId = (url.searchParams.get("actorId") ?? "").trim();
  const q = (url.searchParams.get("q") ?? "").trim();
  const from = (url.searchParams.get("from") ?? "").trim();
  const to = (url.searchParams.get("to") ?? "").trim();
  const pageParam = parseInt(url.searchParams.get("page") ?? "1", 10);
  const page = Number.isFinite(pageParam) && pageParam > 0 ? pageParam : 1;

  const where: {
    action?: string;
    entity?: string;
    actorId?: string;
    meta?: { contains: string };
    createdAt?: { gte?: Date; lte?: Date };
  } = {};

  if (action) where.action = action;
  if (entity) where.entity = entity;
  if (actorId) where.actorId = actorId;
  if (q) where.meta = { contains: q };

  const dateRange: { gte?: Date; lte?: Date } = {};
  if (/^\d{4}-\d{2}-\d{2}$/.test(from)) {
    dateRange.gte = new Date(`${from}T00:00:00.000Z`);
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(to)) {
    dateRange.lte = new Date(`${to}T23:59:59.999Z`);
  }
  if (dateRange.gte || dateRange.lte) {
    where.createdAt = dateRange;
  }

  const [total, rows] = await Promise.all([
    db.auditLog.count({ where }),
    db.auditLog.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
  ]);

  // Resolve actor names in a single query (AuditLog has no relation to User
  // in the schema, so we look up names by id).
  const actorIds = Array.from(
    new Set(rows.map((r) => r.actorId).filter(Boolean) as string[])
  );
  const actors = actorIds.length
    ? await db.user.findMany({
        where: { id: { in: actorIds } },
        select: { id: true, name: true, email: true },
      })
    : [];
  const actorMap = new Map(actors.map((a) => [a.id, a]));

  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return NextResponse.json({
    items: rows.map((r) => ({
      id: r.id,
      actorId: r.actorId,
      actorName: r.actorId ? actorMap.get(r.actorId)?.name ?? null : null,
      actorEmail: r.actorId ? actorMap.get(r.actorId)?.email ?? null : null,
      action: r.action,
      entity: r.entity,
      entityId: r.entityId,
      meta: r.meta,
      createdAt:
        r.createdAt instanceof Date ? r.createdAt.toISOString() : r.createdAt,
    })),
    total,
    page,
    pages,
    pageSize: PAGE_SIZE,
  });
}
