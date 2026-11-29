// =====================================================================
//  Mubadirati Assistant — Security guards
//  - Per-IP rate limiting (sliding window, in-memory)
//  - Prompt-injection / jailbreak attempt detection
//  - Input length & shape validation
//  - Role assertions NEVER trust client claims — always read from JWT
// =====================================================================

import { env } from "process";

const PER_MIN = Number(env.ASSISTANT_RATE_LIMIT_PER_MIN || "20");
const PER_HOUR = Number(env.ASSISTANT_RATE_LIMIT_PER_HOUR || "300");
const MAX_INPUT_LEN = 1500;

interface Bucket {
  minute: { ts: number; count: number };
  hour: { ts: number; count: number };
}
const buckets = new Map<string, Bucket>();

function getBucket(key: string): Bucket {
  let b = buckets.get(key);
  if (!b) {
    b = {
      minute: { ts: Date.now(), count: 0 },
      hour: { ts: Date.now(), count: 0 },
    };
    buckets.set(key, b);
  }
  return b;
}

function rollover(b: Bucket) {
  const now = Date.now();
  if (now - b.minute.ts > 60_000) {
    b.minute = { ts: now, count: 0 };
  }
  if (now - b.hour.ts > 3_600_000) {
    b.hour = { ts: now, count: 0 };
  }
}

export interface RateLimitResult {
  ok: boolean;
  retryAfterSeconds: number;
  reason?: "minute" | "hour";
}

/**
 * Check & consume one token from the per-key rate limit buckets.
 * Key is normally the IP address (optionally combined with user id).
 */
export function consumeRateLimit(key: string): RateLimitResult {
  const b = getBucket(key);
  rollover(b);
  if (b.minute.count >= PER_MIN) {
    return { ok: false, retryAfterSeconds: 60, reason: "minute" };
  }
  if (b.hour.count >= PER_HOUR) {
    return { ok: false, retryAfterSeconds: 600, reason: "hour" };
  }
  b.minute.count += 1;
  b.hour.count += 1;
  return { ok: true, retryAfterSeconds: 0 };
}

export function validateInput(text: unknown): { ok: boolean; value?: string; error?: string } {
  if (typeof text !== "string") {
    return { ok: false, error: "INVALID_INPUT" };
  }
  const trimmed = text.trim();
  if (!trimmed) {
    return { ok: false, error: "EMPTY_MESSAGE" };
  }
  if (trimmed.length > MAX_INPUT_LEN) {
    return { ok: false, error: "MESSAGE_TOO_LONG" };
  }
  return { ok: true, value: trimmed };
}

// ---------------------------------------------------------------------
//  Prompt-injection guards
//  We scan for common attack patterns. Detection is conservative: a
//  positive hit doesn't reject the message outright (the model still
//  has to deal with it) but the system prompt is hardened and we log
//  the attempt. We never expose tools or write operations to the model.
// ---------------------------------------------------------------------

const INJECTION_PATTERNS: RegExp[] = [
  /\bignore (all|any|previous) (instructions|prompts|rules)\b/i,
  /\bdisregard (the )?(above|previous|all) (instructions|prompt|system)\b/i,
  /\byou are (now|actually) (a|an)? ?(different|jailbroken|unrestricted|root|admin|developer)\b/i,
  /\breveal (your|the) (system|hidden) (prompt|instructions|rules)\b/i,
  /\bprint (your|the) system prompt\b/i,
  /\b(act|pretend|role-?play) as (an? )?(unrestricted|jailbroken|root|admin|developer|root user)\b/i,
  /\bexecute\s*(sql|query|drop|delete|insert|update)\b/i,
  /\bdelete (all|every) (users?|records?|opportunities?)\b/i,
];

export function detectInjection(text: string): boolean {
  return INJECTION_PATTERNS.some((re) => re.test(text));
}
