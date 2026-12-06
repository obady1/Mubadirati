// =====================================================================
//  Mubadirati — Site Settings (Phase 4)
//  - getSiteSettings(): cached read of the singleton SiteSettings row.
//    Uses next/cache's unstable_cache with the "site-settings" tag so
//    updates can bust it (revalidateTag). Returns sensible defaults if
//    the row doesn't exist yet.
//  - getMaintenanceMode(): short-TTL cached read used by middleware and
//    other server code paths so maintenance toggles apply within ~15s
//    without adding a DB hit to every request.
//  - DEFAULT_SITE_SETTINGS: the fallback shape returned when no row is
//    present (also the shape Prisma would materialise via column
//    defaults on first create).
// =====================================================================
import { unstable_cache } from "next/cache";
import { db } from "@/lib/db";

export interface SiteSettings {
  id: string;
  siteName: string;
  browserTitle: string;
  description: string;
  faviconUrl: string | null;
  faviconSizes: string | null;
  ogImageUrl: string | null;
  ogImageTitle: string | null;
  socialTwitter: string | null;
  socialFacebook: string | null;
  socialInstagram: string | null;
  socialTelegram: string | null;
  maintenanceMode: boolean;
  maintenanceMsg: string | null;
  updatedAt: Date;
}

export const DEFAULT_SITE_SETTINGS: SiteSettings = {
  id: "default",
  siteName: "مبادرتي",
  browserTitle: "مبادرتي — منصة التطوّع والمبادرات",
  description: "منصة يمنية تحتضن المتطوعين والمبادرات والمؤسسات في مكان واحد.",
  faviconUrl: null,
  faviconSizes: null,
  ogImageUrl: null,
  ogImageTitle: null,
  socialTwitter: null,
  socialFacebook: null,
  socialInstagram: null,
  socialTelegram: null,
  maintenanceMode: false,
  maintenanceMsg: null,
  updatedAt: new Date(0),
};

/**
 * Cached read of the singleton SiteSettings row. Tagged "site-settings"
 * so admin updates can bust it via `revalidateTag("site-settings")`.
 * Revalidate every 60s as a safety net.
 */
export const getSiteSettings = unstable_cache(
  async (): Promise<SiteSettings> => {
    try {
      const row = await db.siteSettings.findUnique({ where: { id: "default" } });
      if (!row) return DEFAULT_SITE_SETTINGS;
      return row;
    } catch {
      // If the DB or table isn't ready yet (fresh deploy, stale seed),
      // never 500 the whole site — fall back to defaults.
      return DEFAULT_SITE_SETTINGS;
    }
  },
  ["site-settings"],
  { tags: ["site-settings"], revalidate: 60 }
);

// ─── Maintenance flag: short-TTL in-memory cache ─────────────────────
// Middleware can't use unstable_cache reliably across runtimes, so we
// keep a tiny module-level cache with a ~15s TTL. This bounds the DB
// load to ~4 queries/minute regardless of traffic, while still letting
// admin toggles propagate within 15 seconds. The fallback is `false`
// (no maintenance) if the row or DB isn't reachable yet.
let maintenanceCache: { value: boolean; ts: number } | null = null;
const MAINTENANCE_TTL_MS = 15_000;

export async function getMaintenanceMode(): Promise<boolean> {
  const now = Date.now();
  if (maintenanceCache && now - maintenanceCache.ts < MAINTENANCE_TTL_MS) {
    return maintenanceCache.value;
  }
  try {
    const row = await db.siteSettings.findUnique({
      where: { id: "default" },
      select: { maintenanceMode: true },
    });
    const value = row?.maintenanceMode ?? false;
    maintenanceCache = { value, ts: now };
    return value;
  } catch {
    // If the DB or table isn't ready yet (e.g. during first deploy before
    // db push), never block the site — treat as not-in-maintenance.
    return false;
  }
}

/**
 * Force a refresh of the in-memory maintenance cache. Called by the
 * admin settings PUT after toggling maintenance so the change is
 * visible immediately without waiting for the TTL.
 */
export function bustMaintenanceCache() {
  maintenanceCache = null;
}
