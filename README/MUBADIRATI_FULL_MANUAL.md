# دليل منصة مبادرتي الشامل — شرح كل ملف وكيفية تعديله

> هذا الدليل مكتوب لمطوّر متوسط المستوى يبدأ مع المشروع لأول مرة.
> يشرح كل ملف في المشروع: فكرته، وظيفته، كيف تعدّله بأمان، وكيف تتجنّب الأخطاء الشائعة.
> اللغة: عربية مع المصطلحات التقنية بالإنجليزية بين قوسين عند الحاجة.

---

## فهرس المحتويات

1. [نظرة عامة على المشروع](#1-نظرة-عامة-على-المشروع)
2. [شجرة المشروع الكاملة](#2-شجرة-المشروع-الكاملة)
3. [ملفات الإعداد الجذرية (Root Config Files)](#3-ملفات-الإعداد-الجذرية)
4. [مجلد prisma/ — قاعدة البيانات](#4-مجلد-prisma--قاعدة-البيانات)
5. [مجلد public/ — الأصول العامة](#5-مجلد-public--الأصول-العامة)
6. [مجلد scripts/ — السكربتات المساعدة](#6-مجلد-scripts--السكربتات-المساعدة)
7. [مجلد src/lib/ — المكتبات والمنطق](#7-مجلد-srclib--المكتبات-والمنطق)
8. [مجلد src/components/ — مكوّنات الواجهة](#8-مجلد-srccomponents--مكوّنات-الواجهة)
9. [مجلد src/app/ — الصفحات ومسارات API](#9-مجلد-srcapp--الصفحات-ومسارات-api)
10. [مجلد src/hooks/ — خطّافات React](#10-مجلد-srchooks--خطّافات-react)
11. [ملفات التوثيق](#11-ملفات-التوثيق)
12. [كيفية تشغيل المشروع خطوة بخطوة](#12-كيفية-تشغيل-المشروع)
13. [كيفية التعديل بأمان وتجنّب الأخطاء](#13-كيفية-التعديل-بأمان)
14. [الأسئلة الشائعة وحلّ المشكلات](#14-الأسئلة-الشائعة)

---

## 1. نظرة عامة على المشروع

**مبادرتي** منصة عربية مستقلة للتطوّع والمبادرات المجتمعية. تربط بين:
- **المتطوّعين** الذين يبحثون عن فرص تطوّع
- **المؤسسات** غير الربحية التي تنشر فرصاً تطوّعية
- **المبادرين** الذين يطلقون مبادراتهم الخاصة
- **المدير** الذي يدير المنصة

### التقنيات المستخدمة

| التقنية | الإصدار | الوظيفة |
|---------|---------|---------|
| Next.js | 16 | إطار العمل الأساسي (App Router) |
| React | 19 | مكتبة الواجهة |
| TypeScript | 5 | لغة البرمجة (نوع آمن) |
| Tailwind CSS | 4 | تنسيق الواجهة |
| shadcn/ui | New York | مكتبة مكوّنات جاهزة |
| Prisma | 6 | ORM للتعامل مع قاعدة البيانات |
| SQLite | — | قاعدة بيانات التطوير (تبدّل إلى PostgreSQL للإنتاج) |
| JWT + bcrypt | — | المصادقة والتشفير |
| z-ai-web-dev-sdk | 0.0.18 | المساعد الذكي |
| sharp | 0.34 | معالجة الصور |

### الأدوار الثلاثة للمستخدمين

1. **VOLUNTEER** (متطوّع) — يبحث ويتقدّم على الفرص، ينشئ مبادرات
2. **ORG_ADMIN** (مسؤول مؤسسة) — ينشر فرص التطوّع ويدير الطلبات
3. **ADMIN** (مدير المنصة) — يدير المستخدمين والمؤسسات والفرص والرسائل

---

## 2. شجرة المشروع الكاملة

```
mubadirati/
│
├── .env.example                    # قالب متغيرات البيئة
├── .gitignore                      # ملفات لا تُرفع لـ git
├── ARCHITECTURE.md                 # توثيق البنية الأصلية
├── ASSISTANT_DEPLOYMENT.md         # دليل نشر المساعد الذكي
├── Caddyfile                       # إعداد خادم Caddy العكسي
├── components.json                 # إعداد shadcn/ui
├── DEPLOYMENT.md                   # دليل النشر الأصلي
├── eslint.config.mjs               # إعداد فاحص الكود
├── GITHUB.md                       # دليل الرفع على GitHub
├── mubadirati.postman_collection.json  # مجموعة اختبارات Postman
├── next-env.d.ts                   # أنواع TypeScript لـ Next.js
├── next.config.ts                  # إعداد Next.js
├── package.json                    # تبعيات المشروع والأوامر
├── postcss.config.mjs              # إعداد PostCSS
├── README.md                       # README الأصلي
├── tailwind.config.ts              # إعداد Tailwind (موجود لكن غير مستخدم في v4)
├── tsconfig.json                   # إعداد TypeScript
│
├── prisma/
│   └── schema.prisma               # هيكل قاعدة البيانات (الجداول والعلاقات)
│
├── public/                         # ملفات تُقدَّم مباشرة للمتصفح
│   ├── favicon.svg
│   ├── logo.svg
│   ├── robots.txt
│   ├── images/                     # 8 صور JPG للمنصة
│   │   ├── hero-volunteers.jpg
│   │   ├── opp-arabic-teaching.jpg
│   │   ├── opp-graphic-designer.jpg
│   │   ├── opp-beach-cleanup.jpg
│   │   ├── opp-food-distribution.jpg
│   │   ├── opp-digital-skills.jpg
│   │   ├── opp-elderly-care.jpg
│   │   └── init-books-library.jpg
│   ├── placeholders/               # 5 صور SVG بديلة عند تعطل الصورة
│   │   ├── opportunity.svg
│   │   ├── initiative.svg
│   │   ├── organization.svg
│   │   ├── user.svg
│   │   └── general.svg
│   └── uploads/                    # صور يرفعها المستخدمون (تنشأ وقت التشغيل)
│
├── scripts/
│   ├── init-git.sh                 # تهيئة git محلياً
│   ├── pack-for-github.sh          # تعبئة المشروع في ZIP نظيف
│   └── seed.ts                     # تعبئة قاعدة البيانات ببيانات تجريبية
│
└── src/                            # الكود المصدري
    ├── app/                        # صفحات ومسارات Next.js App Router
    │   ├── layout.tsx              # القالب الجذري لكل الصفحات
    │   ├── page.tsx                # الصفحة الرئيسية (/)
    │   ├── globals.css             # تنسيقات عامة + ألوان الهوية
    │   ├── login/page.tsx          # صفحة تسجيل الدخول
    │   ├── register/page.tsx       # صفحة التسجيل
    │   ├── search/page.tsx         # صفحة البحث عن فرص
    │   ├── faqs/page.tsx           # الأسئلة الشائعة
    │   ├── contact-us/page.tsx     # التواصل معنا
    │   ├── terms/page.tsx          # الشروط والأحكام
    │   ├── opportunities/
    │   │   └── [id]/page.tsx       # تفاصيل فرصة تطوّع
    │   ├── organizations/
    │   │   └── [slug]/page.tsx     # صفحة مؤسسة
    │   ├── initiatives/
    │   │   ├── page.tsx            # قائمة المبادرات
    │   │   ├── new/page.tsx        # إنشاء مبادرة
    │   │   └── [id]/page.tsx       # تفاصيل مبادرة
    │   ├── dashboard/              # لوحة تحكم المستخدم (متطوّع/مؤسسة)
    │   │   ├── layout.tsx
    │   │   ├── page.tsx            # الرئيسية
    │   │   ├── profile/page.tsx
    │   │   ├── organization/page.tsx
    │   │   ├── opportunities/
    │   │   │   ├── page.tsx        # فرص المؤسسة
    │   │   │   ├── new/page.tsx    # نشر فرصة جديدة
    │   │   │   └── [id]/page.tsx   # تعديل فرصة
    │   │   └── applications/page.tsx  # طبات التقديم
    │   ├── admin/                  # لوحة تحكم المدير
    │   │   ├── layout.tsx
    │   │   ├── page.tsx            # الرئيسية
    │   │   ├── users/page.tsx      # إدارة المستخدمين
    │   │   ├── organizations/page.tsx  # إدارة المؤسسات
    │   │   ├── opportunities/page.tsx # إدارة الفرص
    │   │   └── messages/page.tsx   # رسائل التواصل
    │   └── api/                    # مسارات الـ API (backend)
    │       ├── route.ts            # GET /api — حالة الـ API
    │       ├── auth/               # المصادقة
    │       │   ├── login/route.ts
    │       │   ├── register/route.ts
    │       │   ├── logout/route.ts
    │       │   ├── me/route.ts
    │       │   └── profile/route.ts
    │       ├── categories/route.ts # التصنيفات
    │       ├── contact/route.ts    # رسائل التواصل
    │       ├── notifications/route.ts  # الإشعارات
    │       ├── opportunities/      # فرص التطوّع
    │       │   ├── route.ts        # قائمة + بحث
    │       │   ├── [id]/route.ts   # تفاصيل
    │       │   └── [id]/apply/route.ts  # التقديم
    │       ├── organizations/      # المؤسسات
    │       │   ├── route.ts
    │       │   └── [slug]/route.ts
    │       ├── initiatives/        # المبادرات
    │       │   ├── route.ts
    │       │   └── [id]/join/route.ts  # الانضمام
    │       ├── applications/       # طلبات التقديم
    │       │   ├── route.ts
    │       │   └── [id]/route.ts   # قبول/رفض
    │       ├── admin/              # مسارات المدير فقط
    │       │   ├── users/route.ts + [id]/route.ts
    │       │   ├── organizations/route.ts + [id]/route.ts
    │       │   └── opportunities/route.ts + [id]/route.ts
    │       ├── assistant/          # المساعد الذكي (جديد)
    │       │   └── chat/route.ts
    │       └── uploads/route.ts    # رفع الصور (جديد)
    │
    ├── components/                 # مكوّنات React القابلة لإعادة الاستخدام
    │   ├── layout/
    │   │   ├── navbar.tsx          # الشريط العلوي
    │   │   └── footer.tsx          # التذييل
    │   ├── providers/
    │   │   └── auth-provider.tsx   # مزوّد حالة المصادقة
    │   ├── assistant/              # مكوّنات المساعد (جديد)
    │   │   └── assistant-widget.tsx  # واجهة الدردشة العائمة
    │   ├── opportunities/
    │   │   └── apply-button.tsx    # زر التقديم على فرصة
    │   ├── initiatives/
    │   │   └── join-card.tsx       # بطاقة الانضمام لمبادرة
    │   └── ui/                     # مكوّنات shadcn/ui (45+ مكوّن)
    │       ├── button.tsx, card.tsx, input.tsx, ...
    │       └── smart-image.tsx     # مكوّن صور محسّن (جديد)
    │
    ├── hooks/                      # خطّافات React المخصّصة
    │   ├── use-toast.ts            # إشعارات toast
    │   └── use-mobile.ts           # كشف الجوال
    │
    └── lib/                        # المنطق والأدوات المساعدة
        ├── utils.ts                # دالة cn لدمج أسماء classes
        ├── db.ts                   # عميل Prisma (الاتصال بقاعدة البيانات)
        ├── auth.ts                 # المصادقة (JWT + bcrypt + cookies)
        ├── images.ts               # مساعدات الصور (جديد)
        └── assistant/              # منطق المساعد الذكي (جديد)
            ├── language.ts         # اكتشاف اللغة
            ├── retrieval.ts        # استرجاع البيانات من Prisma
            ├── session.ts          # ذاكرة الجلسة
            ├── security.ts         # حدود المعدل + كشف الحقن
            ├── knowledge.ts        # قاعدة معرفة ثنائية اللغة
            └── inference.ts        # الاستدلال عبر z-ai SDK
```

---

## 3. ملفات الإعداد الجذرية

هذه الملفات موجودة في جذر المشروع وتتحكم في سلوك المشروع ككل. **تعدّلها بحذر** — خطأ فيها قد يكسر المشروع بأكمله.

### `.env.example` — قالب متغيرات البيئة

**الفكرة**: ملف قالب يُنسخ إلى `.env` ويُملأ بالقيم الحقيقية. **لا يحتوي على أسرار حقيقية** وآمن للرفع على GitHub.

**المتغيرات المهمة**:

| المتغيّر | القيمة الافتراضية | الوظيفة |
|----------|------------------|---------|
| `DATABASE_URL` | `file:./db/custom.db` | مسار قاعدة البيانات (SQLite) |
| `JWT_SECRET` | سلسلة عشوائية | مفتاح تشفير جلسات JWT |
| `NEXT_PUBLIC_APP_URL` | `http://localhost:3000` | عنوان المنصة العام |
| `ASSISTANT_RATE_LIMIT_PER_MIN` | `20` | حد رسائل المساعد/دقيقة |
| `ASSISTANT_RATE_LIMIT_PER_HOUR` | `300` | حد رسائل المساعد/ساعة |
| `ASSISTANT_MAX_HISTORY` | `20` | عدد الرسائل المحفوظة في الجلسة |

**كيف تعدّله**: انسخه إلى `.env` وغيّر القيم. للإنتاج:
```bash
# توليد JWT_SECRET قوي
openssl rand -base64 48

# بدّل إلى PostgreSQL
DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/mubadirati?schema=public"
```

**تجنّب الأخطاء**:
- ❌ لا ترفع ملف `.env` الحقيقي إلى git (موجود في `.gitignore`)
- ❌ لا تترك `JWT_SECRET` بالقيمة الافتراضية في الإنتاج
- ✅ استخدم مساراً مطلقاً لـ SQLite إذا واجهت مشاكل في تحديد موقع قاعدة البيانات

---

### `package.json` — تبعيات المشروع والأوامر

**الفكرة**: يعرّف جميع الحزم التي يعتمد عليها المشروع والأوامر القابلة للتنفيذ.

**الأوامر المتاحة**:

| الأمر | الوظيفة |
|------|---------|
| `bun run dev` | تشغيل خادم التطوير على المنفذ 3000 |
| `bun run build` | بناء نسخة الإنتاج |
| `bun run start` | تشغيل نسخة الإنتاج |
| `bun run lint` | فحص الكود بـ ESLint |
| `bun run db:push` | دفع schema إلى قاعدة البيانات |
| `bun run db:generate` | توليد عميل Prisma |
| `bun run db:seed` | تعبئة قاعدة البيانات ببيانات تجريبية |

**التبعيات الأساسية**: Next.js, React, Prisma, bcryptjs, jsonwebtoken, sharp, z-ai-web-dev-sdk, lucide-react (الأيقونات), framer-motion (الحركات), tailwind-merge.

**كيف تعدّله**: لإضافة حزمة جديدة:
```bash
bun add <package-name>
```

**تجنّب الأخطاء**:
- ❌ لا تحذف حزمة دون فهم لماذا موجودة
- ❌ لا تغيّر رقم الإصدار يدوياً (دع bun يدير ذلك)
- ✅ بعد أي تغيير، شغّل `bun install` لإعادة توليد `bun.lock`

---

### `next.config.ts` — إعداد Next.js

**الفكرة**: يتحكم في سلوك Next.js أثناء البناء والتشغيل.

**المحتوى الحالي**:
```typescript
const nextConfig: NextConfig = {
  output: "standalone",        // إنتاج حزمة قابلة للنشر المستقل
  typescript: { ignoreBuildErrors: true },  // لا توقف البناء لأخطاء TS
  reactStrictMode: false,
};
```

**كيف تعدّله**: لإضافة إعداد مثل الصور الخارجية المسموح بها:
```typescript
const nextConfig: NextConfig = {
  output: "standalone",
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "images.unsplash.com" },
    ],
  },
};
```

**تجنّب الأخطاء**:
- ❌ لا تغيّر `output: "standalone"` إلا إذا فهمت العواقب
- ✅ `ignoreBuildErrors: true` مفيد للتطوير لكن فكّر في إزالته للإنتاج

---

### `tsconfig.json` — إعداد TypeScript

**الفكرة**: يتحكم في صرامة فحص الأنواع ومسارات الاستيراد.

**الأهم**: تعريف المسار المختصر `@/` الذي يشير إلى `./src/`:
```json
"paths": { "@/*": ["./src/*"] }
```
لذلك يمكنك كتابة `import { db } from "@/lib/db"` بدلاً من `import { db } from "../../lib/db"`.

**كيف تعدّله**: نادراً ما تحتاج لتعديله. الأغلبية العظمى من المشاريع تعمل بالإعداد الافتراضي.

---

### `components.json` — إعداد shadcn/ui

**الفكرة**: يخبر أداة سطر الأوامر `shadcn` أين تضع المكوّنات الجديدة عند إضافتها.

**الإعداد الحالي**:
- النمط: `new-york` (الأكثر شيوعاً)
- مسار المكوّنات: `@/components/ui`
- مكتبة الأيقونات: `lucide`

**كيف تعدّله**: لإضافة مكوّن جديد من shadcn/ui:
```bash
npx shadcn@latest add <component-name>
# مثال:
npx shadcn@latest add dialog
```

---

### `eslint.config.mjs` — فاحص الكود

**الفكرة**: يعرّف قواعد فحص الكود لكشف الأخطاء الشائعة (متغيّرات غير مستخدمة، أنواع خاطئة، إلخ).

**كيف تستخدمه**:
```bash
bun run lint
```

**تجنّب الأخطاء**:
- الأخطاء (errors) توقف البناء؛ التحذيرات (warnings) لا توقفه
- إذا ظهر خطأ `react-hooks/set-state-in-effect`، أعد هيكلة الكود لاستخدام `useMemo` بدلاً من `setState` داخل `useEffect`

---

### `tailwind.config.ts` و `postcss.config.mjs`

**الفكرة**: Tailwind CSS 4 لا يستخدم ملف إعداد تقليدي بعد الآن — يُقرأ الإعداد من `globals.css` عبر `@theme`. ملف `tailwind.config.ts` موجود للتوافق مع الأدوات القديمة.

`postcss.config.mjs` يخبر PostCSS باستخدام Tailwind:
```javascript
export default {
  plugins: { "@tailwindcss/postcss": {} },
};
```

**كيف تعدّله**: نادراً. الألوان والثيم تُعدّل في `src/app/globals.css` (شرح في القسم 9).

---

### `Caddyfile` — إعداد خادم Caddy العكسي

**الفكرة**: في بيئة الاستضافة هنا، Caddy يوجّه الطلبات بين المنفذ الخارجي والمنفذ 3000 (Next.js).

**كيف تعدّله**: فقط إذا كنت تستضيف على خادمك الخاص بـ Caddy. للإنتاج:
```caddyfile
your-domain.com {
  reverse_proxy localhost:3000
  encode zstd gzip
}
```

---

### `.gitignore` — ملفات لا تُرفع لـ git

**الفكرة**: يمنع رفع الملفات الحساسة أو المؤقتة.

**ما يُتجاهل**:
- `node_modules/` — حزم ضخمة، تُعاد بـ `bun install`
- `.next/` — مخرجات البناء
- `.env` — المتغيرات الحقيقية
- `db/*.db` — قاعدة البيانات المحلية
- `bun.lock` — ملف القفل (يُعاد توليده)

**تجنّب الأخطاء**: تأكد دائماً أن `.env` موجودة هنا قبل أي `git add`.

---

## 4. مجلد `prisma/` — قاعدة البيانات

### `prisma/schema.prisma` — هيكل قاعدة البيانات

**الفكرة**: هذا أهم ملف في المشروع من ناحية البيانات. يعرّف كل الجداول والعلاقات بينها. **لا تعدّله إلا إذا كنت متأكداً**.

**الجداول (Models)**:

| الجدول | الوظيفة |
|--------|---------|
| `User` | المستخدمون (متطوّع/مسؤول مؤسسة/مدير) |
| `Organization` | المؤسسات |
| `Category` | تصنيفات الفرص (تعليم، بيئة، صحة...) |
| `Opportunity` | فرص التطوّع |
| `Application` | طلبات التقديم على الفرص |
| `Initiative` | المبادرات المجتمعية |
| `InitiativeParticipant` | المشاركون في المبادرات |
| `Notification` | إشعارات المستخدمين |
| `ContactMessage` | رسائل صفحة "تواصل معنا" |
| `FaqEntry` | الأسئلة الشائعة |
| `AuditLog` | سجل التدقيق (تتبّع الإجراءات) |

**مثال على بنية الجدول**:
```prisma
model User {
  id            String   @id @default(cuid())  // مولّد تلقائياً
  email         String   @unique              // فريد
  name          String
  passwordHash  String                        // مشفّر بـ bcrypt
  role          String   @default("VOLUNTEER") // VOLUNTEER | ORG_ADMIN | ADMIN
  city          String?
  avatarUrl     String?
  isActive      Boolean  @default(true)
  createdAt     DateTime @default(now())
  updatedAt     DateTime @updatedAt

  // العلاقات
  organization  Organization?
  opportunities Opportunity[]
  applications  Application[]
}
```

**كيف تعدّله**: لإضافة حقل جديد (مثلاً `nationality` للمستخدم):

1. أضف الحقل في `schema.prisma`:
   ```prisma
   nationality String?
   ```
2. شغّل: `bun run db:push` (يدفع التغيير إلى قاعدة البيانات)
3. شغّل: `bun run db:generate` (يحدّث عميل Prisma)

**تجنّب الأخطاء**:
- ❌ لا تحذف حقلاً مستخدماً في الكود دون تحديث كل المراجع
- ❌ `db:push --accept-data-loss` قد يمحو بيانات — استخدم بحذر
- ✅ للإنتاج، استخدم `db:migrate` بدلاً من `db:push` لتتبّع التغييرات
- ✅ احتفظ بنسخة احتياطية قبل أي تعديل كبير

---

## 5. مجلد `public/` — الأصول العامة

كل ما في هذا المجلد يُقدَّم مباشرة للمتصفح عبر عنوان URL. مثلاً `public/logo.svg` يُصل إليه عبر `http://localhost:3000/logo.svg`.

### `public/logo.svg` و `public/favicon.svg`
شعار المنصة. لتغيير الشعار، استبدل الملف بنفس الاسم.

### `public/robots.txt`
يخبر محركات البحث ما يمكن فهرسته. عادةً يُترك كما هو.

### `public/images/` — صور المنصة
8 صور JPG تُستخدم في:
- `hero-volunteers.jpg` — صورة الـhero الرئيسية + قسم "من نحن"
- `opp-*.jpg` (6 صور) — صور فرص التطوّع الستة في قاعدة البيانات
- `init-books-library.jpg` — صورة المبادرة التجريبية

**كيف تضيف صورة جديدة**: ضع ملف JPG في المجلد، ثم استخدمه في الكود:
```tsx
<img src="/images/my-photo.jpg" alt="وصف" />
```

### `public/placeholders/` — صور SVG بديلة (جديد)
5 صور SVG تُستخدم تلقائياً كـ fallback عند تعطّل صورة فرصة/مبادرة. كل واحدة بأيقونة وعرّب باللغة العربية.

**متى تظهر**: عندما يكون `imageUrl` فارغاً أو يُرجع خطأ (404 مثلاً).

### `public/uploads/` — صور يرفعها المستخدمون
يُنشأ تلقائياً عند رفع أول صورة عبر `/api/uploads`. **لا تُرفع إلى git** (موجود في `.gitignore`).

---

## 6. مجلد `scripts/` — السكربتات المساعدة

### `scripts/seed.ts` — تعبئة قاعدة البيانات

**الفكرة**: يضيف بيانات تجريبية (10 تصنيفات، 5 مستخدمين، 3 مؤسسات، 6 فرص، مبادرة، 8 أسئلة شائعة) لتتمكن من تجربة المنصة فوراً.

**كيف تشغّله**:
```bash
bun run db:seed
```

**الحسابات التجريبية**:

| الدور | البريد | كلمة المرور |
|------|--------|-------------|
| مدير | `admin@mubadirati.org` | `admin12345` |
| متطوّع | `volunteer@example.com` | `volunteer123` |
| مؤسسة | `info@nour-education.org` | `org12345` |
| مؤسسة | `team@greenfuture.org` | `org12345` |
| مؤسسة | `help@relief-hands.org` | `org12345` |

**كيف تعدّله**: لتغيير البيانات التجريبية، عدّل المصفوفات في أعلى الملف:
- `CATEGORIES` — التصنيفات
- `oppData` — الفرص
- `faqs` — الأسئلة الشائعة

**تجنّب الأخطاء**:
- ❌ لا تشغّله على قاعدة بيانات الإنتاج (سيضيف بيانات تجريبية)
- ✅ استخدم `upsert` بدلاً من `create` (الموجود في السكربت) لتجنّب التكرار

### `scripts/init-git.sh` — تهيئة git

**الفكرة**: سكربتbash يهيّئ git محلياً وينشئ أول commit.

### `scripts/pack-for-github.sh` — تعبئة ZIP نظيف

**الفكرة**: ينشئ ملف ZIP不含 ملفات التطوير (node_modules, .next, .env, إلخ) جاهز للرفع على GitHub.

**كيف تشغّله**:
```bash
bash scripts/pack-for-github.sh
# الناتج: ./dist/mubadirati.zip
```

---

## 7. مجلد `src/lib/` — المكتبات والمنطق

هذا المجلد يحتوي على المنطق الأساسي للمشروع. كل ملف هنا يُستورد في ملفات أخرى عبر `@/lib/<name>`.

### `src/lib/db.ts` — عميل Prisma

**الفكرة**: ينشئ نسخة واحدة من `PrismaClient` ويشاركها عبر المشروع (للتجنّب من فتح اتصالات كثيرة).

```typescript
import { PrismaClient } from '@prisma/client'
export const db = globalForPrisma.prisma ?? new PrismaClient()
```

**كيف تستخدمه**:
```typescript
import { db } from "@/lib/db";
const users = await db.user.findMany();
const newOpp = await db.opportunity.create({ data: { ... } });
```

**تجنّب الأخطاء**: لا تنشئ `new PrismaClient()` في ملفات أخرى — استخدم `db` المُصدَّر دائماً.

---

### `src/lib/auth.ts` — المصادقة

**الفكرة**: يتعامل مع كامل دورة المصادقة: تشفير كلمات المرور، إنشاء/التحقق من JWT، إدارة cookies، التحقق من الدور.

**الدوال المهمة**:

| الدالة | الوظيفة |
|--------|---------|
| `hashPassword(plain)` | تشفير كلمة المرور بـ bcrypt |
| `verifyPassword(plain, hash)` | التحقق من تطابق كلمة المرور |
| `signToken(payload)` | إنشاء JWT token |
| `verifyToken(token)` | التحقق من JWT |
| `getCurrentUser()` | المستخدم الحالي من الـ cookie (أو null) |
| `requireAuth()` | يرمي `UNAUTHORIZED` إذا لم يكن مسجّلاً |
| `requireRole("ADMIN")` | يرمي `FORBIDDEN` إذا لم يكن الدور مطابقاً |

**كيف تستخدمه في مسار API**:
```typescript
import { getCurrentUser, requireRole } from "@/lib/auth";

export async function GET() {
  const user = await getCurrentUser();        // آمن: يقرأ من الـ cookie
  if (!user) return NextResponse.json({ error: "UNAUTHORIZED" }, { status: 401 });
  
  // للتحقق من دور معيّن:
  // const admin = await requireRole("ADMIN");  // يرمي إذا غير مسموح
}
```

**تجنّب الأخطاء**:
- ❌ **لا تثق أبداً بدور يرسله العميل** (`body.role`) — اقرأ دائماً من JWT عبر `getCurrentUser()`
- ❌ لا تغيّر `JWT_SECRET` بعد إنشاء جلسات (سيُبطل كل الجلسات)
- ✅ استخدم `requireRole` بدلاً من فحص الدور يدوياً

---

### `src/lib/utils.ts` — أدوات مساعدة

**الفكرة**: يحتوي على دالة `cn()` لدمج أسماء classes بشكل ذكي (تُستخدم في كل المكوّنات).

```typescript
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
export function cn(...inputs) { return twMerge(clsx(inputs)) }
```

**مثال**:
```tsx
<div className={cn("p-4 bg-white", isActive && "bg-primary", className)} />
```

---

### `src/lib/images.ts` — مساعدات الصور (جديد)

**الفكرة**: يوحّد التعامل مع روابط الصور: سواء كانت محلية (`/uploads/x.webp`)، خارجية (`https://...`)، أو فارغة.

**الدوال**:

| الدالة | الوظيفة |
|--------|---------|
| `normalizeImageUrl(raw)` | تحوّل أي قيمة إلى رابط قابل للتحميل أو null |
| `resolveImageWithFallback(raw, category)` | تقرن الرابط مع SVG placeholder مناسب |
| `generateUploadFilename(entity, ext)` | تولّد اسم ملف فريد للرفع |
| `extFromMime(mime)` | تحوّل MIME إلى امتداد |

**الثوابت**:
- `ALLOWED_MIME = ["image/jpeg", "image/png", "image/webp", "image/gif"]`
- `MAX_UPLOAD_BYTES = 5 * 1024 * 1024` (5 ميجابايت)

---

### `src/lib/assistant/` — منطق المساعد الذكي (جديد)

هذا المجلد يضم 6 ملفات تعمل معاً لتشغيل المساعد الذكي الثنائي اللغة.

#### `language.ts` — اكتشاف اللغة
**الفكرة**: يفحص نص رسالة المستخدم ويقرر إن كانت عربية أم إنجليزية بناءً على نسبة الحروف العربية إلى اللاتينية. يحتوي أيضاً على كل نصوص الواجهة باللغتين.

**كيف تعدّله**: لتغيير نص ترحيبي:
```typescript
ar: {
  welcomeGuest: "أهلاً بك في مساعد مبادرتي...",
}
```

#### `retrieval.ts` — استرجاع البيانات
**الفكرة**: يبحث في قاعدة البيانات بطريقة آمنة (قراءة فقط) عن الفرص والمبادرات والمؤسسات والأسئلة الشائعة. يستخدم 3 استراتيجيات بحث متتالية:
1. البحث بالنص الكامل
2. البحث بالكلمات المفتاحية (بعد إزالة stopwords)
3. أي فرصة مفتوحة (إذا فشل البحثان السابقان)

**تجنّب الأخطاء**:
- ❌ لا تضف دوال كتابة هنا (`create`, `update`, `delete`) — المساعد استشاري فقط
- ✅ كل ما يُرسل للنموذج يجب أن يمرّ من هنا

#### `session.ts` — ذاكرة الجلسة
**الفكرة**: يخزّن سجل المحادثة في الذاكرة (غير دائم) محدود بـ20 رسالة. ينظّف الجلسات الخاملة كل 5 دقائق.

**كيف تعدّله**: لتغيير حد الرسائل:
```typescript
const MAX_HISTORY = Number(env.ASSISTANT_MAX_HISTORY || "20");  // غيّر 20
```

#### `security.ts` — الأمان
**الفكرة**: ثلاث طبقات حماية:
1. **حد المعدل** (Rate Limiting): 20 رسالة/دقيقة، 300/ساعة لكل IP
2. **التحقق من المدخلات**: طول أقصى 1500 حرف
3. **كشف حقن الـprompt**: نمط لـ"تجاهل التعليمات"، "كشف system prompt"، إلخ

**كيف تعدّله**: لإضافة نمط حقن جديد:
```typescript
const INJECTION_PATTERNS = [
  /\byour new pattern\b/i,
  // ...
];
```

#### `knowledge.ts` — قاعدة المعرفة
**الفكرة**: مجموعة ثنائية اللغة من إجراءات المنصة (التسجيل، التقديم، إنشاء مبادرة، إلخ). تضمن إجابات دقيقة للأسئلة الإجرائية بكلا اللغتين حتى لو لم يجد البحث في قاعدة البيانات.

**كيف تضيف سؤالاً جديداً**:
```typescript
{
  id: "new-question",
  questionsAr: ["كيف أفعل كذا"],
  questionsEn: ["how do I do X"],
  keywords: ["كذا", "X"],
  answerAr: "الإجابة بالعربية...",
  answerEn: "The answer in English...",
}
```

#### `inference.ts` — الاستدلال
**الفكرة**: الطبقة الوحيدة التي تتحدث مع نموذج الذكاء الاصطناعي (`z-ai-web-dev-sdk`). مهمتها:
1. بناء prompt النظام المحصّن (يحظر كشف التعليمات، إنشاء/حذف السجلات، اختلاق بيانات)
2. بناء كتلة السياق من `retrieval.ts` و`knowledge.ts`
3. استدعاء النموذج
4. إذا فشل النموذج، إرجاع رد محلي حتمي من البيانات الحقيقية

**كيف تعدّله**: لتغيير النموذج (إذا أردت استخدام OpenAI مثلاً):
- استبدل `ZAI.create()` بـ `openai.chat.completions.create()`
- **كل المنطق الآخر يبقى كما هو** (هذا هو التصميم المعياري)

---

## 8. مجلد `src/components/` — مكوّنات الواجهة

### `layout/navbar.tsx` — الشريط العلوي
**الفكرة**: يعرض الشعار وروابط التنقل وأزرار تسجيل الدخول/الخروج. متجاوب: قائمة جانبية على الجوال عبر `<Sheet>`.

**الروابط المعروضة**: الرئيسية، فرص التطوّع، المبادرات، الأسئلة الشائعة، تواصل معنا.

**كيف تعدّله**: لتغيير الروابط، عدّل `navLinks` في أعلى الملف:
```typescript
const navLinks = [
  { href: "/", label: "الرئيسية" },
  { href: "/search", label: "فرص التطوّع" },
  // أضف/احذف هنا
];
```

### `layout/footer.tsx` — التذييل
**الفكرة**: معلومات الاتصال والروابط الثانوية وحقوق النشر. يلتصق بالأسفل بفضل `mt-auto` في الـlayout.

### `providers/auth-provider.tsx` — مزوّد حالة المصادقة
**الفكرة**: React Context يوفر حالة المستخدم الحالي لكل المكوّنات. عند تحميل الصفحة، يستدعي `/api/auth/me` لمعرفة المستخدم.

**الدوال المُصدَّرة**:
- `useAuth()` — hook يعيد `{ user, loading, login, register, logout, refresh }`
- `<AuthProvider>` — يلتف حول كل التطبيق في `layout.tsx`

**كيف تستخدمه**:
```tsx
"use client";
import { useAuth } from "@/components/providers/auth-provider";
function MyComponent() {
  const { user, logout } = useAuth();
  if (!user) return <p>يرجى تسجيل الدخول</p>;
  return <p>أهلاً {user.name}</p>;
}
```

**تجنّب الأخطاء**:
- ❌ لا تستدعِ `useAuth()` خارج `<AuthProvider>`
- ✅ إذا كانت الصفحة server component، استخدم `getCurrentUser()` من `@/lib/auth` بدلاً من `useAuth()`

### `assistant/assistant-widget.tsx` — واجهة المساعد (جديد)
**الفكرة**: زر عائم أخضر في الزاوية + لوحة دردشة منبثقة. تظهر في كل الصفحات (مُضافة في `layout.tsx`).

**المميزات**:
- زر فتح/إغلاق
- ترحيب مخصّص (يقرأ اسم المستخدم)
- كشف اللغة تلقائياً وتبديل RTL/LTR
- اقتراحات أسئلة
- حالات: تحميل، خطأ، إعادة محاولة، حد معدل
- مسح المحادثة

**كيف تعدّله**: لتغيير الألوان أو الموضع، عدّل className في الزر العائم:
```tsx
className="fixed bottom-5 z-50 ..."  // bottom-5 = المسافة من الأسفل
```

### `opportunities/apply-button.tsx` — زر التقديم
**الفكرة**: زر "قدّم على الفرصة" في صفحة تفاصيل الفرصة. يتعامل مع حالات: غير مسجّل، قدّم مسبقاً، فرصة مغلقة.

### `initiatives/join-card.tsx` — بطاقة الانضمام
**الفكرة**: بطاقة في صفحة المبادرة تتيح الانضمام أو الانسحاب.

### `ui/` — مكتبة shadcn/ui (45+ مكوّن)

هذه مكوّنات جاهزة من shadcn/ui. **لا تعدّلها عادةً** — لكن إن أردت تخصيص الألوان، عدّل `globals.css` بدلاً من الملفات هنا.

**أهم المكوّنات المستخدمة**:
- `button.tsx` — أزرار بمتغيرات (variant + size)
- `card.tsx` — بطاقات للعرض
- `input.tsx` — حقول إدخال نصية
- `dialog.tsx` — نوافذ منبثقة
- `select.tsx` — قوائم منسدلة
- `badge.tsx` — شارات صغيرة
- `avatar.tsx` — صور المستخدمين
- `table.tsx` — جداول البيانات
- `form.tsx` — نماذج مع react-hook-form

#### `ui/smart-image.tsx` — مكوّن صور محسّن (جديد)
**الفكرة**: بديل لـ`<img>` يضيف:
1. تطبيع الرابط (يدعم محلي وخارجي)
2. fallback تلقائي لـ SVG placeholder عند فشل التحميل
3. تحميل كسول (lazy)
4. فك تشفير غير متزامن

**كيف تستخدمه**:
```tsx
import { SmartImage } from "@/components/ui/smart-image";

<SmartImage
  src={opp.imageUrl}          // قد يكون null
  alt={opp.title}
  category="opportunity"     // يحدد الـplaceholder عند فشل التحميل
  className="w-full h-48 object-cover"
/>
```

**`category` يمكن أن تكون**: `"opportunity" | "initiative" | "organization" | "user" | "general"`

---

## 9. مجلد `src/app/` — الصفحات ومسارات API

Next.js App Router: كل مجلد يحتوي على `page.tsx` يصبح صفحة، وكل مجلد يحتوي على `route.ts` يصبح مسار API.

### `layout.tsx` — القالب الجذري

**الفكرة**: يلف كل صفحة في المشروع. يعرّف:
- اتجاه الصفحة (RTL)
- الخط (IBM Plex Sans Arabic)
- لون الخلفية والنص
- `<AuthProvider>` (حالة المصادقة)
- `<AssistantWidget>` (المساعد الذكي)
- `<Toaster>` (إشعارات)

**الكود المختصر**:
```tsx
<html lang="ar" dir="rtl">
  <body className="bg-background text-foreground min-h-screen flex flex-col">
    <AuthProvider>
      {children}
      <AssistantWidget />
    </AuthProvider>
    <Toaster />
  </body>
</html>
```

**كيف تعدّله**: لإضافة مزوّد (provider) آخر أو سكربت تحليلات (analytics):
```tsx
<AuthProvider>
  <AnalyticsProvider>
    {children}
  </AnalyticsProvider>
</AuthProvider>
```

---

### `globals.css` — التنسيقات العامة والألوان

**الفكرة**: يعرّف كل ألوان المنصة (الهوية الخضراء) ومتغيرات CSS. **هذا الملف مهم جداً لتغيير الهوية البصرية**.

**الألوان الرئيسية**:
```css
:root {
  --primary: oklch(0.55 0.14 152);        /* أخضر زمردي */
  --primary-foreground: oklch(0.99 0 0);  /* أبيض */
  --background: oklch(0.99 0.005 145);    /* أبيض مائل للأخضر */
  --foreground: oklch(0.18 0.02 150);     /* أسود مائل للأخضر */
  --muted-foreground: oklch(0.48 0.02 150); /* رمادي */
  --destructive: oklch(0.58 0.22 25);     /* أحمر */
}
```

**كيف تغيّر لون الهوية**: استبدل قيم `oklch(...)` لـ`--primary` و`--ring` و`--sidebar-primary`. مثلاً للأزرق:
```css
--primary: oklch(0.55 0.14 250);  /* أزرق */
```

**تنسيقات مميزة**:
- `.bg-hero-mubadirati` — خلفية الـhero (تدرّج أخضر + صورة محلية)
- `.bg-pattern` — نمط نقطي خفيف
- `::-webkit-scrollbar` — شريط تمرير مخصّص

---

### الصفحات العامة

#### `page.tsx` — الصفحة الرئيسية (/)
**الفكرة**: تعرض:
1. قسم Hero مع نموذج بحث
2. إحصائيات (عدد الفرص، المؤسسات، المبادرات، المستخدمين)
3. قسم "من نحن"
4. آخر 6 فرص مميّزة
5. ثلاث مسارات (متطوّع/مؤسسة/مبادر)

**مهم**: هذا **Server Component** — يجلب البيانات مباشرة من Prisma عند الطلب:
```tsx
async function getStats() {
  return {
    opportunities: await db.opportunity.count({ where: { status: "OPEN" } }),
    // ...
  };
}
```

**كيف تعدّله**: لتغيير عدد الفرص المعروضة:
```tsx
take: 6,  // غيّر إلى 12 مثلاً
```

#### `search/page.tsx` — صفحة البحث
**الفكرة**: بحث متقدّم بفلترة (كلمة مفتاحية، مدينة، تصنيف، نوع حضوري/عن بُعد) + ترقيم صفحات.

**مهم**: هذا **Client Component** (`"use client"`) — يستدعي `/api/opportunities` للبحث.

#### `faqs/page.tsx` — الأسئلة الشائعة
**الفكرة**: عرض الـFAQs من قاعدة البيانات في accordion قابل للطيّ.

#### `contact-us/page.tsx` — التواصل معنا
**الفكرة**: نموذج إرسال رسالة (يُحفظ في جدول `ContactMessage`).

#### `terms/page.tsx` — الشروط والأحكام
**الفكرة**: نص ثابت للشروط. عدّل النص مباشرة في الملف.

#### `login/page.tsx` — تسجيل الدخول
**الفكرة**: نموذج بريد + كلمة مرور. يستدعي `/api/auth/login`.

#### `register/page.tsx` — التسجيل
**الفكرة**: نموذج تسجيل بثلاثة أدوار (متطوّع/مؤسسة). يستدعي `/api/auth/register`.

#### `opportunities/[id]/page.tsx` — تفاصيل فرصة
**الفكرة**: صفحة `/opportunities/{id}`. تعرض كل تفاصيل الفرصة + زر التقديم + معلومات المؤسسة.

**`[id]` هو معرّف ديناميكي**: Next.js يلتقطه من الـURL.

#### `organizations/[slug]/page.tsx` — صفحة مؤسسة
**الفكرة**: صفحة `/organizations/{slug}`. تعرض معلومات المؤسسة وفرصها المفتوحة.

**`[slug]`**: الـslug هو نسخة نظيفة من اسم المؤسسة (مثل `nour-education`).

#### `initiatives/page.tsx` — قائمة المبادرات
**الفكرة**: عرض كل المبادرات المفتوحة.

#### `initiatives/new/page.tsx` — إنشاء مبادرة
**الفكرة**: نموذج إنشاء مبادرة جديدة (متطوّع فقط).

#### `initiatives/[id]/page.tsx` — تفاصيل مبادرة
**الفكرة**: عرض المبادرة + بطاقة الانضمام.

---

### لوحة تحكم المستخدم `dashboard/`

كل الصفحات هنا تتطلب تسجيل دخول (متطوّع أو مؤسسة).

#### `dashboard/layout.tsx`
**الفكرة**: قالب للوحة التحكم. يفحص إذا كان المستخدم مسجّلاً، وإلا يُعيد توجيهه لـ`/login`.

#### `dashboard/page.tsx` — الرئيسية
**الفكرة**: بطاقات مختصرة: فرصي، طلباتي، مبادراتي، إشعاراتي.

#### `dashboard/profile/page.tsx` — الملف الشخصي
**الفكرة**: تعديل الاسم، الهاتف، المدينة، النبذة، صورة الأفاتار.

#### `dashboard/organization/page.tsx` — بيانات المؤسسة
**الفكرة**: لمسؤول المؤسسة فقط. تعديل اسم المؤسسة، الوصف، المدينة، إلخ.

#### `dashboard/opportunities/page.tsx` — فرص المؤسسة
**الفكرة**: قائمة فرص المؤسسة مع إجراءات (تعديل/حذف/إغلاق).

#### `dashboard/opportunities/new/page.tsx` — نشر فرصة جديدة
**الفكرة**: نموذج إنشاء فرصة (العنوان، الوصف، المدينة، السعة، المهارات، الصورة...).

#### `dashboard/opportunities/[id]/page.tsx` — تعديل فرصة
**الفكرة**: نفس النموذج لكن معدّل لفرصة موجودة.

#### `dashboard/applications/page.tsx` — طلبات التقديم
**الفكرة**: 
- للمتطوّع: طلباته المرسلة
- للمؤسسة: طلبات فرصها (مع إمكانية قبول/رفض)

---

### لوحة تحكم المدير `admin/`

كل الصفحات هنا تتطلب دور `ADMIN`.

#### `admin/layout.tsx`
**الفكرة**: قالب يفحص دور المدير، وإلا يُعيد توجيهه للرئيسية.

#### `admin/page.tsx` — لوحة المعلومات
**الفكرة**: إحصائيات شاملة: المستخدمين، الفرص، الطلبات، الرسائل، رسوم بيانية.

#### `admin/users/page.tsx` — إدارة المستخدمين
**الفكرة**: جدول بكل المستخدمين + إجراءات (تفعيل/تعطيل، تغيير الدور، حذف).

#### `admin/organizations/page.tsx` — إدارة المؤسسات
**الفكرة**: جدول المؤسسات + توثيق/إلغاء توثيق + حذف.

#### `admin/opportunities/page.tsx` — إدارة الفرص
**الفكرة**: جدول كل الفرص + إجراءات.

#### `admin/messages/page.tsx` — رسائل التواصل
**الفكرة**: قراءة الرسائل المُرسلة عبر "تواصل معنا" + تحديد كمقروءة.

---

### مسارات API `api/`

كل ملف `route.ts` يُصدّر دوال HTTP (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`).

#### المسار الجذري `api/route.ts`
**الفكرة**: `GET /api` يرجع معلومات الـAPI (اسم المنصة، الإصدار، الحالة). مفيد لفحص الصحة.

---

#### `api/auth/` — المصادقة (5 مسارات)

##### `auth/login/route.ts`
**`POST`** — تسجيل الدخول. يستلم `{ email, password }`، يتحقق، يضع JWT في cookie، يرجع بيانات المستخدم.

##### `auth/register/route.ts`
**`POST`** — التسجيل. يستلم `{ name, email, password, role, organizationName? }`، ينشئ المستخدم (والمؤسسة إن لزم)، يسجّله دخولاً.

##### `auth/logout/route.ts`
**`POST`** — مسح الـcookie.

##### `auth/me/route.ts`
**`GET`** — يرجع بيانات المستخدم الحالي (يقرأ من JWT cookie). يستخدمه `AuthProvider`.

##### `auth/profile/route.ts`
**`PATCH`** — تحديث الملف الشخصي (الاسم، الهاتف، المدينة، النبذة، الأفاتار).

---

#### `api/categories/route.ts`
**`GET`** — قائمة كل التصنيفات.

#### `api/contact/route.ts`
**`POST`** — حفظ رسالة "تواصل معنا" جديدة في قاعدة البيانات.

#### `api/notifications/route.ts`
**`GET`** — إشعارات المستخدم الحالي. **`PATCH`** — تحديد إشعار كمقروء.

---

#### `api/opportunities/` — فرص التطوّع

##### `opportunities/route.ts`
**`GET`** — قائمة الفرص مع بحث وفلترة وترقيم صفحات. المعاملات: `?q=&city=&categoryId=&isVirtual=&page=`.

##### `opportunities/[id]/route.ts`
**`GET`** — تفاصيل فرصة واحدة.

##### `opportunities/[id]/apply/route.ts`
**`POST`** — التقديم على فرصة (متطوّع فقط، لا تكرار).

---

#### `api/organizations/`
##### `organizations/route.ts` — **`GET`** قائمة المؤسسات.
##### `organizations/[slug]/route.ts` — **`GET`** تفاصيل مؤسسة + فرصها.

#### `api/initiatives/`
##### `initiatives/route.ts` — **`GET`** قائمة + **`POST`** إنشاء (متطوّع).
##### `initiatives/[id]/join/route.ts` — **`POST`** انضمام + **`DELETE`** انسحاب.

#### `api/applications/`
##### `applications/route.ts` — **`GET`** طلباتي (متطوّع) أو طلبات فرصي (مؤسسة).
##### `applications/[id]/route.ts` — **`PATCH`** قبول/رفض/سحب.

---

#### `api/admin/` — مسارات المدير فقط (6 مسارات)

كلها تتطلب `requireRole("ADMIN")`:
- `admin/users/route.ts` — **`GET`** قائمة + **`POST`** إنشاء
- `admin/users/[id]/route.ts` — **`PATCH`** تحديث + **`DELETE`** حذف
- `admin/organizations/route.ts` + `[id]/route.ts` — نفس النمط
- `admin/opportunities/route.ts` + `[id]/route.ts` — نفس النمط

---

#### `api/assistant/chat/route.ts` — المساعد الذكي (جديد)

**`GET`**: يرجع sessionId جديد + رسالة ترحيب (لا يستهلك الحصة).

**`POST`**: جسم الطلب `{ message, sessionId?, lang?, action? }`:
1. يتحقق من الإدخال
2. يقرأ المستخدم من JWT (آمن)
3. يفحص حد المعدل
4. يكتشف اللغة
5. يفحص حقن الـprompt
6. يجلب سياق من قاعدة البيانات
7. يستدعي النموذج عبر `inference.ts`
8. يخزّن المحادثة في الجلسة
9. يرجع `{ reply, sessionId, lang, meta }`

**`action: "clear"`** لمسح الجلسة.

---

#### `api/uploads/route.ts` — رفع الصور (جديد)

**`GET`**: معلومات الـendpoint (المسموح، الحد الأقصى).

**`POST`** (multipart/form-data):
1. يتطلب مصادقة
2. يتحقق من الحجم (≤ 5MB) و MIME
3. يقرأ البايتات ويفك تشفير الصورة بـ sharp (للتحقق)
4. يغيّر الحجم إلى 1280px + يحوّل لـ webp (جودة 78)
5. يحفظ في `public/uploads/<entity>-<ts>-<rand>.webp`
6. يرجع `{ url, width, height, bytes, optimized }`

---

## 10. مجلد `src/hooks/` — خطّافات React

### `use-toast.ts`
**الفكرة**: إشعارات toast قصيرة (نجاح/خطأ). مبنية على `@radix-ui/react-toast`.

**كيف تستخدمه**:
```tsx
import { useToast } from "@/hooks/use-toast";
function MyComponent() {
  const { toast } = useToast();
  toast({ title: "تم الحفظ", description: "تم تحديث ملفك الشخصي" });
}
```

### `use-mobile.ts`
**الفكرة**: hook يعيد `true` إذا كان عرض الشاشة < 768px. مفيد للتبديل بين واجهات الجوال/الحاسوب.

---

## 11. ملفات التوثيق

### `README.md` — الوثيقة الرئيسية
نظرة عامة، التثبيت، الاستخدام، المساهمة. **أول ملف يقرأه أي مطوّر جديد**.

### `ARCHITECTURE.md` — توثيق البنية
شرح تفصيلي للقرارات المعمارية: لماذا Next.js App Router؟ لماذا Prisma؟ كيف تتدفق البيانات؟

### `DEPLOYMENT.md` — دليل النشر الأصلي
خيارات النشر: Vercel، VPS، Docker. متغيرات البيئة.

### `ASSISTANT_DEPLOYMENT.md` — دليل نشر المساعد (جديد)
تفاصيل نشر المساعد الذكي: الموارد، التكلفة (صفرية)، الأمان، القيود.

### `GITHUB.md` — دليل الرفع على GitHub
كيفية رفع المشروع أو استبدال نسخة قديمة على GitHub.

### `mubadirati.postman_collection.json`
مجموعة Postman لاختبار كل مسارات الـAPI. استوردها في Postman لاختبار الـendpoints بسرعة.

---

## 12. كيفية تشغيل المشروع

### المتطلبات المسبقة

- **Node.js** ≥ 18 (أو **Bun** ≥ 1)
- **Git** (لاستنساخ المستودع)

### خطوات التشغيل

```bash
# 1. استنساخ المستودع
git clone https://github.com/obady1/Mubadirati.git
cd Mubadirati

# 2. تثبيت التبعيات
bun install
# أو: npm install

# 3. إنشاء ملف .env
cp .env.example .env
# عدّل JWT_SECRET:
# openssl rand -base64 48

# 4. دفع schema إلى قاعدة البيانات (ينشئ ملف SQLite)
bun run db:push

# 5. توليد عميل Prisma
bun run db:generate

# 6. (اختياري) تعبئة بيانات تجريبية
bun run db:seed

# 7. تشغيل خادم التطوير
bun run dev
```

افتح المتصفح على **http://localhost:3000**.

### أوامر مفيدة

| الأمر | الوظيفة |
|------|---------|
| `bun run lint` | فحص الكود |
| `bun run build` | بناء نسخة الإنتاج |
| `bun run start` | تشغيل نسخة الإنتاج |
| `bun run db:reset` | حذف وإعادة إنشاء قاعدة البيانات |

---

## 13. كيفية التعديل بأمان وتجنّب الأخطاء

### القواعد الذهبية

1. **انسخ قبل أن تعدّل**: قبل تعديل ملف مهم، انسخه: `cp file.ts file.ts.bak`. أو استخدم git: `git stash` قبل التجربة.

2. **لا تعدّل ما لا تفهمه**: إذا رأيت كوداً لا تفهمه تماماً، اسأل أو ابحث قبل التعديل. بعض الملفات (مثل `auth.ts`, `schema.prisma`) حسّاسة جداً.

3. **اختبر بعد كل تغيير**: بعد تعديل ملف، شغّل:
   ```bash
   bun run lint   # فحص الكود
   bun run dev    # تشغيل (تأكد من عدم وجود أخطاء في الـterminal)
   ```
   افتح الصفحة في المتصفح وتأكد أنها تعمل.

4. **احتفظ بـ`.env` آمناً**: لا ترفعه على git أبداً. لا تشاركه في رسائل. إذا تسريب `JWT_SECRET`، ولّد واحداً جديداً فوراً.

5. **استخدم المسار المختصر `@/`**: 
   ```typescript
   // ✅ صحيح
   import { db } from "@/lib/db";
   // ❌ تجنّب
   import { db } from "../../../lib/db";
   ```

### أخطاء شائعة وحلولها

#### خطأ: "Cannot find module '@prisma/client'"
**السبب**: عميل Prisma لم يُولّد بعد.
**الحل**:
```bash
bun run db:generate
```

#### خطأ: "The table `main.Opportunity` does not exist"
**السبب**: قاعدة البيانات غير متزامنة مع الـschema.
**الحل**:
```bash
bun run db:push
```

#### خطأ: "UNAUTHORIZED" عند استدعاء API
**السبب**: لم تسجّل دخول، أو انتهت صلاحية الـcookie.
**الحل**: سجّل دخول عبر `/login` أولاً.

#### خطأ: "Rate limited" من المساعد
**السبب**: أرسلت أكثر من 20 رسالة/دقيقة.
**الحل**: انتظر دقيقة، أو ارفع `ASSISTANT_RATE_LIMIT_PER_MIN` في `.env`.

#### خطأ: الصور لا تظهر
**السبب المحتمل**:
1. الرابط مكسور → `<SmartImage>` ستعرض placeholder تلقائياً
2. الصورة في `public/images/` لكن غير موجودة → تأكد من رفعها
3. خطأ في المسار → استخدم `/images/...` (يبدأ بـ`/`)

#### خطأ: "Text appears white on white background"
**السبب**: عنصر أب له `text-white` وابنه بطاقة بيضاء.
**الحل**: أضف `text-foreground` للبطاقة البيضاء لتجاوز الإرث.

#### خطأ: الـbuild يفشل بسبب TypeScript
**السبب**: أخطاء أنواع.
**الحل المؤقت**: `next.config.ts` يحتوي `ignoreBuildErrors: true` (يتجاهلها). لكن الأفضل إصلاح الأخطاء فعلاً.

#### خطأ: Prisma لا يرى التغييرات في schema
**السبب**: نسيت `db:generate`.
**الحل**:
```bash
bun run db:push    # يحدّث قاعدة البيانات
bun run db:generate  # يحدّث عميل TypeScript
```

### عند إضافة ميزة جديدة

1. **حدّد أين يضاف الكود**:
   - منطق خلفي → `src/lib/`
   - صفحة → `src/app/<route>/page.tsx`
   - API → `src/app/api/<route>/route.ts`
   - مكوّن واجهة → `src/components/`

2. **اتبع نمط الكود الحالي**: انظر لملف مشابه واقتبس منه.

3. **أضف أنواع TypeScript**: لا تستخدم `any` إن أمكن.
   ```typescript
   // ✅
   interface MyData { id: string; title: string; }
   // ❌ تجنّب
   function handle(data: any) { ... }
   ```

4. **اختبر شاملاً**:
   - جرّب بالعربية والإنجليزية
   - جرّب على الجوال والحاسوب
   - جرّب كمستخدم غير مسجّل ومتطوّع ومؤسسة ومدير

5. **اكتب commit message واضحاً**:
   ```bash
   git commit -m "feat(opportunities): add deadline field to opportunity form"
   ```

---

## 14. الأسئلة الشائعة

### س: كيف أغيّر اسم المنصة من "مبادرتي" إلى شيء آخر؟
ابحث عن "مبادرتي" في:
- `src/app/layout.tsx` (metadata)
- `src/components/layout/navbar.tsx`
- `src/components/layout/footer.tsx`
- `src/lib/assistant/language.ts` و `knowledge.ts`
- `prisma/scripts/seed.ts`
- `README.md`, `GITHUB.md`

### س: كيف أضيف لغة ثالثة (مثل الفرنسية)؟
1. في `src/lib/assistant/language.ts`: أضف كائن `fr` للنصوص
2. في `detectLanguage`: أضف فحص الحروف الفرنسية
3. في الواجهة: أضف زر تبديل لغة في `navbar.tsx`
4. في الصفحات: استخدم مكتبة `next-intl` (موجودة في التبعيات)

### س: كيف أبدّل SQLite إلى PostgreSQL؟
1. أنشئ قاعدة بيانات PostgreSQL (على [Supabase](https://supabase.com) أو [Neon](https://neon.tech))
2. في `prisma/schema.prisma`:
   ```prisma
   datasource db {
     provider = "postgresql"  // كانت sqlite
     url = env("DATABASE_URL")
   }
   ```
3. في `.env`:
   ```
   DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/mubadirati?schema=public"
   ```
4. شغّل:
   ```bash
   bun run db:push
   bun run db:generate
   bun run db:seed
   ```

### س: كيف أضيف نموذج ذكاء اصطناعي آخر بدلاً من z-ai؟
عدّل `src/lib/assistant/inference.ts` فقط:
```typescript
// استبدل:
const zai = await ZAI.create();
const completion = await zai.chat.completions.create({ ... });

// بـ (مثلاً OpenAI):
import OpenAI from "openai";
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
const completion = await openai.chat.completions.create({ ... });
```

كل المنطق الآخر يبقى كما هو.

### س: كيف أرفع صوراً للفرص؟
- **عبر الكود**: استخدم `/api/uploads` (يستلزم تسجيل دخول):
  ```bash
  curl -X POST http://localhost:3000/api/uploads \
    -H "Cookie: mubadirati_token=YOUR_JWT" \
    -F "file=@photo.jpg" \
    -F "entity=opportunity"
  ```
  يرجع رابطاً مثل `/uploads/opportunity-xxx.webp`.
- **يدوياً**: ضع الصورة في `public/images/` واستخدم المسار `/images/photo.jpg`.

### س: أين تُحفظ صور المستخدمين المرفوعة؟
في `public/uploads/` (تُنشأ تلقائياً). لا تُرفع على git (موجودة في `.gitignore`).

### س: كيف أنشئ حساب مدير جديد؟
```bash
bun -e "
const {PrismaClient} = require('@prisma/client');
const bcrypt = require('bcryptjs');
const db = new PrismaClient();
bcrypt.hash('YOUR_PASSWORD', 10).then(hash =>
  db.user.create({ data: { email: 'admin@your.org', name: 'Admin', passwordHash: hash, role: 'ADMIN' } })
).then(u => { console.log('Created:', u.email); process.exit(0); });
"
```

### س: كيف أعرف ماذا يحدث خلف الكواليس؟
- **سجل Prisma**: كل استعلام SQL يُطبع في الـterminal (الإعداد: `log: ['query']` في `db.ts`)
- **سجل Next.js**: `tail -f dev.log`
- **Postman**: استورد `mubadirati.postman_collection.json` لاختبار الـAPI

---

## خاتمة

هذا الدليل يغطّي كل ملف في المشروع. ابدأ بالتشغيل (`bun run dev`)، تصفّح المنصة كزائر، ثم سجّل دخول بحساب تجريبي، ثم جرّب التعديل على ملف بسيط (مثل تغيير نص في `page.tsx`). كلما عدّلت، اختبر فوراً. **التعلم بالممارسة أسرع 10 مرات من القراءة**.

إذا واجهت مشكلة غير مذكورة هنا، ابحث في:
1. سجل الـterminal (`dev.log`)
2. أخطاء ESLint (`bun run lint`)
3. توثيق [Next.js](https://nextjs.org/docs) و [Prisma](https://www.prisma.io/docs)

بالتوفيق! 🌱
