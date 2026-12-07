"use client";

import { formatDateShort } from "@/lib/datetime";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/providers/auth-provider";
import { VerifiedBadge } from "@/components/verified-badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import Link from "next/link";

interface Application {
  id: string;
  status: string;
  message: string | null;
  createdAt: string;
  opportunity: {
    id: string;
    title: string;
    organization: { id: string; name: string; slug: string };
  };
}

interface ReceivedApp extends Application {
  user: { id: string; name: string; email: string; phone: string | null; city: string | null; bio: string | null };
}

export default function ApplicationsPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState<"mine" | "received">(user?.role === "ORG_ADMIN" ? "received" : "mine");
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;
    setTab(user.role === "ORG_ADMIN" ? "received" : "mine");
  }, [user]);

  useEffect(() => {
    if (!user) return;
    setLoading(true);
    fetch(`/api/applications?scope=${tab}`)
      .then((r) => r.json())
      .then((d) => setItems(d.items ?? []))
      .finally(() => setLoading(false));
  }, [tab, user]);

  if (!user) return null;

  const updateStatus = async (id: string, status: string) => {
    const res = await fetch(`/api/applications/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setItems((prev) => prev.map((a) => (a.id === id ? { ...a, status } : a)));
      toast.success(status === "ACCEPTED" ? "تم قبول المتطوّع" : status === "REJECTED" ? "تم رفض التقديم" : "تم تحديث الحالة");
    } else {
      toast.error("تعذّر تحديث الحالة");
    }
  };

  const statusLabel = (s: string) => ({
    PENDING: "قيد المراجعة",
    ACCEPTED: "مقبول",
    REJECTED: "مرفوض",
    WITHDRAWN: "منسحب",
  }[s] ?? s);

  const statusVariant = (s: string) => ({
    PENDING: "secondary",
    ACCEPTED: "default",
    REJECTED: "destructive",
    WITHDRAWN: "outline",
  }[s] as any);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">التقديمات</h1>
        <p className="text-sm text-muted-foreground mt-1">
          {user.role === "ORG_ADMIN" ? "إدارة المتقدّمين على فرص مؤسستك." : "متابعة طلبات التقديم على فرص التطوّع."}
        </p>
      </div>

      {user.role === "ORG_ADMIN" && (
        <div className="flex gap-2">
          <Button variant={tab === "received" ? "default" : "outline"} size="sm" onClick={() => setTab("received")}>المتقدّمون على فرصي</Button>
          <Button variant={tab === "mine" ? "default" : "outline"} size="sm" onClick={() => setTab("mine")}>تقديماتي الشخصية</Button>
        </div>
      )}

      {loading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-28" />)}
        </div>
      ) : items.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-muted-foreground">
            {tab === "received" ? "لا توجد تقديمات على فرصك بعد." : "لم تقدّم على أي فرصة بعد."}
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {items.map((a: any) => (
            <Card key={a.id}>
              <CardContent className="p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant={statusVariant(a.status)}>{statusLabel(a.status)}</Badge>
                      <span className="text-xs text-muted-foreground">{formatDateShort(a.createdAt)}</span>
                    </div>
                    <Link href={`/opportunities/${a.opportunity.id}`} className="font-semibold hover:underline">
                      {a.opportunity.title}
                    </Link>
                    <p className="text-xs text-muted-foreground mt-1">{a.opportunity.organization.name}</p>
                    {tab === "received" && a.user && (
                      <div className="mt-3 p-3 rounded-md bg-secondary/50 text-sm">
                        <p className="font-medium flex items-center gap-1">
                          {a.user.name}
                          {a.user.verificationStatus === "APPROVED" && <VerifiedBadge size={15} />}
                        </p>
                        <p className="text-xs text-muted-foreground">{a.user.email}</p>
                        {a.user.phone && <p className="text-xs text-muted-foreground">📞 {a.user.phone}</p>}
                        {a.user.city && <p className="text-xs text-muted-foreground">📍 {a.user.city}</p>}
                        {a.message && <p className="mt-2 text-xs leading-5">{a.message}</p>}
                      </div>
                    )}
                  </div>
                  {tab === "received" && a.status === "PENDING" && (
                    <div className="flex flex-col gap-2">
                      <Button size="sm" onClick={() => updateStatus(a.id, "ACCEPTED")}>قبول</Button>
                      <Button size="sm" variant="outline" onClick={() => updateStatus(a.id, "REJECTED")}>رفض</Button>
                    </div>
                  )}
                  {tab === "mine" && a.status === "PENDING" && (
                    <Button size="sm" variant="ghost" onClick={() => updateStatus(a.id, "WITHDRAWN")}>سحب التقديم</Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
