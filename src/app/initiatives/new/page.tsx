"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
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
import { Sprout, Loader2, LogIn, ArrowRight } from "lucide-react";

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
  capacity: string;
  imageUrl: string;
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
  capacity: "",
  imageUrl: "",
};

export default function NewInitiativePage() {
  const router = useRouter();
  const { user, loading } = useAuth();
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
      toast.error("العنوان يجب أن يكون 3 أحرف على الأقل");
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
        capacity: form.capacity ? Number(form.capacity) : undefined,
        imageUrl: form.imageUrl.trim() || undefined,
      };
      if (form.categoryId) payload.categoryId = form.categoryId;

      const res = await fetch("/api/initiatives", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.status === 401) {
        toast.error("يجب تسجيل الدخول لإطلاق مبادرة");
        router.push("/login");
        return;
      }
      if (!res.ok) {
        throw new Error(data.error ?? "تعذّر إطلاق المبادرة");
      }
      toast.success("تم إطلاق مبادرتك!");
      router.push("/initiatives");
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "تعذّر إطلاق المبادرة";
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-secondary/30">
        {/* Hero banner */}
        <section className="bg-hero-mubadirati text-white">
          <div className="container mx-auto px-4 py-12 md:py-16">
            <div className="max-w-2xl bg-white/95 backdrop-blur rounded-2xl shadow-2xl p-6 md:p-8">
              <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary mb-4">
                <Sprout className="h-3 w-3" />
                مبادرة مجتمعية
              </span>
              <h1 className="text-2xl md:text-4xl font-bold text-foreground mb-2 text-balance">
                أطلق مبادرة جديدة
              </h1>
              <p className="text-muted-foreground leading-7">
                لديك فكرة لمبادرة مجتمعية؟ املأ التفاصيل واجمع المتطوعين حولك
              </p>
            </div>
          </div>
        </section>

        <div className="container mx-auto px-4 py-8">
          <div className="mb-4">
            <Button asChild variant="ghost" size="sm">
              <Link href="/initiatives">
                <ArrowRight className="h-4 w-4" />
                العودة للمبادرات
              </Link>
            </Button>
          </div>

          {loading ? (
            <Card>
              <CardContent className="p-6 space-y-4">
                <Skeleton className="h-8 w-48" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-24 w-full" />
                <Skeleton className="h-10 w-full" />
              </CardContent>
            </Card>
          ) : !user ? (
            <Card>
              <CardHeader className="text-center">
                <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                  <LogIn className="h-6 w-6" />
                </div>
                <CardTitle>سجّل الدخول لإطلاق مبادرة</CardTitle>
                <CardDescription>
                  تحتاج إلى حساب نشط لتتمكن من إطلاق مبادراتك المجتمعية وجمع
                  المتطوعين حولك.
                </CardDescription>
              </CardHeader>
              <CardContent className="flex flex-col sm:flex-row gap-2 justify-center">
                <Button asChild>
                  <Link href="/login">تسجيل الدخول</Link>
                </Button>
                <Button asChild variant="outline">
                  <Link href="/register">إنشاء حساب جديد</Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardHeader>
                <CardTitle>تفاصيل المبادرة</CardTitle>
                <CardDescription>
                  الحقول المعلّمة بعلامة{" "}
                  <span className="text-destructive">*</span> إلزامية.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit} className="space-y-5">
                  <div className="space-y-2">
                    <Label htmlFor="title">
                      عنوان المبادرة{" "}
                      <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="title"
                      value={form.title}
                      onChange={(e) => update("title", e.target.value)}
                      placeholder="مثال: حملة تشجير حي السلام"
                      maxLength={120}
                      required
                    />
                    <p className="text-xs text-muted-foreground">
                      الحد الأدنى 3 أحرف.
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description">
                      وصف المبادرة <span className="text-destructive">*</span>
                    </Label>
                    <Textarea
                      id="description"
                      value={form.description}
                      onChange={(e) => update("description", e.target.value)}
                      placeholder="اشرح فكرتك، الأهداف، والمهام المتوقعة من المتطوعين..."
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
                      <Label htmlFor="isVirtual">مبادرة عن بُعد</Label>
                      <p className="text-xs text-muted-foreground">
                        فعّل هذا الخيار إذا كانت المبادرة تُنجز عن بُعد دون
                        موقع فعلي.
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
                      <Label htmlFor="endDate">
                        تاريخ الانتهاء (اختياري)
                      </Label>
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
                      <Label htmlFor="capacity">
                        السعة (عدد المتطوعين، اختياري)
                      </Label>
                      <Input
                        id="capacity"
                        type="number"
                        min={0}
                        value={form.capacity}
                        onChange={(e) => update("capacity", e.target.value)}
                        placeholder="اتركه فارغاً بلا حد"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="imageUrl">
                        رابط صورة المبادرة (اختياري)
                      </Label>
                      <Input
                        id="imageUrl"
                        type="url"
                        value={form.imageUrl}
                        onChange={(e) => update("imageUrl", e.target.value)}
                        placeholder="https://..."
                        dir="ltr"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                    <Button
                      type="button"
                      variant="outline"
                      asChild
                      disabled={submitting}
                    >
                      <Link href="/initiatives">إلغاء</Link>
                    </Button>
                    <Button type="submit" disabled={submitting}>
                      {submitting ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          جارٍ الإطلاق...
                        </>
                      ) : (
                        <>
                          <Sprout className="h-4 w-4 ml-2" />
                          إطلاق المبادرة
                        </>
                      )}
                    </Button>
                  </div>
                </form>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}
