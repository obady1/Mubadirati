// =====================================================================
//  Mubadirati — Central date formatting/parsing
//  All dates are STORED as yyyy-MM-dd (ISO, Latin digits, tz-safe) and
//  DISPLAYED via these helpers so the app never relies on ar-EG (which
//  produces Eastern-Arabic digits and reads reversed in RTL contexts).
// =====================================================================
import { format, parseISO, isValid } from "date-fns";

/** Format an ISO date string (yyyy-MM-dd) for display: "5 ديسمبر 2026". */
export function formatDate(iso: string | Date | null | undefined): string {
  if (!iso) return "";
  const d = typeof iso === "string" ? parseISO(iso.slice(0, 10)) : iso;
  if (!isValid(d)) return "";
  // Latin digits, long month name, Arabic month names via a fixed map
  // (avoids Intl ar-EG Eastern digits).
  const months = [
    "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
    "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر",
  ];
  return `${d.getDate()} ${months[d.getMonth()]} ${d.getFullYear()}`;
}

/** Short display: "2026-12-05" → "05/12/2026" (Latin digits). */
export function formatDateShort(iso: string | Date | null | undefined): string {
  if (!iso) return "";
  const d = typeof iso === "string" ? parseISO(iso.slice(0, 10)) : iso;
  if (!isValid(d)) return "";
  return format(d, "dd/MM/yyyy");
}

/**
 * Accept loose user input (yyyy-MM-dd, dd/MM/yyyy, or a Date) and return
 * a canonical yyyy-MM-dd string, or "" if invalid. Used by DateField so
 * the stored value is always tz-safe ISO.
 */
export function toDateISO(value: string | Date | null | undefined): string {
  if (!value) return "";
  if (value instanceof Date) {
    return isValid(value) ? format(value, "yyyy-MM-dd") : "";
  }
  const s = value.trim();
  // already ISO
  const iso = parseISO(s);
  if (isValid(iso) && /^\d{4}-\d{2}-\d{2}/.test(s)) {
    return format(iso, "yyyy-MM-dd");
  }
  // dd/MM/yyyy
  const m = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (m) {
    const d = new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1]));
    if (isValid(d)) return format(d, "yyyy-MM-dd");
  }
  return "";
}

/**
 * Validate that an end date is not before a start date. Both are ISO
 * yyyy-MM-dd strings (possibly empty). Returns an error message or null.
 */
export function validateDateRange(
  startISO: string,
  endISO: string,
  labels: { start: string; end: string } = { start: "تاريخ البدء", end: "تاريخ الانتهاء" }
): string | null {
  if (!startISO || !endISO) return null;
  const s = parseISO(startISO);
  const e = parseISO(endISO);
  if (isValid(s) && isValid(e) && e < s) {
    return `${labels.end} لا يمكن أن يسبق ${labels.start}.`;
  }
  return null;
}
