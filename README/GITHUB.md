# Mubadirati — GitHub Edition (v2 with AI Assistant)

> منصة مبادرتي — النسخة المحدّثة مع المساعد الذكي الثنائي اللغة وإصلاح إدارة الصور.
> هذا الملف يصف كيفية استبدال النسخة القديمة على GitHub بهذه النسخة.

## ما الجديد في هذه النسخة

1. **مساعد ذكي ثنائي اللغة (عربي/إنجليزي)** — زر عائم في كل الصفحات، يجيب تلقائياً بنفس لغة المستخدم، يبحث في قاعدة البيانات الحقيقية، رفض محاولات الـ prompt injection، حدود معدل تكرار، ذاكرة جلسة محدودة. مسار API: `/api/assistant/chat`.
2. **إدارة صور مُصلحة** — API رفع آمن (`/api/uploads`) مع تحقق MIME + تحسين بـ sharp + تحويل webp، ومكوّن `<SmartImage>` بـ fallback تلقائي عند تعطل URL الصورة.
3. **صور محلية مضمونة** — كل صور المنصة (الـhero، الفرص الست، المبادرة) محفوظة محلياً في `/public/images/` مع 5 صور SVG placeholder في `/public/placeholders/`.
4. **إصلاح لون نص البحث** — النص داخل مربعات البحث في الصفحة الرئيسية أصبح داكناً ومرئياً على البطاقة البيضاء.
5. **توثيق النشر** — راجع [ASSISTANT_DEPLOYMENT.md](./ASSISTANT_DEPLOYMENT.md) لمتطلبات الموارد، خيارات Docker/Vercel/VPS، وفحوصات الصحة.

**تم الحفاظ التام** على التصميم، البنية، قاعدة البيانات، الـschema، المكتبات، والوظائف القائمة للمشروع الأصلي.

## ما يجب ألا يُرفع إلى GitHub

تم استبعاد تلقائياً من الحزمة:

- `node_modules/` — ثبّتها بـ `bun install`
- `.next/` — مخرجات البناء
- `.git/` — تاريخ git (ستنشئه أو تستخدم القائم)
- `db/*.db` — قاعدة البيانات المحلية (أنشئها بـ `bun run db:push`)
- `.env` — متغيرات البيئة (استخدم `.env.example` كقالب)
- `bun.lock` — ملف القفل (يُعاد توليده)
- `public/uploads/` — صور المستخدمين المرفوعة (تنشأ وقت التشغيل)

## بعد الرفع على GitHub — النشر

### على Vercel (الأسهل)
1. اذهب إلى [vercel.com/new](https://vercel.com/new)
2. اختر المستودع `mubadirati`
3. أضف متغيرات البيئة من `.env.example`:
   - `DATABASE_URL` — رابط PostgreSQL ([Supabase](https://supabase.com) أو [Neon](https://neon.tech))
   - `JWT_SECRET` — `openssl rand -base64 48`
   - `NEXT_PUBLIC_APP_URL` — نطاقك على Vercel
   - `ASSISTANT_RATE_LIMIT_PER_MIN` — `20` (اختياري)
   - `ASSISTANT_RATE_LIMIT_PER_HOUR` — `300` (اختياري)
4. اضغط Deploy

### على VPS / Docker
راجع [ASSISTANT_DEPLOYMENT.md](./ASSISTANT_DEPLOYMENT.md) القسم 4.

## التشغيل محلياً للتجربة

```bash
bun install                 # أو npm install
bun run db:push             # إنشاء قاعدة البيانات
bun run db:seed             # بيانات تجريبية
bun run dev                 # تشغيل على http://localhost:3000
```

**حسابات تجريبية** (غيّر كلمات المرور فوراً بعد النشر):
- Admin: `admin@mubadirati.org` / `admin12345`
- Volunteer: `volunteer@example.com` / `volunteer123`
- Org: `info@nour-education.org` / `org12345`

## هيكل المشروع المحدّث

```
mubadirati/
├── ASSISTANT_DEPLOYMENT.md     # توثيق النشر (جديد)
├── ARCHITECTURE.md             # توثيق البنية الأصلي
├── DEPLOYMENT.md               # توثيق النشر الأصلي
├── GITHUB.md                   # هذا الملف
├── README.md                   # README الأصلي
├── package.json
├── prisma/schema.prisma        # الـschema الأصلي (بدون تغيير)
├── public/
│   ├── images/                 # 8 صور محلية (جديد — أضفها يدوياً عبر واجهة GitHub)
│   ├── placeholders/           # 5 SVG placeholders (جديد)
│   ├── logo.svg, favicon.svg
├── scripts/
│   ├── init-git.sh
│   ├── pack-for-github.sh      # محدّث
│   └── seed.ts                 # محدّث للمسارات المحلية
└── src/
    ├── app/
    │   ├── api/
    │   │   ├── assistant/chat/ # مسار API المساعد (جديد)
    │   │   ├── uploads/        # مسار API رفع الصور (جديد)
    │   │   └── ...             # مسارات API الأصلية
    │   ├── page.tsx            # محدّث (text-foreground + SmartImage)
    │   └── ...
    ├── components/
    │   ├── assistant/
    │   │   └── assistant-widget.tsx  # واجهة المساعد (جديد)
    │   ├── ui/
    │   │   ├── smart-image.tsx       # مكوّن صور محسّن (جديد)
    │   │   └── ...                   # مكونات shadcn/ui الأصلية
    │   └── ...
    ├── lib/
    │   ├── assistant/           # منطق المساعد (جديد)
    │   │   ├── inference.ts     # طبقة الاستدلال عبر z-ai-web-dev-sdk
    │   │   ├── retrieval.ts     # استرجاع آمن من Prisma
    │   │   ├── knowledge.ts     # قاعدة معرفة ثنائية اللغة
    │   │   ├── security.ts      # rate limit + injection detection
    │   │   ├── session.ts       # ذاكرة الجلسة
    │   │   └── language.ts      # اكتشاف اللغة
    │   ├── images.ts            # مساعدات الصور (جديد)
    │   ├── auth.ts              # المصادقة الأصلية
    │   ├── db.ts                # Prisma client الأصلي
    │   └── utils.ts
    └── ...
```

## ملاحظة حول صور JPG المحلية

ملفات JPEG الثمانية في `public/images/` (hero-volunteers.jpg + 6 صور فرص + init-books-library.jpg) هي ملفات ثنائية. بما أن واجهة برمجة التطبيقات المستخدمة هنا تتعامل مع النصوص فقط، هذه الملفات لم تُرفع تلقائياً مع الكود.

**خيارات لإضافتها**:
1. اسحبها وأفلتهها في واجهة GitHub على مسار `public/images/` (الأسهل)
2. أو استخدم `git` محلياً بعد استنساخ المستودع:
   ```bash
   git clone https://github.com/obady1/Mubadirati.git
   cd Mubadirati
   # ضع ملفات JPG الثمانية في public/images/
   git add public/images/*.jpg
   git commit -m "chore(assets): add local JPG images"
   git push origin main
   ```

حتى تُضاف هذه الصور، سيستخدم مكوّن `<SmartImage>` تلقائياً صور SVG placeholders الموجودة في `public/placeholders/` كـ fallback.
