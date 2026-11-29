import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { CalendarDays, MapPin, Users, Clock, Building2, Globe, CheckCircle2 } from "lucide-react";
import { ApplyButton } from "@/components/opportunities/apply-button";
import Link from "next/link";
import { SmartImage } from "@/components/ui/smart-image";

export default async function OpportunityDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const opp = await db.opportunity.findUnique({
    where: { id },
    include: {
      organization: true,
      category: true,
      _count: { select: { applications: true } },
    },
  });
  if (!opp) notFound();

  const fmtDate = (d: Date | null) =>
    d ? new Date(d).toLocaleDateString("ar-EG", { year: "numeric", month: "long", day: "numeric" }) : null;

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-secondary/30">
        {/* Header banner */}
        <div className="relative h-48 md:h-64 bg-secondary overflow-hidden">
          {opp.imageUrl ? (
            <SmartImage src={opp.imageUrl} alt={opp.title} category="opportunity" className="w-full h-full object-cover" />
          ) : (
            <div className="w-full h-full bg-gradient-to-l from-primary/30 to-primary/5" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
        </div>

        <div className="container mx-auto px-4 -mt-16 relative">
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Main column */}
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardContent className="p-6">
                  <div className="flex flex-wrap items-center gap-2 mb-3">
                    {opp.category && <Badge variant="secondary">{opp.category.name}</Badge>}
                    <Badge variant={opp.status === "OPEN" ? "default" : "outline"}>
                      {opp.status === "OPEN" ? "مفتوحة" : opp.status === "CLOSED" ? "مغلقة" : opp.status === "DRAFT" ? "مسودة" : "مؤرشفة"}
                    </Badge>
                    {opp.isVirtual && <Badge variant="outline" className="text-primary border-primary/30">عن بُعد</Badge>}
                  </div>
                  <h1 className="text-2xl md:text-3xl font-bold mb-3">{opp.title}</h1>
                  <div className="flex flex-wrap items-center gap-4 text-sm text-muted-foreground">
                    <Link href={`/organizations/${opp.organization.slug}`} className="flex items-center gap-2 hover:text-primary">
                      <Building2 className="h-4 w-4" />
                      {opp.organization.name}
                    </Link>
                    {opp.city && !opp.isVirtual && (
                      <span className="flex items-center gap-2"><MapPin className="h-4 w-4" />{opp.city}</span>
                    )}
                    {opp.startDate && (
                      <span className="flex items-center gap-2"><CalendarDays className="h-4 w-4" />{fmtDate(opp.startDate)}</span>
                    )}
                    <span className="flex items-center gap-2"><Users className="h-4 w-4" />{opp._count.applications} متقدّم</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">تفاصيل الفرصة</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground leading-7 whitespace-pre-wrap">{opp.description}</p>
                </CardContent>
              </Card>

              {opp.skillsNeeded && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">المهارات المطلوبة</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground leading-7">{opp.skillsNeeded}</p>
                  </CardContent>
                </Card>
              )}
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">قدّم على الفرصة</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <ApplyButton opportunityId={opp.id} status={opp.status} />
                  <div className="pt-3 border-t space-y-2 text-sm">
                    <Row icon={<Clock className="h-4 w-4" />} label="الحالة" value={opp.status === "OPEN" ? "مفتوحة للتقديم" : "مغلقة"} />
                    {opp.capacity > 0 && <Row icon={<Users className="h-4 w-4" />} label="السعة" value={`${opp.capacity} متطوع`} />}
                    {opp.startDate && <Row icon={<CalendarDays className="h-4 w-4" />} label="البداية" value={fmtDate(opp.startDate)!} />}
                    {opp.endDate && <Row icon={<CalendarDays className="h-4 w-4" />} label="النهاية" value={fmtDate(opp.endDate)!} />}
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="text-base">المؤسسة المنظّمة</CardTitle>
                </CardHeader>
                <CardContent>
                  <Link href={`/organizations/${opp.organization.slug}`} className="flex items-center gap-3 hover:bg-accent -mx-2 px-2 py-2 rounded-lg transition">
                    <Avatar className="h-10 w-10">
                      <AvatarFallback className="bg-primary/10 text-primary">
                        {opp.organization.name.slice(0, 2)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-semibold text-sm">{opp.organization.name}</p>
                      {opp.organization.city && <p className="text-xs text-muted-foreground">{opp.organization.city}</p>}
                    </div>
                  </Link>
                  {opp.organization.description && (
                    <p className="text-xs text-muted-foreground mt-3 line-clamp-3 leading-5">{opp.organization.description}</p>
                  )}
                  {opp.organization.verified && (
                    <Badge variant="secondary" className="mt-3 text-primary">
                      <CheckCircle2 className="h-3 w-3 ml-1" />
                      مؤسسة موثّقة
                    </Badge>
                  )}
                </CardContent>
              </Card>

              {opp.organization.website && (
                <Card>
                  <CardContent className="p-4">
                    <a href={opp.organization.website} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm text-primary hover:underline">
                      <Globe className="h-4 w-4" />
                      زيارة موقع المؤسسة
                    </a>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}

function Row({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground flex items-center gap-2">{icon}{label}</span>
      <span className="font-medium">{value}</span>
    </div>
  );
}
