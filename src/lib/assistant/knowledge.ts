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
    keywords: ["مبادرتي", "mubadirati", "عن المنصة", "ما هي مبادرتي"],
    answerAr:
      "مبادرتي منصة يمنية تحتضن المتطوعين والمبادرات والمؤسسات في مكان واحد. تجمع بين فرص التطوّع المنشورة من المؤسسات والمبادرات الفردية، وتمكّن الأفراد من البحث، التقديم، وإطلاق مبادراتهم الخاصة. المنصة مجانية بالكامل.",
    answerEn:
      "Mubadirati is an Arabic volunteering and community initiative platform. It brings together volunteering opportunities posted by organizations and individual-led initiatives in one place, and lets people search, apply, and launch their own initiatives. The platform is completely free for both individuals and organizations.",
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
  {
    id: "register-volunteer",
    questionsAr: ["كيف أسجّل حساب", "كيف أنشئ حساب", "تسجيل متطوع", "إنشاء حساب"],
    questionsEn: ["how do i register", "how to sign up", "create account", "register volunteer"],
    keywords: ["register", "sign up", "account", "تسجيل", "حساب", "أنشئ"],
    answerAr:
      'لتسجيل حساب متطوّع: اضغط "انضم إلينا" في الأعلى ثم اختر "متطوّع". ستحتاج بريدًا إلكترونيًا وكلمة مرور (8 أحرف على الأقل). بعد التسجيل يمكنك البحث عن الفرص والتقديم عليها مباشرة.',
    answerEn:
      'To register a volunteer account: click "Join Us" at the top and choose "Volunteer". You need an email and a password (at least 8 characters). After registering you can search for opportunities and apply directly.',
  },
  {
    id: "login-logout",
    questionsAr: ["كيف أسجّل الدخول", "كيف اخروج", "نسيت كلمة المرور", "تسجيل خروج"],
    questionsEn: ["how do i log in", "how to log out", "forgot password", "sign out"],
    keywords: ["login", "logout", "password", "دخول", "خروج", "كلمة المرور"],
    answerAr:
      'لتسجيل الدخول اضغط "تسجيل الدخول" في الأعلى وأدخل بريدك وكلمة مرورك. لتسجيل الخروج اضغط اسمك في الأعلى ثم "تسجيل الخروج". ملاحظة: استعادة كلمة المرور غير متوفرة حاليًا — تواصل مع الدعم عبر صفحة "تواصل معنا" إن نسيتها.',
    answerEn:
      'To log in click "Login" at the top and enter your email and password. To log out click your name at the top then "Logout". Note: password recovery is not yet available — contact support via the "Contact Us" page if you forget it.',
  },
  {
    id: "application-status",
    questionsAr: ["ما حال تقديمي", "كيف أعرف حالة طلبي", "متى يردون علي", "حالة التقديم"],
    questionsEn: ["what is my application status", "application status", "when will they reply"],
    keywords: ["status", "application", "حالة", "تقديم", "طلب"],
    answerAr:
      'للتحقق من حالة تقديمك: ادخل لوحة التحكم ثم اختر "تقديماتي". ستجد كل تقديماتك مع حالتها (قيد المراجعة، مقبول، مرفوض، منسحب). المؤسسات ترد عبر الإشعارات داخل المنصة.',
    answerEn:
      'To check your application status: go to the dashboard then choose "My Applications". You will see all your applications with their status (pending, accepted, rejected, withdrawn). Organizations respond via in-platform notifications.',
  },
  {
    id: "withdraw-application",
    questionsAr: ["كيف أسحب تقديمي", "سحب الطلب", "إلغاء التقديم"],
    questionsEn: ["how to withdraw application", "cancel application", "withdraw"],
    keywords: ["withdraw", "cancel", "سحب", "إلغاء"],
    answerAr:
      'لسحب تقديم: ادخل لوحة التحكم ← "تقديماتي" ← اختر التقديم ← اضغط "سحب". لا يمكن استرجاع التقديم بعد سحبه لكن يمكنك التقديم من جديد على نفس الفرصة.',
    answerEn:
      'To withdraw an application: go to Dashboard ← "My Applications" ← select the application ← click "Withdraw". The application cannot be restored after withdrawal but you can apply again to the same opportunity.',
  },
  {
    id: "org-manage-applications",
    questionsAr: ["كيف أقبل متطوع", "كيف أرفض تقديم", "إدارة المتقدمين", "قبول متطوع"],
    questionsEn: ["how to accept volunteer", "reject application", "manage applicants"],
    keywords: ["accept", "reject", "manage", "اقبل", "ارفض", "المتقدمين"],
    answerAr:
      'لإدارة المتقدمين على فرصك: ادخل لوحة التحكم ← "المتقدّمون". ستجد كل التقديمات على فرصك مع أسماء المتطوعين. اضغط "قبول" أو "رفض" بجانب كل تقديم. سيصل المتطوع إشعار فوري بقرارك.',
    answerEn:
      'To manage applicants for your opportunities: go to Dashboard ← "Applicants". You will see all applications for your opportunities with volunteer names. Click "Accept" or "Reject" next to each application. The volunteer receives an instant notification of your decision.',
  },
  {
    id: "roles-permissions",
    questionsAr: ["ما هي الأدوار", "ما الفرق بين الأدوار", "صلاحيات المتطوع", "صلاحيات المؤسسة"],
    questionsEn: ["what are the roles", "role permissions", "volunteer vs org admin"],
    keywords: ["role", "permissions", "admin", "أدوار", "صلاحيات", "دور"],
    answerAr:
      'للمنصة أربعة أدوار: (1) متطوّع — يبحث ويتقدّم على الفرص ويُطلق مبادرات. (2) مسؤول مؤسسة — ينشر فرص التطوّع ويُدير المتقدمين. (3) مدير — يدير المستخدمين والمؤسسات والفرص والرسائل. (4) مدير عام — يدير كل شيء بما فيه إعدادات الموقع وإدارة المدراء. لا يمكن لمستخدم تغيير دور نفسه.',
    answerEn:
      'The platform has four roles: (1) Volunteer — searches and applies to opportunities and launches initiatives. (2) Org admin — posts volunteering opportunities and manages applicants. (3) Admin — manages users, organizations, opportunities, and messages. (4) Super admin — manages everything including site settings and admin management. A user cannot change their own role.',
  },
  {
    id: "categories-list",
    questionsAr: ["ما هي التصنيفات", "ما الفئات", "أنواع التطوع"],
    questionsEn: ["what categories", "types of volunteering", "categories list"],
    keywords: ["category", "categories", "تصنيف", "فئة", "فئات"],
    answerAr:
      'المنصة تصنّف الفرص والمبادرات إلى 10 فئات: التعليم ومحو الأمية، البيئة والاستدامة، الصحة والإسعاف، الإغاثة والطوارئ، الطفولة والشباب، كبار السن، ذوو الاحتياجات الخاصة، الحيوان والأرفق به، الفنون والثقافة، التقنية والمهارات الرقمية. يمكنك الفلترة حسب الفئة في صفحة البحث.',
    answerEn:
      'The platform categorizes opportunities and initiatives into 10 categories: Education & Literacy, Environment & Sustainability, Health & First Aid, Relief & Emergencies, Children & Youth, Elderly, Special Needs, Animals, Arts & Culture, Technology & Digital Skills. You can filter by category on the search page.',
  },
  {
    id: "remote-volunteer",
    questionsAr: ["هل يوجد تطوع عن بعد", "تطوع اونلاين", "تطوع من المنزل"],
    questionsEn: ["remote volunteering", "online volunteer", "virtual opportunities"],
    keywords: ["remote", "virtual", "online", "عن بعد", "اونلاين", "افتراضي"],
    answerAr:
      'نعم، بعض الفرص عن بُعد. في صفحة البحث استخدم فلتر "عن بُعد فقط" لإظهارها. الفرص الافتراضية لا تتطلب حضورًا في موقع محدد.',
    answerEn:
      'Yes, some opportunities are remote. On the search page use the "Remote only" filter to show them. Virtual opportunities do not require attendance at a physical location.',
  },
  {
    id: "org-verification",
    questionsAr: ["كيف أوثّق مؤسستي", "ما هو التوثيق", "علامة التوثيق"],
    questionsEn: ["how to verify organization", "what is verification", "verified badge"],
    keywords: ["verify", "verification", "verified", "توثيق", "موثق", "موثّقة"],
    answerAr:
      'التوثيق علامة تمنحها إدارة المنصة للمؤسسات بعد التحقق من صحتها. المؤسسات الموثّقة تظهر بعلامة خضراء بجانب اسمها. لا يمكن للمؤسسة توثيق نفسها — التوثيق يتم من لوحة الإدارة فقط.',
    answerEn:
      'Verification is a badge granted by the platform admin to organizations after confirming their legitimacy. Verified organizations show a green badge next to their name. An organization cannot verify itself — verification is done only from the admin console.',
  },
  {
    id: "opportunity-lifecycle",
    questionsAr: ["ما حالات الفرصة", "كيف أغلق فرصة", "أرشفة فرصة"],
    questionsEn: ["opportunity status", "close opportunity", "archive"],
    keywords: ["status", "close", "archive", "حالة", "غلق", "أرشفة"],
    answerAr:
      'للفرص أربع حالات: مفتوحة (تقبل التقديم)، مغلقة (توقفت مؤقتًا)، مؤرشفة (انتهت)، مسودة (لم تُنشر بعد). لتغيير حالة فرصتك: لوحة التحكم ← "فرصي" ← اختر الفرصة ← غيّر الحالة. لا تظهر الفرص المغلقة أو المؤرشفة في البحث العام.',
    answerEn:
      'Opportunities have four statuses: Open (accepts applications), Closed (temporarily stopped), Archived (ended), Draft (not yet published). To change your opportunity status: Dashboard ← "My Opportunities" ← select the opportunity ← change status. Closed and archived opportunities do not appear in public search.',
  },
  {
    id: "notifications-info",
    questionsAr: ["كيف أرى إشعاراتي", "أين الإشعارات", "كيف تعمل الإشعارات"],
    questionsEn: ["how to see notifications", "where are notifications", "how notifications work"],
    keywords: ["notification", "notifications", "إشعار", "إشعارات"],
    answerAr:
      'الإشعارات تظهر كأيقونة جرس في الأعلى. تصلك إشعارات عند: تقديم متطوّع على فرصتك، قبول/رفض تقديمك، انضمام مشارك لمبادرتك. اضغط الأيقونة لرؤية آخر الإشعارات، و"وضع الكل كمقروء" لمسحها.',
    answerEn:
      'Notifications appear as a bell icon at the top. You get notifications when: a volunteer applies to your opportunity, your application is accepted/rejected, a participant joins your initiative. Click the icon to see the latest notifications, and "Mark all as read" to clear them.',
  },
  {
    id: "image-upload-info",
    questionsAr: ["كيف أرفع صورة", "حجم الصور", "صورة الفرصة"],
    questionsEn: ["how to upload image", "image size", "opportunity image"],
    keywords: ["image", "upload", "picture", "صورة", "رفع"],
    answerAr:
      'لرفع صورة لفرصة أو مبادرة أو ملفك الشخصي: اضغط على حقل الصورة في نموذج الإنشاء/التعديل واختر ملفًا. الصيغ المقبولة: JPEG، PNG، WebP. الحد الأقصى 5 ميغابايت. تُحسَّن الصور تلقائيًا (تُصغّر إلى 1280px وتُحوّل إلى WebP) لأداء أسرع.',
    answerEn:
      'To upload an image for an opportunity, initiative, or your profile: click the image field in the create/edit form and choose a file. Accepted formats: JPEG, PNG, WebP. Maximum size 5 MB. Images are automatically optimized (resized to 1280px and converted to WebP) for faster performance.',
  },
  {
    id: "assistant-itself",
    questionsAr: ["من أنت", "ماذا تستطيع", "ما هي قدراتك", "هل أنت روبوت"],
    questionsEn: ["who are you", "what can you do", "your capabilities", "are you a bot"],
    keywords: ["who", "capabilities", "bot", "ai", "من أنت", "قدرات", "روبوت"],
    answerAr:
      'أنا مساعد مبادرتي، روبوت محادثة استشاري. أستطيع: مساعدتك في البحث عن فرص التطوّع، شرح كيفية التسجيل والتقديم، الإجابة عن أسئلة عامة عن المنصة. لا أستطيع: إنشاء أو تعديل أو حذف أي سجل، القبول أو الرفض نيابة عنك، الوصول لبياناتك الخاصة. أجيب بالعربية والإنجليزية تلقائيًا.',
    answerEn:
      'I am Mubadirati Assistant, an advisory chatbot. I can: help you search for volunteering opportunities, explain how to register and apply, answer general questions about the platform. I cannot: create, edit, or delete any record, accept or reject on your behalf, access your private data. I reply in Arabic and English automatically.',
  },
  {
    id: "cannot-do",
    questionsAr: ["هل يمكنك تسجيلي", "اقبل هذا المتطوع", "احذف فرصتي", "غيّر كلمة مروري"],
    questionsEn: ["can you register me", "accept this volunteer", "delete my opportunity", "change my password"],
    keywords: ["register me", "delete", "change", "سجلني", "احذف", "غيّر"],
    answerAr:
      'لا أستطيع تنفيذ أي عملية كتابة. أنا مساعد استشاري فقط — لا أنشئ أو أعدّل أو أحذف سجلات. للتسجيل اذهب لصفحة التسجيل، لقبول متطوع ادخل لوحة التحكم، لحذف فرصة استخدم زر الحذف في صفحة الفرصة، لتغيير كلمة المرور تواصل مع الدعم (الميزة قيد التطوير).',
    answerEn:
      'I cannot perform any write operation. I am advisory only — I do not create, edit, or delete records. To register go to the register page, to accept a volunteer use the dashboard, to delete an opportunity use the delete button on the opportunity page, to change your password contact support (feature in development).',
  },
  {
    id: "platform-features",
    questionsAr: ["ماذا تقدم المنصة", "ميزات المنصة", "ما فوائد المنصة"],
    questionsEn: ["what does the platform offer", "platform features", "benefits"],
    keywords: ["features", "offer", "benefits", "ميزات", "فوائد", "تقدم"],
    answerAr:
      'مبادرتي تقدم: (1) بحث متقدم عن فرص التطوّع مع فلترة بالمدينة والفئة وعن بُعد. (2) تسجيل مؤسسات ومتطوعين. (3) إطلاق مبادرات فردية. (4) لوحة تحكم للمتطوعين تتابع تقديماتهم. (5) لوحة تحكم للمؤسسات تدير الفرص والمتقدمين. (6) إشعارات داخلية فورية. (7) مساعد ذكاء اصطناعي استشاري. كل ذلك مجانًا بالكامل.',
    answerEn:
      'Mubadirati offers: (1) advanced search for volunteering opportunities with city, category, and remote filters. (2) Registration for organizations and volunteers. (3) Launching individual initiatives. (4) A volunteer dashboard to track applications. (5) An organization dashboard to manage opportunities and applicants. (6) Instant in-platform notifications. (7) An advisory AI assistant. All completely free.',
  },
  {
    id: "no-mobile-app",
    questionsAr: ["هل يوجد تطبيق جوال", "تطبيق للهاتف", "PWA"],
    questionsEn: ["is there a mobile app", "phone app", "PWA"],
    keywords: ["mobile", "app", "phone", "جوال", "هاتف", "تطبيق"],
    answerAr:
      'لا يوجد تطبيق جوال حاليًا. المنصة تعمل على المتصفح في الجوال والكمبيوتر وتتكيف مع جميع أحجام الشاشات. تطبيق جوال ووضع PWA قيد التخطيط المستقبلي.',
    answerEn:
      'There is no mobile app currently. The platform works in the browser on mobile and desktop and adapts to all screen sizes. A mobile app and PWA mode are planned for the future.',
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
