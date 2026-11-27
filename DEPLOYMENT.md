# دليل النشر — مبادرتي

هذا الدليل يشرح كيفية نشر منصة «مبادرتي» على ثلاث بيئات شائعة: Vercel، VPS، وDocker. كلها تحت سيطرتك الكاملة.

---

## 1. المتطلبات العامة

قبل النشر، تأكد من:

1. **مستودع GitHub** خاص بك يحتوي على الكود (انسخ مجلد المشروع كاملاً بدون `/analysis` و`/node_modules`).
2. **قاعدة بيانات** (PostgreSQL موصى بها للإنتاج):
   - خيارات مجانية/رخيصة: [Supabase](https://supabase.com)، [Neon](https://neon.tech)، [Render](https://render.com)، [Railway](https://railway.app)
   - خيارات مدفوعة: AWS RDS، DigitalOcean Managed DB
3. **`JWT_SECRET`** قوي — ولّده بـ:
   ```bash
   openssl rand -base64 48
   ```
4. **حذف البيانات التجريبية** (اختياري) إن كنت لا تريد الحسابات الافتراضية:
   ```bash
   bun run db:reset  # ⚠️ يحذف كل البيانات
   ```

---

## 2. النشر على Vercel (الأسهل)

Vercel هو أسهل خيار للنشر التلقائي من GitHub.

### الخطوات

1. ارفع المشروع إلى مستودع GitHub خاص بك.
2. اذهب إلى [vercel.com](https://vercel.com) → New Project → استورد المستودع.
3. في إعدادات المشروع:
   - **Framework Preset**: Next.js
   - **Build Command**: `bun run build` (أو `npm run build`)
   - **Install Command**: `bun install` (أو `npm install`)
4. في **Environment Variables**، أضف:
   ```
   DATABASE_URL=postgresql://...   # رابط قاعدة البيانات
   JWT_SECRET=...                  # السر الذي ولّدته
   NEXT_PUBLIC_APP_URL=https://your-domain.com
   NODE_ENV=production
   ```
5. اضغط **Deploy**. ستبني Vercel المشروع تلقائياً.
6. بعد النشر، شغّل أوامر قاعدة البيانات مرة واحدة:
   - الطريقة 1 (موصى بها): من Vercel CLI:
     ```bash
     npm i -g vercel
     vercel login
     vercel link  # اربط بمشروعك
     vercel env pull .env.production.local
     bun run db:push
     bun run db:seed  # إن أردت البيانات التجريبية
     ```
   - الطريقة 2: استخدم واجهة Prisma Studio عبر Vercel functions مؤقتاً، أو استخدم psql مباشرة على قاعدة البيانات.

### ملاحظات Vercel
- الـ functions تعمل على Edge / Node.js — لا تحتاج لإعداد خاص.
- قاعدة بيانات SQLite **لا تعمل** على Vercel (نظام الملفات مؤقت) — استخدم PostgreSQL إجبارياً.
- يُنصح بإضافة Vercel Cron لنسخ احتياطي يومي (Vercel Pro).

---

## 3. النشر على VPS (DigitalOcean / Hetzner / AWS EC2)

### 3.1 إعداد الخادم

```bash
# على الخادم (Ubuntu 22.04+)
sudo apt update && sudo apt install -y nginx postgresql certbot python3-certbot-nginx
curl -fsSL https://bun.sh/install | bash
source ~/.bashrc

# استنساخ المشروع
git clone https://github.com/YOUR_USERNAME/mubadirati.git
cd mubadirati
bun install
```

### 3.2 إعداد PostgreSQL

```bash
sudo -u postgres psql <<EOF
CREATE USER mubadirati WITH PASSWORD 'STRONG_DB_PASSWORD';
CREATE DATABASE mubadirati OWNER mubadirati;
GRANT ALL PRIVILEGES ON DATABASE mubadirati TO mubadirati;
EOF

# عدّل pg_hba.conf للسماح بالاتصال المحلي إن لزم
```

### 3.3 إعداد `.env`

```bash
cp .env.example .env
nano .env
# اضبط:
# DATABASE_URL=postgresql://mubadirati:STRONG_DB_PASSWORD@localhost:5432/mubadirati?schema=public
# JWT_SECRET=...
# NEXT_PUBLIC_APP_URL=https://your-domain.com
# NODE_ENV=production
```

### 3.4 بناء وتشغيل التطبيق

```bash
# بدّل provider إلى postgresql في prisma/schema.prisma أولاً
bun run db:push
bun run db:seed  # اختياري للبيانات التجريبية
bun run build

# شغّل بـ PM2 كمدير عمليات
npm i -g pm2
pm2 start "bun run start" --name mubadirati
pm2 save
pm2 startup  # لتفعيل التشغيل التلقائي عند إعادة التشغيل
```

### 3.5 إعداد Nginx كـ Reverse Proxy

```nginx
# /etc/nginx/sites-available/mubadirati
server {
    listen 80;
    server_name your-domain.com;

    location / {
        proxy_pass http://127.0.0.1:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
```

```bash
sudo ln -s /etc/nginx/sites-available/mubadirati /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
sudo certbot --nginx -d your-domain.com  # HTTPS مجاني عبر Let's Encrypt
```

---

## 4. النشر عبر Docker

### 4.1 Dockerfile

أنشئ `Dockerfile` في جذر المشروع:

```dockerfile
FROM oven/bun:1 AS base
WORKDIR /app

# تثبيت الاعتماديات
COPY package.json bun.lock ./
RUN bun install --frozen-lockfile --production

# نسخ الكود
COPY . .

# بناء
RUN bun run build

# تشغيل
EXPOSE 3000
ENV NODE_ENV=production
CMD ["bun", "run", "start"]
```

### 4.2 docker-compose.yml

```yaml
version: '3.8'
services:
  db:
    image: postgres:16-alpine
    restart: always
    environment:
      POSTGRES_USER: mubadirati
      POSTGRES_PASSWORD: STRONG_DB_PASSWORD
      POSTGRES_DB: mubadirati
    volumes:
      - pgdata:/var/lib/postgresql/data
    ports:
      - "5432:5432"

  app:
    build: .
    restart: always
    depends_on:
      - db
    environment:
      DATABASE_URL: postgresql://mubadirati:STRONG_DB_PASSWORD@db:5432/mubadirati?schema=public
      JWT_SECRET: ${JWT_SECRET}
      NEXT_PUBLIC_APP_URL: https://your-domain.com
      NODE_ENV: production
    ports:
      - "3000:3000"

volumes:
  pgdata:
```

### 4.3 التشغيل

```bash
# بناء وتشغيل
docker-compose up -d --build

# تشغيل migrations داخل الحاوية
docker-compose exec app bun run db:push
docker-compose exec app bun run db:seed
```

---

## 5. النسخ الاحتياطي والاسترجاع

### 5.1 نسخ احتياطي تلقائي (cron)

أنشئ سكربت `/home/user/backup-mubadirati.sh`:

```bash
#!/bin/bash
BACKUP_DIR=/home/user/backups
mkdir -p $BACKUP_DIR
DATE=$(date +%Y%m%d-%H%M%S)
pg_dump -U mubadirati -h localhost mubadirati | gzip > $BACKUP_DIR/mubadirati-$DATE.sql.gz
# احتفظ بآخر 30 يوماً فقط
find $BACKUP_DIR -name "*.sql.gz" -mtime +30 -delete
```

أضف إلى cron:
```bash
crontab -e
# نسخة يومية الساعة 3 فجراً
0 3 * * * /home/user/backup-mubadirati.sh
```

### 5.2 رفع النسخ الاحتياطية إلى S3

```bash
# أضف للسكربت أعلاه:
aws s3 cp $BACKUP_DIR/mubadirati-$DATE.sql.gz s3://your-bucket/backups/
```

### 5.3 الاسترجاع

```bash
gunzip < /home/user/backups/mubadirati-20260115-030001.sql.gz | psql -U mubadirati -h localhost mubadirati
```

---

## 6. فصل بيئات Development / Staging / Production

| البيئة | قاعدة البيانات | النطاق | الـ Branch |
|---|---|---|---|
| Dev | محلي SQLite | localhost:3000 | `main` |
| Staging | PostgreSQL منفصل | staging.your-domain.com | `staging` |
| Production | PostgreSQL مع نسخ احتياطي | your-domain.com | `release` |

في Vercel: أنشئ ثلاثة projects مرتبطة بثلاثة branches، كل واحد بمتغيرات بيئة خاصة.

في VPS: أنشئ ثلاثة مجلدات، كل واحد بـ `.env` مختلف ومنفذ مختلف (3000/3001/3002).

---

## 7. قائمة التحقق قبل النشر

- [ ] بدّلت `provider` إلى `postgresql` في `prisma/schema.prisma` (إن لم تستخدم SQLite)
- [ ] ولّدت `JWT_SECRET` قوياً ووضعته في `.env`
- [ ] حذفت الحسابات التجريبية أو غيّرت كلمات مرورها
- [ ] فعّلت HTTPS (Vercel تلقائياً / Let's Encrypt على VPS)
- [ ] اختبرت تسجيل الدخول والتسجيل
- [ ] اختبرت إنشاء فرصة وتقديم عليها
- [ ] اختبرت لوحة الإدارة
- [ ] ضبطت النسخ الاحتياطي التلقائي
- [ ] أضفت rate limiting (إن لزم)
- [ ] راجعت `bun run lint` — لا أخطاء

---

## 8. استكشاف الأخطاء

### `Database connection failed`
- تأكد من `DATABASE_URL` الصحيحة
- تأكد أن قاعدة البيانات تسمح بالاتصال من IP الخادم
- للـ PostgreSQL المُدار (Supabase/Neon): تأكد من تفعيل connection pooling

### `JWT_SECRET is not defined`
- أضف المتغير في بيئة الإنتاج
- أعد تشغيل التطبيق

### `Cannot find module 'bcryptjs'`
- شغّل `bun install` أو `npm install` مرة أخرى
- في Docker، تأكد أن `bcryptjs` في `dependencies` وليس `devDependencies`

### الصفحة بيضاء بعد النشر
- راجع logs: `pm2 logs mubadirati` أو Vercel dashboard
- غالباً مشكلة في `DATABASE_URL` أو متغيرات البيئة

---

**هل واجهت مشكلة غير مذكورة؟** افتح issue في مستودع GitHub الخاص بك أو تواصل مع مطوّر المشروع.
