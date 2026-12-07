import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { formatDateShort } from "@/lib/datetime";

export const dynamic = "force-dynamic";

const PAGE_SIZE = 20;
const VALID_ROLES = ["VOLUNTEER", "ORG_ADMIN", "ADMIN", "SUPER_ADMIN"];

// =====================================================================
//  GET /api/admin/users
//    Query params:
//      q=<search>      — name or email contains
//      role=<role>      — VOLUNTEER | ORG_ADMIN | ADMIN | SUPER_ADMIN
//      isActive=<bool>  — "true" | "false"
//      page=<n>         — 1-based page index (20 per page)
//      format=csv       — returns a CSV file with ALL matching rows
//                       (ignores pagination)
// =====================================================================
export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || (user.role !== "ADMIN" && user.role !== "SUPER_ADMIN")) {
    return NextResponse.json({ error: "غير مصرّح" }, { status: 403 });
  }

  const url = new URL(req.url);
  const q = (url.searchParams.get("q") ?? "").trim();
  const roleParam = url.searchParams.get("role") ?? "";
  const isActiveStr = url.searchParams.get("isActive") ?? "";
  const pageParam = parseInt(url.searchParams.get("page") ?? "1", 10);
  const format = url.searchParams.get("format") ?? "";

  const role = VALID_ROLES.includes(roleParam) ? roleParam : "";
  const isActive =
    isActiveStr === "true" ? true : isActiveStr === "false" ? false : null;
  const page = Number.isFinite(pageParam) && pageParam > 0 ? pageParam : 1;

  const where: {
    OR?: Array<{ name?: { contains: string }; email?: { contains: string } }>;
    role?: string;
    isActive?: boolean;
  } = {};

  if (q) {
    where.OR = [
      { name: { contains: q } },
      { email: { contains: q } },
    ];
  }
  if (role) where.role = role;
  if (isActive !== null) where.isActive = isActive;

  const select = {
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
  } as const;

  // ─── CSV export mode ──────────────────────────────────────────────
  if (format === "csv") {
    const rows = await db.user.findMany({
      where,
      select,
      orderBy: { createdAt: "desc" },
    });

    const header = [
      "id",
      "name",
      "email",
      "role",
      "city",
      "isActive",
      "createdAt",
      "organization",
      "opportunities",
      "applications",
      "initiatives",
    ];
    const escape = (v: unknown): string => {
      if (v == null) return "";
      const s = String(v);
      if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
      return s;
    };

    const lines = [header.join(",")];
    for (const r of rows) {
      lines.push(
        [
          r.id,
          r.name,
          r.email,
          r.role,
          r.city ?? "",
          r.isActive ? "نشط" : "معطّل",
          formatDateShort(r.createdAt),
          r.organization?.name ?? "",
          r._count.opportunities,
          r._count.applications,
          r._count.initiatives,
        ]
          .map(escape)
          .join(",")
      );
    }

    const csv = "\uFEFF" + lines.join("\n"); // BOM for Excel Arabic support
    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="users-${Date.now()}.csv"`,
      },
    });
  }

  // ─── JSON list mode ───────────────────────────────────────────────
  const [total, items] = await Promise.all([
    db.user.count({ where }),
    db.user.findMany({
      where,
      select,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
  ]);

  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));

  return NextResponse.json({
    items: items.map((u) => ({
      ...u,
      createdAt: u.createdAt instanceof Date ? u.createdAt.toISOString() : u.createdAt,
    })),
    total,
    page,
    pages,
    pageSize: PAGE_SIZE,
  });
}
