// =====================================================================
//  Mubadirati Assistant — Intent classification
//  Lightweight rule-based classifier to route retrieval to only the
//  relevant entity type, reducing DB queries and model distraction.
// =====================================================================

export type Intent =
  | "opportunity"
  | "initiative"
  | "organization"
  | "faq"
  | "greeting"
  | "general";

const INTENT_PATTERNS: Record<Exclude<Intent, "general">, RegExp[]> = {
  opportunity: [
    /فرص|تطوع|متطوع|تطوّع|فرصة|application|opportunity|volunteer/i,
  ],
  initiative: [/مبادر|initiative|مبادرات/i],
  organization: [/مؤسس|جمعي|organization|org\b|منظم/i],
  faq: [/كيف|ما هو|ما هي|شروط|كم|متى|أين|هل|how|what|why|when|where|is|are/i],
  greeting: [/مرحب|سلام|هلا|أهلا|hi|hello|salam|hey/i],
};

export function classifyIntent(message: string): Intent {
  const text = message.toLowerCase().trim();
  if (!text) return "general";
  for (const [intent, patterns] of Object.entries(INTENT_PATTERNS)) {
    if (patterns.some((p) => p.test(text))) return intent as Intent;
  }
  return "general";
}
