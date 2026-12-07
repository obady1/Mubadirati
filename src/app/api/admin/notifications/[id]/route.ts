import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getCurrentUser } from "@/lib/auth";

// =====================================================================
//  /api/admin/notifications/[id] — broadcast notification management
//
//  GET     Admin: full details for one broadcast notification,
//          including recipient list with per-recipient read state.
//
//  DELETE  SUPER_ADMIN, or the admin who originally sent it (sentById).
//          Cascade-deletes the NotificationRecipient rows.
// =====================================================================

async function requireAdminUser() {
  const user = await getCurrentUser();
  if (!user || (user.role !== "ADMIN" && user.role !== "SUPER_ADMIN")) {
    return null;
  }
  return user;
}

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await requireAdminUser();
  if (!user) {
    return NextResponse.json({ error: "غير مصرّح" }, { status: 403 });
  }
  const { id } = await params;

  const notif = await db.notification.findUnique({
    where: { id },
    include: {
      sentBy: { select: { id: true, name: true, email: true } },
      recipients: {
        include: {
          user: { select: { id: true, name: true, email: true, role: true, city: true } },
        },
        orderBy: { user: { name: "asc" } },
      },
    },
  });
  if (!notif || notif.userId !== null) {
    // Either doesn't exist or it's a direct (non-broadcast) notification.
    return NextResponse.json(
      { error: "الإشعار غير موجود أو ليس إشعاراً جماعياً" },
      { status: 404 }
    );
  }

  const recipientCount = notif.recipients.length;
  const readCount = notif.recipients.filter((r) => r.isRead).length;

  return NextResponse.json({
    notification: {
      id: notif.id,
      title: notif.title,
      body: notif.body,
      link: notif.link,
      type: notif.type,
      targetAudience: notif.targetAudience,
      targetGovernorate: notif.targetGovernorate,
      createdAt: notif.createdAt,
      sentBy: notif.sentBy,
    },
    recipients: notif.recipients.map((r) => ({
      id: r.id,
      isRead: r.isRead,
      readAt: r.readAt,
      user: r.user,
    })),
    recipientCount,
    readCount,
  });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await requireAdminUser();
  if (!user) {
    return NextResponse.json({ error: "غير مصرّح" }, { status: 403 });
  }
  const { id } = await params;

  const notif = await db.notification.findUnique({
    where: { id },
    select: { id: true, userId: true, sentById: true, title: true },
  });
  if (!notif || notif.userId !== null) {
    return NextResponse.json(
      { error: "الإشعار غير موجود أو ليس إشعاراً جماعياً" },
      { status: 404 }
    );
  }

  // Only SUPER_ADMIN or the original sender may delete it.
  const canDelete =
    user.role === "SUPER_ADMIN" || notif.sentById === user.id;
  if (!canDelete) {
    return NextResponse.json(
      { error: "يمكن فقط المدير العام أو مُرسل الإشعار حذفه" },
      { status: 403 }
    );
  }

  // Cascade-delete recipients + the notification itself in a tx.
  await db.$transaction([
    db.notificationRecipient.deleteMany({ where: { notificationId: id } }),
    db.notification.delete({ where: { id } }),
  ]);

  await db.auditLog.create({
    data: {
      actorId: user.id,
      action: "NOTIFICATION_BROADCAST_DELETED",
      entity: "NOTIFICATION",
      entityId: id,
      meta: JSON.stringify({ title: notif.title }),
    },
  });

  return NextResponse.json({ ok: true });
}
