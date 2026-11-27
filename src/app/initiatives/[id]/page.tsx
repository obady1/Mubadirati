import { notFound } from "next/navigation";
import Link from "next/link";
import { db } from "@/lib/db";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { JoinCard } from "@/components/initiatives/join-card";
import {
  Sprout,
  MapPin,
  Users,
  CalendarDays,
  Globe,
  ArrowRight,
  User,
} from "lucide-react";

const fmtDate = (d: Date | null) =>
  d
    ? new Date(d).toLocaleDateString("ar-EG", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : null;

const statusLabel = (s: string) => {
  switch (s) {
    case "OPEN":
      return "مفتوحة";
    case "CLOSED":
      return "مغلقة";
    case "DRAFT":
      return "مسودة";
    default:
      return s;
  }
};

function initials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "؟";
  if (parts.length === 1) return parts[0].slice(0, 2);
  return parts[0][0] + parts[1][0];
}

export default async function InitiativeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const initiative = await db.initiative.findUnique({
    where: { id },
    include: {
      owner: { select: { id: true, name: true, city: true, bio: true, avatarUrl: true } },
      category: true,
      participants: {
        include: { user: { select: { id: true, name: true } } },
        orderBy: { createdAt: "asc" },
      },
    },
  });

  if (!initiative) notFound();

  const participantsCount = initiative.participants.length;
  const startStr = fmtDate(initiative.startDate);
  const endStr = fmtDate(initiative.endDate);

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-secondary/30">
        {/* Hero banner */}
        <section className="bg-hero-mubadirati text-white">
          <div className="container mx-auto px-4 py-12 md:py-16">
            <div className="max-w-3xl">
              <Link
                href="/initiatives"
                className="inline-flex items-center gap-1 text-white/90 hover:text-white text-sm mb-4 transition-colors"
              >
                <ArrowRight className="h-4 w-4" />
                العودة للمبادرات
              </Link>
              <div className="flex flex-wrap items-center gap-2 mb-4">
                {initiative.category && (
                  <Badge variant="secondary">
                    {initiative.category.name}
                  </Badge>
                )}
                <Badge
                  variant="outline"
                  className="bg-white/15 text-white border-white/40"
                >
                  {statusLabel(initiative.status)}
                </Badge>
                {initiative.isVirtual ? (
                  <Badge
                    variant="outline"
                    className="bg-white/15 text-white border-white/40"
                  >
                    <Globe className="h-3 w-3 ml-1" />
                    عن بُعد
                  </Badge>
                ) : initiative.city ? (
                  <Badge
                    variant="outline"
                    className="bg-white/15 text-white border-white/40"
                  >
                    <MapPin className="h-3 w-3 ml-1" />
                    {initiative.city}
                  </Badge>
                ) : null}
              </div>
              <h1 className="text-2xl md:text-4xl font-bold mb-3 text-balance drop-shadow-sm">
                {initiative.title}
              </h1>
              <div className="flex flex-wrap items-center gap-4 text-sm text-white/90">
                <span className="flex items-center gap-2">
                  <User className="h-4 w-4" />
                  أطلقها: {initiative.owner.name}
                </span>
                <span className="flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  {participantsCount} مشارك
                </span>
                {startStr && (
                  <span className="flex items-center gap-2">
                    <CalendarDays className="h-4 w-4" />
                    {startStr}
                  </span>
                )}
              </div>
            </div>
          </div>
        </section>

        <div className="container mx-auto px-4 py-8">
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Main column */}
            <div className="lg:col-span-2 space-y-6">
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">عن المبادرة</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-muted-foreground leading-7 whitespace-pre-wrap">
                    {initiative.description}
                  </p>
                  <div className="mt-5 grid gap-3 sm:grid-cols-2 text-sm">
                    {initiative.isVirtual ? (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Globe className="h-4 w-4" />
                        <span>مبادرة عن بُعد</span>
                      </div>
                    ) : (
                      initiative.city && (
                        <div className="flex items-center gap-2 text-muted-foreground">
                          <MapPin className="h-4 w-4" />
                          <span>{initiative.city}</span>
                        </div>
                      )
                    )}
                    {initiative.location && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <MapPin className="h-4 w-4" />
                        <span>{initiative.location}</span>
                      </div>
                    )}
                    {startStr && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <CalendarDays className="h-4 w-4" />
                        <span>البداية: {startStr}</span>
                      </div>
                    )}
                    {endStr && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <CalendarDays className="h-4 w-4" />
                        <span>النهاية: {endStr}</span>
                      </div>
                    )}
                    {initiative.capacity > 0 && (
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Users className="h-4 w-4" />
                        <span>السعة: {initiative.capacity} متطوع</span>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Participants */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <Users className="h-5 w-5 text-primary" />
                    المشاركون
                    <Badge variant="secondary" className="mr-1">
                      {participantsCount}
                    </Badge>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {participantsCount === 0 ? (
                    <div className="text-center py-10">
                      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
                        <Sprout className="h-6 w-6" />
                      </div>
                      <p className="text-sm text-muted-foreground">
                        لا يوجد مشاركون بعد. كن أول من ينضم إلى هذه المبادرة!
                      </p>
                    </div>
                  ) : (
                    <ul className="grid gap-3 sm:grid-cols-2 max-h-96 overflow-y-auto pl-1">
                      {initiative.participants.map((p) => (
                        <li
                          key={p.id}
                          className="flex items-center gap-3 rounded-lg border p-3 hover:bg-accent transition-colors"
                        >
                          <Avatar className="h-9 w-9">
                            <AvatarFallback className="bg-primary/10 text-primary text-xs">
                              {initials(p.user.name)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <p className="text-sm font-medium truncate">
                              {p.user.name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              منضم منذ{" "}
                              {new Date(p.createdAt).toLocaleDateString(
                                "ar-EG",
                                {
                                  year: "numeric",
                                  month: "short",
                                  day: "numeric",
                                }
                              )}
                            </p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </CardContent>
              </Card>

              {/* Owner card */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">صاحب المبادرة</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-3">
                    <Avatar className="h-12 w-12">
                      {initiative.owner.avatarUrl ? (
                        <AvatarImage
                          src={initiative.owner.avatarUrl}
                          alt={initiative.owner.name}
                        />
                      ) : null}
                      <AvatarFallback className="bg-primary/10 text-primary">
                        {initials(initiative.owner.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <p className="font-semibold text-sm">
                        {initiative.owner.name}
                      </p>
                      {initiative.owner.city && (
                        <p className="text-xs text-muted-foreground flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {initiative.owner.city}
                        </p>
                      )}
                    </div>
                  </div>
                  {initiative.owner.bio && (
                    <p className="text-xs text-muted-foreground mt-3 leading-5">
                      {initiative.owner.bio}
                    </p>
                  )}
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              <JoinCard
                initiativeId={initiative.id}
                status={initiative.status}
                isVirtual={initiative.isVirtual}
                city={initiative.city}
                startDate={initiative.startDate}
                endDate={initiative.endDate}
                capacity={initiative.capacity}
                participantsCount={participantsCount}
              />
            </div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
