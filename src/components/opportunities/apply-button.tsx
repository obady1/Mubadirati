"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { LogIn, Send, CheckCircle2, Loader2 } from "lucide-react";
import Link from "next/link";

export function ApplyButton({
  opportunityId,
  status,
}: {
  opportunityId: string;
  status: string;
}) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [showForm, setShowForm] = useState(false);
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  if (loading) {
    return <Button disabled className="w-full"><Loader2 className="h-4 w-4 ml-2 animate-spin" />جارٍ التحميل...</Button>;
  }

  if (!user) {
    return (
      <div className="space-y-2">
        <Button asChild className="w-full">
          <Link href="/login"><LogIn className="h-4 w-4 ml-2" />سجّل الدخول للتقديم</Link>
        </Button>
        <p className="text-xs text-center text-muted-foreground">
          ليس لديك حساب؟ <Link href="/register" className="text-primary hover:underline">أنشئ حساباً</Link>
        </p>
      </div>
    );
  }

  if (user.role === "ORG_ADMIN") {
    return (
      <p className="text-xs text-center text-muted-foreground py-2">
        حساب المؤسسات لا يقدّم على الفرص. سجّل كمتطوّع للتقديم.
      </p>
    );
  }

  if (status !== "OPEN") {
    return <Button disabled className="w-full">الفرصة غير مفتوحة للتقديم</Button>;
  }

  if (done) {
    return (
      <div className="rounded-md bg-primary/10 text-primary p-3 text-sm flex items-center gap-2">
        <CheckCircle2 className="h-4 w-4" />
        تم استلام تقديمك بنجاح!
      </div>
    );
  }

  if (!showForm) {
    return (
      <Button className="w-full" onClick={() => setShowForm(true)}>
        <Send className="h-4 w-4 ml-2" />
        قدّم على الفرصة
      </Button>
    );
  }

  const submit = async () => {
    setSubmitting(true);
    try {
      const res = await fetch(`/api/opportunities/${opportunityId}/apply`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: message || undefined }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error ?? "تعذّر التقديم");
      } else {
        setDone(true);
        toast.success("تم استلام تقديمك بنجاح");
      }
    } catch {
      toast.error("حدث خطأ غير متوقع");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-3">
      <div>
        <Label htmlFor="message" className="text-xs">رسالة للمؤسسة (اختياري)</Label>
        <Textarea
          id="message"
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="عرّف عن نفسك ولماذا تريد التطوّع لهذه الفرصة..."
          rows={4}
          className="mt-1"
        />
      </div>
      <div className="flex gap-2">
        <Button variant="outline" className="flex-1" onClick={() => setShowForm(false)}>إلغاء</Button>
        <Button className="flex-1" onClick={submit} disabled={submitting}>
          {submitting ? <Loader2 className="h-4 w-4 ml-2 animate-spin" /> : <Send className="h-4 w-4 ml-2" />}
          تأكيد التقديم
        </Button>
      </div>
    </div>
  );
}
