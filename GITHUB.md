# Mubadirati — GitHub Edition

> منصة مبادرتي — نسخة جاهزة للرفع على GitHub والنشر.
> هذا الملف يُضاف تلقائياً عند إنشاء مستودع GitHub جديد باسم `mubadirati`.

## خطوات النشر السريعة

### 1. أنشئ مستودعاً جديداً على GitHub
- اذهب إلى [github.com/new](https://github.com/new)
- اختر اسماً مثل `mubadirati`
- اتركه فارغاً (لا README، لا .gitignore — سنرفع المشروع كاملاً)

### 2. ارفع المشروع

بعد فك ضغط `mubadirati.zip` على جهازك:

```bash
cd mubadirati
git init
git add .
git commit -m "Initial commit: Mubadirati volunteer platform"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/mubadirati.git
git push -u origin main
```

### 3. النشر على Vercel (الأسهل)
- اذهب إلى [vercel.com/new](https://vercel.com/new)
- اختر المستودع `mubadirati`
- أضف متغيرات البيئة (من `.env.example`):
  - `DATABASE_URL` — رابط PostgreSQL (أنشئه على [Supabase](https://supabase.com) أو [Neon](https://neon.tech))
  - `JWT_SECRET` — ولّده بـ `openssl rand -base64 48`
  - `NEXT_PUBLIC_APP_URL` — نطاقك على Vercel
- اضغط Deploy

راجع [DEPLOYMENT.md](./DEPLOYMENT.md) للخيارات الكاملة (VPS + Docker).
