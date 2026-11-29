"use client";

// =====================================================================
//  Mubadirati Assistant — Floating chat widget
//  Strictly follows the original Mubadirati visual identity (emerald
//  primary color, rounded corners, IBM Plex Sans Arabic). Adds a
//  floating button bottom-corner (RTL-aware) and a responsive chat
//  panel. Loads ONLY when the component mounts (lazy), so it never
//  affects the performance of the existing pages.
// =====================================================================

import { useCallback, useEffect, useRef, useState } from "react";
import { MessageCircle, X, Send, Trash2, RotateCcw, Bot, User } from "lucide-react";
import { cn } from "@/lib/utils";

interface Msg {
  id: string;
  role: "user" | "assistant";
  content: string;
  ts: number;
  status?: "ok" | "error" | "rate";
}

interface Meta {
  opportunitiesFound?: number;
  totalOpportunities?: number;
}

const SUGGESTIONS_AR = [
  "ما هي فرص التطوّع المتاحة؟",
  "كيف أسجّل مؤسستي؟",
  "كيف أتطوّع لفرصة؟",
  "ما الفرق بين الفرصة والمبادرة؟",
];
const SUGGESTIONS_EN = [
  "What volunteering opportunities are available?",
  "How do I register my organization?",
  "How do I apply to a volunteer opportunity?",
  "What's the difference between an opportunity and an initiative?",
];

const T_AR = {
  title: "مساعد مبادرتي",
  subtitle: "مساعدك الذكي لمنصة التطوّع",
  placeholder: "اكتب رسالتك هنا...",
  thinking: "يفكّر...",
  clear: "مسح المحادثة",
  close: "إغلاق",
  open: "افتح المساعد",
  retry: "إعادة المحاولة",
  errorOccurred: "حدث خطأ أثناء معالجة رسالتك. يرجى المحاولة مرة أخرى.",
  rateLimited: "لقد أرسلت رسائل كثيرة. يرجى الانتظار قليلاً قبل المحاولة مرة أخرى.",
  welcomeGuest: "أهلاً بك! أنا مساعد مبادرتي. كيف أساعدك اليوم؟",
  welcomeUser: (n: string) => `أهلاً ${n}! كيف أساعدك اليوم؟`,
};
const T_EN = {
  title: "Mubadirati Assistant",
  subtitle: "Your smart volunteering helper",
  placeholder: "Type your message here...",
  thinking: "Thinking...",
  clear: "Clear chat",
  close: "Close",
  open: "Open assistant",
  retry: "Retry",
  errorOccurred: "An error occurred while processing your message. Please try again.",
  rateLimited: "You've sent too many messages. Please wait a moment before trying again.",
  welcomeGuest: "Hello! I'm the Mubadirati Assistant. How can I help today?",
  welcomeUser: (n: string) => `Hello ${n}! How can I help today?`,
};

function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

function detectLang(text: string): "ar" | "en" {
  const ar = (text.match(/[\u0600-\u06FF]/g) || []).length;
  const en = (text.match(/[A-Za-z]/g) || []).length;
  if (ar === 0 && en === 0) return "ar";
  return ar >= en ? "ar" : "en";
}

