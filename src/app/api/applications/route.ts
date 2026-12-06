import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "يجب تسجيل الدخول" }, { status: 401 });
  }
  const url = new URL(req.url);
  const scope = url.searchParams.get("scope") ?? "mine";

  if (scope === "received") {
    // Applications to my organization's opportunities
    if (user.role !== "ORG_ADMIN" && user.role !== "ADMIN") {
      return NextResponse.json({ error: "غير مصرّح" }, { status: 403 });
    }
    if (!user.organization) {
      return NextResponse.json({ items: [] });
    }
    const items = await db.application.findMany({
      where: { opportunity: { organizationId: user.organization.id } },
      include: {
        user: { select: { id: true, name: true, email: true, phone: true, city: true, bio: true, verificationStatus: true } },
        opportunity: { select: { id: true, title: true } },
      },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ items });
  }

  // default: my applications
  const items = await db.application.findMany({
    where: { userId: user.id },
    include: {
      opportunity: {
        include: { organization: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({ items });
}

// NOTE: PATCH (accept/reject/withdraw) lives in /api/applications/[id]/route.ts.
