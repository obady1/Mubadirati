"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/components/providers/auth-provider";
import { toast } from "sonner";
import {
  Sprout,
  MapPin,
  Users,
  Filter,
  Plus,
  Search,
  Loader2,
  UserCheck,
} from "lucide-react";

interface Category {
  id: string;
  name: string;
  slug: string;
}

interface InitiativeItem {
  id: string;
  title: string;
  description: string;
  location: string | null;
  city: string | null;
  isVirtual: boolean;
  startDate: string | null;
  endDate: string | null;
  capacity: number;
  imageUrl: string | null;
  status: string;
  owner: { id: string; name: string };
  category: { id: string; name: string } | null;
  _count: { participants: number };
}

export default function InitiativesPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();

  const [q, setQ] = useState("");
  const [city, setCity] = useState("");
  const [categoryId, setCategoryId] = useState("all");
  const [categories, setCategories] = useState<Category[]>([]);
  const [items, setItems] = useState<InitiativeItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [joiningId, setJoiningId] = useState<string | null>(null);
  const [joinedIds, setJoinedIds] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetch("/api/categories")
      .then((r) => r.json())
      .then((d) => setCategories(d.items ?? []))
      .catch(() => {});
  }, []);

  const doSearch = useCallback(
    async (pageNum = 1) => {
      setLoading(true);
      const params = new URLSearchParams();
      if (q) params.set("q", q);
      if (city) params.set("city", city);
      if (categoryId !== "all") params.set("categoryId", categoryId);
      params.set("page", String(pageNum));
      try {
        const res = await fetch(`/api/initiatives?${params.toString()}`);
        const data = await res.json();
        setItems(data.items ?? []);
        setTotal(data.total ?? 0);
        setPage(data.page ?? 1);
        setTotalPages(data.totalPages ?? 1);
      } catch {
        toast.error("تعذّر تحميل المبادرات");
        setItems([]);
      } finally {
        setLoading(false);
      }
    },
    [q, city, categoryId]
  );

  useEffect(() => {
    doSearch(1);
  }, []);

  const handleJoin = async (initiative: InitiativeItem) => {
    if (!user) {
      toast.info("سجّل الدخول أولاً للانضمام إلى المبادرة");
      router.push("/login");
      return;
    }
    setJoiningId(initiative.id);
    try {
      const res = await fetch(`/api/initiatives/${initiative.id}/join`, {
        method: "POST",
      });
      if (res.status === 409) {
        toast.info("أنت منضم بالفعل إلى هذه المبادرة");
        setJoinedIds((prev) => new Set(prev).add(initiative.id));
      } else if (res.status === 401) {
        toast.error("يجب تسجيل الدخول أولاً");
        router.push("/login");
      } else if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        toast.error(data.error ?? "تعذّر الانضمام إلى المبادرة");
      } else {
        toast.success("تم انضمامك إلى المبادرة بنجاح!");
        setItems((prev) =>
          prev.map((it) =>
            it.id === initiative.id
              ? {
                  ...it,
                  _count: {
                    ...it._count,
                    participants: it._count.participants + 1,
                  },
                }
              : it
          )
        );
        setJoinedIds((prev) => new Set(prev).add(initiative.id));
      }
    } catch {
      toast.error("حدث خطأ غير متوقع");
    } finally {
      setJoiningId(null);
    }
  };

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-secondary/30">
        <div className="container mx-auto px-4 py-8">
          {/* Header */}
          <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold mb-2">
                المبادرات المجتمعية
              </h1>
              <p className="text-sm text-muted-foreground">
                مبادرات يطلقها أفراد من المجتمع — انضم إليها أو أطلق مبادرتك
              </p>
            </div>
            <Button asChild className="shrink-0">
              <Link href="/initiatives/new">
                <Plus className="h-4 w-4 ml-2" />
                أطلق مبادرة
              </Link>
            </Button>
          </div>

          {/* Filters */}
          <Card className="mb-6">
            <CardContent className="p-4">
              <div className="grid gap-3 md:grid-cols-12">
                <div className="md:col-span-5">
                  <Label htmlFor="q" className="text-xs">
                    كلمة مفتاحية
                  </Label>
                  <Input
                    id="q"
                    placeholder="عنوان المبادرة أو وصفها..."
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && doSearch(1)}
                  />
                </div>
                <div className="md:col-span-3">
                  <Label htmlFor="city" className="text-xs">
                    المدينة
                  </Label>
                  <Input
                    id="city"
                    placeholder="الرياض، دبي..."
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && doSearch(1)}
                  />
                </div>
                <div className="md:col-span-4">
                  <Label className="text-xs">التصنيف</Label>
                  <Select
                    value={categoryId}
                    onValueChange={(v) => setCategoryId(v)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="الكل" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">كل التصنيفات</SelectItem>
                      {categories.map((c) => (
                        <SelectItem key={c.id} value={c.id}>
                          {c.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="mt-3 flex justify-end gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setQ("");
                    setCity("");
                    setCategoryId("all");
                  }}
                >
                  إعادة ضبط
                </Button>
                <Button onClick={() => doSearch(1)}>
                  <Filter className="h-4 w-4 ml-2" />
                  تصفية
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="mb-4 text-sm text-muted-foreground">
            {loading ? "جارٍ التحميل..." : `${total} مبادرة`}
          </div>

          {/* Results */}
          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-80 rounded-xl" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <Card>
              <CardContent className="py-16 text-center">
                <Search className="h-12 w-12 mx-auto text-muted-foreground/40 mb-3" />
                <p className="text-muted-foreground mb-4">
                  لا توجد مبادرات مطابقة لبحثك. كن أول من يطلق مبادرة!
                </p>
                <Button asChild>
                  <Link href="/initiatives/new">
                    <Plus className="h-4 w-4 ml-2" />
                    أطلق مبادرة
                  </Link>
                </Button>
              </CardContent>
            </Card>
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((it) => (
                  <InitiativeCard
                    key={it.id}
                    initiative={it}
                    isJoined={joinedIds.has(it.id)}
                    isJoining={joiningId === it.id}
                    onJoin={() => handleJoin(it)}
                    authReady={!authLoading}
                  />
                ))}
              </div>
              {totalPages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => doSearch(page - 1)}
                  >
                    السابق
                  </Button>
                  <span className="text-sm text-muted-foreground">
                    صفحة {page} من {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page >= totalPages}
                    onClick={() => doSearch(page + 1)}
                  >
                    التالي
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </main>
      <Footer />
    </>
  );
}

