# مبادرتي (Mubadirati)

> منصة عربية مستقلة بالكامل للتطوّع والمبادرات المجتمعية — مبنية من الصفر كنسخة مستقلة عن موقع HTTrack الأصلي (engage.pointsoflight.org)، مع الحفاظ على فكرة المنصة فقط (بحث عن فرص التطوّع + تسجيل المؤسسات + إطلاق المبادرات).

[![Tech](https://img.shields.io/badge/Next.js-16-black)](https://nextjs.org)
[![Tech](https://img.shields.io/badge/TypeScript-5-blue)](https://www.typescriptlang.org)
[![Tech](https://img.shields.io/badge/Prisma-ORM-2D3748)](https://www.prisma.io)
[![Tech](https://img.shields.io/badge/Tailwind-4-06B6D4)](https://tailwindcss.com)

---

## نظرة عامة

«مبادرتي» منصة ويب عربية (RTL) مستقلة تماماً عن أي خدمة خارجية. تسمح بثلاثة أدوار:

- **متطوّع**: يبحث عن فرص التطوّع، يقدّم عليها، ويُطلق مبادراته الخاصة.
- **مؤسسة**: تنشر فرصها التطوعية وتُدير المتقدّمين من لوحة تحكم واحدة.
- **مدير**: يدير المنصة بالكامل من لوحة إدارة مخصّصة.

لا تعتمد المنصة على خوادم أو واجهات برمجية أو قواعد بيانات الموقع الأصلي. كل البيانات والكود تحت سيطرتك الكاملة.

---

## الميزات

### للزوّار
- صفحة رئيسية فيها بحث فوري + إحصائيات حيّة + بطاقات تعريف
- صفحة بحث متقدّمة مع فلاتر (كلمة مفتاحية، مدينة، تصنيف، عن بُعد)
- صفحة تفاصيل لكل فرصة + صفحة ملف تعريف لكل مؤسسة

### للمتطوّعين
- تسجيل حساب + تسجيل دخول آمن (JWT + bcrypt)
- تقديم على فرص التطوّع + متابعة حالة التقديم (قيد المراجعة / مقبول / مرفوض)
- سحب التقديم
- إطلاق مبادرات فردية + استقبال المنضمّين
- إشعارات داخلية فورية

### للمؤسسات
- تسجيل مؤسسة (يرتبط بحساب مدير المؤسسة تلقائياً)
- نشر / تعديل / حذف / إغلاق فرص التطوّع
- استقبال تقديمات المتطوّعين + قبولها / رفضها
- صفحة ملف تعريف عامة للمؤسسة

### للإدارة
- لوحة تحكم بإحصائيات شاملة (مستخدمون، فرص، مؤسسات، مبادرات، تقديمات، رسائل)
- إدارة المستخدمين (تغيير الدور، تفعيل/تعطيل الحساب)
- إدارة الفرص (تغيير الحالة، حذف)
- توثيق المؤسسات
- عرض رسائل التواصل

---

## البنية التقنية

| الطبقة | التقنية |
|---|---|
| Framework | Next.js 16 (App Router) + Turbopack |
| Language | TypeScript 5 (Strict) |
| Styling | Tailwind CSS 4 + shadcn/ui (New York style) |
| Database | Prisma ORM (SQLite للتجربة، PostgreSQL للإنتاج) |
| Auth | bcryptjs + jsonwebtoken + httpOnly cookies |
| State | React Context (auth) + TanStack Query (server) + Zustand (client) |
| Icons | Lucide React |
| Fonts | IBM Plex Sans Arabic (Google Fonts) |
| Direction | RTL عربي بالكامل |

### عدم الاعتماد على الموقع الأصلي

أُزيلت كل الارتباطات التالية:

| الارتباط الأصلي | البديل في مبادرتي |
|---|---|
| `engage.pointsoflight.org` | لا يوجد — المنصة تعمل على نطاقك الخاص |
| Algolia Search | بحث محلي عبر Prisma (`contains` queries) |
| Google Maps Places API | حقل مدينة نصي بسيط |
| Google Tag Manager / Bugsnag | غير مُضمّنة (يمكن إضافتها لاحقاً عند الحاجة) |
| AWS S3 (pol-public) | صور من Unsplash (مجاناً ومرخّصة) |
| Laravel / Livewire / Nova | Next.js API Routes + Prisma |
| reCAPTCHA | يمكن إضافتها لاحقاً عند الحاجة |

---

## هيكل المشروع

```
mubadirati/
├── prisma/
│   └── schema.prisma          # مخطط قاعدة البيانات (يُدعم SQLite و PostgreSQL)
├── scripts/
│   └── seed.ts                # تهيئة البيانات الأولية (حسابات تجريبية + فرص + تصنيفات)
├── src/
│   ├── app/
│   │   ├── api/               # واجهات API (auth, opportunities, applications, ...)
│   │   ├── (public pages)     # /, /search, /faqs, /terms, /contact-us, /login, /register
│   │   ├── opportunities/[id] # صفحة تفاصيل الفرصة
│   │   ├── organizations/[slug] # صفحة ملف المؤسسة العامة
│   │   ├── initiatives/       # قائمة + تفاصيل + إنشاء مبادرة
│   │   ├── dashboard/         # لوحة المتطوّع/المؤسسة
│   │   └── admin/             # لوحة الإدارة
│   ├── components/
│   │   ├── ui/                # مكونات shadcn/ui
│   │   ├── layout/            # Navbar + Footer
│   │   ├── providers/         # AuthProvider (React Context)
│   │   ├── opportunities/     # ApplyButton
│   │   └── initiatives/       # JoinCard
│   ├── lib/
│   │   ├── auth.ts            # bcrypt + JWT + cookie helpers
│   │   ├── db.ts              # Prisma client singleton
│   │   └── utils.ts           # أدوات مساعدة
│   └── app/globals.css        # متغيرات Tailwind + هوية مبادرتي الخضراء
├── .env.example               # مثال على متغيرات البيئة
├── package.json
└── README.md                  # هذا الملف
```

---

## التشغيل المحلي

### المتطلبات
- Node.js 18+ أو Bun
- أي قاعدة بيانات تدعمها Prisma (SQLite افتراضياً)

### الخطوات

```bash
# 1. تثبيت الاعتماديات
bun install

# 2. إعداد متغيرات البيئة
cp .env.example .env
# عدّل JWT_SECRET إلى قيمة عشوائية قوية

# 3. تهيئة قاعدة البيانات
bun run db:push     # إنشاء الجداول من المخطط
bun run db:seed     # إدخال بيانات تجريبية (حسابات + فرص + تصنيفات)

# 4. تشغيل خادم التطوير
bun run dev
# افتح http://localhost:3000
```

### حسابات تجريبية

| الدور | البريد | كلمة المرور |
|---|---|---|
| مدير | `admin@mubadirati.org` | `admin12345` |
| متطوّع | `volunteer@example.com` | `volunteer123` |
| مؤسسة | `info@nour-education.org` | `org12345` |
| مؤسسة | `team@greenfuture.org` | `org12345` |
| مؤسسة | `help@relief-hands.org` | `org12345` |

> ⚠️ **للإنتاج**: غيّر كلمات مرور الحسابات التجريبية فوراً، أو احذفها بعد إنشاء حسابات حقيقية.

---

## التبديل إلى PostgreSQL

المشروع يدعم PostgreSQL للإنتاج بتغييرين فقط:

1. **في `prisma/schema.prisma`**:
   ```diff
   datasource db {
   -  provider = "sqlite"
   +  provider = "postgresql"
      url      = env("DATABASE_URL")
   }
   ```

2. **في `.env`**:
   ```
   DATABASE_URL="postgresql://USER:PASSWORD@HOST:5432/mubadirati?schema=public"
   ```

ثم:
```bash
bun run db:push
bun run db:seed
```

> لا يحتاج المخطط لأي تعديل آخر — أنواع البيانات متوافقة مع كلا المزوّدين.

---

## أوامر التطوير

| الأمر | الوصف |
|---|---|
| `bun run dev` | تشغيل خادم التطوير |
| `bun run build` | بناء نسخة الإنتاج |
| `bun run start` | تشغيل نسخة الإنتاج |
| `bun run lint` | فحص جودة الكود (ESLint) |
| `bun run db:push` | مزامنة المخطط مع قاعدة البيانات |
| `bun run db:generate` | توليد Prisma Client |
| `bun run db:migrate` | إنشاء migration (للإنتاج) |
| `bun run db:reset` | إعادة ضبط قاعدة البيانات (⚠️ يحذف كل البيانات) |
| `bun run db:seed` | إدخال البيانات الأولية |

---

## النسخ الاحتياطي والاسترجاع

### SQLite
```bash
# نسخ احتياطي
cp db/custom.db db/backup-$(date +%Y%m%d).db

# استرجاع
cp db/backup-20260101.db db/custom.db
bun run dev
```

### PostgreSQL
```bash
# نسخ احتياطي
pg_dump -U USER -h HOST mubadirati > backup-$(date +%Y%m%d).sql

# استرجاع
psql -U USER -h HOST mubadirati < backup-20260101.sql
```

> يُنصح بأتمتة النسخ الاحتياطي اليومي عبر cron job أو خدمة النسخ الاحتياطي لمزوّد قاعدة البيانات (Supabase/Neon/RDS).

---

## الأمان

- ✅ كلمات المرور مشفّرة بـ bcrypt (10 rounds)
- ✅ الجلسات في JWT موقّعة بـ `JWT_SECRET` داخل cookies من نوع `httpOnly`
- ✅ `SameSite=Lax` + `Secure` في الإنتاج
- ✅ التحقق من الصلاحيات (role-based) في كل API route
- ✅ التحقق من المدخلات بـ Zod في كل المسارات
- ✅ منع تخفيض دور المدير لنفسه أو تعطيل حسابه
- ✅ لا توجد مفاتيح API خارجية في الكود — كلها في `.env`

### توصيات إضافية للإنتاج
1. استخدم `JWT_SECRET` لا يقل عن 48 حرفاً عشوائياً
2. فعّل HTTPS فقط على مستوى الـ reverse proxy
3. أضف rate limiting (مثلاً Upstash Ratelimit) على مسارات `/api/auth/*`
4. راجع سياسات CORS إن أردت فتح الـ API لتطبيقات خارجية
5. فعّل نسخ احتياطي يومي تلقائي لقاعدة البيانات

---

## النشر

راجع ملف [DEPLOYMENT.md](./DEPLOYMENT.md) للتعليمات الكاملة على Vercel و VPS و Docker.

---

## الواجهات البرمجية (API)

كل المسارات تحت `/api/`. راجع [مجموعة Postman](./mubadirati.postman_collection.json) للاختبار اليدوي.

### المصادقة
- `POST /api/auth/register` — تسجيل مستخدم/مؤسسة جديدة
- `POST /api/auth/login` — تسجيل الدخول
- `POST /api/auth/logout` — تسجيل الخروج
- `GET /api/auth/me` — معلومات المستخدم الحالي
- `PATCH /api/auth/profile` — تحديث الملف الشخصي

### الفرص
- `GET /api/opportunities` — قائمة الفرص مع فلاتر
- `GET /api/opportunities/[id]` — تفاصيل فرصة
- `POST /api/opportunities` — إنشاء فرصة (ORG_ADMIN/ADMIN)
- `PATCH /api/opportunities/[id]` — تعديل فرصة
- `DELETE /api/opportunities/[id]` — حذف فرصة
- `POST /api/opportunities/[id]/apply` — التقديم على فرصة

### التقديمات
- `GET /api/applications?scope=mine|received` — قائمة التقديمات
- `PATCH /api/applications/[id]` — تحديث الحالة (قبول/رفض/سحب)

### المؤسسات
- `GET /api/organizations` — قائمة المؤسسات
- `GET /api/organizations/[slug]` — ملف تعريف مؤسسة

### المبادرات
- `GET /api/initiatives` — قائمة المبادرات
- `POST /api/initiatives` — إنشاء مبادرة
- `POST /api/initiatives/[id]/join` — الانضمام إلى مبادرة

### الإدارة (ADMIN فقط)
- `GET /api/admin/users` — قائمة المستخدمين
- `PATCH /api/admin/users/[id]` — تعديل دور/حالة مستخدم
- `GET /api/admin/opportunities` — كل الفرص
- `PATCH/DELETE /api/admin/opportunities/[id]` — تعديل/حذف
- `GET /api/admin/organizations` — كل المؤسسات
- `PATCH /api/admin/organizations/[id]` — توثيق/تعديل

### عام
- `GET /api/categories` — التصنيفات
- `POST /api/contact` — نموذج التواصل
- `GET /api/notifications` — إشعارات المستخدم

---

## القيود الحالية (MVP)

ما يلي **غير مُنفّذ** في هذا الإصدار ويمكن إضافته:

- ❌ رفع الصور على الخادم (حالياً URLs فقط) — يُنصح بـ S3/Cloudinary مستقبلاً
- ❌ إشعارات البريد الإلكتروني (SMTP) — البنية جاهزة في `.env.example`
- ❌ البحث الجغرافي (المسافة بين المدن) — حالياً بحث نصي فقط
- ❌ شهادات التطوّع وتتبّع ساعات التطوع
- ❌ نظام الرسائل المباشرة بين المتطوعين والمؤسسات
- ❌ التحقق من البريد الإلكتروني عند التسجيل
- ❌ استعادة كلمة المرور عبر البريد
- ❌ دعم لغات متعددة (حالياً عربي فقط)
- ❌ PWA / تطبيق جوال

---

## الرخصة

هذا المشروع مبادرتي — تملكه بالكامل. لا يستخدم أي كود أو أصول محمية من الموقع الأصلي (engage.pointsoflight.org). المحتوى النصي للمنصة مكتوب من الصفر، والصور من Unsplash (رخصة مجانية).

أصول HTTrack الأصلية محفوظة في `/analysis/mobadrati/` كمرجع بصري فقط وغير مُستخدمة في الإنتاج.

---

## المساهمة

هذا المشروع مُعدّ ليكون ملكاً لك. عدّله، أضف ميزات، انشره على البنية التحتية التي تملكها. شجّع فريقك على إضافة اختبارات (Vitest/Jest) قبل نشر أي ميزة جديدة.

**صُنع لصناعة الأثر في المجتمعات العربية.** 🌱
