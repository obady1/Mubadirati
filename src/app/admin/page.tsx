import { db } from "@/lib/db";
import { requireAdmin } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, HandHeart, Building2, Inbox, Sprout, BadgeCheck } from "lucide-react";
import Link from "next/link";

export default async function AdminHome() {
  // Server-side authorization gate: ADMIN or SUPER_ADMIN.
  try {
    await requireAdmin();
  } catch {
    redirect("/login?next=/admin");
  }

  const [
    users, volunteers, orgs, opportunities, initiatives,
    messages, pendingApps, pendingVerifications,
  ] = await Promise.all([
    db.user.count(),
    db.user.count({ where: { role: "VOLUNTEER" } }),
    db.organization.count(),
    db.opportunity.count({ where: { status: "OPEN" } }),
    db.initiative.count(),
    db.contactMessage.count(),
    db.application.count({ where: { status: "PENDING" } }),
    db.verificationRequest.count({ where: { status: "PENDING" } }),
  ]);

  const recentUsers = await db.user.findMany({
    orderBy: { createdAt: "desc" },
    take: 5,
    select: { id: true, name: true, email: true, role: true, createdAt: true, organization: { select: { name: true } } },
  });

  const recentOpps = await db.opportunity.findMany({
    orderBy: { createdAt: "desc" },
    take: 5,
    include: { organization: { select: { name: true } } },
  });

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">نظرة عامة</h2>

      {/* Stats grid */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6">
        <Stat icon={<Users className="h-5 w-5" />} value={users} label="إجمالي المستخدمين" />
        <Stat icon={<Users className="h-5 w-5" />} value={volunteers} label="متطوّعون" />
        <Stat icon={<HandHeart className="h-5 w-5" />} value={opportunities} label="فرص نشطة" />
        <Stat icon={<Building2 className="h-5 w-5" />} value={orgs} label="مؤسسات" />
        <Stat
          icon={<BadgeCheck className="h-5 w-5" />}
          value={pendingVerifications}
          label="طلبات توثيق معلّقة"
          href="/admin/verifications"
          urgent={pendingVerifications > 0}
        />
        <Stat icon={<Inbox className="h-5 w-5" />} value={pendingApps} label="تقديمات قيد المراجعة" />
        <Stat icon={<Sprout className="h-5 w-5" />} value={initiatives} label="مبادرات" />
        <Stat icon={<Inbox className="h-5 w-5" />} value={messages} label="رسائل تواصل" />
      </div>

      {/* Recent activity */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">أحدث المستخدمين</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentUsers.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">لا يوجد مستخدمون بعد</p>
              ) : recentUsers.map((u) => (
                <div key={u.id} className="flex items-center justify-between text-sm border-b pb-2 last:border-0">
                  <div className="min-w-0">
                    <p className="font-medium truncate">{u.name}</p>
                    <p className="text-xs text-muted-foreground truncate" dir="ltr">{u.email}</p>
                  </div>
                  <div className="text-left shrink-0">
                    <p className="text-xs text-muted-foreground">
                      {u.role === "VOLUNTEER" ? "متطوّع" : u.role === "ORG_ADMIN" ? "مؤسسة" : u.role === "SUPER_ADMIN" ? "مدير عام" : "مدير"}
                    </p>
                    {u.organization && <p className="text-xs text-primary truncate max-w-[120px]">{u.organization.name}</p>}
                  </div>
                </div>
              ))}
            </div>
            <Link href="/admin/users" className="text-sm text-primary hover:underline mt-3 inline-block">عرض الكل ←</Link>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">أحدث الفرص</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentOpps.length === 0 ? (
                <p className="text-sm text-muted-foreground text-center py-4">لا توجد فرص بعد</p>
              ) : recentOpps.map((o) => (
                <div key={o.id} className="flex items-center justify-between text-sm border-b pb-2 last:border-0">
                  <div className="min-w-0">
                    <p className="font-medium line-clamp-1">{o.title}</p>
                    <p className="text-xs text-muted-foreground truncate">{o.organization.name}</p>
                  </div>
                  <Link href={`/opportunities/${o.id}`} className="text-xs text-primary hover:underline shrink-0">عرض</Link>
                </div>
              ))}
            </div>
            <Link href="/admin/opportunities" className="text-sm text-primary hover:underline mt-3 inline-block">عرض الكل ←</Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function Stat({
  icon,
  value,
  label,
  href,
  urgent,
}: {
  icon: React.ReactNode;
  value: number;
  label: string;
  href?: string;
  urgent?: boolean;
}) {
  const inner = (
    <Card className={urgent ? "border-primary/40" : undefined}>
      <CardContent className="p-4">
        <div className="flex items-center gap-2 text-primary mb-2">{icon}</div>
        <div className="text-2xl font-bold">{value}</div>
        <div className="text-xs text-muted-foreground">{label}</div>
      </CardContent>
    </Card>
  );
  return href ? <Link href={href}>{inner}</Link> : inner;
}
