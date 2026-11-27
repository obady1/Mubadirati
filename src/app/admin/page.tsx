import { db } from "@/lib/db";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, HandHeart, Building2, Inbox, Sprout } from "lucide-react";
import Link from "next/link";

export default async function AdminHome() {
  const [users, opportunities, organizations, initiatives, messages, pendingApps] = await Promise.all([
    db.user.count(),
    db.opportunity.count(),
    db.organization.count(),
    db.initiative.count(),
    db.contactMessage.count(),
    db.application.count({ where: { status: "PENDING" } }),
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

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
        <Stat icon={<Users className="h-5 w-5" />} value={users} label="مستخدم" />
        <Stat icon={<HandHeart className="h-5 w-5" />} value={opportunities} label="فرصة" />
        <Stat icon={<Building2 className="h-5 w-5" />} value={organizations} label="مؤسسة" />
        <Stat icon={<Sprout className="h-5 w-5" />} value={initiatives} label="مبادرة" />
        <Stat icon={<Inbox className="h-5 w-5" />} value={pendingApps} label="تقديم قيد المراجعة" />
        <Stat icon={<Inbox className="h-5 w-5" />} value={messages} label="رسالة تواصل" />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">أحدث المستخدمين</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentUsers.map((u) => (
                <div key={u.id} className="flex items-center justify-between text-sm border-b pb-2 last:border-0">
                  <div>
                    <p className="font-medium">{u.name}</p>
                    <p className="text-xs text-muted-foreground" dir="ltr">{u.email}</p>
                  </div>
                  <div className="text-left">
                    <p className="text-xs text-muted-foreground">{u.role === "VOLUNTEER" ? "متطوّع" : u.role === "ORG_ADMIN" ? "مؤسسة" : "مدير"}</p>
                    {u.organization && <p className="text-xs text-primary">{u.organization.name}</p>}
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
              {recentOpps.map((o) => (
                <div key={o.id} className="flex items-center justify-between text-sm border-b pb-2 last:border-0">
                  <div>
                    <p className="font-medium line-clamp-1">{o.title}</p>
                    <p className="text-xs text-muted-foreground">{o.organization.name}</p>
                  </div>
                  <Link href={`/opportunities/${o.id}`} className="text-xs text-primary hover:underline">عرض</Link>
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

function Stat({ icon, value, label }: { icon: React.ReactNode; value: number; label: string }) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center gap-2 text-primary mb-2">{icon}</div>
        <div className="text-2xl font-bold">{value}</div>
        <div className="text-xs text-muted-foreground">{label}</div>
      </CardContent>
    </Card>
  );
}
