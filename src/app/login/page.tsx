"use client";

import { useState, FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/components/providers/auth-provider";
import { Mail, Lock, ArrowLeft, Sparkles, ShieldCheck, Users } from "lucide-react";
import { Logo } from "@/components/logo";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError("الرجاء إدخال البريد الإلكتروني وكلمة المرور.");
      return;
    }

    setLoading(true);
    const result = await login(email.trim(), password);
    setLoading(false);

    if (!result.ok) {
      setError(result.error ?? "تعذّر تسجيل الدخول. تحقّق من بياناتك.");
      return;
    }

    router.push("/dashboard");
  }

  return (
    <>
      <Navbar />
      <main className="flex-1 bg-secondary/30">
        <section className="min-h-[calc(100vh-4rem)]">
          <div className="container mx-auto px-4 py-8 md:py-12">
            <div className="mx-auto max-w-md md:max-w-5xl">
              {/* Mobile header */}
              <div className="mb-6 text-center md:hidden">
                <Logo className="h-12 w-12 mx-auto mb-3" />
                <h1 className="text-xl font-bold">تسجيل الدخول</h1>
                <p className="text-sm text-muted-foreground mt-1">
                  أدخل بياناتك للوصول إلى لوحتك
                </p>
              </div>

              <div className="grid gap-6 md:grid-cols-2 md:gap-8 md:items-stretch">
                {/* Form */}
                <Card className="shadow-sm">
                  <CardHeader className="hidden md:block">
                    <CardTitle className="text-2xl">تسجيل الدخول</CardTitle>
                    <CardDescription>
                      أدخل بياناتك للوصول إلى لوحتك ومتابعة مبادراتك وفرصك التطوعية.
                    </CardDescription>
                  </CardHeader>
                  <form onSubmit={handleSubmit}>
                    <CardContent className="space-y-5">
                      {error && (
                        <div
                          role="alert"
                          className="rounded-lg border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
                        >
                          {error}
                        </div>
                      )}

                      <div className="space-y-2">
                        <Label htmlFor="email">البريد الإلكتروني</Label>
                        <div className="relative">
                          <Mail className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                          <Input
                            id="email"
                            type="email"
                            autoComplete="email"
                            placeholder="you@email.com"
                            className="pr-10"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            disabled={loading}
                            dir="ltr"
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label htmlFor="password">كلمة المرور</Label>
                          <Link
                            href="/contact-us"
                            className="text-xs text-primary hover:underline"
                          >
                            نسيت كلمة المرور؟
                          </Link>
                        </div>
                        <div className="relative">
                          <Lock className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground pointer-events-none" />
                          <Input
                            id="password"
                            type="password"
                            autoComplete="current-password"
                            placeholder="••••••••"
                            className="pr-10"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            disabled={loading}
                            dir="ltr"
                          />
                        </div>
                      </div>
                    </CardContent>

                    <div className="flex flex-col gap-4 px-6 pb-6">
                      <Button
                        type="submit"
                        className="w-full"
                        size="lg"
                        disabled={loading}
                      >
                        {loading ? "جارٍ الدخول..." : "تسجيل الدخول"}
                      </Button>
                      <p className="text-center text-sm text-muted-foreground">
                        ليس لديك حساب؟{" "}
                        <Link
                          href="/register"
                          className="text-primary font-medium hover:underline"
                        >
                          أنشئ حساباً جديداً
                        </Link>
                      </p>
                    </div>
                  </form>
                </Card>

                {/* Welcome panel — desktop only */}
                <div className="hidden md:flex">
                  <div className="bg-hero-mubadirati relative h-full min-h-[400px] w-full rounded-2xl overflow-hidden shadow-sm flex flex-col justify-between p-8 md:p-10 text-white">
                    <div className="absolute inset-0 bg-gradient-to-tl from-black/30 via-transparent to-transparent" />
                    <div className="relative">
                      <div className="flex items-center gap-2 mb-6">
                        <Logo variant="white" className="h-11 w-11" />
                        <div className="flex flex-col leading-tight">
                          <span className="text-xl font-bold">مبادرتي</span>
                          <span className="text-xs text-white/80">منصة التطوّع والمبادرات</span>
                        </div>
                      </div>

                      <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-xs font-medium ring-1 ring-white/25 backdrop-blur">
                        <Sparkles className="h-3 w-3" />
                        منصة عربية للتطوّع والمبادرات
                      </span>

                      <h2 className="mt-5 text-3xl md:text-4xl font-bold leading-snug text-balance">
                        مرحباً بعودتك إلى رحلة الأثر
                      </h2>
                      <p className="mt-3 text-white/90 leading-7 max-w-md">
                        تابع تقدّمك في الفرص التطوعية، وأدر مبادراتك، وتواصل مع
                        المؤسسات والمتطوعين — كل ذلك من لوحة تحكم واحدة.
                      </p>
                    </div>

                    <div className="relative mt-8 grid grid-cols-3 gap-4">
                      <div className="rounded-xl bg-white/10 p-3 ring-1 ring-white/20 backdrop-blur">
                        <Users className="h-5 w-5 mb-1" />
                        <p className="text-xs text-white/90">مجتمع متطوعين نشط</p>
                      </div>
                      <div className="rounded-xl bg-white/10 p-3 ring-1 ring-white/20 backdrop-blur">
                        <ShieldCheck className="h-5 w-5 mb-1" />
                        <p className="text-xs text-white/90">بياناتك آمنة ومحمية</p>
                      </div>
                      <div className="rounded-xl bg-white/10 p-3 ring-1 ring-white/20 backdrop-blur">
                        <Logo variant="white" className="h-5 w-5 mb-1" />
                        <p className="text-xs text-white/90">أثر مستدام في مجتمعك</p>
                      </div>
                    </div>

                    <Link
                      href="/"
                      className="relative mt-6 inline-flex items-center gap-2 text-sm text-white/90 hover:text-white"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      العودة إلى الصفحة الرئيسية
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
