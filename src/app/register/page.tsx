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
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import { useAuth } from "@/components/providers/auth-provider";
import { Heart, Mail, Lock, User, Phone, MapPin, Building2, ArrowLeft } from "lucide-react";

type Role = "VOLUNTEER" | "ORG_ADMIN";

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useAuth();

  const [role, setRole] = useState<Role>("VOLUNTEER");

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [organizationName, setOrganizationName] = useState("");
  const [organizationCity, setOrganizationCity] = useState("");

  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    if (!name.trim()) return setError("الرجاء إدخال الاسم الكامل.");
    if (!email.trim()) return setError("الرجاء إدخال البريد الإلكتروني.");
    if (password.length < 6)
      return setError("يجب أن تكون كلمة المرور 6 أحرف على الأقل.");

    if (role === "ORG_ADMIN") {
      if (!organizationName.trim())
        return setError("الرجاء إدخال اسم المؤسسة.");
      if (!organizationCity.trim())
        return setError("الرجاء إدخال مدينة المؤسسة.");
    }

    setLoading(true);
    const result = await register({
      name: name.trim(),
      email: email.trim(),
      password,
      phone: phone.trim() || undefined,
      city: city.trim() || undefined,
      role,
      organizationName:
        role === "ORG_ADMIN" ? organizationName.trim() : undefined,
      organizationCity:
        role === "ORG_ADMIN" ? organizationCity.trim() : undefined,
    });
    setLoading(false);

    if (!result.ok) {
      setError(result.error ?? "تعذّر إنشاء الحساب. حاول مرة أخرى.");
      return;
    }

    router.push("/dashboard");
  }

  return (
    <>
      <Navbar />
      <main className="flex-1">
        <section className="bg-pattern">
          <div className="container mx-auto px-4 py-12 md:py-16">
            <div className="max-w-2xl mx-auto text-center mb-8">
              <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary mb-3">
                <Heart className="h-3 w-3" fill="currentColor" />
                انضم إلى مجتمع مبادرتي
              </span>
              <h1 className="text-3xl md:text-4xl font-bold mb-2 text-balance">
                انضم إلى مبادرتي
              </h1>
              <p className="text-muted-foreground">
                اختر دورك وابدأ رحلتك في صناعة الأثر
              </p>
            </div>

            <Card className="max-w-2xl mx-auto shadow-sm">
              <CardHeader>
                <CardTitle className="text-xl">إنشاء حساب جديد</CardTitle>
                <CardDescription>
                  اختر نوع الحساب الذي يناسبك، ثم أكمل البيانات للمتابعة.
                </CardDescription>
              </CardHeader>

              <CardContent>
                <Tabs
                  value={role}
                  onValueChange={(v) => setRole(v as Role)}
                  className="w-full"
                >
                  <TabsList className="grid w-full grid-cols-2 h-auto">
                    <TabsTrigger value="VOLUNTEER" className="py-2">
                      <User className="h-4 w-4 ml-1" />
                      متطوّع
                    </TabsTrigger>
                    <TabsTrigger value="ORG_ADMIN" className="py-2">
                      <Building2 className="h-4 w-4 ml-1" />
                      مؤسسة
                    </TabsTrigger>
                  </TabsList>

                  <TabsContent value="VOLUNTEER" className="mt-4">
                    <p className="text-sm text-muted-foreground mb-4 leading-6">
                      سجّل كمتطوّع للبحث عن فرص التطوّع والتقديم عليها، ولإطلاق
                      مبادراتك الخاصة.
                    </p>
                  </TabsContent>
                  <TabsContent value="ORG_ADMIN" className="mt-4">
                    <p className="text-sm text-muted-foreground mb-4 leading-6">
                      سجّل كمؤسسة لنشر فرصك التطوعية وإدارة المتقدمين من لوحة
                      تحكم مخصصة.
                    </p>
                  </TabsContent>
                </Tabs>

                <form onSubmit={handleSubmit} className="space-y-4 mt-2">
                  {error && (
                    <div
                      role="alert"
                      className="rounded-md border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive"
                    >
                      {error}
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="name">الاسم الكامل</Label>
                    <div className="relative">
                      <User className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="name"
                        type="text"
                        placeholder="مثال: سارة أحمد"
                        className="pr-9"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        disabled={loading}
                      />
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="email">البريد الإلكتروني</Label>
                      <div className="relative">
                        <Mail className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="email"
                          type="email"
                          autoComplete="email"
                          placeholder="you@example.com"
                          className="pr-9"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          disabled={loading}
                          dir="ltr"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="password">كلمة المرور</Label>
                      <div className="relative">
                        <Lock className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="password"
                          type="password"
                          autoComplete="new-password"
                          placeholder="6 أحرف على الأقل"
                          className="pr-9"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          disabled={loading}
                          dir="ltr"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid gap-4 sm:grid-cols-2">
                    <div className="space-y-2">
                      <Label htmlFor="phone">رقم الهاتف (اختياري)</Label>
                      <div className="relative">
                        <Phone className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="phone"
                          type="tel"
                          placeholder="+966 5x xxx xxxx"
                          className="pr-9"
                          value={phone}
                          onChange={(e) => setPhone(e.target.value)}
                          disabled={loading}
                          dir="ltr"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="city">المدينة (اختياري)</Label>
                      <div className="relative">
                        <MapPin className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                          id="city"
                          type="text"
                          placeholder="مثال: الرياض"
                          className="pr-9"
                          value={city}
                          onChange={(e) => setCity(e.target.value)}
                          disabled={loading}
                        />
                      </div>
                    </div>
                  </div>

                  {role === "ORG_ADMIN" && (
                    <div className="space-y-4 rounded-lg border bg-secondary/30 p-4">
                      <div className="flex items-center gap-2 text-sm font-medium text-foreground">
                        <Building2 className="h-4 w-4 text-primary" />
                        بيانات المؤسسة
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="organizationName">اسم المؤسسة</Label>
                        <div className="relative">
                          <Building2 className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input
                            id="organizationName"
                            type="text"
                            placeholder="مثال: جمعية الإحسان الخيرية"
                            className="pr-9"
                            value={organizationName}
                            onChange={(e) => setOrganizationName(e.target.value)}
                            disabled={loading}
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="organizationCity">مدينة المؤسسة</Label>
                        <div className="relative">
                          <MapPin className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input
                            id="organizationCity"
                            type="text"
                            placeholder="مثال: جدة"
                            className="pr-9"
                            value={organizationCity}
                            onChange={(e) => setOrganizationCity(e.target.value)}
                            disabled={loading}
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  <CardFooter className="flex flex-col gap-4 px-0 pt-2">
                    <Button
                      type="submit"
                      className="w-full"
                      size="lg"
                      disabled={loading}
                    >
                      {loading ? "جارٍ إنشاء الحساب..." : "إنشاء الحساب"}
                    </Button>
                    <p className="text-center text-sm text-muted-foreground">
                      لديك حساب بالفعل؟{" "}
                      <Link
                        href="/login"
                        className="text-primary font-medium hover:underline"
                      >
                        سجّل الدخول
                      </Link>
                    </p>
                    <p className="text-center text-xs text-muted-foreground leading-5">
                      بإنشائك حساباً فإنك توافق على{" "}
                      <Link href="/terms" className="text-primary hover:underline">
                        الشروط والأحكام
                      </Link>{" "}
                      وسياسة الخصوصية الخاصة بمنصة مبادرتي.
                    </p>
                  </CardFooter>
                </form>
              </CardContent>
            </Card>

            <div className="max-w-2xl mx-auto mt-6 text-center">
              <Link
                href="/"
                className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-primary"
              >
                <ArrowLeft className="h-4 w-4" />
                العودة إلى الصفحة الرئيسية
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
