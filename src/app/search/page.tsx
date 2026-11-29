"use client";

import { useEffect, useState, useCallback, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { SmartImage } from "@/components/ui/smart-image";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Search, HandHeart, MapPin, Users, Filter } from "lucide-react";
import Link from "next/link";

interface Category { id: string; name: string; slug: string; }
interface Opportunity {
  id: string;
  title: string;
  description: string;
  city: string | null;
  isVirtual: boolean;
  startDate: string | null;
  capacity: number;
  imageUrl: string | null;
  organization: { id: string; name: string; slug: string; };
  category: { id: string; name: string } | null;
  _count: { applications: number };
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-muted-foreground">جارٍ التحميل...</div>}>
      <SearchInner />
    </Suspense>
  );
}

function SearchInner() {
  const searchParams = useSearchParams();
  const [q, setQ] = useState(searchParams.get("q") ?? "");
  const [city, setCity] = useState(searchParams.get("city") ?? "");
  const [categoryId, setCategoryId] = useState(searchParams.get("categoryId") ?? "all");
  const [isVirtual, setIsVirtual] = useState(searchParams.get("isVirtual") ?? "all");
  const [categories, setCategories] = useState<Category[]>([]);
  const [items, setItems] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetch("/api/categories")
      .then((r) => r.json())
      .then((d) => setCategories(d.items ?? []))
      .catch(() => {});
  }, []);

  const doSearch = useCallback(async (pageNum = 1) => {
    setLoading(true);
    const params = new URLSearchParams();
    if (q) params.set("q", q);
    if (city) params.set("city", city);
    if (categoryId !== "all") params.set("categoryId", categoryId);
    if (isVirtual !== "all") params.set("isVirtual", isVirtual);
    params.set("page", String(pageNum));
    const res = await fetch(`/api/opportunities?${params.toString()}`);
    const data = await res.json();
    setItems(data.items ?? []);
    setTotal(data.total ?? 0);
    setPage(data.page ?? 1);
    setTotalPages(data.totalPages ?? 1);
    setLoading(false);
  }, [q, city, categoryId, isVirtual]);

  useEffect(() => {
    doSearch(1);
  }, [doSearch]);

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-secondary/30">
        <div className="container mx-auto px-4 py-8">
          <div className="mb-6">
            <h1 className="text-2xl md:text-3xl font-bold mb-2">فرص التطوّع</h1>
            <p className="text-sm text-muted-foreground">تصفّح الفرص التطوعية المتاحة وقدّم عليها مباشرةً.</p>
          </div>

          {/* Filters */}
          <Card className="mb-6">
            <CardContent className="p-4">
              <div className="grid gap-3 md:grid-cols-12">
                <div className="md:col-span-4">
                  <Label htmlFor="q" className="text-xs">كلمة مفتاحية</Label>
                  <Input
                    id="q"
                    placeholder="عنوان الفرصة أو المهارة..."
                    value={q}
                    onChange={(e) => setQ(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && doSearch(1)}
                  />
                </div>
                <div className="md:col-span-3">
                  <Label htmlFor="city" className="text-xs">المدينة</Label>
                  <Input
                    id="city"
                    placeholder="الرياض، دبي..."
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && doSearch(1)}
                  />
                </div>
                <div className="md:col-span-3">
                  <Label className="text-xs">التصنيف</Label>
                  <Select value={categoryId} onValueChange={(v) => setCategoryId(v)}>
                    <SelectTrigger><SelectValue placeholder="الكل" /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">كل التصنيفات</SelectItem>
                      {categories.map((c) => (
                        <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="md:col-span-2">
                  <Label className="text-xs">النوع</Label>
                  <Select value={isVirtual} onValueChange={(v) => setIsVirtual(v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">الكل</SelectItem>
                      <SelectItem value="false">حضوري</SelectItem>
                      <SelectItem value="true">عن بُعد</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="mt-3 flex justify-end gap-2">
                <Button variant="outline" onClick={() => { setQ(""); setCity(""); setCategoryId("all"); setIsVirtual("all"); }}>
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
            {loading ? "جارٍ البحث..." : `${total} نتيجة`}
          </div>

          {/* Results */}
          {loading ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="h-72 rounded-xl" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <Card>
              <CardContent className="py-16 text-center">
                <Search className="h-12 w-12 mx-auto text-muted-foreground/40 mb-3" />
                <p className="text-muted-foreground">لا توجد فرص مطابقة لبحثك. جرّب تعديل عوامل التصفية.</p>
              </CardContent>
            </Card>
          ) : (
            <>
              <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((opp) => (
                  <OpportunityCard key={opp.id} opp={opp} />
                ))}
              </div>
              {totalPages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-2">
                  <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => doSearch(page - 1)}>
                    السابق
                  </Button>
                  <span className="text-sm text-muted-foreground">صفحة {page} من {totalPages}</span>
                  <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => doSearch(page + 1)}>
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

function OpportunityCard({ opp }: { opp: Opportunity }) {
  return (
    <Link href={`/opportunities/${opp.id}`} className="block group">
      <Card className="overflow-hidden h-full hover:shadow-lg transition-shadow">
        <div className="aspect-[16/9] bg-secondary overflow-hidden">
          {opp.imageUrl ? (
            <SmartImage src={opp.imageUrl} alt={opp.title} category="opportunity" className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-primary/5 text-primary/40">
              <HandHeart className="h-10 w-10" />
            </div>
          )}
        </div>
        <CardContent className="p-4">
          <div className="flex flex-wrap items-center gap-2 text-xs mb-2">
            {opp.category && <Badge variant="secondary">{opp.category.name}</Badge>}
            {opp.isVirtual ? (
              <Badge variant="outline" className="text-primary border-primary/30">عن بُعد</Badge>
            ) : opp.city ? (
              <Badge variant="outline"><MapPin className="h-3 w-3 ml-1" />{opp.city}</Badge>
            ) : null}
          </div>
          <h3 className="font-bold text-base mb-1 line-clamp-1">{opp.title}</h3>
          <p className="text-xs text-muted-foreground mb-3 line-clamp-2 leading-5">{opp.description}</p>
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">{opp.organization.name}</span>
            <span className="text-primary font-medium flex items-center gap-1">
              <Users className="h-3 w-3" />
              {opp._count.applications}
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
