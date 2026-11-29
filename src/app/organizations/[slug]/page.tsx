import { notFound } from "next/navigation";
import { db } from "@/lib/db";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Building2, MapPin, Globe, Mail, Phone, HandHeart, CheckCircle2, ArrowLeft } from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { SmartImage } from "@/components/ui/smart-image";

export default async function OrganizationPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const org = await db.organization.findUnique({
    where: { slug },
    include: {
      owner: { select: { name: true } },
      opportunities: {
        where: { status: "OPEN" },
        include: { category: true, _count: { select: { applications: true } } },
        orderBy: { createdAt: "desc" },
      },
      _count: { select: { opportunities: true } },
    },
  });
  if (!org) notFound();

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-secondary/30">
        <div className="bg-hero-mubadirati text-white">
          <div className="container mx-auto px-4 py-12">
            <div className="flex items-center gap-4">
              <Avatar className="h-20 w-20 border-4 border-white/20">
                <AvatarFallback className="bg-primary text-primary-foreground text-2xl font-bold">
                  {org.name.slice(0, 2)}
                </AvatarFallback>
              </Avatar>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h1 className="text-2xl md:text-3xl font-bold">{org.name}</h1>
                  {org.verified && (
                    <Badge className="bg-white/20 text-white hover:bg-white/20">
                      <CheckCircle2 className="h-3 w-3 ml-1" /> موثّقة
                    </Badge>
                  )}
                </div>
                {org.city && <p className="text-white/80 text-sm flex items-center gap-1"><MapPin className="h-4 w-4" />{org.city}</p>}
              </div>
            </div>
          </div>
        </div>

        <div className="container mx-auto px-4 py-8">
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="lg:col-span-2 space-y-6">
              {org.description && (
                <Card>
                  <CardHeader>
                    <CardTitle className="text-base">عن المؤسسة</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm text-muted-foreground leading-7 whitespace-pre-wrap">{org.description}</p>
                  </CardContent>
                </Card>
              )}

              <div>
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-xl font-bold flex items-center gap-2">
                    <HandHeart className="h-5 w-5" />
                    فرص التطوّع ({org.opportunities.length})
                  </h2>
                </div>

                {org.opportunities.length === 0 ? (
                  <Card>
                    <CardContent className="py-12 text-center text-muted-foreground">
                      لا توجد فرص مفتوحة حالياً.
                    </CardContent>
                  </Card>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2">
                    {org.opportunities.map((opp) => (
                      <Link key={opp.id} href={`/opportunities/${opp.id}`}>
                        <Card className="overflow-hidden h-full hover:shadow-lg transition-shadow">
                          <div className="aspect-[16/9] bg-secondary overflow-hidden">
                            {opp.imageUrl ? (
                              <SmartImage src={opp.imageUrl} alt={opp.title} category="opportunity" className="w-full h-full object-cover" />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center bg-primary/5 text-primary/40">
                                <HandHeart className="h-10 w-10" />
                              </div>
                            )}
                          </div>
                          <CardContent className="p-4">
                            <div className="flex items-center gap-2 mb-2">
                              {opp.category && <Badge variant="secondary">{opp.category.name}</Badge>}
                              {opp.isVirtual && <Badge variant="outline">عن بُعد</Badge>}
                            </div>
                            <h3 className="font-bold text-sm mb-1 line-clamp-1">{opp.title}</h3>
                            <p className="text-xs text-muted-foreground">{opp._count.applications} متقدّم</p>
                          </CardContent>
                        </Card>
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <aside className="space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">معلومات التواصل</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  {org.email && (
                    <a href={`mailto:${org.email}`} className="flex items-center gap-2 text-muted-foreground hover:text-primary">
                      <Mail className="h-4 w-4" /> <span dir="ltr">{org.email}</span>
                    </a>
                  )}
                  {org.phone && (
                    <p className="flex items-center gap-2 text-muted-foreground">
                      <Phone className="h-4 w-4" /> <span dir="ltr">{org.phone}</span>
                    </p>
                  )}
                  {org.website && (
                    <a href={org.website} target="_blank" rel="noreferrer" className="flex items-center gap-2 text-primary hover:underline">
                      <Globe className="h-4 w-4" /> زيارة الموقع
                    </a>
                  )}
                  {org.address && (
                    <p className="flex items-start gap-2 text-muted-foreground">
                      <MapPin className="h-4 w-4 mt-0.5" /> {org.address}
                    </p>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-4 space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">إجمالي الفرص</span>
                    <span className="font-semibold">{org._count.opportunities}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">الفرص المفتوحة</span>
                    <span className="font-semibold">{org.opportunities.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">المدير</span>
                    <span className="font-semibold">{org.owner.name}</span>
                  </div>
                </CardContent>
              </Card>

              <Button asChild variant="outline" className="w-full">
                <Link href="/search">
                  <ArrowLeft className="h-4 w-4 ml-2" />
                  العودة للبحث
                </Link>
              </Button>
            </aside>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
