import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import {
  VerificationSchema,
  findPendingRequest,
  findNeedsInfoRequest,
  resubmitAfterInfoRequest,
  type EntityType,
} from "@/lib/verification";

// GET — list the current user's verification requests (own only).
export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "يجب تسجيل الدخول" }, { status: 401 });
  }
  const requests = await db.verificationRequest.findMany({
    where: { submittedById: user.id },
    orderBy: { createdAt: "desc" },
  });
  let entityStatus: string | null = null;
  if (user.role === "ORG_ADMIN" && user.organization) {
    entityStatus = user.organization.verificationStatus;
  } else {
    entityStatus = user.verificationStatus;
  }
  return NextResponse.json({ requests, entityStatus });
}

// POST — submit a new verification request, OR resubmit an existing
// NEEDS_INFO request with an updated payload. One active request
// (PENDING or NEEDS_INFO) per entity is enforced here.
export async function POST(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "يجب تسجيل الدخول" }, { status: 401 });
  }
  const body = await req.json().catch(() => ({}));
  const type: EntityType = body.entityType === "ORGANIZATION" ? "ORGANIZATION" : "USER";

  if (type === "ORGANIZATION") {
    if (user.role !== "ORG_ADMIN" || !user.organization) {
      return NextResponse.json(
        { error: "هذه العملية لمؤسسات فقط" },
        { status: 403 }
      );
    }
  }

  const entityId = type === "ORGANIZATION" ? user.organization!.id : user.id;

  const parsed = VerificationSchema.safeParse(body.payload);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "بيانات غير صالحة" },
      { status: 400 }
    );
  }

  // 1) Block duplicate PENDING submissions.
  const pending = await findPendingRequest(type, entityId);
  if (pending) {
    return NextResponse.json(
      { error: "لديك طلب توثيق قيد المراجعة بالفعل", requestId: pending.id },
      { status: 409 }
    );
  }

  // 2) Resubmit an existing NEEDS_INFO request (update payload + flip
  //    status back to PENDING).
  const needsInfo = await findNeedsInfoRequest(type, entityId);
  if (needsInfo) {
    try {
      const updated = await resubmitAfterInfoRequest(
        type,
        entityId,
        user.id,
        parsed.data
      );
      return NextResponse.json(updated, { status: 200 });
    } catch (e: any) {
      return NextResponse.json(
        { error: e.message === "NOT_OWNER" ? "غير مصرّح" : "تعذّر إعادة الإرسال" },
        { status: 400 }
      );
    }
  }

  // 3) Otherwise create a brand-new PENDING request.
  if (type === "ORGANIZATION") {
    await db.organization.update({
      where: { id: entityId },
      data: { verificationStatus: "PENDING" },
    });
  } else {
    await db.user.update({
      where: { id: entityId },
      data: { verificationStatus: "PENDING" },
    });
  }

  const created = await db.verificationRequest.create({
    data: {
      entityType: type,
      entityId,
      status: "PENDING",
      payload: JSON.stringify(parsed.data),
      submittedById: user.id,
    },
  });
  return NextResponse.json(created, { status: 201 });
}
