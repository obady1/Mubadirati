// =====================================================================
//  Mubadirati — Verification workflow (Phase 2)
//  Statuses:
//    NONE | PENDING | APPROVED | REJECTED (with code + reason) |
//    NEEDS_INFO (admin asks for more docs) | REVOKED
//  One active request (PENDING or NEEDS_INFO) per entity is enforced
//  here, not via DB constraint. No legal warranty is implied by a
//  verified badge.
//
//  Unified application form (same for organizations and volunteers):
//  - fullName, bio, documents[] (1–5 image URLs)
//
//  Structured rejection codes (Phase 2):
//  - unclear_document — وثيقة غير واضحة
//  - data_mismatch    — البيانات لا تطابق الوثيقة
//  - expired_document — وثيقة منتهية الصلاحية
//  - other            — أخرى (مع نص حر اختياري)
// =====================================================================
import { z } from "zod";
import { db } from "@/lib/db";

export type VerificationStatus =
  | "NONE"
  | "PENDING"
  | "APPROVED"
  | "REJECTED"
  | "NEEDS_INFO"
  | "REVOKED";
export type EntityType = "ORGANIZATION" | "USER";

// ---- Structured rejection codes -------------------------------------
export const REJECTION_CODES = {
  UNCLEAR_DOCUMENT: "unclear_document",
  DATA_MISMATCH: "data_mismatch",
  EXPIRED_DOCUMENT: "expired_document",
  OTHER: "other",
} as const;

export type RejectionCode =
  (typeof REJECTION_CODES)[keyof typeof REJECTION_CODES];

export const REJECTION_CODE_LABELS: Record<RejectionCode, string> = {
  unclear_document: "وثيقة غير واضحة",
  data_mismatch: "البيانات لا تطابق الوثيقة",
  expired_document: "وثيقة منتهية الصلاحية",
  other: "أخرى",
};

export const REJECTION_CODE_OPTIONS: { value: RejectionCode; label: string }[] =
  [
    { value: "unclear_document", label: "وثيقة غير واضحة" },
    { value: "data_mismatch", label: "البيانات لا تطابق الوثيقة" },
    { value: "expired_document", label: "وثيقة منتهية الصلاحية" },
    { value: "other", label: "أخرى" },
  ];

// ---- Unified verification payload (organizations + volunteers) ----
export const VerificationSchema = z.object({
  fullName: z.string().min(3, "الاسم الكامل مطلوب (3 أحرف على الأقل)"),
  bio: z
    .string()
    .min(10, "النبذة التعريفية مطلوبة (10 أحرف على الأقل)")
    .max(500),
  documents: z
    .array(z.string().min(1))
    .min(1, "يجب رفع مستند واحد على الأقل")
    .max(5, "الحد الأقصى 5 مستندات"),
});

export type VerificationPayload = z.infer<typeof VerificationSchema>;

export interface VerificationDecision {
  status: "APPROVED" | "REJECTED" | "NEEDS_INFO" | "REVOKED";
  /** Free-text reason (REJECTED or REVOKED). */
  reason?: string;
  /** Structured reason code (REJECTED only). */
  rejectionCode?: RejectionCode | null;
  /** Admin's message when requesting more info (NEEDS_INFO). */
  infoMessage?: string;
}

// Statuses that the dashboard treats as "user can submit / resubmit".
export const SUBMITTABLE_STATUSES: VerificationStatus[] = [
  "NONE",
  "REJECTED",
  "NEEDS_INFO",
  "REVOKED",
];

/** True when an entity currently holds an APPROVED verification. */
export function isVerified(status: string | null | undefined): boolean {
  return status === "APPROVED";
}

/**
 * Enforce "one PENDING request per entity". Returns the existing pending
 * request if any (so the caller can return it instead of creating a dup).
 */
export async function findPendingRequest(
  entityType: EntityType,
  entityId: string
) {
  return db.verificationRequest.findFirst({
    where: { entityType, entityId, status: "PENDING" },
  });
}

/**
 * Find an existing NEEDS_INFO request for an entity. Used by the user
 * resubmission flow: instead of creating a new request, the existing
 * one is updated back to PENDING with the new payload.
 */
