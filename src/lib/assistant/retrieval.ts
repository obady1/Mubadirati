// =====================================================================
//  Mubadirati Assistant — Secure retrieval layer
//  Reads ONLY from the existing Mubadirati database through Prisma.
//  Never exposes credentials, raw rows, or write operations.
//  All returned shapes are explicit DTOs.
// =====================================================================

import { db } from "@/lib/db";
import { normalizeQuery } from "@/lib/search";
import { classifyIntent, type Intent } from "./intent";

export interface CategorySummary {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
}

export interface AssistantContext {
  opportunities: OpportunitySummary[];
  initiatives: InitiativeSummary[];
  organizations: OrganizationSummary[];
  faqs: FaqSummary[];
  categories: CategorySummary[];
  totalOpportunities: number;
  totalInitiatives: number;
  intent: Intent;
}

export interface OpportunitySummary {
  id: string;
  title: string;
  description: string;
  city: string | null;
  isVirtual: boolean;
  startDate: string | null;
  capacity: number;
  skillsNeeded: string | null;
  status: string;
  category: string | null;
  organization: string;
  organizationVerified: boolean;
  href: string;
  imageUrl: string | null;
}

export interface FaqSummary {
  id: string;
  question: string;
  answer: string;
  category: string;
}

export interface InitiativeSummary {
  id: string;
  title: string;
  description: string;
  city: string | null;
  isVirtual: boolean;
  capacity: number;
  status: string;
  category: string | null;
  href: string;
}

export interface OrganizationSummary {
  id: string;
  name: string;
  slug: string;
  city: string | null;
  verified: boolean;
  description: string | null;
  href: string;
}

const MAX_LIST = 6;

// Arabic + English stopwords. Words we don't want to feed into a
// contains() search because they would either return noise or nothing.
const STOPWORDS = new Set<string>([
  // Arabic
  "في","من","الى","إلى","على","عن","ما","ما هي","كيف","هل","ال","هو","هي","انا","أنا","نحن","انت","أنت","مع","او","أو","و","ثم","لكن","اي","أي","كل","بعض","هذا","هذه","ذلك","تلك","كثير","قليل","اليوم","الآن","بعد","قبل","كان","يكون","عند","لدي","لديك","لدينا","موجود","موجودة","متاح","متاحة","عندي","عندك","الي","أريد","اريد","احتاج","ممكن","يجب","سوف","سيتم","تم","حالياً","حاليا","الفرص","الفرصة","فرص","فرصة","تطوع","تطوّع","متطوع","متطوّع","عايز","محتاج","ابغى","ود","ابي","اريده","ابيه","لو","سمحت","please","want","need","looking",
  // English
  "the","a","an","of","in","on","at","to","for","with","and","or","is","are","be","been","was","were","do","does","did","how","what","when","where","why","who","which","can","could","should","would","i","you","we","they","he","she","it","my","your","our","their","this","that","these","those","me","him","her","us","them","available","opportunity","opportunities","volunteer","volunteering",
]);

/**
 * Extracts meaningful keywords from a free-text user query. Removes
 * punctuation, stopwords and very short tokens. Returns at most 6 tokens
 * to keep the contains() clause compact.
 */
function normalizeArabic(s: string): string {
  return s
    .replace(/[\u064B-\u0652\u0670]/g, "")
    .replace(/\u0640/g, "")
    .replace(/[إأآا]/g, "ا")
    .replace(/ى/g, "ي")
    .replace(/ة/g, "ه")
    .replace(/^(ال|وال|بال|كال|فال|لل)/g, "")
    .replace(/(ون|ين|ات|ية|ي|ة|ه)$/, "");
}

function extractKeywords(text: string): string[] {
  const tokens = text
    // Split on anything that's not a letter (Arabic or Latin) or digit.
    .split(/[^\p{L}\p{N}]+/u)
    .map((t) => normalizeArabic(t.trim()))
    .filter((t) => t.length >= 3 && !STOPWORDS.has(t.toLowerCase()));
  // Deduplicate, keep order.
  const seen = new Set<string>();
  const out: string[] = [];
  for (const t of tokens) {
    const key = t.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      out.push(t);
    }
    if (out.length >= 6) break;
  }
  return out;
}

