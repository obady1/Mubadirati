// =====================================================================
//  audit-locations.ts
//  Reports any stored `city`/`district` values that are not canonical
//  Yemen governorate/district names (per OCHA COD-AB). READ-ONLY: it
//  never deletes or mutates data. Run after migrations/backfill to see
//  what still needs normalizing.
//
//   bun run scripts/audit-locations.ts
// =====================================================================
import { PrismaClient } from "@prisma/client";
import { findGovernorate, findDistrict, governoratePcodeOf } from "../src/lib/locations";

const db = new PrismaClient();

type Row = { model: string; id: string; city: string | null; district: string | null };

async function collect(): Promise<Row[]> {
  const rows: Row[] = [];
  const [users, orgs, opps, inits] = await Promise.all([
    db.user.findMany({ select: { id: true, city: true, district: true } }),
    db.organization.findMany({ select: { id: true, city: true, district: true } }),
    db.opportunity.findMany({ select: { id: true, city: true, district: true } }),
    db.initiative.findMany({ select: { id: true, city: true, district: true } }),
  ]);
  for (const u of users) rows.push({ model: "User", id: u.id, city: u.city, district: u.district });
  for (const o of orgs) rows.push({ model: "Organization", id: o.id, city: o.city, district: o.district });
  for (const o of opps) rows.push({ model: "Opportunity", id: o.id, city: o.city, district: o.district });
  for (const i of inits) rows.push({ model: "Initiative", id: i.id, city: i.city, district: i.district });
  return rows;
}

async function main() {
  const rows = await collect();
  let clean = 0;
  const issues: string[] = [];
  for (const r of rows) {
    if (!r.city && !r.district) { clean++; continue; }
    const gov = r.city ? findGovernorate(r.city) : null;
    if (r.city && !gov) {
      issues.push(`[${r.model} ${r.id}] city غير معروفة: "${r.city}"`);
      continue;
    }
    if (r.district && gov) {
      const d = findDistrict(gov.pcode, r.district);
      if (!d) {
        issues.push(`[${r.model} ${r.id}] district "${r.district}" لا تنتمي إلى محافظة "${r.city}" (${gov.pcode})`);
      }
    }
  }
  console.log(`تم فحص ${rows.length} سجلاً (${clean} خالٍ من الموقع).`);
  if (issues.length === 0) {
    console.log("✓ لا توجد قيم مواقع غير مطابقة.");
  } else {
    console.log(`\n${issues.length} قيمة تحتاج تطبيع/مراجعة:`);
    for (const s of issues) console.log("  - " + s);
  }
  // Sanity: report governorate pcode coverage for the 22 expected units.
  const usedGovs = new Set<string>();
  for (const r of rows) {
    const pc = governoratePcodeOf(r.city);
    if (pc) usedGovs.add(pc);
  }
  console.log(`\nالمحافظات المُمثَّلة في البيانات: ${usedGovs.size}/22`);
}

main()
  .catch((e) => { console.error(e); process.exit(1); })
  .finally(() => db.$disconnect());
