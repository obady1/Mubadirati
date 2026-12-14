from docx import Document
from docx.shared import Pt, RGBColor, Inches
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml.ns import qn
from docx.oxml import OxmlElement

doc = Document()

# Base style
style = doc.styles['Normal']
style.font.name = 'Arial'
style.font.size = Pt(11)
style.element.rPr.rFonts.set(qn('w:eastAsia'), 'Arial')

def h(text, level=1, color=None):
    p = doc.add_heading(text, level=level)
    if color:
        for r in p.runs:
            r.font.color.rgb = color
    return p

def para(text, bold=False):
    p = doc.add_paragraph()
    r = p.add_run(text)
    r.bold = bold
    return p

def shade(cell, hexcolor):
    tcPr = cell._tc.get_or_add_tcPr()
    sh = OxmlElement('w:shd')
    sh.set(qn('w:val'), 'clear')
    sh.set(qn('w:fill'), hexcolor)
    tcPr.append(sh)

# Title
title = doc.add_heading('تقرير التدقيق الأمني — منصة مبادرتي', level=0)
title.alignment = WD_ALIGN_PARAGRAPH.CENTER

p = doc.add_paragraph()
p.alignment = WD_ALIGN_PARAGRAPH.CENTER
r = p.add_run('الجاهزية لاستقبال بيانات مستخدمين حقيقية')
r.italic = True
r.font.size = Pt(12)
doc.add_paragraph('تاريخ التدقيق: 2026-12-03  ·  النطاق: src/ و prisma/ و public/ و API routes')

# Verdict box
h('الحكم النهائي', level=1)
t = doc.add_table(rows=1, cols=1)
t.style = 'Table Grid'
cell = t.rows[0].cells[0]
shade(cell, 'FFF3CD')
cp = cell.paragraphs[0]
cr = cp.add_run('الحكم: نعم بشروط — المشروع مؤهل لاستقبال بيانات حقيقية بعد تنفيذ الإصلاحات الحرجة (المُنفّذة في هذا التشغيل) والتأكد من ضبط متغيرات البيئة الإنتاجية قبل الإطلاق.')
cr.bold = True
doc.add_paragraph()

# Summary table
h('ملخص النتائج حسب الخطورة', level=1)
tbl = doc.add_table(rows=1, cols=4)
tbl.style = 'Table Grid'
hdr = tbl.rows[0].cells
for i, txt in enumerate(['الخطورة', 'العدد', 'الحالة', 'أمثلة']):
    hdr[i].paragraphs[0].add_run(txt).bold = True
    shade(hdr[i], 'E2E8F0')
rows = [
    ('حرجة', '1', 'تم الإصلاح ✅', 'تسرّب بيانات /admin (PII) بدون تحقق خادمي'),
    ('عالية', '3', 'تم الإصلاح ✅', 'JWT_SECRET افتراضي، تسجيل استعلامات الإنتاج، غياب Rate Limiting'),
    ('متوسطة', '4', 'مُوثّقة ⚠️', 'كشف الحسابات، كلمة مرور ضعيفة، سعة الفرص، Rate Limit موزّع'),
    ('منخفضة', '2', 'مُوصى بها', 'ignoreBuildErrors، reactStrictMode، فهرسة قاعدة البيانات'),
]
for sev, cnt, st, ex in rows:
    cells = tbl.add_row().cells
    cells[0].text = sev; cells[1].text = cnt; cells[2].text = st; cells[3].text = ex
doc.add_paragraph()

# Detailed findings
h('النتائج التفصيلية', level=1)

def finding(num, title_txt, severity, file_line, desc, fix, status):
    h(f'{num}. {title_txt}', level=2)
    p = doc.add_paragraph()
    p.add_run('الخطورة: ').bold = True
    p.add_run(severity + '    ')
    p.add_run('الحالة: ').bold = True
    p.add_run(status)
    p2 = doc.add_paragraph()
    p2.add_run('الموقع: ').bold = True
    p2.add_run(file_line)
    p3 = doc.add_paragraph()
    p3.add_run('الوصف: ').bold = True
    p3.add_run(desc)
    p4 = doc.add_paragraph()
    p4.add_run('الإصلاح: ').bold = True
    p4.add_run(fix)