function InitiativeCard({
  initiative,
  isJoined,
  isJoining,
  onJoin,
  authReady,
}: {
  initiative: InitiativeItem;
  isJoined: boolean;
  isJoining: boolean;
  onJoin: () => void;
  authReady: boolean;
}) {
  return (
    <Card className="overflow-hidden h-full flex flex-col hover:shadow-lg transition-shadow">
      <Link href={`/initiatives/${initiative.id}`} className="block">
        <div className="aspect-[16/9] bg-secondary overflow-hidden">
          {initiative.imageUrl ? (
            <img
              src={initiative.imageUrl}
              alt={initiative.title}
              className="w-full h-full object-cover hover:scale-105 transition-transform"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-primary/5 text-primary/40">
              <Sprout className="h-10 w-10" />
            </div>
          )}
        </div>
      </Link>
      <CardContent className="p-4 flex flex-col flex-1">
        <div className="flex flex-wrap items-center gap-2 text-xs mb-2">
          {initiative.category && (
            <Badge variant="secondary">{initiative.category.name}</Badge>
          )}
          {initiative.isVirtual ? (
            <Badge variant="outline" className="text-primary border-primary/30">
              عن بُعد
            </Badge>
          ) : initiative.city ? (
            <Badge variant="outline">
              <MapPin className="h-3 w-3 ml-1" />
              {initiative.city}
            </Badge>
          ) : null}
        </div>
        <Link href={`/initiatives/${initiative.id}`} className="block">
          <h3 className="font-bold text-base mb-1 line-clamp-1 hover:text-primary transition-colors">
            {initiative.title}
          </h3>
        </Link>
        <p className="text-xs text-muted-foreground mb-3 line-clamp-2 leading-5">
          {initiative.description}
        </p>
        <div className="mt-auto flex items-center justify-between gap-2 pt-2 border-t">
          <div className="min-w-0 flex-1">
            <p className="text-xs text-muted-foreground truncate">
              {initiative.owner.name}
            </p>
            <p className="text-xs text-primary font-medium flex items-center gap-1">
              <Users className="h-3 w-3" />
              {initiative._count.participants} مشارك
            </p>
          </div>
          <Button
            size="sm"
            variant={isJoined ? "secondary" : "default"}
            onClick={onJoin}
            disabled={isJoining || isJoined || !authReady}
          >
            {isJoining ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : isJoined ? (
              <>
                <UserCheck className="h-4 w-4 ml-1" />
                منضم
              </>
            ) : (
              "انضم"
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
