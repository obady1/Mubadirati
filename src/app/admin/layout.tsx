"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/components/providers/auth-provider";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import {
  ShieldCheck, Users, HandHeart, Building2, Inbox,
  LayoutDashboard, BadgeCheck, Bell, Settings, Image as ImageIcon,
  Sprout, Tags,
} from "lucide-react";

// Nav items visible to all admin roles.
const adminNavBase = [
  { href: "/admin", label: "نظرة عامة", icon: LayoutDashboard },
  { href: "/admin/verifications", label: "التوثيق", icon: BadgeCheck },
  { href: "/admin/notifications", label: "الإشعارات", icon: Bell },
  { href: "/admin/users", label: "المستخدمون", icon: Users },
  { href: "/admin/opportunities", label: "الفرص", icon: HandHeart },
  { href: "/admin/initiatives", label: "المبادرات", icon: Sprout },
  { href: "/admin/categories", label: "التصنيفات", icon: Tags },
  { href: "/admin/organizations", label: "المؤسسات", icon: Building2 },
  { href: "/admin/messages", label: "الرسائل", icon: Inbox },
];

// Nav items visible to SUPER_ADMIN only.
const adminNavSuper = [
  { href: "/admin/settings", label: "إعدادات الموقع", icon: Settings },
  { href: "/admin/banners", label: "البنرات", icon: ImageIcon },
  { href: "/admin/audit-log", label: "سجل النشاط", icon: ShieldCheck },
];

function isAdminRole(role: string | undefined): boolean {
  return role === "ADMIN" || role === "SUPER_ADMIN";
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && (!user || !isAdminRole(user.role))) {
      router.replace("/login?next=/admin");
    }
  }, [loading, user, router]);

  if (loading || !user || !isAdminRole(user.role)) {
    return (
      <>
        <Navbar />
        <main className="flex-1 flex items-center justify-center py-20">
          <p className="text-muted-foreground">جارٍ التحقق من صلاحياتك...</p>
        </main>
        <Footer />
      </>
    );
  }

  const isSuper = user.role === "SUPER_ADMIN";
  const navItems = isSuper ? [...adminNavBase, ...adminNavSuper] : adminNavBase;

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-secondary/30">
        <div className="container mx-auto px-4 py-6">
          <div className="mb-6 flex items-center justify-between">
            <div className="flex items-center gap-2 text-primary">
              <ShieldCheck className="h-6 w-6" />
              <h1 className="text-xl font-bold">لوحة الإدارة</h1>
              {isSuper && (
                <span className="rounded-full bg-primary/10 px-2 py-0.5 text-xs font-medium text-primary">
                  مدير عام
                </span>
              )}
            </div>
          </div>
          <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
            <aside>
              <Card>
                <CardContent className="p-3">
                  <nav className="space-y-1">
                    {navItems.map((item) => {
                      const Icon = item.icon;
                      const active = pathname === item.href ||
                        (item.href !== "/admin" && pathname.startsWith(item.href));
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
            <div className="min-w-0">{children}</div>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