export async function findNeedsInfoRequest(
  entityType: EntityType,
  entityId: string
) {
  return db.verificationRequest.findFirst({
    where: { entityType, entityId, status: "NEEDS_INFO" },
  });
}

// Allowed status transitions for the applyDecision validator.
// (REVOKED can be applied from APPROVED to allow badge revocation; the
// admin revokes a previously-approved entity, but we look up the latest
// request row to attach the transition to.)
const VALID_TRANSITIONS: Record<
  VerificationDecision["status"],
  VerificationStatus[]
> = {
  APPROVED: ["PENDING"],
  REJECTED: ["PENDING"],
  NEEDS_INFO: ["PENDING"],
  REVOKED: ["APPROVED", "PENDING", "NEEDS_INFO"],
};

/**
 * Apply a review decision: update the VerificationRequest, set the
 * entity's verificationStatus/verifiedAt, write a VerificationHistory
 * entry, an AuditLog entry, and send a Notification to the applicant.
 * Returns the updated request.
 *
 * Throws:
 *  - NOT_FOUND           — request does not exist
 *  - INVALID_TRANSITION  — current status doesn't allow this decision
 *  - REASON_REQUIRED     — REJECTED without code or reason
 *  - MESSAGE_REQUIRED    — NEEDS_INFO without infoMessage
 */
export async function applyDecision(
  requestId: string,
  reviewerId: string,
  decision: VerificationDecision
) {
  const req = await db.verificationRequest.findUnique({
    where: { id: requestId },
  });
  if (!req) throw new Error("NOT_FOUND");

  const allowedFrom = VALID_TRANSITIONS[decision.status];
  if (!allowedFrom || !allowedFrom.includes(req.status as VerificationStatus)) {
    throw new Error("INVALID_TRANSITION");
  }

  if (
    decision.status === "REJECTED" &&
    !decision.rejectionCode &&
    !decision.reason
  ) {
    throw new Error("REASON_REQUIRED");
  }
  if (decision.status === "NEEDS_INFO" && !decision.infoMessage) {
    throw new Error("MESSAGE_REQUIRED");
  }

  const now = new Date();
  const updated = await db.verificationRequest.update({
    where: { id: requestId },
    data: {
      status: decision.status,
      rejectionReason: decision.reason ?? null,
      rejectionCode: decision.rejectionCode ?? null,
      infoMessage: decision.infoMessage ?? null,
      reviewedById: reviewerId,
      reviewedAt: now,
    },
  });

  // Sync the entity status. APPROVED → verifiedAt + verifiedById set;
  // otherwise cleared.
  const entityStatus: VerificationStatus = decision.status;
  if (req.entityType === "ORGANIZATION") {
    await db.organization.update({
      where: { id: req.entityId },
      data: {
        verificationStatus: entityStatus,
        verified: entityStatus === "APPROVED",
        verifiedAt: entityStatus === "APPROVED" ? now : null,
        verifiedById: entityStatus === "APPROVED" ? reviewerId : null,
      },
    });
  } else {
    await db.user.update({
      where: { id: req.entityId },
      data: {
        verificationStatus: entityStatus,
        verifiedAt: entityStatus === "APPROVED" ? now : null,
      },
    });
  }

  // History entry (audit trail of every transition).
  await db.verificationHistory.create({
    data: {
      requestId: req.id,
      actorId: reviewerId,
      fromStatus: req.status,
      toStatus: decision.status,
      code: decision.rejectionCode ?? null,
      note:
        decision.status === "NEEDS_INFO"
          ? (decision.infoMessage ?? null)
          : (decision.reason ?? null),
    },
  });

  // Notification with the result and reason.
  const titleMap: Record<VerificationDecision["status"], string> = {
    APPROVED: "تمت الموافقة على توثيق حسابك",
    REJECTED: "تم رفض طلب التوثيق",
    REVOKED: "تم إلغاء توثيق حسابك",
    NEEDS_INFO: "الإدارة تطلب معلومات إضافية",
  };
  let body: string;
  if (decision.status === "APPROVED") {
    body = "حسابك موثّق الآن. شكراً لتعاونك.";
  } else if (decision.status === "REJECTED") {
    const codeLabel = decision.rejectionCode
      ? REJECTION_CODE_LABELS[decision.rejectionCode]
      : null;
    body = [codeLabel, decision.reason].filter(Boolean).join(" — ") ||
      "يمكنك إعادة التقديم بعد مراجعة الملاحظات.";
  } else if (decision.status === "REVOKED") {
    body = decision.reason || "تم إلغاء التوثيق. يمكنك الاطلاع على السبب في صفحة التوثيق.";
  } else {
    body = decision.infoMessage || "يرجى تزويدنا بمعلومات إضافية.";
  }
  await db.notification.create({
    data: {
      userId: req.submittedById,
      type: "VERIFICATION",
      title: titleMap[decision.status],
      body,
      link: "/dashboard/verification",
    },
  });

  await db.auditLog.create({
    data: {
      actorId: reviewerId,
      action: `VERIFICATION_${decision.status}`,
      entity: req.entityType,
      entityId: req.entityId,
      meta: JSON.stringify({
        requestId,
        reason: decision.reason ?? null,
        code: decision.rejectionCode ?? null,
        infoMessage: decision.infoMessage ?? null,
      }),
    },
  });
  return updated;
}

