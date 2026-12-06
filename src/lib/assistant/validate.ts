import type { AssistantContext } from "./retrieval";

export interface GroundingResult {
  valid: boolean;
  hallucinated: string[];
}

/**
 * Checks whether quoted names in the reply actually exist in the context.
 * If the model invented a name (hallucination), it's flagged here.
 * Currently used for logging only; future versions may trigger a retry.
 */
export function validateGrounding(
  reply: string,
  ctx: AssistantContext
): GroundingResult {
  // Extract text inside quotes (Arabic and English quotation marks).
  const quoted = reply.match(/[""«»]([^""«»]+)[""«»]/g) || [];
  const mentioned = quoted.map((q) => q.replace(/[""«»]/g, ""));

  // Build known-names sets from the context.
  const knownTitles = new Set<string>([
    ...ctx.opportunities.map((o) => o.title),
    ...ctx.initiatives.map((i) => i.title),
  ]);
  const knownOrgs = new Set<string>(
    ctx.organizations.map((o) => o.name)
  );

  const hallucinated = mentioned.filter(
    (name) => !knownTitles.has(name) && !knownOrgs.has(name)
  );

  return { valid: hallucinated.length === 0, hallucinated };
}
