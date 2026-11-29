import Link from "next/link";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Search, HandHeart, Users, Building2, Sprout, ArrowLeft, Globe, ShieldCheck, Sparkles } from "lucide-react";
import { db } from "@/lib/db";
import { SmartImage } from "@/components/ui/smart-image";

async function getStats() {
  const [opportunities, organizations, initiatives, users] = await Promise.all([
    db.opportunity.count({ where: { status: "OPEN" } }),
    db.organization.count(),
    db.initiative.count({ where: { status: "OPEN" } }),
    db.user.count(),
  ]);
  return { opportunities, organizations, initiatives, users };
}

async function getFeaturedOpportunities() {
  return db.opportunity.findMany({
    where: { status: "OPEN" },
    include: {
      organization: true,
      category: true,
      _count: { select: { applications: true } },
    },
    orderBy: { createdAt: "desc" },
    take: 6,
  });
}

export default async function HomePage() {
  const [stats, featured] = await Promise.all([getStats(), getFeaturedOpportunities()]);

  return (
    <>
      <Navbar />
      <main className="flex-1">
        {/* Hero */}
        <section className="bg-hero-mubadirati text-white">
          <div className="container mx-auto px-4 py-16 md:py-24">
            <div className="max-w-2xl bg-white/95 backdrop-blur rounded-2xl shadow-2xl p-6 md:p-8 text-foreground">
              <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary mb-4">
                <Sparkles className="h-3 w-3" />
                منصة عربية مستقلة بالكامل
              </span>
              <h1 className="text-3xl md:text-5xl font-bold text-foreground mb-3 text-balance">
                مرحباً بك في مبادرتي
              </h1>
              <p className="text-muted-foreground mb-6 leading-7">
                توجد مئات الفرص التطوعية تنتظر من يبادر بها. ابحث في منصتنا عن
                فرص تطوع تُحدث أثراً حقيقياً، أطلق مبادرتك الخاصة، أو سجّل مؤسستك
                لإدارة فرصها التطوعية. مجتمعك ينتظر مبادرتك.
              </p>
              <form action="/search" method="GET" className="space-y-3">
                <div>
                  <label htmlFor="q" className="block text-xs font-medium text-muted-foreground mb-1">
                    الكلمات المفتاحية
                  </label>
                  <Input
                    id="q"
                    name="q"
                    type="text"
                    placeholder="مثال: تعليم، بيئة، إغاثة..."
                    className="h-11"
                  />
                </div>
                <div>
                  <label htmlFor="city" className="block text-xs font-medium text-muted-foreground mb-1">
                    المدينة (اختياري)
                  </label>
                  <Input
                    id="city"
                    name="city"
                    type="text"
                    placeholder="مثال: الرياض، القاهرة، عمّان..."
                    className="h-11"
                  />
                </div>
                <Button type="submit" size="lg" className="w-full h-11">
                  <Search className="h-4 w-4 ml-2" />
                  ابحث عن فرصة
                </Button>
              </form>
            </div>
          </div>
        </section>

        {/* Stats */}
        <section className="border-b bg-background">
          <div className="container mx-auto px-4 py-12">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <StatCard icon={<HandHeart className="h-5 w-5" />} value={stats.opportunities} label="فرصة تطوع مفتوحة" />
              <StatCard icon={<Building2 className="h-5 w-5" />} value={stats.organizations} label="مؤسسة مسجّلة" />
              <StatCard icon={<Sprout className="h-5 w-5" />} value={stats.initiatives} label="مبادرة مجتمعية" />
              <StatCard icon={<Users className="h-5 w-5" />} value={stats.users} label="متطوع ومبادر" />
            </div>
          </div>
        </section>

        {/* About */}
        <section className="py-16 md:py-24 bg-pattern">
          <div className="container mx-auto px-4">
            <div className="grid gap-12 lg:grid-cols-2 items-center">
              <div>
                <span className="text-primary font-semibold text-sm">من نحن</span>
                <h2 className="mt-2 text-3xl md:text-4xl font-bold mb-4">
                  منصة مستقلة لتمكين العمل التطوّعي العربي
                </h2>
                <p className="text-muted-foreground mb-6 leading-7">
                  تجمع مبادرتي فرص التطوع من المؤسسات غير الربحية والمبادرات
                  الفردية في قاعدة بيانات واحدة. يمكن للأفراد البحث عن فرص
                  التطوّع، وللمؤسسات نشر فعالياتها وإدارة التسجيل فيها، كما يمكن
                  للزوار إطلاق مبادراتهم الخاصة؛ كل ذلك من مكان واحد، ومنصة تملكها
                  أنت بالكامل وتتحكم بها.
                </p>
                <div className="grid sm:grid-cols-2 gap-4">
                  <Feature title="مستقلة بالكامل" desc="لا تعتمد على أي موقع خارجي أو خادمات أجنبية." icon={<ShieldCheck className="h-5 w-5" />} />
                  <Feature title="مفتوحة المصدر" desc="كود نظيف وقابل للنشر على أي بنية تحتية تملكها." icon={<Globe className="h-5 w-5" />} />
                </div>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Button asChild>
                    <Link href="/register">انضم كمؤسسة</Link>
                  </Button>
                  <Button asChild variant="outline">
                    <Link href="/initiatives">استكشف المبادرات</Link>
                  </Button>
                </div>
              </div>
              <div className="relative">
                <div className="aspect-[4/3] rounded-2xl overflow-hidden shadow-xl">
                  <img
                    src="/images/hero-volunteers.jpg"
                    alt="متطوعون يعملون معاً"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="absolute -bottom-6 -left-6 hidden md:block bg-background rounded-xl shadow-lg p-4 border">
                  <p className="text-2xl font-bold text-primary">+{stats.opportunities}</p>
                  <p className="text-xs text-muted-foreground">فرصة تنتظر متطوعاً</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Featured opportunities */}
        <section className="py-16 bg-secondary/30">
          <div className="container mx-auto px-4">
            <div className="flex items-end justify-between mb-8">
              <div>
                <span className="text-primary font-semibold text-sm">آخر الفرص</span>
                <h2 className="mt-2 text-2xl md:text-3xl font-bold">فرص تطوّع مميّزة</h2>
              </div>
              <Button asChild variant="ghost">
                <Link href="/search">
                  عرض الكل
                  <ArrowLeft className="h-4 w-4 mr-2" />
                </Link>
              </Button>
            </div>

            {featured.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center text-muted-foreground">
                  لا توجد فرص تطوّع منشورة حالياً. كن أول من ينشر فرصة!
                </CardContent>
              </Card>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {featured.map((opp) => (
                  <OpportunityCard
                    key={opp.id}
                    title={opp.title}
                    description={opp.description}
                    city={opp.city}
                    isVirtual={opp.isVirtual}
                    organizationName={opp.organization.name}
                    category={opp.category?.name}
                    applicants={opp._count.applications}
                    imageUrl={opp.imageUrl}
                    href={`/opportunities/${opp.id}`}
                  />
                ))}
              </div>
            )}
          </div>
        </section>

        {/* Three paths CTA */}
        <section className="py-16 md:py-24">
          <div className="container mx-auto px-4">
            <div className="text-center mb-12">
              <h2 className="text-3xl md:text-4xl font-bold mb-3">كيف تشارك في مبادرتي؟</h2>
              <p className="text-muted-foreground max-w-2xl mx-auto">
                ثلاث طرق لصنع الأثر في مجتمعك — اختر دورك وابدأ اليوم
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              <PathCard
                icon={<HandHeart className="h-7 w-7" />}
                title="متطوّع"
                desc="ابحث عن فرصة تطوّع تناسب مهاراتك ووقتك، وقدّم عليها بنقرة واحدة."
                cta="تصفّح الفرص"
                href="/search"
              />
              <PathCard
                icon={<Building2 className="h-7 w-7" />}
                title="مؤسسة"
                desc="سجّل مؤسستك وانشر فرصك التطوعية وأدر المتقدمين من لوحة تحكم واحدة."
                cta="سجّل مؤسستك"
                href="/register"
              />
              <PathCard
                icon={<Sprout className="h-7 w-7" />}
                title="مبادر"
                desc="لديك فكرة لمبادرة مجتمعية؟ أطلقها واجمع المتطوعين حولها."
                cta="أطلق مبادرتك"
                href="/initiatives/new"
              />
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

