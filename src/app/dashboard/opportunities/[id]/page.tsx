"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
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
import { ArrowRight, Loader2, Trash2 } from "lucide-react";

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface OpportunityDetail {
  id: string;
  title: string;
  description: string;
  categoryId: string | null;
  city: string | null;
  isVirtual: boolean;
  location: string | null;
  startDate: string | null;
  endDate: string | null;
  skillsNeeded: string | null;
  capacity: number;
  imageUrl: string | null;
  status: string;
  ownerId: string;
  organization?: { id: string; name: string } | null;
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

function toDateInput(value: string | null | undefined): string {
  if (!value) return "";
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

export default function EditOpportunityPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id;
  const { user, loading } = useAuth();
  const router = useRouter();

  const [opp, setOpp] = useState<OpportunityDetail | null>(null);
  const [fetching, setFetching] = useState(true);
  const [accessDenied, setAccessDenied] = useState(false);
  const [notFound, setNotFound] = useState(false);

  const [form, setForm] = useState<FormState>({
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
  });
  const [categories, setCategories] = useState<Category[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  // Load categories once.
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await fetch("/api/categories");
        const data = await res.json();
        if (active) setCategories(data.items ?? []);
      } catch {
        // Silent — categories are optional.
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Load opportunity.
  useEffect(() => {
    if (!id) return;
    let active = true;
    setFetching(true);
    (async () => {
      try {
        const res = await fetch(`/api/opportunities/${id}`, {
          cache: "no-store",
        });
        if (res.status === 404) {
          if (active) setNotFound(true);
          return;
        }
        if (!res.ok) {
          if (active) setNotFound(true);
          return;
        }
        const data: OpportunityDetail = await res.json();
        if (!active) return;
        setOpp(data);
        setForm({
          title: data.title ?? "",
          description: data.description ?? "",
          categoryId: data.categoryId ?? "",
          city: data.city ?? "",
          isVirtual: !!data.isVirtual,
          location: data.location ?? "",
          startDate: toDateInput(data.startDate),
          endDate: toDateInput(data.endDate),
          skillsNeeded: data.skillsNeeded ?? "",
          capacity: String(data.capacity ?? 0),
          imageUrl: data.imageUrl ?? "",
          status: data.status === "DRAFT" ? "DRAFT" : "OPEN",
        });
      } catch {
        if (active) setNotFound(true);
      } finally {
        if (active) setFetching(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [id]);

  // Check access once user + opp are loaded.
  useEffect(() => {
    if (!user || !opp) return;
    const isOwner = opp.ownerId === user.id;
    const isAdmin = user.role === "ADMIN";
    setAccessDenied(!isOwner && !isAdmin);
  }, [user, opp]);

  const update = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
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
        categoryId: form.categoryId || null,
        city: form.city.trim() || null,
        isVirtual: form.isVirtual,
        location: form.isVirtual ? null : form.location.trim() || null,
        startDate: form.startDate || null,
        endDate: form.endDate || null,
        skillsNeeded: form.skillsNeeded.trim() || null,
        capacity: Number(form.capacity) || 0,
        imageUrl: form.imageUrl.trim() || null,
        status: form.status,
      };
      const res = await fetch(`/api/opportunities/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error ?? "تعذّر حفظ التغييرات");
      }
      toast.success("تم حفظ التغييرات");
      router.push("/dashboard/opportunities");
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "تعذّر حفظ التغييرات";
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!id) return;
    setDeleting(true);
    try {
      const res = await fetch(`/api/opportunities/${id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error ?? "تعذّر الحذف");
      }
      toast.success("تم حذف الفرصة");
      router.push("/dashboard/opportunities");
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : "تعذّر الحذف";
      toast.error(msg);
    } finally {
      setDeleting(false);
      setDeleteOpen(false);
    }
  };

  if (loading || fetching) {
    return (
      <Card>
        <CardContent className="p-6 space-y-4">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-10 w-32" />
        </CardContent>
      </Card>
    );
  }

  if (notFound) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>الفرصة غير موجودة</CardTitle>
          <CardDescription>
            ربما تم حذفها أو أن الرابط غير صحيح.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild variant="outline">
            <Link href="/dashboard/opportunities">العودة لفرصي</Link>
          </Button>
        </CardContent>
      </Card>
    );
  }

  if (accessDenied) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>صلاحية غير كافية</CardTitle>
          <CardDescription>
            لا يمكنك تعديل هذه الفرصة لأنك لست مالكها.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild variant="outline">
            <Link href="/dashboard/opportunities">العودة لفرصي</Link>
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

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold">تعديل الفرصة</h1>
          <p className="text-sm text-muted-foreground mt-1">
            عدّل تفاصيل الفرصة ثم احفظ التغييرات.
          </p>
        </div>
        <Button
          variant="destructive"
          onClick={() => setDeleteOpen(true)}
          disabled={submitting || deleting}
        >
          <Trash2 className="h-4 w-4" />
          حذف الفرصة
        </Button>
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
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="category">التصنيف</Label>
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

      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>تأكيد حذف الفرصة</AlertDialogTitle>
            <AlertDialogDescription>
              هل أنت متأكد من حذف «{opp?.title}»؟ سيتم حذف جميع التقديمات المرتبطة
              بها نهائياً ولا يمكن التراجع عن هذا الإجراء.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleting}>إلغاء</AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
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
