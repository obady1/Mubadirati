"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/components/providers/auth-provider";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { LayoutDashboard, HandHeart, Building2, Sprout, User, Inbox, FileText, ShieldCheck } from "lucide-react";

const volunteerNav = [
  { href: "/dashboard", label: "نظرة عامة", icon: LayoutDashboard },
  { href: "/dashboard/applications", label: "تقديماتي", icon: Inbox },
  { href: "/initiatives/new", label: "مبادرة جديدة", icon: Sprout },
  { href: "/dashboard/profile", label: "ملفي", icon: User },
  { href: "/dashboard/verification", label: "حسابي", icon: ShieldCheck },
];

const orgNav = [
  { href: "/dashboard", label: "نظرة عامة", icon: LayoutDashboard },
  { href: "/dashboard/opportunities", label: "فرصي", icon: HandHeart },
  { href: "/dashboard/opportunities/new", label: "نشر فرصة", icon: FileText },
  { href: "/dashboard/applications", label: "المتقدّمون", icon: Inbox },
  { href: "/dashboard/organization", label: "ملف المؤسسة", icon: Building2 },
  { href: "/dashboard/profile", label: "بياناتي", icon: User },
  { href: "/dashboard/verification", label: "حسابي", icon: ShieldCheck },
];

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/login?next=/dashboard");
    }
  }, [loading, user, router]);

  if (loading || !user) {
    return (
      <>
        <Navbar />
        <main className="flex-1 flex items-center justify-center py-20">
          <p className="text-muted-foreground">جارٍ التحميل...</p>
        </main>
        <Footer />
      </>
    );
  }

  const nav = user.role === "ORG_ADMIN" ? orgNav : volunteerNav;

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-secondary/30">
        <div className="container mx-auto px-4 py-8">
          <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
            <aside>
              <Card>
                <CardContent className="p-4">
                  <div className="mb-4 pb-4 border-b">
                    <p className="font-semibold">{user.name}</p>
                    <p className="text-xs text-muted-foreground">{user.email}</p>
                    <p className="mt-2 inline-flex items-center gap-1 rounded-full bg-primary/10 text-primary px-2 py-0.5 text-xs">
                      {user.role === "VOLUNTEER" ? "متطوّع" : user.role === "ORG_ADMIN" ? "مؤسسة" : "مدير"}
                    </p>
                  </div>
                  <nav className="space-y-1">
                    {nav.map((item) => {
                      const Icon = item.icon;
                      const active = pathname === item.href;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          className={cn(
                            "flex items-center gap-2 rounded-md px-3 py-2 text-sm transition",
                            active
                              ? "bg-primary text-primary-foreground"
                              : "text-muted-foreground hover:bg-accent"
                          )}
                        >
                          <Icon className="h-4 w-4" />
                          {item.label}
                        </Link>
                      );
                    })}
                  </nav>
                </CardContent>
              </Card>
            </aside>
            <div>{children}</div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
