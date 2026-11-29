// =====================================================================
//  Mubadirati Assistant — Static bilingual knowledge base
//  Small, deterministic set of platform procedures and policies that the
//  assistant should be able to answer regardless of the database search
//  result. These mirror the seeded FAQs (and only contain facts that
//  are true about the platform). Adding this block ensures procedural
//  questions like "how do I register my organization?" get a useful
//  answer in BOTH Arabic and English without inventing anything.
// =====================================================================

export interface KnowledgeItem {
  id: string;
  // Canonical question in both languages for matching.
  questionsAr: string[];
  questionsEn: string[];
  // Concise factual answer in both languages.
  answerAr: string;
  answerEn: string;
  // Keyword triggers used by the matcher.
  keywords: string[];
}

export const KNOWLEDGE: KnowledgeItem[] = [
  {
    id: "what-is",
    questionsAr: ["ما هي مبادرتي", "ما هو مبادرتي", "عن المنصة"],
    questionsEn: ["what is mubadirati", "about the platform", "what is this platform"],
    keywords: ["مبادرتي", "mubadirati", "what", "ما"],
    answerAr:
      "مبادرتي منصة عربية مستقلة للتطوّع والمبادرات المجتمعية. تجمع بين فرص التطوّع المنشورة من المؤسسات والمبادرات الفردية في مكان واحد، وتمكّن الأفراد من البحث، التقديم، وإطلاق مبادراتهم الخاصة. المنصة مجانية بالكامل للأفراد والمؤسسات.",
    answerEn:
      "Mubadirati is an independent Arabic volunteering and community initiative platform. It brings together volunteering opportunities posted by organizations and individual-led initiatives in one place, and lets people search, apply, and launch their own initiatives. The platform is completely free for both individuals and organizations.",
  },
  {
    id: "register-org",
    questionsAr: [
      "كيف أسجّل مؤسستي",
      "كيف أسجل مؤسسة",
      "تسجيل مؤسسة",
      "انضم كمؤسسة",
    ],
    questionsEn: [
      "how do i register my organization",
      "register organization",
      "sign up as organization",
      "join as organization",
    ],
    keywords: ["register", "organization", "مؤسسة", "تسجيل", "register", "org"],
    answerAr:
      'لتسجيل مؤسستك: اضغط زر "انضم إلينا" في الأعلى ثم اختر "مؤسسة". ستحتاج إلى اسم المؤسسة، بريد إلكتروني، وكلمة مرور. بعد التسجيل يمكنك نشر فرص التطوّع مباشرة من لوحة تحكم المؤسسة على المسار /dashboard. رابط التسجيل المباشر: /register.',
    answerEn:
      'To register your organization: click the "Join Us" button at the top and choose "Organization". You will need the organization name, an email, and a password. After registering you can post volunteering opportunities directly from the organization dashboard at /dashboard. Direct registration link: /register.',
  },
  {
    id: "apply-volunteer",
    questionsAr: [
      "كيف أتطوّع لفرصة",
      "كيف اتطوع",
      "التقديم على فرصة",
      "كيف أقدم على فرصة",
    ],
    questionsEn: [
      "how do i apply to a volunteer opportunity",
      "how to apply",
      "how do i volunteer",
      "apply for opportunity",
    ],
    keywords: ["apply", "volunteer", "تطوع", "تطوّع", "قدم", "تقديم"],
    answerAr:
      'لتتطوّع لفرصة: تصفّح الفرص من الصفحة الرئيسية أو صفحة البحث على /search، اختر الفرصة التي تناسبك، ثم اضغط زر "قدّم على الفرصة" في صفحة التفاصيل. يجب تسجيل الدخول أولاً بحساب متطوّع. ستصل المؤسسة إشعاراً بطلبك وسترد عبر الإشعارات داخل لوحة التحكم.',
    answerEn:
      'To volunteer for an opportunity: browse opportunities from the homepage or the search page at /search, choose one that fits you, then click the "Apply" button on the detail page. You must be logged in with a volunteer account first. The organization will receive a notification about your application and will respond via in-dashboard notifications.',
  },
  {
    id: "create-initiative",
    questionsAr: ["كيف أنشئ مبادرة", "كيف اطلق مبادرة", "اطلاق مبادرة"],
    questionsEn: [
      "how do i create an initiative",
      "how to launch an initiative",
      "start an initiative",
    ],
    keywords: ["initiative", "create", "launch", "مبادرة", "أنشئ", "أطلق"],
    answerAr:
      'لإنشاء مبادرة: بعد تسجيل الدخول كمتطوّع، اذهب إلى صفحة "أطلق مبادرة" على /initiatives/new. املأ تفاصيل مبادرتك (العنوان، الوصف، المدينة، التاريخ) ثم انشرها. سيتمكّن المتطوّعون من الانضمام إليها مباشرة من صفحتها.',
    answerEn:
      'To create an initiative: after logging in as a volunteer, go to the "Launch Initiative" page at /initiatives/new. Fill in your initiative details (title, description, city, date) and publish it. Volunteers will be able to join it directly from its page.',
  },
  {
    id: "opp-vs-init",
    questionsAr: ["ما الفرق بين الفرصة والمبادرة", "الفرق بين فرصة ومبادرة"],
    questionsEn: [
      "what's the difference between an opportunity and an initiative",
      "opportunity vs initiative",
    ],
    keywords: ["difference", "opportunity", "initiative", "الفرق", "فرصة", "مبادرة"],
    answerAr:
      "الفرصة تُنشر من مؤسسة غير ربحية مسجّلة وتُدار من لوحة تحكم المؤسسة. المبادرة يطلقها أي فرد من المجتمع ويمكن للجميع الانضمام إليها. كلاهما يظهر في المنصة لكن لوحة التحكم والإدارة تختلف.",
    answerEn:
      "An opportunity is posted by a registered non-profit organization and managed from the organization dashboard. An initiative is launched by any individual community member and anyone can join it. Both appear on the platform but the management and dashboards differ.",
  },
  {
    id: "is-free",
    questionsAr: ["هل المنصة مجانية", "هل هناك رسوم", "تكلفة"],
    questionsEn: ["is the platform free", "are there fees", "cost", "pricing"],
    keywords: ["free", "fees", "cost", "مجانية", "مجاني", "رسوم", "تكلفة"],
    answerAr: "نعم، مبادرتي مجانية بالكامل للأفراد والمؤسسات. لا توجد رسوم خفية ولا اشتراكات.",
    answerEn:
      "Yes, Mubadirati is completely free for both individuals and organizations. There are no hidden fees and no subscriptions.",
  },
  {
    id: "data-safety",
    questionsAr: ["هل بياناتي آمنة", "أمان البيانات", "خصوصية"],
    questionsEn: ["is my data safe", "data safety", "privacy", "security"],
    keywords: ["safe", "security", "privacy", "data", "آمنة", "أمان", "خصوصية", "بيانات"],
    answerAr:
      "كلمات المرور تُخزّن مشفّرة بـ bcrypt، والجلسات تُدار بـ JWT في cookies آمنة. لا نشارك بياناتك مع أي طرف ثالث، والمنصة لا تعتمد على أي خدمات خارجية في المصادقة.",
    answerEn:
      "Passwords are stored hashed with bcrypt, and sessions are managed with JWT in secure cookies. Your data is never shared with third parties, and the platform's authentication does not rely on any external services.",
  },
  {
    id: "contact-support",
    questionsAr: ["كيف أتواصل مع الدعم", "تواصل معنا", "الدعم"],
    questionsEn: ["how do i contact support", "contact us", "support", "help"],
    keywords: ["contact", "support", "help", "تواصل", "دعم", "مساعدة"],
    answerAr:
      'للتواصل مع الدعم استخدم صفحة "تواصل معنا" على /contact-us. نرد على جميع الرسائل خلال 48 ساعة. للأمور العاجلة، يرجى ذكر ذلك في عنوان الرسالة.',
    answerEn:
      'To contact support, use the "Contact Us" page at /contact-us. We reply to all messages within 48 hours. For urgent matters, please mention it in the message subject.',
  },
];