/**
 * Free-text search across opportunities. Searches title, description,
 * city and skills. If the full query yields no matches, we fall back to
 * a per-keyword search, then to "any open opportunity". This matches the
 * user's intent better: asking "what opportunities are available?" should
 * return the latest open opportunities, not zero results.
 */
export async function searchOpportunities(
  query: string,
  city?: string | null,
  limit = MAX_LIST
): Promise<{ items: OpportunitySummary[]; total: number }> {
  const trimmed = query.trim();
  const baseWhere: Record<string, unknown> = { status: "OPEN" };
  if (city && city.trim()) {
    baseWhere.city = { contains: city.trim() };
  }

  // Strategy 1: full query string contains (normalized searchText + fields).
  if (trimmed) {
    const nq = normalizeQuery(trimmed);
    const fullWhere = {
      ...baseWhere,
      OR: [
        { searchText: { contains: nq } },
        { title: { contains: trimmed } },
        { description: { contains: trimmed } },
        { skillsNeeded: { contains: trimmed } },
        { city: { contains: trimmed } },
      ],
    };
    const [items, total] = await Promise.all([
      db.opportunity.findMany({
        where: fullWhere,
        include: { organization: true, category: true },
        orderBy: { createdAt: "desc" },
        take: limit,
      }),
      db.opportunity.count({ where: fullWhere }),
    ]);
    if (items.length > 0) {
      return { items: items.map(toOppSummary), total };
    }
  }

  // Strategy 2: per-keyword OR search (normalized).
  const keywords = extractKeywords(trimmed);
  if (keywords.length > 0) {
    const kwWhere = {
      ...baseWhere,
      OR: keywords.flatMap((k) => [
        { searchText: { contains: normalizeQuery(k) } },
        { title: { contains: k } },
        { description: { contains: k } },
        { skillsNeeded: { contains: k } },
        { city: { contains: k } },
      ]),
    };
    const [items, total] = await Promise.all([
      db.opportunity.findMany({
        where: kwWhere,
        include: { organization: true, category: true },
        orderBy: { createdAt: "desc" },
        take: limit,
      }),
      db.opportunity.count({ where: kwWhere }),
    ]);
    if (items.length > 0) {
      return { items: items.map(toOppSummary), total };
    }
  }

  // Strategy 3 removed: return empty to signal no match.
  // The caller (buildAssistantContext / inference) will instruct the model
  // to apologize clearly instead of returning unrelated opportunities.
  return { items: [], total: 0 };
}

function toOppSummary(o: any): OpportunitySummary {
  return {
    id: o.id,
    title: o.title,
    description: o.description,
    city: o.city ?? null,
    isVirtual: !!o.isVirtual,
    startDate: o.startDate ? new Date(o.startDate).toISOString() : null,
    capacity: o.capacity ?? 0,
    skillsNeeded: o.skillsNeeded ?? null,
    status: o.status,
    category: o.category?.name ?? null,
    organization: o.organization?.name ?? "",
    organizationVerified: o.organization?.verificationStatus === "APPROVED" || !!o.organization?.verified,
    href: `/opportunities/${o.id}`,
    imageUrl: o.imageUrl ?? null,
  };
}

export async function searchInitiatives(
  query: string,
  limit = MAX_LIST
): Promise<{ items: InitiativeSummary[]; total: number }> {
  const trimmed = query.trim();
  const baseWhere: Record<string, unknown> = { status: "OPEN" };

  // Strategy 1: full query contains.
  if (trimmed) {
    const fullWhere = {
      ...baseWhere,
      OR: [
        { title: { contains: trimmed } },
        { description: { contains: trimmed } },
        { city: { contains: trimmed } },
      ],
    };
    const [items, total] = await Promise.all([
      db.initiative.findMany({
        where: fullWhere,
        include: { category: true },
        orderBy: { createdAt: "desc" },
        take: limit,
      }),
      db.initiative.count({ where: fullWhere }),
    ]);
    if (items.length > 0) {
      return { items: items.map(toInitSummary), total };
    }
  }

  // Strategy 2: per-keyword OR search.
  const keywords = extractKeywords(trimmed);
  if (keywords.length > 0) {
    const kwWhere = {
      ...baseWhere,
      OR: keywords.flatMap((k) => [
        { title: { contains: k } },
        { description: { contains: k } },
        { city: { contains: k } },
      ]),
    };
    const [items, total] = await Promise.all([
      db.initiative.findMany({
        where: kwWhere,
        include: { category: true },
        orderBy: { createdAt: "desc" },
        take: limit,
      }),
      db.initiative.count({ where: kwWhere }),
    ]);
    if (items.length > 0) {
      return { items: items.map(toInitSummary), total };
    }
  }

  // Strategy 3 removed: return empty to signal no match.
  return { items: [], total: 0 };
}

