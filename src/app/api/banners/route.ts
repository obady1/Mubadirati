// =====================================================================
//  /api/banners — Public read-only banners (Phase 5)
//  GET  Returns active banners for a given position.
//       Query params:
//         position  → home_hero | top_bar | opportunities_page
//                     (default: home_hero)
//
//  A banner is considered "active" right now when:
//    - isActive = true
//    - (startDate is null OR startDate <= now)
//    - (endDate   is null OR endDate   >= now)
//  Ordered by sortOrder ASC, createdAt ASC (so the top banner is first).
// =====================================================================
import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const POSITIONS = ["home_hero", "top_bar", "opportunities_page"] as const;

export async function GET(req: NextRequest) {
  const url = new URL(req.url);
  const positionParam = url.searchParams.get("position") ?? "home_hero";
  if (!(POSITIONS as readonly string[]).includes(positionParam)) {
    return NextResponse.json(
      { error: "موضع غير صالح" },
      { status: 400 }
    );
  }
  const now = new Date();

  const rows = await db.banner.findMany({
    where: {
      position: positionParam,
      isActive: true,
      AND: [
        { OR: [{ startDate: null }, { startDate: { lte: now } }] },
        { OR: [{ endDate: null }, { endDate: { gte: now } }] },
      ],
    },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    take: 20,
  });

  return NextResponse.json({
    items: rows.map((r) => ({
      ...r,
      startDate: r.startDate ? r.startDate.toISOString() : null,
      endDate: r.endDate ? r.endDate.toISOString() : null,
    })),
  });
}