/**
 * Returns the best matching knowledge item for a free-text query, or null.
 * Matching is conservative: we look for either a direct question match
 * or keyword overlap, and prefer items with the highest overlap count.
 */
export function matchKnowledge(query: string): KnowledgeItem | null {
  const q = query.toLowerCase().trim();
  if (!q) return null;
  let best: { item: KnowledgeItem; score: number } | null = null;
  for (const item of KNOWLEDGE) {
    let score = 0;
    for (const qAr of item.questionsAr) {
      if (q.includes(qAr.toLowerCase())) score += 5;
    }
    for (const qEn of item.questionsEn) {
      if (q.includes(qEn.toLowerCase())) score += 5;
    }
    for (const kw of item.keywords) {
      if (q.includes(kw.toLowerCase())) score += 1;
    }
    if (score > 0 && (!best || score > best.score)) {
      best = { item, score };
    }
  }
  return best?.item ?? null;
}

/**
 * Returns knowledge items whose answer is most relevant to the query.
 * Used to enrich the AI context block.
 */
export function relevantKnowledge(query: string, limit = 3): KnowledgeItem[] {
  const q = query.toLowerCase().trim();
  if (!q) return [];
  const scored: { item: KnowledgeItem; score: number }[] = [];
  for (const item of KNOWLEDGE) {
    let score = 0;
    for (const kw of item.keywords) {
      if (q.includes(kw.toLowerCase())) score += 1;
    }
    for (const qAr of item.questionsAr) {
      if (q.includes(qAr.toLowerCase())) score += 3;
    }
    for (const qEn of item.questionsEn) {
      if (q.includes(qEn.toLowerCase())) score += 3;
    }
    if (score > 0) scored.push({ item, score });
  }
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.item);
}