function toInitSummary(i: any): InitiativeSummary {
  return {
    id: i.id,
    title: i.title,
    description: i.description,
    city: i.city ?? null,
    isVirtual: !!i.isVirtual,
    capacity: i.capacity ?? 0,
    status: i.status,
    category: i.category?.name ?? null,
    href: `/initiatives/${i.id}`,
  };
}

export async function searchOrganizations(
  query: string,
  limit = MAX_LIST
): Promise<{ items: OrganizationSummary[]; total: number }> {
  const trimmed = query.trim();
  const where: Record<string, unknown> = {};
  if (trimmed) {
    where.OR = [
      { name: { contains: trimmed } },
      { description: { contains: trimmed } },
      { city: { contains: trimmed } },
    ];
  }
  const [items, total] = await Promise.all([
    db.organization.findMany({
      where,
      orderBy: { createdAt: "desc" },
      take: limit,
    }),
    db.organization.count({ where }),
  ]);
  return {
    items: items.map((o: any) => ({
      id: o.id,
      name: o.name,
      slug: o.slug,
      city: o.city ?? null,
      verified: !!o.verified,
      description: o.description ?? null,
      href: `/organizations/${o.slug}`,
    })),
    total,
  };
}

export async function searchFaqs(query: string, limit = 8): Promise<FaqSummary[]> {
  const trimmed = query.trim();
  const where: Record<string, unknown> = { isActive: true };
  if (trimmed) {
    where.OR = [
      { question: { contains: trimmed } },
      { answer: { contains: trimmed } },
    ];
  }
  const faqs = await db.faqEntry.findMany({
    where,
    orderBy: { order: "asc" },
    take: limit,
  });
  return faqs.map((f: any) => ({
    id: f.id,
    question: f.question,
    answer: f.answer,
    category: f.category ?? "general",
  }));
}

export async function searchCategories(query: string, limit = 4): Promise<CategorySummary[]> {
  const trimmed = query.trim();
  const where: Record<string, unknown> = {};
  if (trimmed) {
    where.OR = [
      { name: { contains: trimmed } },
      { slug: { contains: trimmed } },
    ];
  }
  const cats = await db.category.findMany({ where, take: limit, orderBy: { name: "asc" } });
  return cats.map((c: any) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    icon: c.icon ?? null,
  }));
}

/**
 * Build a compact, structured context payload that the AI model can reason
 * over. We deliberately serialize to a compact shape and avoid leaking
 * internal IDs/PII that the model should not echo.
 */
export async function buildAssistantContext(
  query: string,
  options?: { city?: string | null }
): Promise<AssistantContext> {
  const intent = classifyIntent(query);
  const [opps, initis, orgs, faqs, cats] = await Promise.all([
    intent === "opportunity" || intent === "general"
      ? searchOpportunities(query, options?.city)
      : { items: [], total: 0 },
    intent === "initiative" || intent === "general"
      ? searchInitiatives(query)
      : { items: [], total: 0 },
    intent === "organization" || intent === "general"
      ? searchOrganizations(query)
      : { items: [], total: 0 },
    intent === "faq" || intent === "general"
      ? searchFaqs(query)
      : [],
    searchCategories(query),
  ]);
  return {
    opportunities: opps.items,
    initiatives: initis.items,
    organizations: orgs.items,
    faqs,
    categories: cats,
    totalOpportunities: opps.total,
    totalInitiatives: initis.total,
    intent,
  };
}
