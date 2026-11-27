"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/components/providers/auth-provider";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Loader2, Mail, Building2 } from "lucide-react";

interface ProfileForm {
  name: string;
  phone: string;
  city: string;
  bio: string;
  avatarUrl: string;
}

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "؟";
  if (parts.length === 1) return parts[0].slice(0, 2);
  return (parts[0][0] ?? "") + (parts[1][0] ?? "");
}

export default function ProfilePage() {
  const { user, loading, refresh } = useAuth();
  const [form, setForm] = useState<ProfileForm>({
    name: "",
    phone: "",
    city: "",
    bio: "",
    avatarUrl: "",
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({
        name: user.name ?? "",
        phone: user.phone ?? "",
        city: user.city ?? "",
        bio: user.bio ?? "",
        avatarUrl: user.avatarUrl ?? "",
      });
    }
  }, [user]);

  const update = <K extends keyof ProfileForm>(key: K, value: ProfileForm[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.name.trim().length < 2) {
      toast.error("الاسم قصير جداً");
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        name: form.name.trim(),
        phone: form.phone.trim() || null,
        city: form.city.trim() || null,
        bio: form.bio.trim() || null,
        avatarUrl: form.avatarUrl.trim() || null,
      };
      const res = await fetch("/api/auth/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? "تعذّر حفظ الملف الشخصي");
      }
      await refresh();
      toast.success("تم حفظ التغييرات بنجاح");
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "تعذّر حفظ الملف الشخصي";
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardContent className="p-6 space-y-4">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-24 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (!user) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>يجب تسجيل الدخول</CardTitle>
          <CardDescription>سجّل الدخول لعرض ملفك الشخصي.</CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const roleLabel =
    user.role === "VOLUNTEER"
      ? "متطوّع"
      : user.role === "ORG_ADMIN"
        ? "مؤسسة"
        : "مدير";

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">ملفي الشخصي</h1>
        <p className="text-sm text-muted-foreground mt-1">
          حدّث بياناتك الشخصية وكيفية تواصل المتطوّعين معك.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_280px]">
        <Card>
          <CardHeader>
            <CardTitle>البيانات الشخصية</CardTitle>
            <CardDescription>
              الحقول المعلّمة بعلامة <span className="text-destructive">*</span> إلزامية.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="name">
                  الاسم الكامل <span className="text-destructive">*</span>
                </Label>
                <Input
                  id="name"
                  value={form.name}
                  onChange={(e) => update("name", e.target.value)}
                  placeholder="اسمك الكامل"
                  required
                />
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div className="space-y-2">
                  <Label htmlFor="phone">رقم الهاتف</Label>
                  <Input
                    id="phone"
                    value={form.phone}
                    onChange={(e) => update("phone", e.target.value)}
                    placeholder="05xxxxxxxx"
                    dir="ltr"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="city">المدينة</Label>
                  <Input
                    id="city"
                    value={form.city}
                    onChange={(e) => update("city", e.target.value)}
                    placeholder="مثال: الرياض"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="bio">نبذة تعريفية</Label>
                <Textarea
                  id="bio"
                  value={form.bio}
                  onChange={(e) => update("bio", e.target.value)}
                  placeholder="اكتب نبذة قصيرة عنك..."
                  rows={5}
                  maxLength={500}
                />
                <p className="text-xs text-muted-foreground">
                  {form.bio.length}/500 حرف.
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="avatarUrl">رابط الصورة الشخصية (اختياري)</Label>
                <Input
                  id="avatarUrl"
                  type="url"
                  value={form.avatarUrl}
                  onChange={(e) => update("avatarUrl", e.target.value)}
                  placeholder="https://..."
                  dir="ltr"
                />
              </div>

              <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() =>
                    setForm({
                      name: user.name ?? "",
                      phone: user.phone ?? "",
                      city: user.city ?? "",
                      bio: user.bio ?? "",
                      avatarUrl: user.avatarUrl ?? "",
                    })
                  }
                  disabled={submitting}
                >
                  استعادة
                </Button>
                <Button type="submit" disabled={submitting}>
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      جارٍ الحفظ...
                    </>
                  ) : (
                    "حفظ التغييرات"
                  )}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">معاينة الملف</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col items-center text-center">
              <Avatar className="h-20 w-20">
                <AvatarImage
                  src={form.avatarUrl || undefined}
                  alt={form.name}
                />
                <AvatarFallback className="text-lg">
                  {initials(form.name || user.name || "؟")}
                </AvatarFallback>
              </Avatar>
              <h3 className="mt-3 font-semibold">
                {form.name || user.name || "بدون اسم"}
              </h3>
              <Badge className="mt-1" variant="secondary">
                {roleLabel}
              </Badge>
            </div>

            <Separator />

            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Mail className="h-4 w-4 shrink-0" />
                <span className="truncate" dir="ltr">
                  {user.email}
                </span>
              </div>
              {user.organization && (
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Building2 className="h-4 w-4 shrink-0" />
                  <span className="truncate">{user.organization.name}</span>
                </div>
              )}
            </div>

            <Separator />

            <div className="space-y-1 text-xs text-muted-foreground">
              {form.phone && <p>الهاتف: <span dir="ltr">{form.phone}</span></p>}
              {form.city && <p>المدينة: {form.city}</p>}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