/**
 * Resubmit a verification request after the admin requested more info.
 * Replaces the payload, resets decision-related fields, and flips the
 * status (and the entity's verificationStatus) back to PENDING. Records
 * the transition in VerificationHistory.
 *
 * Throws:
 *  - NO_NEEDS_INFO_REQUEST — entity has no NEEDS_INFO request
 *  - NOT_OWNER             — caller isn't the original submitter
 */
export async function resubmitAfterInfoRequest(
  entityType: EntityType,
  entityId: string,
  submitterId: string,
  payload: VerificationPayload
) {
  const req = await db.verificationRequest.findFirst({
    where: { entityType, entityId, status: "NEEDS_INFO" },
  });
  if (!req) throw new Error("NO_NEEDS_INFO_REQUEST");
  if (req.submittedById !== submitterId) throw new Error("NOT_OWNER");

  const updated = await db.verificationRequest.update({
    where: { id: req.id },
    data: {
      status: "PENDING",
      payload: JSON.stringify(payload),
      rejectionReason: null,
      rejectionCode: null,
      infoMessage: null,
      reviewedById: null,
      reviewedAt: null,
    },
  });

  if (entityType === "ORGANIZATION") {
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

  await db.verificationHistory.create({
    data: {
      requestId: req.id,
      actorId: submitterId,
      fromStatus: "NEEDS_INFO",
      toStatus: "PENDING",
      note: "إعادة الإرسال بعد طلب معلومات إضافية",
    },
  });
  return updated;
}

/**
 * Renaming a verified organization drops its verification and forces a new
 * review. Call this from the org update path whenever the name changes.
 */
export async function dropVerificationOnRename(
  orgId: string,
  oldName: string,
  newName: string
) {
  if (oldName === newName) return;
  const org = await db.organization.findUnique({ where: { id: orgId } });
  if (!org || !isVerified(org.verificationStatus)) return;
  await db.organization.update({
    where: { id: orgId },
    data: {
      verificationStatus: "NONE",
      verified: false,
      verifiedAt: null,
      verifiedById: null,
    },
  });
  // Record the auto-revoke on the latest request (if any) for history.
  const lastReq = await db.verificationRequest.findFirst({
    where: { entityType: "ORGANIZATION", entityId: orgId },
    orderBy: { createdAt: "desc" },
  });
  if (lastReq) {
    await db.verificationRequest.update({
      where: { id: lastReq.id },
      data: {
        status: "REVOKED",
        rejectionReason: "auto-revoked on rename; resubmit for review",
        reviewedAt: new Date(),
      },
    });
    await db.verificationHistory.create({
      data: {
        requestId: lastReq.id,
        actorId: org.ownerId,
        fromStatus: lastReq.status,
        toStatus: "REVOKED",
        note: JSON.stringify({ oldName, newName }),
      },
    });
  }
  await db.auditLog.create({
    data: {
      actorId: org.ownerId,
      action: "VERIFICATION_REVOKED_RENAME",
      entity: "ORGANIZATION",
      entityId: orgId,
      meta: JSON.stringify({
        oldName,
        newName,
        note: "auto-revoked on rename; resubmit for review",
      }),
    },
  });
}
