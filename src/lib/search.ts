// =====================================================================
//  Mubadirati — Search normalization
//  One canonical `searchText` column per searchable entity, built by a
//  single function and consumed by every search path (opportunities,
//  initiatives, organizations, and the assistant). Arabic is normalized
//  (أ إ آ → ا, ة → ه, ى → ي, strip tashkil) so "مأرب" matches "مارب",
//  and "تعز" matches "تعر" etc.
// =====================================================================
import { normalizeArabic } from "@/lib/locations";

/** Join non-empty parts, normalize, lowercase. */
function join(parts: (string | null | undefined)[]): string {
  return normalizeArabic(parts.filter(Boolean).join(" \n "));
}

export interface OpportunitySearchInput {
  title: string;
  description: string;
  skillsNeeded?: string | null;
  city?: string | null;
  district?: string | null;
  categoryName?: string | null;
  organizationName?: string | null;
  imageTitle?: string | null;
  imageCaption?: string | null;
}

export function buildOpportunitySearchText(d: OpportunitySearchInput): string {
  return join([
    d.title,
    d.description,
    d.skillsNeeded,
    d.city,
    d.district,
    d.categoryName,
    d.organizationName,
    d.imageTitle,
    d.imageCaption,
  ]);
}

export interface InitiativeSearchInput {
  title: string;
  description: string;
  city?: string | null;
  district?: string | null;
  categoryName?: string | null;
  ownerName?: string | null;
  imageTitle?: string | null;
  imageCaption?: string | null;
}

export function buildInitiativeSearchText(d: InitiativeSearchInput): string {
  return join([
    d.title,
    d.description,
    d.city,
    d.district,
    d.categoryName,
    d.ownerName,
    d.imageTitle,
    d.imageCaption,
  ]);
}

export interface OrganizationSearchInput {
  name: string;
  description?: string | null;
  city?: string | null;
  district?: string | null;
  logoTitle?: string | null;
}

export function buildOrganizationSearchText(d: OrganizationSearchInput): string {
  return join([d.name, d.description, d.city, d.district, d.logoTitle]);
}

/** Normalize a free-text query for matching against searchText. */
export function normalizeQuery(q: string): string {
  return normalizeArabic(q);
}
