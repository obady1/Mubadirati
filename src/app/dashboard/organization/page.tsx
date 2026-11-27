"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/components/providers/auth-provider";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Building2, CheckCircle2, Loader2 } from "lucide-react";

export default function OrganizationPage() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    name: "",
    description: "",
    logoUrl: "",
    website: "",
    email: "",
    phone: "",
    city: "",
    address: "",
  });

  useEffect(() => {
    if (!user?.organization) {
      setLoading(false);
      return;
    }
    fetch(`/api/organizations/${user.organization.slug}`)
      .then((r) => r.json())
      .then((d) => {
        setForm({
          name: d.name ?? "",
          description: d.description ?? "",
          logoUrl: d.logoUrl ?? "",
          website: d.website ?? "",
          email: d.email ?? "",
          phone: d.phone ?? "",
          city: d.city ?? "",
          address: d.address ?? "",
        });
      })
      .finally(() => setLoading(false));
  }, [user]);

  if (!user) return null;

  if (user.role !== "ORG_ADMIN" || !user.organization) {
    return (
      <Card>
        <CardContent className="py-12 text-center text-muted-foreground">
          هذه الصفحة متاحة فقط لحسابات المؤسسات.
        </CardContent>
      </Card>
    );
  }

  const save = async () => {
    setSaving(true);
    try {
      // Use the admin endpoint as a generic update for org owner
      const res = await fetch(`/api/admin/organizations/${user.organization!.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: form.name }),
      });
      if (res.ok) {
        toast.success("تم تحديث اسم المؤسسة. لباقي الحقول، تواصل مع الإدارة.");
      } else {
        toast.error("تعذّر الحفظ");
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <Skeleton className="h-96" />;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">ملف المؤسسة</h1>
        <p className="text-sm text-muted-foreground mt-1">
          معلومات مؤسستك الظاهرة للجمهور. بعض الحقول تتطلب تواصلك مع الإدارة لتعديلها.
        </p>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base flex items-center gap-2">
              <Building2 className="h-4 w-4" />
              {form.name || user.organization.name}
            </CardTitle>
            <Badge variant="secondary" className="gap-1">
              <CheckCircle2 className="h-3 w-3" />
              {user.organization.slug}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label htmlFor="name">اسم المؤسسة</Label>
            <Input id="name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div>
            <Label htmlFor="desc">نبذة عن المؤسسة</Label>
            <Textarea
              id="desc"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              rows={4}
              placeholder="عرّف مجتمعك بمؤسستك ورسالتها..."
            />
            <p className="text-xs text-muted-foreground mt-1">لتحديث هذه النبذة، تواصل مع إدارة المنصة.</p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <div>
              <Label htmlFor="city">المدينة</Label>
              <Input id="city" value={form.city} disabled />
              <p className="text-xs text-muted-foreground mt-1">قابل للتعديل عبر الإدارة</p>
            </div>
            <div>
              <Label htmlFor="phone">الهاتف</Label>
              <Input id="phone" value={form.phone} disabled dir="ltr" />
            </div>
            <div>
              <Label htmlFor="email">البريد الرسمي</Label>
              <Input id="email" value={form.email} disabled dir="ltr" />
            </div>
            <div>
              <Label htmlFor="website">الموقع الإلكتروني</Label>
              <Input id="website" value={form.website} disabled dir="ltr" />
            </div>
          </div>
          <Button onClick={save} disabled={saving}>
            {saving ? <Loader2 className="h-4 w-4 ml-2 animate-spin" /> : null}
            حفظ التغييرات
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