finding('1', 'تسرّب بيانات لوحة الإدارة (/admin) بدون تحقق خادمي', 'حرجة',
        'src/app/admin/page.tsx (قبل الإصلاح)',
        'صفحة /admin كانت Server Component تنفّذ استعلامات قاعدة البيانات (عدد المستخدمين، أحدث 5 مستخدمين مع بريدهم) دون أي فحص صلاحية على الخادم. حماية الواجهة كانت client-side فقط (useEffect + redirect)، ما يعني أن أي زائر يستطيع طلب /admin فيتسلم HTML يحوي بيانات المستخدمين الشخصية (أسماء، بريد، أدوار) قبل أن يعيد المتصفح توجيهه.',
        'أُضيف باب تحقق خادمي `requireRole("ADMIN")` في بداية المكوّن يرمي استثناء ويُعيد التوجيه إلى /login قبل تنفيذ أي استعلام. تم التحقق: استجابة /admin الآن لا تحوي أي بيانات إدارة (0 ظهور لـ"نظرة عامة"/"لوحة الإدارة"/recentUsers).',
        'تم الإصلاح ✅')

finding('2', 'مفتاح JWT الافتراضي المكشوف', 'عالية',
        'src/lib/auth.ts:6 (قبل الإصلاح)',
        'كان JWT_SECRET يستخدم قيمة افتراضية ثابتة "mubadirati-dev-secret-change-in-production" حين لا يكون متغير البيئة معرّفاً. لو نُشر الموقع دون ضبط JWT_SECRET، يصبح أي مهاجم قادراً على تزوير توكنات صالحة لأي حساب/دور.',
        'أُعيدت كتابة منطق القراءة: في بيئة الإنتاج يُلغي التشغيل برمي خطأ فادح إن لم يُضبط JWT_SECRET (طوله ≥ 32 حرفاً)، بدل استخدام القيمة الافتراضية. يبقى fallback التطوير فقط خارج الإنتاج.',
        'تم الإصلاح ✅ — شرط: ضبط JWT_SECRET قوي (≥32 حرفاً عشوائياً) في متغيرات بيئة الإنتاج قبل النشر.')

finding('3', 'تسجيل استعلامات قاعدة البيانات في الإنتاج', 'عالية',
        'src/lib/db.ts (قبل الإصلاح)',
        'كان Prisma مُعداداً بـ `log: ["query"]` بشكل ثابت، ما يطبع كل استعلام SQL كاملاً (بما قد يحوي بيانات حساسة) في سجلات الإنتاج، ويُهدر الأداء.',
        'أصبح التسجيل مشروطاً: في الإنتاج `["error","warn"]` فقط، وفي التطوير `["query","error","warn"]`.',
        'تم الإصلاح ✅')

finding('4', 'غياب Rate Limiting على نقاط الدخول الحساسة', 'عالية',
        'src/app/api/auth/login, auth/register, contact/route.ts',
        'تسجيل الدخول وإنشاء الحساب ونموذج التواصل كانت بلا أي حدّ ل معدل الطلبات، ما يسمح بهجمات brute-force وكشف الحسابات وإغراق صندوق الرسائل.',
        'أُضيف Rate Limiting لكل نقطة (مفتاح لكل IP) بإعادة استخدام آلية `consumeRateLimit` الموجودة (20/دقيقة، 300/ساعة) مع استجابة 429 وRetry-After. المساعد الذكي كان محمياً مسبقاً.',
        'تم الإصلاح ✅ — شرط: في النشر الموزّع (Cloudflare Workers متعدد النسخ) يُفضّل نقل العدّاد إلى مخزن مشترك (Upstash/KV) لأن العدّاد الحالي في الذاكرة لكل نسخة.')

finding('5', 'كشف الحسابات (User Enumeration) عبر التسجيل', 'متوسطة',
        'src/app/api/auth/register/route.ts',
        'رسالة "البريد الإلكتروني مُسجّل مسبقاً" عند تكرار البريد تكشف لمهاجم ما إذا كان بريد ما مسجلاً، ما يسهّل استهداف الحسابات. (تسجيل الدخول آمن: يستخدم رسالة موحّدة "بيانات الدخول غير صحيحة".)',
        'الحدّ المُضاف (Rate Limiting) يجعل التعداد غير عملي. للحل الكامل يُوصى بإضافة تحقق بالبريد الإلكتروني وإخفاء رسالة التكرار خلف رسالة موحّدة "إذا كانت بياناتك صحيحة فقد أُنشئ الحساب".',
        'مُخفّفة ⚠️ — تتطلب بنية بريد للمعالجة الكاملة.')

finding('6', 'ضعف متطلبات كلمة المرور', 'متوسطة',
        'src/app/api/auth/register/route.ts + src/app/register/page.tsx',
        'كان الحد الأدنى 6 أحرف فقط. رُفع إلى 8 أحرف في الخادم والواجهة. يُوصى لاحقاً بإضافة سياسة تعقيد (حرف كبير/رقم/رمز) أو فحص ضد قوائم كلمات المرور الشائعة.',
        'تم رفع الحد إلى 8 أحرف. إضافة سياسة تعقيد اختيارية قبل الإطلاق.',
        'تم الإصلاح الجزئي ✅')

