"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/providers/auth-provider";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Separator } from "@/components/ui/separator";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { toast } from "sonner";
import {
  HandHeart,
  Plus,
  Pencil,
  Trash2,
  Eye,
  EyeOff,
  Users,
  Calendar,
  MapPin,
} from "lucide-react";

interface OpportunityItem {
  id: string;
  title: string;
  status: string;
  city: string | null;
  isVirtual: boolean;
  capacity: number;
  createdAt: string;
  startDate: string | null;
  _count?: { applications: number };
  organization?: { id: string; name: string } | null;
}

const STATUS_LABEL: Record<string, string> = {
  DRAFT: "مسودة",
  OPEN: "مفتوحة",
  CLOSED: "مغلقة",
  ARCHIVED: "مؤرشفة",
};

function statusVariant(
  status: string
): "default" | "secondary" | "destructive" | "outline" {
  switch (status) {
    case "OPEN":
      return "default";
    case "CLOSED":
      return "secondary";
    case "ARCHIVED":
      return "outline";
    default:
      return "outline";
  }
}

export default function MyOpportunitiesPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [items, setItems] = useState<OpportunityItem[]>([]);
  const [fetching, setFetching] = useState(true);
  const [actioningId, setActioningId] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<OpportunityItem | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setFetching(true);
    try {
      const res = await fetch("/api/opportunities?pageSize=50", {
        cache: "no-store",
      });
      const data = await res.json();
      const all: OpportunityItem[] = data.items ?? [];
      // Filter to opportunities owned by the user's organization.
      const orgId = user?.organization?.id;
      const mine = orgId
        ? all.filter((o) => o.organization?.id === orgId)
        : all;
      setItems(mine);
    } catch {
      toast.error("تعذّر تحميل الفرص");
    } finally {
      setFetching(false);
    }
  }, [user]);

  useEffect(() => {
    if (user) load();
  }, [user, load]);

  const toggleStatus = async (opp: OpportunityItem) => {
    const next = opp.status === "OPEN" ? "CLOSED" : "OPEN";
    setActioningId(opp.id);
    try {
      const res = await fetch(`/api/opportunities/${opp.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: next }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "تعذّر تحديث الحالة");
      }
      setItems((prev) =>
        prev.map((o) => (o.id === opp.id ? { ...o, status: next } : o))
      );
      toast.success(next === "OPEN" ? "تم فتح الفرصة" : "تم إغلاق الفرصة");
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "تعذّر تحديث الحالة";
      toast.error(msg);
    } finally {
      setActioningId(null);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/opportunities/${deleteTarget.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "تعذّر الحذف");
      }
      setItems((prev) => prev.filter((o) => o.id !== deleteTarget.id));
      toast.success("تم حذف الفرصة");
      setDeleteTarget(null);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "تعذّر الحذف";
      toast.error(msg);
    } finally {
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="mt-4 h-24 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (user?.role !== "ORG_ADMIN" && user?.role !== "ADMIN") {
    return (
      <Card>
        <CardHeader>
          <CardTitle>صلاحية غير كافية</CardTitle>
          <CardDescription>هذه الصفحة متاحة فقط لحسابات المؤسسات.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild variant="outline">
            <Link href="/dashboard">العودة إلى لوحة التحكم</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">فرصي التطوّعية</h1>
          <p className="text-sm text-muted-foreground mt-1">
            إدارة الفرص التي تنشرها مؤسستك ومتابعة المتقدّمين إليها.
          </p>
        </div>
        <Button asChild>
          <Link href="/dashboard/opportunities/new">
            <Plus className="h-4 w-4" />
            نشر فرصة جديدة
          </Link>
        </Button>
      </div>

      {fetching ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-28 w-full" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-primary/10 text-primary">
              <HandHeart className="h-7 w-7" />
            </div>
            <h2 className="mt-4 text-lg font-semibold">لا توجد فرص منشورة بعد</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              ابدأ بنشر أول فرصة تطوّعية لمؤسستك واستقبل المتقدّمين.
            </p>
            <Button asChild className="mt-4">
              <Link href="/dashboard/opportunities/new">
                <Plus className="h-4 w-4" />
                نشر فرصة الآن
              </Link>
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-3">
          {items.map((opp) => {
            const applicants = opp._count?.applications ?? 0;
            const isOpen = opp.status === "OPEN";
            return (
              <Card key={opp.id}>
                <CardContent className="p-4 sm:p-5">
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
                    <div className="min-w-0 flex-1 space-y-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-base font-semibold truncate">
                          {opp.title}
                        </h3>
                        <Badge variant={statusVariant(opp.status)}>
                          {STATUS_LABEL[opp.status] ?? opp.status}
                        </Badge>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
                        <span className="inline-flex items-center gap-1">
                          <Users className="h-3.5 w-3.5" />
                          {applicants} متقدّم
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Calendar className="h-3.5 w-3.5" />
                          {new Date(opp.createdAt).toLocaleDateString("ar-EG")}
                        </span>
                        {opp.isVirtual ? (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5" />
                            عن بُعد
                          </span>
                        ) : opp.city ? (
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="h-3.5 w-3.5" />
                            {opp.city}
                          </span>
                        ) : null}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        asChild
                        variant="outline"
                        size="sm"
                      >
                        <Link href={`/dashboard/opportunities/${opp.id}`}>
                          <Pencil className="h-4 w-4" />
                          تعديل
                        </Link>
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        disabled={actioningId === opp.id}
                        onClick={() => toggleStatus(opp)}
                      >
                        {isOpen ? (
                          <>
                            <EyeOff className="h-4 w-4" />
                            إغلاق
                          </>
                        ) : (
                          <>
                            <Eye className="h-4 w-4" />
                            فتح
                          </>
                        )}
                      </Button>
                      <Button
                        variant="destructive"
                        size="sm"
                        onClick={() => setDeleteTarget(opp)}
                      >
                        <Trash2 className="h-4 w-4" />
                        حذف
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
          <Separator />
          <p className="text-xs text-muted-foreground">
            إجمالي الفرص: {items.length}
          </p>
        </div>
      )}

      <AlertDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>تأكيد حذف الفرصة</AlertDialogTitle>
            <AlertDialogDescription>
              هل أنت متأكد من حذف «{deleteTarget?.title}»؟ سيتم حذف جميع
              التقديمات المرتبطة بها نهائياً ولا يمكن التراجع عن هذا الإجراء.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>إلغاء</AlertDialogCancel>
            <AlertDialogAction
              onClick={confirmDelete}
              disabled={deleting}
              className="bg-destructive text-white hover:bg-destructive/90"
            >
              {deleting ? "جارٍ الحذف..." : "حذف نهائي"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
