"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/components/providers/auth-provider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { HandHeart, Inbox, Sprout, Building2, Bell } from "lucide-react";
import Link from "next/link";

interface Stats {
  myApplications: number;
  pendingApplications: number;
  acceptedApplications: number;
  myInitiatives: number;
  myOpportunities: number;
  receivedApplications: number;
  notifications: number;
}

export default function DashboardHome() {
  const { user } = useAuth();
  const [stats, setStats] = useState<Stats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      try {
        const [appsRes, notifRes] = await Promise.all([
          fetch("/api/applications"),
          fetch("/api/notifications"),
        ]);
        const apps = await appsRes.json();
        const notifs = await notifRes.json();
        const items = apps.items ?? [];
        setStats({
          myApplications: items.length,
          pendingApplications: items.filter((a: any) => a.status === "PENDING").length,
          acceptedApplications: items.filter((a: any) => a.status === "ACCEPTED").length,
          myInitiatives: 0,
          myOpportunities: 0,
          receivedApplications: 0,
          notifications: (notifs.items ?? []).filter((n: any) => !n.isRead).length,
        });
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  if (!user) return null;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">مرحباً، {user.name} 👋</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {user.role === "ORG_ADMIN"
            ? "إليك نظرة سريعة على نشاط مؤسستك."
            : "إليك نظرة سريعة على نشاطك التطوّعي."}
        </p>
      </div>

      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28" />)}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {user.role === "ORG_ADMIN" ? (
            <>
              <StatTile icon={<HandHeart className="h-5 w-5" />} value={stats?.myOpportunities ?? 0} label="فرصي المنشورة" />
              <StatTile icon={<Inbox className="h-5 w-5" />} value={stats?.receivedApplications ?? 0} label="إجمالي المتقدّمين" />
              <StatTile icon={<Bell className="h-5 w-5" />} value={stats?.notifications ?? 0} label="إشعارات جديدة" />
              <StatTile icon={<Building2 className="h-5 w-5" />} value={user.organization ? 1 : 0} label="المؤسسة المرتبطة" />
            </>
          ) : (
            <>
              <StatTile icon={<Inbox className="h-5 w-5" />} value={stats?.myApplications ?? 0} label="إجمالي تقديماتي" />
              <StatTile icon={<Bell className="h-5 w-5" />} value={stats?.pendingApplications ?? 0} label="قيد المراجعة" />
              <StatTile icon={<HandHeart className="h-5 w-5" />} value={stats?.acceptedApplications ?? 0} label="مقبولة" />
              <StatTile icon={<Sprout className="h-5 w-5" />} value={stats?.myInitiatives ?? 0} label="مبادراتي" />
            </>
          )}
        </div>
      )}

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">إجراءات سريعة</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {user.role === "ORG_ADMIN" ? (
              <>
                <Button asChild className="w-full justify-start">
                  <Link href="/dashboard/opportunities/new">+ نشر فرصة تطوّع</Link>
                </Button>
                <Button asChild variant="outline" className="w-full justify-start">
                  <Link href="/dashboard/opportunities">إدارة فرصي</Link>
                </Button>
                <Button asChild variant="outline" className="w-full justify-start">
                  <Link href="/dashboard/applications">مراجعة المتقدّمين</Link>
                </Button>
              </>
            ) : (
              <>
                <Button asChild className="w-full justify-start">
                  <Link href="/search">تصفّح فرص التطوّع</Link>
                </Button>
                <Button asChild variant="outline" className="w-full justify-start">
                  <Link href="/initiatives/new">أطلق مبادرة جديدة</Link>
                </Button>
                <Button asChild variant="outline" className="w-full justify-start">
                  <Link href="/dashboard/applications">متابعة تقديماتي</Link>
                </Button>
              </>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">آخر الإشعارات</CardTitle>
          </CardHeader>
          <CardContent>
            <NotificationsList />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function StatTile({ icon, value, label }: { icon: React.ReactNode; value: number; label: string }) {
  return (
    <Card>
      <CardContent className="p-4 flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
          {icon}
        </div>
        <div>
          <div className="text-2xl font-bold">{value}</div>
          <div className="text-xs text-muted-foreground">{label}</div>
        </div>
      </CardContent>
    </Card>
  );
}

function NotificationsList() {
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/notifications")
      .then((r) => r.json())
      .then((d) => setItems(d.items ?? []))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Skeleton className="h-20" />;
  if (items.length === 0) {
    return <p className="text-sm text-muted-foreground">لا توجد إشعارات حالياً.</p>;
  }
  return (
    <div className="space-y-2 max-h-60 overflow-y-auto">
      {items.slice(0, 8).map((n) => (
        <div key={n.id} className={`p-3 rounded-md text-sm ${n.isRead ? "bg-muted" : "bg-primary/5"}`}>
          <p className="font-medium">{n.title}</p>
          <p className="text-xs text-muted-foreground mt-1">{n.body}</p>
        </div>
      ))}
    </div>
  );
}