function StatCard({ icon, value, label }: { icon: React.ReactNode; value: number; label: string }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border bg-card p-4">
      <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary">
        {icon}
      </div>
      <div>
        <div className="text-2xl font-bold">{value}</div>
        <div className="text-xs text-muted-foreground">{label}</div>
      </div>
    </div>
  );
}

function Feature({ title, desc, icon }: { title: string; desc: string; icon: React.ReactNode }) {
  return (
    <div className="flex gap-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary shrink-0">
        {icon}
      </div>
      <div>
        <h3 className="font-semibold text-sm">{title}</h3>
        <p className="text-xs text-muted-foreground mt-1 leading-5">{desc}</p>
      </div>
    </div>
  );
}

function PathCard({
  icon,
  title,
  desc,
  cta,
  href,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
  cta: string;
  href: string;
}) {
  return (
    <Card className="relative overflow-hidden group">
      <CardHeader>
        <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10 text-primary mb-2 group-hover:scale-110 transition-transform">
          {icon}
        </div>
        <CardTitle className="text-xl">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground mb-4 leading-6">{desc}</p>
        <Button asChild variant="outline" className="w-full">
          <Link href={href}>{cta}</Link>
        </Button>
      </CardContent>
    </Card>
  );
}

function OpportunityCard({
  title,
  description,
  city,
  isVirtual,
  organizationName,
  category,
  applicants,
  imageUrl,
  href,
}: {
  title: string;
  description: string;
  city?: string | null;
  isVirtual: boolean;
  organizationName: string;
  category?: string | null;
  applicants: number;
  imageUrl?: string | null;
  href: string;
}) {
  return (
    <Link href={href} className="block group">
      <Card className="overflow-hidden h-full hover:shadow-lg transition-shadow">
        <div className="aspect-[16/9] bg-secondary overflow-hidden">
          {imageUrl ? (
            <SmartImage src={imageUrl} alt={title} category="opportunity" className="w-full h-full object-cover group-hover:scale-105 transition-transform" />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-primary/5 text-primary/40">
              <HandHeart className="h-10 w-10" />
            </div>
          )}
        </div>
        <CardContent className="p-4">
          <div className="flex items-center gap-2 text-xs text-muted-foreground mb-2">
            {category && <span className="bg-primary/10 text-primary px-2 py-0.5 rounded-full">{category}</span>}
            {isVirtual ? <span>عن بُعد</span> : city ? <span>{city}</span> : null}
          </div>
          <h3 className="font-bold text-base mb-1 line-clamp-1">{title}</h3>
          <p className="text-xs text-muted-foreground mb-3 line-clamp-2 leading-5">{description}</p>
          <div className="flex items-center justify-between text-xs">
            <span className="text-muted-foreground">{organizationName}</span>
            <span className="text-primary font-medium">{applicants} متقدّم</span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
