// =====================================================================
//  Mubadirati — Location validation (Zod)
//  Governorate values must match the official OCHA COD-AB Yemen list
//  (any accepted spelling is normalized to the canonical record).
//  `district` is optional but, when present, must belong to the chosen
//  governorate. "عن بُعد" is handled separately via isVirtual, not here.
// =====================================================================
import { z } from "zod";
import { findGovernorate, findDistrict, listGovernorates } from "@/lib/locations";

/**
 * Zod refinement: accept any spelling of a governorate name and transform
 * it to the canonical Arabic name stored in the dataset. Empty allowed.
 */
export const governorateField = z
  .string()
  .trim()
  .max(40)
  .optional()
  .nullable()
  .transform((v) => (v ? findGovernorate(v)?.ar ?? v : v))
  .refine(
    (v) => !v || !!findGovernorate(v),
    "اختر محافظة يمنية صحيحة من القائمة"
  );

/**
 * Validates a district against a governorate. Because the governorate is a
 * sibling field, use `districtFieldFor(gov)` after you know the governorate,
 * or use `locationSchema` which cross-validates both together.
 */
export function districtFieldFor(govPcode: string | null | undefined) {
  return z
    .string()
    .trim()
    .max(60)
    .optional()
    .nullable()
    .refine(
      (v) => !v || !govPcode || !!findDistrict(govPcode, v),
      "المديرية لا تنتمي إلى المحافظة المختارة"
    );
}

/** Cross-validated governorate + district pair. */
export const locationSchema = z
  .object({
    city: z.string().trim().max(40).optional().nullable(),
    district: z.string().trim().max(60).optional().nullable(),
  })
  .superRefine((data, ctx) => {
    if (data.city) {
      const gov = findGovernorate(data.city);
      if (!gov) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["city"],
          message: "اختر محافظة يمنية صحيحة من القائمة",
        });
        return;
      }
      if (data.district) {
        const d = findDistrict(gov.pcode, data.district);
        if (!d) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            path: ["district"],
            message: "المديرية لا تنتمي إلى المحافظة المختارة",
          });
        }
      }
    } else if (data.district) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["city"],
        message: "اختر المحافظة أولاً قبل المديرية",
      });
    }
  });

/** A read-only list for clients (e.g. to populate a select). */
export const governorateOptions = listGovernorates().map((g) => ({
  value: g.ar,
  pcode: g.pcode,
  label: g.ar,
}));
