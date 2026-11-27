"use client";

import { useState, FormEvent } from "react";
import { toast } from "sonner";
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
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Mail, Clock, MessageCircle, User, Send, MapPin } from "lucide-react";

export default function ContactUsPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();

    if (!name.trim()) return toast.error("الرجاء إدخال الاسم.");
    if (!email.trim()) return toast.error("الرجاء إدخال البريد الإلكتروني.");
    if (!subject.trim()) return toast.error("الرجاء إدخال موضوع الرسالة.");
    if (message.trim().length < 5)
      return toast.error("الرجاء كتابة رسالة لا تقل عن 5 أحرف.");

    setLoading(true);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          subject: subject.trim(),
          message: message.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        toast.error(data.error ?? "تعذّر إرسال الرسالة. حاول مرة أخرى.");
        return;
      }

      toast.success("تم إرسال رسالتك بنجاح! سنرد عليك خلال 48 ساعة.");
      setName("");
      setEmail("");
      setSubject("");
      setMessage("");
    } catch {
      toast.error("حدث خطأ غير متوقع. تحقّق من اتصالك بالإنترنت وحاول مجدداً.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <Navbar />
      <main className="flex-1">
        {/* Header */}
        <section className="border-b bg-secondary/30">
          <div className="container mx-auto px-4 py-12 md:py-16 text-center">
            <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary mb-3">
              <MessageCircle className="h-3 w-3" />
              نحن هنا لمساعدتك
            </span>
            <h1 className="text-3xl md:text-4xl font-bold mb-3">تواصل معنا</h1>
            <p className="text-muted-foreground max-w-2xl mx-auto leading-7">
              لديك سؤال أو اقتراح أو ملاحظة؟ أرسل لنا رسالتك عبر النموذج أدناه
              وسيتواصل معك فريق مبادرتي في أقرب وقت ممكن.
            </p>
          </div>
        </section>

        {/* Content */}
        <section className="py-12 md:py-16">
          <div className="container mx-auto px-4">
            <div className="grid gap-8 lg:grid-cols-3 max-w-5xl mx-auto items-start">
              {/* Form */}
              <div className="lg:col-span-2">
                <Card className="shadow-sm">
                  <CardHeader>
                    <CardTitle className="text-xl">أرسل لنا رسالة</CardTitle>
                    <CardDescription>
                      املأ الحقول التالية وسنرد عليك عبر بريدك الإلكتروني.
                    </CardDescription>
                  </CardHeader>
                  <form onSubmit={handleSubmit}>
                    <CardContent className="space-y-4">
                      <div className="grid gap-4 sm:grid-cols-2">
                        <div className="space-y-2">
                          <Label htmlFor="name">الاسم</Label>
                          <div className="relative">
                            <User className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                              id="name"
                              type="text"
                              placeholder="اسمك الكامل"
                              className="pr-9"
                              value={name}
                              onChange={(e) => setName(e.target.value)}
                              disabled={loading}
                            />
                          </div>
                        </div>

                        <div className="space-y-2">
                          <Label htmlFor="email">البريد الإلكتروني</Label>
                          <div className="relative">
                            <Mail className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                              id="email"
                              type="email"
                              placeholder="you@example.com"
                              className="pr-9"
                              value={email}
                              onChange={(e) => setEmail(e.target.value)}
                              disabled={loading}
                              dir="ltr"
                            />
                          </div>
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="subject">الموضوع</Label>
                        <Input
                          id="subject"
                          type="text"
                          placeholder="موضوع رسالتك"
                          value={subject}
                          onChange={(e) => setSubject(e.target.value)}
                          disabled={loading}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="message">الرسالة</Label>
                        <Textarea
                          id="message"
                          placeholder="اكتب تفاصيل رسالتك هنا..."
                          className="min-h-32"
                          value={message}
                          onChange={(e) => setMessage(e.target.value)}
                          disabled={loading}
                        />
                      </div>
                    </CardContent>

                    <CardFooter className="flex flex-col gap-3 sm:flex-row sm:justify-between">
                      <p className="text-xs text-muted-foreground">
                        بحقولك على بيانات صحيحة نضمن لك ردّاً أسرع.
                      </p>
                      <Button
                        type="submit"
                        size="lg"
                        disabled={loading}
                        className="w-full sm:w-auto"
                      >
                        <Send className="h-4 w-4 ml-1" />
                        {loading ? "جارٍ الإرسال..." : "إرسال الرسالة"}
                      </Button>
                    </CardFooter>
                  </form>
                </Card>
              </div>

              {/* Contact info */}
              <div className="space-y-4">
                <Card className="shadow-sm">
                  <CardHeader>
                    <CardTitle className="text-lg">معلومات التواصل</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary shrink-0">
                        <Mail className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">البريد الإلكتروني</p>
                        <a
                          href="mailto:info@mubadirati.org"
                          className="text-sm text-muted-foreground hover:text-primary"
                          dir="ltr"
                        >
                          info@mubadirati.org
                        </a>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary shrink-0">
                        <Clock className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">وقت الاستجابة</p>
                        <p className="text-sm text-muted-foreground">
                          نرد على الرسائل خلال 48 ساعة عمل
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary shrink-0">
                        <MapPin className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-medium">الموقع</p>
                        <p className="text-sm text-muted-foreground">
                          منصة رقمية مستقلة بالكامل
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-primary/5 border-primary/20 shadow-sm">
                  <CardContent className="pt-6">
                    <div className="flex gap-3">
                      <MessageCircle className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium mb-1">
                          نصيحة سريعة
                        </p>
                        <p className="text-xs text-muted-foreground leading-5">
                          للحصول على رد أسرع، اذكر في موضوع الرسالة نوع
                          الاستفسار (تقني، حساب، فرصة تطوع...). للقضايا العاجلة
                          استخدم عنواناً واضحاً يبدأ بكلمة &quot;عاجل&quot;.
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
