// =====================================================================
//  Mubadirati Assistant — Session memory
//  Lightweight in-memory session store scoped by an opaque session id.
//  This is intentionally NOT a persistent database: the assistant is
//  strictly advisory and conversations are temporary.
//  Caps each session to the most recent ASSISTANT_MAX_HISTORY turns to
//  bound memory growth and model context size.
// =====================================================================

import { env } from "process";

export interface AssistantTurn {
  role: "user" | "assistant";
  content: string;
  ts: number;
}

export interface SessionState {
  id: string;
  lang: "ar" | "en";
  history: AssistantTurn[];
  lastSeen: number;
}

const TTL_MS = 1000 * 60 * 60; // 1 hour idle = expiry
const MAX_HISTORY = Number(env.ASSISTANT_MAX_HISTORY || "20");
const SWEEP_INTERVAL_MS = 1000 * 60 * 5; // 5 min

const store = new Map<string, SessionState>();
let lastSweep = 0;

function sweep(now: number) {
  if (now - lastSweep < SWEEP_INTERVAL_MS) return;
  lastSweep = now;
  for (const [id, s] of store) {
    if (now - s.lastSeen > TTL_MS) store.delete(id);
  }
}

export function getSession(id: string): SessionState {
  const now = Date.now();
  sweep(now);
  let s = store.get(id);
  if (!s) {
    s = { id, lang: "ar", history: [], lastSeen: now };
    store.set(id, s);
  }
  s.lastSeen = now;
  return s;
}

export function appendTurn(id: string, role: "user" | "assistant", content: string) {
  const s = getSession(id);
  s.history.push({ role, content, ts: Date.now() });
  // Keep only the last MAX_HISTORY turns to bound context size.
  if (s.history.length > MAX_HISTORY) {
    s.history = s.history.slice(-MAX_HISTORY);
  }
}

export function setSessionLang(id: string, lang: "ar" | "en") {
  const s = getSession(id);
  s.lang = lang;
}

export function clearSession(id: string) {
  store.delete(id);
}

/**
 * Returns a shallow-cloned history array suitable for handing to the model.
 * Excludes the current pending turn (the caller adds it explicitly).
 */
export function recentHistory(id: string, max = 8): AssistantTurn[] {
  const s = getSession(id);
  return s.history.slice(-max).map((t) => ({ ...t }));
}
