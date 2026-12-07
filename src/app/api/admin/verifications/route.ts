import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import { formatDateShort } from "@/lib/datetime";

const PAGE_SIZE = 20;
const VALID_STATUSES = [
  "PENDING",
  "APPROVED",
  "REJECTED",
  "NEEDS_INFO",
  "REVOKED",
];
const VALID_TYPES = ["ORGANIZATION", "USER"];

const STATUS_LABEL: Record<string, string> = {
  PENDING: "قيد المراجعة",
  APPROVED: "موثّق",
  REJECTED: "مرفوض",
  NEEDS_INFO: "مطلوب معلومات",
  REVOKED: "ملغى",
};

// GET — admin lists all requests with filters & pagination.
//   ?status=PENDING|APPROVED|REJECTED|NEEDS_INFO|REVOKED
//   ?type=ORGANIZATION|USER
//   ?q=<name search>
//   ?page=1 (20 per page)
//   ?format=csv — returns a CSV file with ALL matching rows
//                (ignores pagination; includes entity type, name,
//                 status, dates, and reason/code).
export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user || (user.role !== "ADMIN" && user.role !== "SUPER_ADMIN")) {
    return NextResponse.json({ error: "غير مصرّح" }, { status: 403 });
  }
  const url = new URL(req.url);
  const statusParam = url.searchParams.get("status") ?? "";
  const typeParam = url.searchParams.get("type") ?? "";
  const qParam = (url.searchParams.get("q") ?? "").trim();
  const pageParam = parseInt(url.searchParams.get("page") ?? "1", 10);
  const format = url.searchParams.get("format") ?? "";

  const status = VALID_STATUSES.includes(statusParam) ? statusParam : "";
  const type = VALID_TYPES.includes(typeParam) ? typeParam : "";
  const page = Number.isFinite(pageParam) && pageParam > 0 ? pageParam : 1;
  const skip = (page - 1) * PAGE_SIZE;

  const where: any = {};
  if (status) where.status = status;
  if (type) where.entityType = type;

  // ─── CSV export mode ──────────────────────────────────────────────
  if (format === "csv") {
    // Fetch a generous pool — verifications set is small in practice.
    // We need fullName from payload, so fetch raw rows and parse.
    const candidates = await db.verificationRequest.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 1000,
    });

    let rows = candidates;
    if (qParam) {
      const q = qParam.toLowerCase();
      rows = candidates.filter((r) => {
        try {
          const p = JSON.parse(r.payload);
          return String(p?.fullName ?? "")
            .toLowerCase()
            .includes(q);
        } catch {
          return false;
        }
      });
    }

    const header = [
      "id",
      "entityType",
      "entityId",
      "fullName",
      "status",
      "rejectionCode",
      "rejectionReason",
      "infoMessage",
      "submittedAt",
      "reviewedAt",
    ];
    const escape = (v: unknown): string => {
      if (v == null) return "";
      const s = String(v);
      if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
      return s;
    };

    const lines = [header.join(",")];
    for (const r of rows) {
      let payload: any = {};
      try {
        payload = JSON.parse(r.payload);
      } catch {}
      lines.push(
        [
          r.id,
          r.entityType === "ORGANIZATION" ? "مؤسسة" : "متطوّع",
          r.entityId,
          payload?.fullName ?? "",
          STATUS_LABEL[r.status] ?? r.status,
          r.rejectionCode ?? "",
          r.rejectionReason ?? "",
          r.infoMessage ?? "",
          formatDateShort(r.createdAt),
          r.reviewedAt ? formatDateShort(r.reviewedAt) : "",
        ]
          .map(escape)
          .join(",")
      );
    }

    const csv = "\uFEFF" + lines.join("\n");
    return new NextResponse(csv, {
      status: 200,
      headers: {
        "Content-Type": "text/csv; charset=utf-8",
        "Content-Disposition": `attachment; filename="verifications-${Date.now()}.csv"`,
      },
    });
  }

  // ─── JSON list mode ───────────────────────────────────────────────
  // Name search: read fullName from payload JSON. SQLite has no native
  // JSON search, so we filter in-memory after fetching a candidate batch.
  // For typical admin loads this is fast enough (PENDING queue is small).
  let items: any[] = [];
  let total = 0;
  if (qParam) {
    // Fetch a wider window then filter by fullName, then take the page slice.
    const candidates = await db.verificationRequest.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: 500, // generous upper bound for the search pool
    });
    const q = qParam.toLowerCase();
    const filtered = candidates.filter((r) => {
      try {
        const p = JSON.parse(r.payload);
        return String(p?.fullName ?? "")
          .toLowerCase()
          .includes(q);
      } catch {
        return false;
      }
    });
    total = filtered.length;
    items = filtered.slice(skip, skip + PAGE_SIZE);
  } else {
    [items, total] = await Promise.all([
      db.verificationRequest.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: PAGE_SIZE,
      }),
      db.verificationRequest.count({ where }),
    ]);
  }

  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  return NextResponse.json({ items, total, page, pages, pageSize: PAGE_SIZE });
}
