// =====================================================================
//  Mubadirati Assistant — Chat API
//  POST /api/assistant/chat
//  Body: { message: string, sessionId?: string, lang?: "ar"|"en" }
//  Returns: { reply: string, sessionId: string, lang: "ar"|"en", debug? }
//
//  Security:
//   - Auth is read from the JWT cookie (never trusted from the client).
//   - Rate limiting per IP + optional user id.
//   - Input validation + prompt-injection detection.
//   - Session memory is in-memory and bounded.
//   - No write tools are exposed to the model.
// =====================================================================

import { NextRequest, NextResponse } from "next/server";
import { getCurrentUser } from "@/lib/auth";
import { consumeRateLimit, validateInput, detectInjection } from "@/lib/assistant/security";
import {
  getSession,
  appendTurn,
  setSessionLang,
  clearSession,
  recentHistory,
} from "@/lib/assistant/session";
import { buildAssistantContext } from "@/lib/assistant/retrieval";
import { generateReply } from "@/lib/assistant/inference";
import { detectLanguage } from "@/lib/assistant/language";
import { classifyIntent } from "@/lib/assistant/intent";
import { generateSuggestions } from "@/lib/assistant/suggestions";
import { validateGrounding } from "@/lib/assistant/validate";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function getClientIp(req: NextRequest): string {
  const xff = req.headers.get("x-forwarded-for");
  if (xff) return xff.split(",")[0].trim();
  return req.headers.get("x-real-ip") || "unknown";
}

function newSessionId(): string {
  // Opaque random id; no user id is embedded in it.
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return Array.from(bytes).map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function POST(req: NextRequest) {
  const startTime = Date.now();
  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "INVALID_JSON" }, { status: 400 });
  }

  const validation = validateInput(body?.message);
  if (!validation.ok) {
    return NextResponse.json({ error: validation.error }, { status: 400 });
  }
  const message = validation.value!;

  // Read the authenticated user from the JWT cookie (server-side, trusted).
  const user = await getCurrentUser().catch(() => null);
  const ip = getClientIp(req);
  const rateKey = user ? `${ip}:${user.id}` : ip;
  const rl = consumeRateLimit(rateKey);
  if (!rl.ok) {
    return NextResponse.json(
      { error: "RATE_LIMITED", retryAfter: rl.retryAfterSeconds },
      { status: 429, headers: { "Retry-After": String(rl.retryAfterSeconds) } }
    );
  }

  // Session id (opaque). The client may pass one to keep continuity.
  const sessionId = typeof body?.sessionId === "string" && body.sessionId
    ? String(body.sessionId).slice(0, 64)
    : newSessionId();
  if (body?.action === "clear") {
    clearSession(sessionId);
    return NextResponse.json({ ok: true, sessionId, cleared: true });
  }

  // Detect language from the message; allow client hint to break ties.
  const detected = detectLanguage(message);
  const lang = body?.lang === "en" || body?.lang === "ar" ? body.lang : detected;
  setSessionLang(sessionId, lang);

  // We DO surface injection attempts to logs; the model is still asked to
  // answer safely under its hardened system prompt.
  const injection = detectInjection(message);
  if (injection) {
    console.warn(`[assistant] injection attempt by ${rateKey} (session ${sessionId})`);
  }

  // Build real DB context for the query.
  const ctx = await buildAssistantContext(message, { city: user?.city ?? null });
  const intent = classifyIntent(message);

  const history = recentHistory(sessionId, 8);
  const result = await generateReply({
    userMessage: message,
    history,
    context: ctx,
    user: user
      ? { name: user.name, role: user.role, city: user.city ?? null }
      : null,
    lang,
  });

  // Record this turn for future context.
  appendTurn(sessionId, "user", message);
  appendTurn(sessionId, "assistant", result.reply);

  // Grounding validation: check for potential hallucination.
  const grounding = validateGrounding(result.reply, ctx);
  if (!grounding.valid) {
    console.warn("[assistant] potential hallucination:", grounding.hallucinated);
  }

  // Structured logging.
  const endTime = Date.now();
  console.log(JSON.stringify({
    ts: new Date().toISOString(),
    sessionId,
    messageLength: message.length,
    intent,
    retrievalCounts: {
      opportunities: ctx.opportunities.length,
      initiatives: ctx.initiatives.length,
      organizations: ctx.organizations.length,
      faqs: ctx.faqs.length,
    },
    replyLength: result.reply.length,
    fallbackUsed: !result.finishReason,
    injectionDetected: injection,
    groundingValid: grounding.valid,
    latencyMs: endTime - startTime,
  }));

  return NextResponse.json({
    reply: result.reply,
    sessionId,
    lang: result.lang,
    suggestions: generateSuggestions(intent, ctx, result.lang),
    // Lightweight debug metadata for the client; no PII.
    meta: {
      opportunitiesFound: ctx.opportunities.length,
      totalOpportunities: ctx.totalOpportunities,
      injectionDetected: injection,
      intent,
    },
  });
}

// Optional GET to surface a welcome message and session id without
// consuming the chat quota.
export async function GET(req: NextRequest) {
  const user = await getCurrentUser().catch(() => null);
  const sessionId = newSessionId();
  const lang = "ar";
  const ip = getClientIp(req);
  const rateKey = user ? `${ip}:${user.id}` : ip;
  // GET does not consume the chat quota — only POST does.
  void rateKey;
  const welcome = user
    ? `أهلاً ${user.name}! أنا مساعد مبادرتي. كيف أساعدك اليوم؟`
    : "أهلاً بك! أنا مساعد مبادرتي. كيف أساعدك اليوم؟";
  return NextResponse.json({
    sessionId,
    lang,
    welcome,
    authenticated: !!user,
    role: user?.role ?? null,
  });
}
