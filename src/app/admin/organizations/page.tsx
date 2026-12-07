"use client";

import { formatDateShort } from "@/lib/datetime";
import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";

interface Org {
  id: string;
  name: string;
  slug: string;
  city: string | null;
  verified: boolean;
  createdAt: string;
  owner: { id: string; name: string; email: string };
  _count: { opportunities: number };
}

export default function AdminOrganizationsPage() {
  const [items, setItems] = useState<Org[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/organizations")
      .then((r) => r.json())
      .then((d) => setItems(d.items ?? []))
      .finally(() => setLoading(false));
  }, []);

  const toggleVerified = async (id: string, verified: boolean) => {
    const res = await fetch(`/api/admin/organizations/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ verified }),
    });
    if (res.ok) {
      setItems((prev) => prev.map((o) => (o.id === id ? { ...o, verified } : o)));
      toast.success(verified ? "تم توثيق المؤسسة" : "تم إلغاء التوثيق");
    } else {
      toast.error("تعذّر التحديث");
    }
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">المؤسسات ({items.length})</h2>

      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-24" />)}
        </div>
      ) : items.length === 0 ? (
        <Card><CardContent className="py-12 text-center text-muted-foreground">لا توجد مؤسسات مسجّلة.</CardContent></Card>
      ) : (
        <div className="space-y-2">
          {items.map((o) => (
            <Card key={o.id}>
              <CardContent className="p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <Link href={`/organizations/${o.slug}`} className="font-semibold hover:underline">{o.name}</Link>
                      {o.verified && (
                        <Badge variant="secondary" className="text-primary gap-1">
                          <CheckCircle2 className="h-3 w-3" /> موثّقة
                        </Badge>
                      )}
                    </div>
                    <p className="text-xs text-muted-foreground">{o.owner.name} • <span dir="ltr">{o.owner.email}</span></p>
                    <div className="mt-2 flex flex-wrap gap-3 text-xs text-muted-foreground">
                      {o.city && <span>📍 {o.city}</span>}
                      <span>🤝 {o._count.opportunities} فرصة</span>
                      <span>📅 {formatDateShort(o.createdAt)}</span>
                    </div>
                  </div>
                  <Button
                    variant={o.verified ? "outline" : "default"}
                    size="sm"
                    onClick={() => toggleVerified(o.id, !o.verified)}
                  >
                    {o.verified ? "إلغاء التوثيق" : "توثيق"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
