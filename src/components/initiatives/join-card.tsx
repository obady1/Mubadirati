"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/providers/auth-provider";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { toast } from "sonner";
import {
  LogIn,
  Loader2,
  UserCheck,
  Users,
  CalendarDays,
  MapPin,
  Globe,
} from "lucide-react";

interface JoinCardProps {
  initiativeId: string;
  status: string;
  isVirtual: boolean;
  city: string | null;
  startDate: string | Date | null;
  endDate: string | Date | null;
  capacity: number;
  participantsCount: number;
}

function Row({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-center justify-between">
      <span className="text-muted-foreground flex items-center gap-2">
        {icon}
        {label}
      </span>
      <span className="font-medium text-sm">{value}</span>
    </div>
  );
}

const fmtDate = (d: string | Date | null) => {
  if (!d) return null;
  try {
    return new Date(d).toLocaleDateString("ar-EG", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  } catch {
    return null;
  }
};

export function JoinCard({
  initiativeId,
  status,
  isVirtual,
  city,
  startDate,
  endDate,
  capacity,
  participantsCount,
}: JoinCardProps) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const startStr = fmtDate(startDate);
  const endStr = fmtDate(endDate);

  const handleJoin = async () => {
    if (!user) {
      toast.info("سجّل الدخول أولاً للانضمام إلى المبادرة");
      router.push("/login");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch(`/api/initiatives/${initiativeId}/join`, {
        method: "POST",
      });
      if (res.status === 409) {
        toast.info("أنت منضم بالفعل إلى هذه المبادرة");
        setDone(true);
      } else if (res.status === 401) {
        toast.error("يجب تسجيل الدخول أولاً");
        router.push("/login");
      } else if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        toast.error(data.error ?? "تعذّر الانضمام إلى المبادرة");
      } else {
        toast.success("تم انضمامك إلى المبادرة بنجاح!");
        setDone(true);
      }
    } catch {
      toast.error("حدث خطأ غير متوقع");
    } finally {
      setSubmitting(false);
    }
  };

  const renderActionButton = () => {
    if (loading) {
      return (
        <Button disabled className="w-full">
          <Loader2 className="h-4 w-4 ml-2 animate-spin" />
          جارٍ التحميل...
        </Button>
      );
    }

    if (!user) {
      return (
        <div className="space-y-2">
          <Button asChild className="w-full">
            <Link href="/login">
              <LogIn className="h-4 w-4 ml-2" />
              سجّل الدخول للانضمام
            </Link>
          </Button>
          <p className="text-xs text-center text-muted-foreground">
            ليس لديك حساب؟{" "}
            <Link href="/register" className="text-primary hover:underline">
              أنشئ حساباً
            </Link>
          </p>
        </div>
      );
    }

    if (status !== "OPEN") {
      return (
        <Button disabled className="w-full">
          المبادرة غير مفتوحة للانضمام
        </Button>
      );
    }

    if (done) {
      return (
        <div className="rounded-md bg-primary/10 text-primary p-3 text-sm flex items-center gap-2 justify-center">
          <UserCheck className="h-4 w-4" />
          أنت منضم إلى هذه المبادرة
        </div>
      );
    }

    return (
      <Button className="w-full" onClick={handleJoin} disabled={submitting}>
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 ml-2 animate-spin" />
            جارٍ الانضمام...
          </>
        ) : (
          <>
            <Users className="h-4 w-4 ml-2" />
            انضم للمبادرة
          </>
        )}
      </Button>
    );
  };

  return (
    <Card className="sticky top-20">
      <CardHeader>
        <CardTitle className="text-base">انضم إلى المبادرة</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {renderActionButton()}

        <Separator />

        <div className="space-y-3 text-sm">
          <Row
            icon={<Users className="h-4 w-4" />}
            label="المشاركون"
            value={`${participantsCount} متطوع`}
          />
          {capacity > 0 && (
            <Row
              icon={<UserCheck className="h-4 w-4" />}
              label="السعة"
              value={`${capacity} متطوع`}
            />
          )}
          {isVirtual ? (
            <Row
              icon={<Globe className="h-4 w-4" />}
              label="النوع"
              value="عن بُعد"
            />
          ) : city ? (
            <Row
              icon={<MapPin className="h-4 w-4" />}
              label="المدينة"
              value={city}
            />
          ) : null}
          {startStr && (
            <Row
              icon={<CalendarDays className="h-4 w-4" />}
              label="البداية"
              value={startStr}
            />
          )}
          {endStr && (
            <Row
              icon={<CalendarDays className="h-4 w-4" />}
              label="النهاية"
              value={endStr}
            />
          )}
        </div>
      </CardContent>
    </Card>
  );
}
