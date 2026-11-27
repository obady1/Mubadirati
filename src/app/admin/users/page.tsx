"use client";

import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";

interface User {
  id: string;
  email: string;
  name: string;
  role: string;
  city: string | null;
  isActive: boolean;
  createdAt: string;
  organization: { id: string; name: string } | null;
  _count: { opportunities: number; applications: number; initiatives: number };
}

export default function AdminUsersPage() {
  const [items, setItems] = useState<User[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/admin/users")
      .then((r) => r.json())
      .then((d) => setItems(d.items ?? []))
      .finally(() => setLoading(false));
  }, []);

  const updateRole = async (id: string, role: string) => {
    const res = await fetch(`/api/admin/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ role }),
    });
    if (res.ok) {
      setItems((prev) => prev.map((u) => (u.id === id ? { ...u, role } : u)));
      toast.success("تم تحديث الدور");
    } else {
      const data = await res.json();
      toast.error(data.error ?? "تعذّر التحديث");
    }
  };

  const toggleActive = async (id: string, isActive: boolean) => {
    const res = await fetch(`/api/admin/users/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive }),
    });
    if (res.ok) {
      setItems((prev) => prev.map((u) => (u.id === id ? { ...u, isActive } : u)));
      toast.success(isActive ? "تم تفعيل الحساب" : "تم تعطيل الحساب");
    } else {
      const data = await res.json();
      toast.error(data.error ?? "تعذّر التحديث");
    }
  };

  return (
    <div className="space-y-4">
      <h2 className="text-xl font-bold">المستخدمون ({items.length})</h2>

      {loading ? (
        <div className="space-y-2">
          {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-20" />)}
        </div>
      ) : items.length === 0 ? (
        <Card><CardContent className="py-12 text-center text-muted-foreground">لا يوجد مستخدمون.</CardContent></Card>
      ) : (
        <div className="space-y-2">
          {items.map((u) => (
            <Card key={u.id}>
              <CardContent className="p-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-semibold">{u.name}</p>
                      <Badge variant={u.isActive ? "default" : "destructive"}>
                        {u.isActive ? "نشط" : "معطّل"}
                      </Badge>
                      <Badge variant="secondary">
                        {u.role === "VOLUNTEER" ? "متطوّع" : u.role === "ORG_ADMIN" ? "مؤسسة" : "مدير"}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground" dir="ltr">{u.email}</p>
                    <div className="mt-2 flex flex-wrap gap-3 text-xs text-muted-foreground">
                      {u.city && <span>📍 {u.city}</span>}
                      {u.organization && <span>🏢 {u.organization.name}</span>}
                      <span>📅 {new Date(u.createdAt).toLocaleDateString("ar-EG")}</span>
                      <span>🤝 {u._count.applications} تقديم</span>
                      <span>📋 {u._count.opportunities} فرصة</span>
                      <span>🌱 {u._count.initiatives} مبادرة</span>
                    </div>
                  </div>
                  <div className="flex flex-col gap-2 min-w-[180px]">
                    <div>
                      <Label className="text-xs">الدور</Label>
                      <Select value={u.role} onValueChange={(v) => updateRole(u.id, v)}>
                        <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="VOLUNTEER">متطوّع</SelectItem>
                          <SelectItem value="ORG_ADMIN">مؤسسة</SelectItem>
                          <SelectItem value="ADMIN">مدير</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch checked={u.isActive} onCheckedChange={(v) => toggleActive(u.id, v)} id={`active-${u.id}`} />
                      <Label htmlFor={`active-${u.id}`} className="text-xs">نشط</Label>
                    </div>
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
