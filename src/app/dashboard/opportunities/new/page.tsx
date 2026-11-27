"use client";

import { useEffect, useState } from "react";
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
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";
import { ArrowRight, Loader2 } from "lucide-react";

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface FormState {
  title: string;
  description: string;
  categoryId: string;
  city: string;
  isVirtual: boolean;
  location: string;
  startDate: string;
  endDate: string;
  skillsNeeded: string;
  capacity: string;
  imageUrl: string;
  status: "OPEN" | "DRAFT";
}

const initialForm: FormState = {
  title: "",
  description: "",
  categoryId: "",
  city: "",
  isVirtual: false,
  location: "",
  startDate: "",
  endDate: "",
  skillsNeeded: "",
  capacity: "0",
  imageUrl: "",
  status: "OPEN",
};

export default function NewOpportunityPage() {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [form, setForm] = useState<FormState>(initialForm);
  const [categories, setCategories] = useState<Category[]>([]);
  const [catLoading, setCatLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/categories");
        const data = await res.json();
        if (active) setCategories(data.items ?? []);
      } catch {
        if (active) toast.error("تعذّر تحميل التصنيفات");
      } finally {
        if (active) setCatLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.title.trim().length < 3) {
      toast.error("العنوان قصير جداً");
      return;
    }
    if (form.description.trim().length < 10) {
      toast.error("الوصف يجب أن يكون 10 أحرف على الأقل");
      return;
    }
    setSubmitting(true);
    try {
      const payload: Record<string, unknown> = {
        title: form.title.trim(),
        description: form.description.trim(),
        city: form.city.trim() || undefined,
        isVirtual: form.isVirtual,
        location: form.isVirtual ? undefined : form.location.trim() || undefined,
        startDate: form.startDate || undefined,
        endDate: form.endDate || undefined,
        skillsNeeded: form.skillsNeeded.trim() || undefined,
        capacity: Number(form.capacity) || 0,
        imageUrl: form.imageUrl.trim() || undefined,
        status: form.status,
      };
      if (form.categoryId) payload.categoryId = form.categoryId;

      const res = await fetch("/api/opportunities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? "تعذّر نشر الفرصة");
      }
      toast.success("تم نشر الفرصة بنجاح");
      router.push("/dashboard/opportunities");
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "تعذّر نشر الفرصة";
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
          <Skeleton className="h-24 w-full" />
        </CardContent>
      </Card>
    );
  }

  if (user?.role !== "ORG_ADMIN" && user?.role !== "ADMIN") {
    return (
      <Card>
        <CardHeader>
          <CardTitle>صلاحية غير كافية</CardTitle>
          <CardDescription>
            نشر الفرص التطوّعية متاح فقط لحسابات المؤسسات.
          </CardDescription>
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
      <div className="flex items-center gap-2">
        <Button asChild variant="ghost" size="sm">
          <Link href="/dashboard/opportunities">
            <ArrowRight className="h-4 w-4" />
            العودة لفرصي
          </Link>
        </Button>
      </div>

      <div>
        <h1 className="text-2xl font-bold">نشر فرصة تطوّع</h1>
        <p className="text-sm text-muted-foreground mt-1">
          املأ التفاصيل التالية لنشر فرصتك.
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>تفاصيل الفرصة</CardTitle>
          <CardDescription>
            الحقول المعلّمة بعلامة <span className="text-destructive">*</span> إلزامية.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="title">
                عنوان الفرصة <span className="text-destructive">*</span>
              </Label>
              <Input
                id="title"
                value={form.title}
                onChange={(e) => update("title", e.target.value)}
                placeholder="مثال: متطوّعون لتنظيم حملة تشجير"
                maxLength={120}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">
                وصف الفرصة <span className="text-destructive">*</span>
              </Label>
              <Textarea
                id="description"
                value={form.description}
                onChange={(e) => update("description", e.target.value)}
                placeholder="اشرح المهمة، المدة، والمهارات المطلوبة..."
                rows={5}
                minLength={10}
                required
              />
              <p className="text-xs text-muted-foreground">
                الحد الأدنى 10 أحرف.
              </p>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="category">التصنيف</Label>
                {catLoading ? (
                  <Skeleton className="h-9 w-full" />
                ) : (
                  <Select
                    value={form.categoryId}
                    onValueChange={(v) => update("categoryId", v)}
                  >
                    <SelectTrigger id="category" className="w-full">
                      <SelectValue placeholder="اختر تصنيفاً" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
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

            <div className="flex flex-row items-center justify-between rounded-lg border p-3">
              <div className="space-y-0.5">
                <Label htmlFor="isVirtual">فرصة عن بُعد</Label>
                <p className="text-xs text-muted-foreground">
                  فعّل هذا الخيار إذا كانت الفرصة تُنجز عن بُعد دون موقع فعلي.
                </p>
              </div>
              <Switch
                id="isVirtual"
                checked={form.isVirtual}
                onCheckedChange={(v) => update("isVirtual", v)}
              />
            </div>

            {!form.isVirtual && (
              <div className="space-y-2">
                <Label htmlFor="location">الموقع (اختياري)</Label>
                <Input
                  id="location"
                  value={form.location}
                  onChange={(e) => update("location", e.target.value)}
                  placeholder="العنوان التفصيلي أو معلم بارز"
                />
              </div>
            )}

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="startDate">تاريخ البدء</Label>
                <Input
                  id="startDate"
                  type="date"
                  value={form.startDate}
                  onChange={(e) => update("startDate", e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="endDate">تاريخ الانتهاء (اختياري)</Label>
                <Input
                  id="endDate"
                  type="date"
                  value={form.endDate}
                  onChange={(e) => update("endDate", e.target.value)}
                />
              </div>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="skillsNeeded">المهارات المطلوبة</Label>
                <Input
                  id="skillsNeeded"
                  value={form.skillsNeeded}
                  onChange={(e) => update("skillsNeeded", e.target.value)}
                  placeholder="مثال: تواصل, قيادة, تصميم"
                  dir="ltr"
                />
                <p className="text-xs text-muted-foreground">
                  افصل بين المهارات بفاصلة.
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="capacity">السعة (عدد المتطوّعين)</Label>
                <Input
                  id="capacity"
                  type="number"
                  min={0}
                  value={form.capacity}
                  onChange={(e) => update("capacity", e.target.value)}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="imageUrl">رابط صورة الفرصة (اختياري)</Label>
              <Input
                id="imageUrl"
                type="url"
                value={form.imageUrl}
                onChange={(e) => update("imageUrl", e.target.value)}
                placeholder="https://..."
                dir="ltr"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">حالة النشر</Label>
              <Select
                value={form.status}
                onValueChange={(v) =>
                  update("status", v === "DRAFT" ? "DRAFT" : "OPEN")
                }
              >
                <SelectTrigger id="status" className="w-full">
                  <SelectValue placeholder="اختر الحالة" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="OPEN">منشورة (مرئية للمتطوّعين)</SelectItem>
                  <SelectItem value="DRAFT">مسودة (غير مرئية)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                asChild
                disabled={submitting}
              >
                <Link href="/dashboard/opportunities">إلغاء</Link>
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    جارٍ النشر...
                  </>
                ) : (
                  "نشر الفرصة"
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