function formatTime(ts: number, lang: "ar" | "en") {
  try {
    return new Intl.DateTimeFormat(lang === "ar" ? "ar-EG" : "en-US", {
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(ts));
  } catch {
    return "";
  }
}

export function AssistantWidget() {
  const [open, setOpen] = useState(false);
  const [lang, setLang] = useState<"ar" | "en">("ar");
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [userName, setUserName] = useState<string | null>(null);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const [meta, setMeta] = useState<Meta | null>(null);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const t = lang === "ar" ? T_AR : T_EN;
  const dir = lang === "ar" ? "rtl" : "ltr";
  const suggestions = lang === "ar" ? SUGGESTIONS_AR : SUGGESTIONS_EN;

  // Initialize session + welcome message when first opened.
  useEffect(() => {
    if (!open || sessionId) return;
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch("/api/assistant/chat", { cache: "no-store" });
        const data = await res.json();
        if (cancelled) return;
        setSessionId(data.sessionId);
        setLang(data.lang ?? "ar");
        if (data.role) {
          // Fetch the user's name from /api/auth/me (already cached by AuthProvider)
          try {
            const me = await fetch("/api/auth/me", { cache: "no-store" });
            const meData = await me.json();
            setUserName(meData.user?.name ?? null);
          } catch {
            setUserName(null);
          }
        }
        const welcome = data.authenticated && userName
          ? t.welcomeUser(userName)
          : t.welcomeGuest;
        setMessages([
          { id: uid(), role: "assistant", content: welcome, ts: Date.now(), status: "ok" },
        ]);
      } catch {
        setMessages([
          { id: uid(), role: "assistant", content: t.welcomeGuest, ts: Date.now(), status: "ok" },
        ]);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [open]);

  // Re-evaluate welcome message once userName resolves.
  useEffect(() => {
    if (!open || !userName || messages.length !== 1) return;
    setMessages([
      { id: uid(), role: "assistant", content: t.welcomeUser(userName), ts: Date.now(), status: "ok" },
    ]);
  }, [userName]);

  // Auto-scroll to bottom on new messages.
  useEffect(() => {
    const el = scrollRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages, loading]);

  const send = useCallback(
    async (text: string) => {
      const content = text.trim();
      if (!content || loading || !sessionId) return;
      const detected = detectLang(content);
      if (lang !== detected) setLang(detected);
      setShowSuggestions(false);
      const userMsg: Msg = {
        id: uid(),
        role: "user",
        content,
        ts: Date.now(),
        status: "ok",
      };
      setMessages((m) => [...m, userMsg]);
      setInput("");
      setLoading(true);

      const ctrl = new AbortController();
      abortRef.current = ctrl;
      try {
        const res = await fetch("/api/assistant/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: content, sessionId, lang: detected }),
          signal: ctrl.signal,
        });
        if (res.status === 429) {
          setMessages((m) => [
            ...m,
            {
              id: uid(),
              role: "assistant",
              content: t.rateLimited,
              ts: Date.now(),
              status: "rate",
            },
          ]);
          return;
        }
        if (!res.ok) {
          setMessages((m) => [
            ...m,
            {
              id: uid(),
              role: "assistant",
              content: t.errorOccurred,
              ts: Date.now(),
              status: "error",
            },
          ]);
          return;
        }
        const data = await res.json();
        setLang(data.lang ?? detected);
        setMeta(data.meta ?? null);
        setMessages((m) => [
          ...m,
          {
            id: uid(),
            role: "assistant",
            content: data.reply,
            ts: Date.now(),
            status: "ok",
          },
        ]);
      } catch {
        setMessages((m) => [
          ...m,
          {
            id: uid(),
            role: "assistant",
            content: t.errorOccurred,
            ts: Date.now(),
            status: "error",
          },
        ]);
      } finally {
        setLoading(false);
        abortRef.current = null;
      }
    },
    [loading, sessionId, lang, t]
  );

  const handleClear = useCallback(async () => {
    if (!sessionId) return;
    try {
      await fetch("/api/assistant/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: " ", sessionId, action: "clear" }),
      });
    } catch {
      /* ignore */
    }
    const welcome = userName ? t.welcomeUser(userName) : t.welcomeGuest;
    setMessages([
      { id: uid(), role: "assistant", content: welcome, ts: Date.now(), status: "ok" },
    ]);
    setShowSuggestions(true);
    setMeta(null);
  }, [sessionId, userName, t]);

  const handleRetryLast = useCallback(() => {
    const lastUser = [...messages].reverse().find((m) => m.role === "user");
    if (lastUser) send(lastUser.content);
  }, [messages, send]);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    send(input);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      send(input);
    }
  };

  const lastMsg = messages[messages.length - 1];

  return (
    <>
      {/* Floating button — RTL: bottom-left corner; LTR: bottom-right */}
      <button
        type="button"
        aria-label={t.open}
        onClick={() => setOpen((v) => !v)}
        className={cn(
          "fixed bottom-5 z-50 flex h-14 w-14 items-center justify-center rounded-full shadow-lg transition-all",
          "bg-primary text-primary-foreground hover:bg-primary/90 hover:scale-105 active:scale-95",
          dir === "rtl" ? "left-5" : "right-5"
        )}
      >
        {open ? <X className="h-6 w-6" /> : <MessageCircle className="h-6 w-6" />}
      </button>

      {/* Chat panel */}
      {open && (
        <div
          dir={dir}
          className={cn(
            "fixed bottom-24 z-50 flex w-[calc(100vw-2.5rem)] max-w-md flex-col rounded-2xl border bg-card shadow-2xl",
            "h-[min(70vh,560px)]",
            dir === "rtl" ? "left-5" : "right-5"
          )}
          role="dialog"
          aria-modal="false"
          aria-label={t.title}
        >
          {/* Header */}
          <div className="flex items-center justify-between border-b bg-primary px-4 py-3 text-primary-foreground rounded-t-2xl">
            <div className="flex items-center gap-2">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-foreground/15">
                <Bot className="h-5 w-5" />
              </div>
              <div className="flex flex-col leading-tight">
                <span className="text-sm font-semibold">{t.title}</span>
                <span className="text-[11px] opacity-80">{t.subtitle}</span>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <button
                type="button"
                aria-label={t.clear}
                onClick={handleClear}
                className="rounded-md p-1.5 hover:bg-primary-foreground/15 transition-colors"
                title={t.clear}
              >
                <Trash2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label={t.close}
                onClick={() => setOpen(false)}
                className="rounded-md p-1.5 hover:bg-primary-foreground/15 transition-colors"
                title={t.close}
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div
            ref={scrollRef}
            className="flex-1 overflow-y-auto px-3 py-3 space-y-3 bg-muted/30"
          >
            {messages.map((m) => (
              <div
                key={m.id}
                className={cn(
                  "flex gap-2",
                  m.role === "user" ? "flex-row-reverse" : "flex-row"
                )}
              >
                <div
                  className={cn(
                    "flex h-7 w-7 shrink-0 items-center justify-center rounded-full",
                    m.role === "user"
                      ? "bg-secondary text-secondary-foreground"
                      : "bg-primary text-primary-foreground"
                  )}
                >
                  {m.role === "user" ? <User className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
                </div>
                <div
                  className={cn(
                    "max-w-[80%] rounded-xl px-3 py-2 text-sm leading-6 whitespace-pre-wrap break-words",
                    m.role === "user"
                      ? "bg-primary text-primary-foreground"
                      : m.status === "error" || m.status === "rate"
                      ? "bg-destructive/10 text-destructive border border-destructive/30"
                      : "bg-background border"
                  )}
                >
                  {m.content}
                  <div
                    className={cn(
                      "mt-1 text-[10px] opacity-60",
                      m.role === "user" ? "text-right" : "text-left"
                    )}
                  >
                    {formatTime(m.ts, lang)}
                  </div>
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex gap-2 flex-row">
                <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <Bot className="h-4 w-4" />
                </div>
                <div className="rounded-xl bg-background border px-3 py-2 text-sm">
                  <span className="inline-flex gap-1">
                    <span className="h-2 w-2 animate-bounce rounded-full bg-primary/60 [animation-delay:-0.2s]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-primary/60 [animation-delay:-0.1s]" />
                    <span className="h-2 w-2 animate-bounce rounded-full bg-primary/60" />
                  </span>
                </div>
              </div>
            )}

            {!loading && showSuggestions && messages.length === 1 && (
              <div className="pt-1 space-y-1.5">
                <div className="text-[11px] text-muted-foreground px-1">
                  {lang === "ar" ? "اقتراحات:" : "Suggestions:"}
                </div>
                {suggestions.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => send(s)}
                    className="block w-full rounded-lg border bg-background px-3 py-2 text-right text-xs hover:bg-accent transition-colors"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Composer */}
          <form
            onSubmit={onSubmit}
            className="border-t bg-background p-2 rounded-b-2xl"
          >
            <div className="flex items-end gap-2">
              <textarea
                ref={inputRef}
                dir={dir}
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder={t.placeholder}
                rows={1}
                maxLength={1500}
                className="flex-1 resize-none rounded-lg border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/40 max-h-28"
                disabled={loading}
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                aria-label={t.open}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground disabled:opacity-40 hover:bg-primary/90 transition-colors"
              >
                <Send className={cn("h-4 w-4", dir === "rtl" && "rotate-180")} />
              </button>
            </div>
            {lastMsg?.status === "error" && (
              <button
                type="button"
                onClick={handleRetryLast}
                className="mt-1.5 inline-flex items-center gap-1 text-xs text-primary hover:underline"
              >
                <RotateCcw className="h-3 w-3" />
                {t.retry}
              </button>
            )}
            {meta && meta.opportunitiesFound !== undefined && (
              <div className="mt-1 text-[10px] text-muted-foreground">
                {lang === "ar"
                  ? `عُثر على ${meta.opportunitiesFound} من أصل ${meta.totalOpportunities ?? 0} فرصة.`
                  : `Found ${meta.opportunitiesFound} of ${meta.totalOpportunities ?? 0} opportunities.`}
              </div>
            )}
          </form>
        </div>
      )}
    </>
  );
}
