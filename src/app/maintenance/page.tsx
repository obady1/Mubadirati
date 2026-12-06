// =====================================================================
//  /maintenance — Public maintenance page (Phase 4)
//  Shown to non-admin visitors when maintenanceMode is on. Admins are
//  exempt in middleware so they can still access /admin to turn it off.
// =====================================================================
import { getSiteSettings } from "@/lib/site-settings";
import { Wrench } from "lucide-react";
import Link from "next/link";
import { Logo } from "@/components/logo";

export const dynamic = "force-dynamic";

export default async function MaintenancePage() {
  const settings = await getSiteSettings();
  const message = settings.maintenanceMsg?.trim() ||
    "نقوم حالياً بأعمال صيانة لتحسين خدمتكم. سنعود قريباً بإذن الله.";

  return (
    <main className="min-h-screen flex items-center justify-center bg-secondary/30 px-4">
      <div className="max-w-md w-full rounded-2xl border bg-card p-8 shadow-lg text-center">
        <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10 text-primary">
          <Wrench className="h-8 w-8" />
        </div>
        <h1 className="mb-2 flex items-center justify-center gap-2 text-2xl font-bold">
          <Logo className="h-6 w-6" />
          {settings.siteName}
        </h1>
        <p className="mb-6 text-base text-muted-foreground leading-7">
          {message}
        </p>
        <Link
          href="/"
          className="inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground transition hover:bg-primary/90"
        >
          إعادة المحاولة
        </Link>
      </div>
    </main>
  );
}
