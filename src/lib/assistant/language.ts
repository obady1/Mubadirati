// =====================================================================
//  Mubadirati Assistant — Language detection utility
//  Detects whether a message is Arabic or English so the assistant can
//  reply in the same language automatically.
// =====================================================================

/**
 * Returns "ar" if the message contains a meaningful proportion of Arabic
 * characters, otherwise "en". Mixed messages default to the dominant script.
 * Latin-only digits, punctuation and whitespace are ignored.
 */
export function detectLanguage(text: string): "ar" | "en" {
  if (!text) return "ar"; // platform default is Arabic
  const arabicChars = (text.match(/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/g) || []).length;
  const latinChars = (text.match(/[A-Za-z]/g) || []).length;
  if (arabicChars === 0 && latinChars === 0) return "ar";
  return arabicChars >= latinChars ? "ar" : "en";
}

/**
 * Direction for a given language, used by the UI to flip between RTL/LTR.
 */
export function dirFor(lang: "ar" | "en"): "rtl" | "ltr" {
  return lang === "ar" ? "rtl" : "ltr";
}

/**
 * Localized UI strings used by the assistant widget and the backend
 * welcome message. Keep keys symmetrical across the two languages.
 */
export const STRINGS = {
  ar: {
    title: "مساعد مبادرتي",
    subtitle: "مساعدك الذكي لمنصة التطوّع",
    placeholder: "اكتب رسالتك هنا...",
    welcomeAuthenticated: (name: string) =>
      `أهلاً ${name}! أنا مساعد مبادرتي. كيف أساعدك اليوم؟ يمكنني البحث عن فرص تطوّع، شرح كيفية استخدام المنصة، أو الإجابة عن أسئلتك.`,
    welcomeGuest:
      "أهلاً بك! أنا مساعد مبادرتي. يمكنني مساعدتك في البحث عن فرص التطوّع، شرح المنصة، أو الإجابة عن أسئلتك العامة.",
    thinking: "يفكّر...",
    send: "إرسال",
    clear: "مسح المحادثة",
    close: "إغلاق",
    open: "افتح المساعد",
    retry: "إعادة المحاولة",
    errorOccurred: "حدث خطأ أثناء معالجة رسالتك. يرجى المحاولة مرة أخرى.",
    rateLimited: "لقد أرسلت رسائل كثيرة. يرجى الانتظار قليلاً قبل المحاولة مرة أخرى.",
    sessionCleared: "تم مسح المحادثة.",
    suggestedQuestions: [
      "ما هي فرص التطوّع المتاحة؟",
      "كيف أسجّل مؤسستي؟",
      "كيف أتطوّع لفرصة؟",
      "ما الفرق بين الفرصة والمبادرة؟",
    ],
  },
  en: {
    title: "Mubadirati Assistant",
    subtitle: "Your smart volunteering helper",
    placeholder: "Type your message here...",
    welcomeAuthenticated: (name: string) =>
      `Hello ${name}! I'm the Mubadirati Assistant. How can I help today? I can search volunteering opportunities, explain how the platform works, or answer your questions.`,
    welcomeGuest:
      "Hello! I'm the Mubadirati Assistant. I can help you find volunteering opportunities, explain the platform, or answer general questions.",
    thinking: "Thinking...",
    send: "Send",
    clear: "Clear chat",
    close: "Close",
    open: "Open assistant",
    retry: "Retry",
    errorOccurred: "An error occurred while processing your message. Please try again.",
    rateLimited: "You've sent too many messages. Please wait a moment before trying again.",
    sessionCleared: "Conversation cleared.",
    suggestedQuestions: [
      "What volunteering opportunities are available?",
      "How do I register my organization?",
      "How do I apply to a volunteer opportunity?",
      "What's the difference between an opportunity and an initiative?",
    ],
  },
} as const;
