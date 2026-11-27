"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "sonner";
import Link from "next/link";
import { Trash2 } from "lucide-react";

interface Opp {
  id: string;
  title: string;
  status: string;
  city: string | null;
  createdAt: string;
  organization: { id: string; name: string; slug: string };
  owner: { id: string; name: string };
  _count: { applications: number };
}

export default function AdminOpportunitiesPage() {
  const [items, setItems] = useState<Opp[]>([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    fetch("/api/admin/opportunities")
      .then((r) => r.json())
      .then((d) => setItems(d.items ?? []))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const updateStatus = async (id: string, status: string) => {
    const res = await fetch(`/api/admin/opportunities/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
    if (res.ok) {
      setItems((prev) => prev.map((o) => (o.id === id ? { ...o, status } : o)));
      toast.success("تم تحديث الحالة");
    } else {
      toast.error("تعذّر التحديث");
    }
  };

  const remove = async (id: string) => {
    if (!confirm("هل أنت متأكد من حذف هذه الفرصة؟ سيتم حذف جميع التقديمات المرتبطة بها.")) return;
    const res = await fetch(`/api/admin/opportunities/${id}`, { method: "DELETE" });
    if (res.ok) {
      setItems((prev) => prev.filter((o) => o.id !== id));
      toast.success("تم حذف الفرصة");
    } else {
      toast.error("تعذّر الحذف");
    }
  };

  const statusLabel = (s: string) => ({
    DRAFT: "مسودة", OPEN: "مفتوحة", CLOSED: "مغلقة", ARCHIVED: "مؤرشفة",
  }[s] ?? s);

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">الفرص التطوّعية ({items.length})</h2>

      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-20" />)}
        </div>
      ) : items.length === 0 ? (
        <Card><CardContent className="py-12 text-center text-muted-foreground">لا توجد فرص.</CardContent></Card>
      ) : (
        <div className="space-y-2">
          {items.map((o) => (
            <Card key={o.id}>
              <CardContent className="p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <Link href={`/opportunities/${o.id}`} className="font-semibold hover:underline line-clamp-1">{o.title}</Link>
                      <Badge variant="secondary">{statusLabel(o.status)}</Badge>
                    </div>
                    <p className="text-xs text-muted-foreground">{o.organization.name} • {o.owner.name}</p>
                    <div className="mt-2 flex flex-wrap gap-3 text-xs text-muted-foreground">
                      {o.city && <span>📍 {o.city}</span>}
                      <span>🤝 {o._count.applications} متقدّم</span>
                      <span>📅 {new Date(o.createdAt).toLocaleDateString("ar-EG")}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Select value={o.status} onValueChange={(v) => updateStatus(o.id, v)}>
                      <SelectTrigger className="h-8 w-32 text-xs"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="DRAFT">مسودة</SelectItem>
                        <SelectItem value="OPEN">مفتوحة</SelectItem>
                        <SelectItem value="CLOSED">مغلقة</SelectItem>
                        <SelectItem value="ARCHIVED">مؤرشفة</SelectItem>
                      </SelectContent>
                    </Select>
                    <Button variant="ghost" size="icon" onClick={() => remove(o.id)} title="حذف">
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
