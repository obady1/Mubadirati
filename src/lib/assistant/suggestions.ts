import type { AssistantContext } from "./retrieval";
import type { Intent } from "./intent";

export function generateSuggestions(
  intent: Intent,
  ctx: AssistantContext,
  lang: "ar" | "en"
): string[] {
  const AR = lang === "ar";
  if (intent === "opportunity" && ctx.opportunities.length > 0) {
    return AR
      ? ["ما هي شروط التقديم؟", "هل هناك فرص عن بُعد؟", "كيف أتقدّم على فرصة؟"]
      : ["What are the application requirements?", "Are there remote opportunities?", "How do I apply?"];
  }
  if (intent === "initiative" && ctx.initiatives.length > 0) {
    return AR
      ? ["كيف أنشئ مبادرة؟", "كيف أنضم لمبادرة؟", "ما الفرق بين الفرصة والمبادرة؟"]
      : ["How do I create an initiative?", "How do I join an initiative?", "What's the difference between an opportunity and an initiative?"];
  }
  if (intent === "organization") {
    return AR
      ? ["كيف أسجّل مؤسستي؟", "ما هو التوثيق؟", "كيف أنشر فرصة؟"]
      : ["How do I register my organization?", "What is verification?", "How do I post an opportunity?"];
  }
  if (intent === "faq") {
    return AR
      ? ["ما هي مبادرتي؟", "هل المنصة مجانية؟", "كيف أتواصل مع الدعم؟"]
      : ["What is Mubadirati?", "Is the platform free?", "How do I contact support?"];
  }
  return AR
    ? ["ما هي فرص التطوع المتاحة؟", "كيف أسجّل حساب؟", "ما هي المبادرات؟"]
    : ["What volunteer opportunities are available?", "How do I register?", "What are initiatives?"];
}
