import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

// =====================================================================
//  /api/notifications — user-facing notifications
//
//  GET    Returns the current user's notifications (last 50). Combines:
//           - direct notifications (Notification.userId = user.id)
//           - broadcast notifications targeted at this user
//         (NotificationRecipient rows), with the per-recipient isRead
//         flag merged in.
//         Includes an `X-Unread-Count` response header for the navbar
//         bell badge.
//
//  PATCH  Marks one notification (or all) as read.
//           { id }                       → single notification (direct
//                                          or broadcast).
//           { markAllRead: true }        → mark every notification for
//                                          the user as read.
// =====================================================================

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "يجب تسجيل الدخول" }, { status: 401 });
  }

  // Direct (1:1) notifications targeted at this user.
  const direct = await db.notification.findMany({
    where: { userId: user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
  });

  // Broadcast notifications targeted at this user (via the join table).
  const recipientRows = await db.notificationRecipient.findMany({
    where: { userId: user.id },
    include: { notification: true },
    orderBy: { notification: { createdAt: "desc" } },
    take: 50,
  });

  const broadcast = recipientRows
    .map((r) => ({
      ...r.notification,
      // The per-user read state overrides the (always-false) isRead
      // stored on the Notification itself for broadcasts.
      isRead: r.isRead,
      readAt: r.readAt ?? null,
    }));

  // Merge + sort by createdAt desc, cap at 50.
  const items = [...direct, ...broadcast]
    .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
    .slice(0, 50);

  const unreadCount = items.filter((n) => !n.isRead).length;

  const res = NextResponse.json({ items });
  res.headers.set("X-Unread-Count", String(unreadCount));
  return res;
}

const PatchSchema = z
  .object({
    id: z.string().min(1).optional(),
    markAllRead: z.boolean().optional(),
  })
  .refine((v) => !!v.id || !!v.markAllRead, {
    message: "أرسل معرّف الإشعار أو markAllRead=true",
  });

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "يجب تسجيل الدخول" }, { status: 401 });
  }
  const body = await req.json().catch(() => ({}));
  const parsed = PatchSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: parsed.error.issues[0]?.message ?? "بيانات غير صالحة" },
      { status: 400 }
    );
  }

  // Mark all as read — direct + broadcast for this user.
  if (parsed.data.markAllRead) {
    await Promise.all([
      db.notification.updateMany({
        where: { userId: user.id, isRead: false },
        data: { isRead: true },
      }),
      db.notificationRecipient.updateMany({
        where: { userId: user.id, isRead: false },
        data: { isRead: true, readAt: new Date() },
      }),
    ]);
    return NextResponse.json({ ok: true });
  }

  // Mark one as read.
  const id = parsed.data.id!;
  const notif = await db.notification.findUnique({ where: { id } });
  if (!notif) {
    return NextResponse.json({ error: "الإشعار غير موجود" }, { status: 404 });
  }

  // Case 1: direct notification owned by this user.
  if (notif.userId && notif.userId === user.id) {
    if (!notif.isRead) {
      await db.notification.update({
        where: { id },
        data: { isRead: true },
      });
    }
    return NextResponse.json({ ok: true });
  }

  // Case 2: broadcast notification targeted at this user. Upsert the
  // recipient row to isRead=true (the row may not exist if the user
  // was added to the audience after the notification was sent — but
  // since we only GET notifications where a recipient row exists, that
  // shouldn't normally happen; the upsert keeps this safe anyway).
  if (!notif.userId) {
    // Confirm the user is in the audience (recipient row exists).
    const existing = await db.notificationRecipient.findUnique({
      where: { notificationId_userId: { notificationId: id, userId: user.id } },
    });
    if (!existing) {
      return NextResponse.json(
        { error: "لا تملك صلاحية تعديل هذا الإشعار" },
        { status: 403 }
      );
    }
    if (!existing.isRead) {
      await db.notificationRecipient.update({
        where: { id: existing.id },
        data: { isRead: true, readAt: new Date() },
      });
    }
    return NextResponse.json({ ok: true });
  }

  // The notification belongs to a different user.
  return NextResponse.json(
    { error: "لا تملك صلاحية تعديل هذا الإشعار" },
    { status: 403 }
  );
}
