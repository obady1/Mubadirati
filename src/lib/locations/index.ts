// =====================================================================
//  Mubadirati — Yemen locations runtime helpers
//  Reads the OCHA COD-AB generated dataset and provides:
//   - canonical governorate/district lists
//   - Arabic spelling normalization (أ إ آ → ا, ة → ه, ى → ي, strip tashkil)
//     so "مأرب" matches the stored "مارب", "الحديدة" matches "الحديده", etc.
//   - validation helpers used by Zod schemas and the LocationSelect UI.
// =====================================================================
import {
  GOVERNORATES,
  DISTRICTS,
  type Governorate,
  type District,
} from "./yemen-locations.generated";

export type { Governorate, District };

/** "عن بُعد" is the only non-geographic value allowed for location. */
export const REMOTE_LABEL = "عن بُعد";

/**
 * Normalize Arabic text for tolerant matching:
 *  - unify alef forms (أ إ آ ٱ → ا)
 *  - unify teh marbuta / heh (ة → ه)
 *  - unify alef maqsura / yeh (ى → ي)
 *  - strip tashkil (harakat) and tatweel
 *  - collapse whitespace, trim, lowercase
 */
export function normalizeArabic(input: string): string {
  if (!input) return "";
  return input
    .replace(/[\u064B-\u0652\u0670\u0640]/g, "") // tashkil + tatweel
    .replace(/[\u0623\u0625\u0622\u0671]/g, "\u0627") // alef variants → ا
    .replace(/\u0629/g, "\u0647") // ة → ه
    .replace(/\u0649/g, "\u064A") // ى → ي
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

const GOV_BY_NORM = new Map<string, Governorate>();
for (const g of GOVERNORATES) {
  GOV_BY_NORM.set(normalizeArabic(g.ar), g);
  GOV_BY_NORM.set(normalizeArabic(g.en), g);
  GOV_BY_NORM.set(g.pcode.toLowerCase(), g);
}

const DISTRICTS_BY_GOV_NORM = new Map<string, District[]>();
for (const d of DISTRICTS) {
  const list = DISTRICTS_BY_GOV_NORM.get(d.gov) ?? [];
  list.push(d);
  DISTRICTS_BY_GOV_NORM.set(d.gov, list);
}

const DISTRICT_BY_NORM = new Map<string, District>();
for (const d of DISTRICTS) {
  DISTRICT_BY_NORM.set(normalizeArabic(d.ar), d);
  DISTRICT_BY_NORM.set(normalizeArabic(d.en), d);
  DISTRICT_BY_NORM.set(d.pcode.toLowerCase(), d);
}

/** All governorates (canonical order). */
export function listGovernorates(): Governorate[] {
  return GOVERNORATES;
}

/** Districts belonging to a governorate pcode. */
export function districtsOf(govPcode: string): District[] {
  return DISTRICTS_BY_GOV_NORM.get(govPcode) ?? [];
}

/**
 * Resolve a free-text governorate name (any spelling) to the canonical
 * Governorate record, or null if no match. Used by the audit/backfill and
 * by tolerant input handling.
 */
export function findGovernorate(name: string): Governorate | null {
  if (!name) return null;
  return GOV_BY_NORM.get(normalizeArabic(name)) ?? null;
}

/** Resolve a free-text district name within a governorate. */
export function findDistrict(
  govPcode: string,
  name: string
): District | null {
  if (!name) return null;
  const byNorm = DISTRICT_BY_NORM.get(normalizeArabic(name));
  if (byNorm && byNorm.gov === govPcode) return byNorm;
  // fall back to scanning within the governorate
  for (const d of districtsOf(govPcode)) {
    if (normalizeArabic(d.ar) === normalizeArabic(name)) return d;
  }
  return null;
}

/** Whether a value is a valid governorate name (canonical or any spelling). */
export function isValidGovernorate(name: string): boolean {
  return !!findGovernorate(name);
}

/** Whether a district name is valid within a governorate pcode. */
export function isValidDistrict(govPcode: string, district: string): boolean {
  return !!findDistrict(govPcode, district);
}

/** Canonical governorate pcode for a stored city name, or null. */
export function governoratePcodeOf(city: string | null | undefined): string | null {
  return (city && findGovernorate(city)?.pcode) ?? null;
}
