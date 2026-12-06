// =====================================================================
//  Fix existing DB data: replace foreign cities/phones with Yemeni ones.
//  This is a one-time data fix, not a schema migration.
// =====================================================================
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

// Map foreign cities → Yemeni governorates (best-fit by original intent).
const CITY_MAP: Record<string, string> = {
  "الرياض": "صنعاء",
  "جدة": "عدن",
  "جده": "عدن",
  "دبي": "حضرموت",
  "عمّان": "تعز",
  "عمان": "تعز",
  "Cairo": "تعز",
  "القاهرة": "تعز",
  "بيروت": "إب",
};

// Normalize any non-Yemeni phone to a Yemeni +967 number.
function fixPhone(phone: string | null): string | null {
  if (!phone) return phone;
  // Already Yemeni? Keep it.
  if (phone.startsWith("+967")) return phone;
  // Strip non-digits.
  const digits = phone.replace(/\D/g, "");
  // Saudi/UAE/Jordan/etc → replace with a Yemeni number.
  if (digits.startsWith("966") || digits.startsWith("971") || digits.startsWith("962") || digits.startsWith("20") || digits.startsWith("961")) {
    // Use +967 + last 7 digits as a deterministic local number.
    const tail = digits.slice(-7);
    return "+9677" + tail;
  }
  // If it starts with 967 already (without +), normalize.
  if (digits.startsWith("967")) return "+" + digits;
  // Otherwise leave it.
  return phone;
}

async function main() {
  console.log("🔧 Fixing foreign cities and phones...");

  // Fix users
  const users = await db.user.findMany();
  let fixed = 0;
  for (const u of users) {
    const newCity = u.city ? (CITY_MAP[u.city] ?? u.city) : u.city;
    const newPhone = fixPhone(u.phone);
    if (newCity !== u.city || newPhone !== u.phone) {
      await db.user.update({
        where: { id: u.id },
        data: { city: newCity, phone: newPhone },
      });
      console.log(`  ✓ User ${u.email}: city ${u.city}→${newCity}, phone ${u.phone}→${newPhone}`);
      fixed++;
    }
  }

  // Fix organizations
  const orgs = await db.organization.findMany();
  for (const o of orgs) {
    const newCity = o.city ? (CITY_MAP[o.city] ?? o.city) : o.city;
    const newPhone = fixPhone(o.phone);
    if (newCity !== o.city || newPhone !== o.phone) {
      await db.organization.update({
        where: { id: o.id },
        data: { city: newCity, phone: newPhone },
      });
      console.log(`  ✓ Org ${o.name}: city ${o.city}→${newCity}, phone ${o.phone}→${newPhone}`);
      fixed++;
    }
  }

  // Fix opportunities and initiatives city fields
  for (const model of ["opportunity", "initiative"] as const) {
    const items = await (db as any)[model].findMany({ where: { city: { in: Object.keys(CITY_MAP) } } });
    for (const item of items) {
      const newCity = item.city ? (CITY_MAP[item.city] ?? item.city) : item.city;
      if (newCity !== item.city) {
        await (db as any)[model].update({ where: { id: item.id }, data: { city: newCity } });
        fixed++;
      }
    }
  }

  console.log(`\n✅ Fixed ${fixed} records.`);
  await db.$disconnect();
}

main().catch((e) => { console.error(e); process.exit(1); });