finding('7', 'عدم إعمال سعة الفرصة (capacity) عند التقديم', 'متوسطة',
        'src/app/api/opportunities/[id]/apply/route.ts',
        'النموذج يحوي حقلاً `capacity` في فرص التطوع والمبادرات، لكن مسار التقديم لا يتحقق منه ولا يوقف التقديم بعد اكتمال العدد. التقديم المزدوج والفرص المغلقة محميّان (✓).',
        'إضافة فحص: قراءة عدد الطلبات المقبولة ومقارنتها بـ capacity قبل إنشاء الطلب، وإرجاع 409 حين الاكتمال.',
        'موصى بها قبل الإطلاق ⚠️')

finding('8', 'تجاهل أخطاء الأنواع في البناء (ignoreBuildErrors)', 'منخفضة',
        'next.config.ts',
        '`typescript.ignoreBuildErrors: true` يسمح للبناء بالنجاح رغم وجود أخطاء أنواع حقيقية (موجودة مسبقاً في opportunities/[id]/route.ts ومنطق organization). هذا يخفي أخطاء قد تتحول إلى ثغرات منطقية.',
        'لا يُغلق حتى تُصلح الأخطاء الموجودة مسبقاً. أُصلح خطأ أنواع في register/route.ts (متغيّر organization). تبقى أخطاء في opportunities/[id]/route.ts (Prisma update typing) — موصى بإصلاحها ثم إزالة ignoreBuildErrors.',
        'موصى بها قبل الإطلاق ⚠️')

finding('9', 'فهرسة قاعدة البيانات والنسخ الاحتياطي', 'منخفضة',
        'prisma/schema.prisma',
        'النموذج يفتقر إلى فهارس صريحة على حقول البحث الشائعة (city, status, categoryId, createdAt) ما يبطّئ الاستعلامات مع نمو البيانات. كما لا توجد آلية نسخ احتياطي.',
        'إضافة @@index على حقول البحث، وجدولة نسخ احتياطي يومي لقاعدة البيانات قبل استقبال بيانات حقيقية.',
        'موصى بها قبل الإطلاق ⚠️')

# Positive
h('نقاط القوة المُتحقّقة', level=1)
for s in [
    'كلمات المرور تُخزَّن مشفّرة (bcrypt، rounds=10) ولا تُسجَّل نصاً صريحاً.',
    'الكوكي httpOnly + secure (في الإنتاج) + sameSite=lax مع انتهاء صلاحية 7 أيام.',
    'تحقق Zod في كل نقاط النهاية تقريباً، ورسائل خطأ عامة لا تكشف تفاصيل الخادم.',
    'رفع الصور محمي: مصادقة + فحص MIME + فحص البايتات الفعلية (sharp) + حد 5MB.',
    'المساعد الذكي: Rate Limiting + كشف حقن الـprompt + السياق من قاعدة البيانات فقط (لا اختلاق) + أدوار استشارية بلا أدوات كتابة.',
    'فصل صلاحيات الأدوار في مسارات /api/admin/* (فحص ADMIN خادمياً).',
    'التقديم المزدوج محمي بقيد فريد في قاعدة البيانات @@unique([opportunityId, userId]).',
    '.env محمي في .gitignore ولا يُرفع للمستودع.',
]:
    doc.add_paragraph(s, style='List Bullet')

# Checklist
h('قائمة ما قبل الإطلاق (إلزامية)', level=1)
for s in [
    'ضبط JWT_SECRET قوي (≥32 حرفاً عشوائياً) في متغيرات بيئة الإنتاج.',
    'ضبط DATABASE_URL الإنتاجية (D1 أو PostgreSQL) كمتغير سري.',
    'إصلاح أخطاء الأنواع المتبقية ثم إزالة ignoreBuildErrors من next.config.ts.',
    'إضافة فحص سعة الفرصة (capacity) في مسار التقديم.',
    'إضافة فهارس قاعدة البيانات على حقول البحث.',
    'جدولة نسخ احتياطي يومي لقاعدة بيانات الإنتاج.',
    '(للنشر الموزّع) نقل عدّاد Rate Limit إلى مخزن مشترك (Upstash/KV).',
    'مراجعة سياسة الخصوصية وتحديث البريد/الدولة فيها (تم: mubadrti.ye@gmail.com / اليمن).',
]:
    doc.add_paragraph(s, style='List Bullet')

doc.save('/home/z/my-project/download/Mubadirati_Security_Audit_Report.docx')
print('saved')
