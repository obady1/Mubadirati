// =====================================================================
//  /api/maintenance-status — Public read-only maintenance flag.
//  Returns { maintenanceMode: boolean }. The flag is cached in-memory
//  for ~15s (see lib/site-settings.getMaintenanceMode) so this endpoint
//  adds effectively zero DB load even under heavy traffic.
//  Useful for client-side health checks and for middleware in
//  deployments where the edge runtime can't read the DB directly.
// =====================================================================
import { NextResponse } from "next/server";
import { getMaintenanceMode } from "@/lib/site-settings";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET() {
  const maintenanceMode = await getMaintenanceMode();
  return NextResponse.json({ maintenanceMode });
}
