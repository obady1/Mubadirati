import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";
import {
  applyDecision,
  REJECTION_CODES,
  type RejectionCode,
  type VerificationDecision,
} from "@/lib/verification";

const REASON_CODE_VALUES = new Set<string>(Object.values(REJECTION_CODES));

const DecisionSchema = z
  .object({
    status: z.enum(["APPROVED", "REJECTED", "NEEDS_INFO", "REVOKED"]),
    rejectionCode: z
      .string()
      .nullable()
      .optional()
      .refine(
        (v) => v == null || REASON_CODE_VALUES.has(v),
        "رمز سبب غير صالح"
      ),
    reason: z.string().max(500).optional(),
    infoMessage: z.string().max(1000).optional(),
  })
  .superRefine((data, ctx) => {
    if (data.status === "REJECTED" && !data.rejectionCode && !data.reason) {
      ctx.addIssue({
        code: "custom",
        message: "سبب الرفض مطلوب",
        path: ["reason"],
      });
    }
    if (data.status === "NEEDS_INFO" && !data.infoMessage?.trim()) {
      ctx.addIssue({
        code: "custom",
        message: "رسالة طلب المعلومات مطلوبة",
        path: ["infoMessage"],
      });
    }
    if (
      data.status === "REVOKED" &&
      !data.reason?.trim()
    ) {
      ctx.addIssue({
        code: "custom",
        message: "سبب الإلغاء مطلوب",
        path: ["reason"],
      });
    }
  });

// GET — admin: full details for a single verification request, including
// its history (audit trail) and the submitter's basic info.
export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user || (user.role !== "ADMIN" && user.role !== "SUPER_ADMIN")) {
    return NextResponse.json({ error: "غير مصرّح" }, { status: 403 });
  }
  const { id } = await params;

  const req = await db.verificationRequest.findUnique({
    where: { id },
    include: {
      history: { orderBy: { createdAt: "asc" } },
    },
  });
  if (!req) {
    return NextResponse.json({ error: "الطلب غير موجود" }, { status: 404 });
  }

  // Include submitter + entity display name for the review UI.
  let submitter: { id: string; name: string; email: string } | null = null;
  let entity: { id: string; name: string; email?: string | null } | null = null;
  submitter = await db.user.findUnique({
    where: { id: req.submittedById },
    select: { id: true, name: true, email: true },
  });
  if (req.entityType === "ORGANIZATION") {
    entity = await db.organization.findUnique({
      where: { id: req.entityId },
      select: { id: true, name: true },
    });
  } else {
    entity = await db.user.findUnique({
      where: { id: req.entityId },
      select: { id: true, name: true, email: true },
    });
  }

  return NextResponse.json({ request: req, submitter, entity });
}

// PATCH — admin: apply an approve / reject / needs_info / revoke decision.
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user || (user.role !== "ADMIN" && user.role !== "SUPER_ADMIN")) {
    return NextResponse.json({ error: "غير مصرّح" }, { status: 403 });
  }
  const { id } = await params;

  const body = await req.json().catch(() => ({}));
  const parsed = DecisionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "بيانات غير صالحة" },
      { status: 400 }
    );
  }
  const d = parsed.data;
  const decision: VerificationDecision = {
    status: d.status,
    reason: d.reason?.trim() || undefined,
    rejectionCode: (d.rejectionCode as RejectionCode | null | undefined) ?? null,
    infoMessage: d.infoMessage?.trim() || undefined,
  };

  try {
    const updated = await applyDecision(id, user.id, decision);
    return NextResponse.json(updated);
  } catch (e: any) {
    const msg = e.message;
    const status =
      msg === "NOT_FOUND"
        ? 404
        : msg === "INVALID_TRANSITION" ||
          msg === "REASON_REQUIRED" ||
          msg === "MESSAGE_REQUIRED"
        ? 400
        : 500;
    return NextResponse.json(
      {
        error:
          msg === "NOT_FOUND"
            ? "الطلب غير موجود"
            : msg === "INVALID_TRANSITION"
            ? "لا يمكن تطبيق هذا القرار على الحالة الحالية"
            : msg === "REASON_REQUIRED"
            ? "سبب الرفض مطلوب"
            : msg === "MESSAGE_REQUIRED"
            ? "رسالة طلب المعلومات مطلوبة"
            : "تعذّر تطبيق القرار",
      },
      { status }
    );
  }
}
