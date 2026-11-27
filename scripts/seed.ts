// =====================================================================
//  Mubadirati — Database seed script
//  Run with: `bun run db:seed`
//  Creates: categories, an admin user, demo organizations + opportunities,
//  demo initiatives, and an FAQ entry set.
// =====================================================================

import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

const CATEGORIES = [
  { name: "التعليم ومحو الأمية", slug: "education", icon: "GraduationCap" },
  { name: "البيئة والاستدامة", slug: "environment", icon: "Leaf" },
  { name: "الصحة والإسعاف", slug: "health", icon: "Heart" },
  { name: "الإغاثة والطوارئ", slug: "relief", icon: "LifeBuoy" },
  { name: "الطفولة والشباب", slug: "youth", icon: "Users" },
  { name: "كبار السن", slug: "elderly", icon: "HandHeart" },
  { name: "ذوو الاحتياجات الخاصة", slug: "special-needs", icon: "Accessibility" },
  { name: "الحيوان والأرفق به", slug: "animals", icon: "PawPrint" },
  { name: "الفنون والثقافة", slug: "arts", icon: "Palette" },
  { name: "التقنية والمهارات الرقمية", slug: "technology", icon: "Code" },
];

async function main() {
  console.log("🌱 Seeding Mubadirati database...");

  // --- Categories ---
  for (const cat of CATEGORIES) {
    await db.category.upsert({
      where: { slug: cat.slug },
      update: { name: cat.name, icon: cat.icon },
      create: cat,
    });
  }
  const categories = await db.category.findMany();
  console.log(`  ✓ ${categories.length} categories`);

  // --- Admin user ---
  const adminPass = await bcrypt.hash("admin12345", 10);
  const admin = await db.user.upsert({
    where: { email: "admin@mubadirati.org" },
    update: {},
    create: {
      email: "admin@mubadirati.org",
      name: "مدير المنصة",
      passwordHash: adminPass,
      role: "ADMIN",
      city: "الرياض",
      bio: "مدير منصة مبادرتي.",
    },
  });
  console.log(`  ✓ Admin user: ${admin.email} (password: admin12345)`);

  // --- Demo volunteer ---
  const volunteerPass = await bcrypt.hash("volunteer123", 10);
  const volunteer = await db.user.upsert({
    where: { email: "volunteer@example.com" },
    update: {},
    create: {
      email: "volunteer@example.com",
      name: "سارة المتطوّعة",
      passwordHash: volunteerPass,
      role: "VOLUNTEER",
      city: "جدة",
      phone: "+966500000001",
      bio: "متطوّعة شغوفة بمجال التعليم والبيئة.",
    },
  });
  console.log(`  ✓ Demo volunteer: ${volunteer.email} (password: volunteer123)`);

  // --- Demo organizations ---
  const orgPass = await bcrypt.hash("org12345", 10);

  const org1User = await db.user.upsert({
    where: { email: "info@nour-education.org" },
    update: {},
    create: {
      email: "info@nour-education.org",
      name: "أحمد المؤسّس",
      passwordHash: orgPass,
      role: "ORG_ADMIN",
      city: "الرياض",
      phone: "+966500000002",
    },
  });
  const org1 = await db.organization.upsert({
    where: { slug: "nour-education" },
    update: {},
    create: {
      name: "جمعية نور التعليمية",
      slug: "nour-education",
      description:
        "جمعية غير ربحية تعنى بمحو الأمية ودعم التعليم النظامي للأطفال في المناطق المحرومة. تأسست عام 2018، وقدّمت برامج تعليمية لأكثر من 5000 طفل.",
      website: "https://example.org/nour",
      email: "info@nour-education.org",
      phone: "+966500000002",
      city: "الرياض",
      address: "حي النخيل، الرياض",
      verified: true,
      ownerId: org1User.id,
    },
  });

  const org2User = await db.user.upsert({
    where: { email: "team@greenfuture.org" },
    update: {},
    create: {
      email: "team@greenfuture.org",
      name: "ليلى البيئية",
      passwordHash: orgPass,
      role: "ORG_ADMIN",
      city: "دبي",
      phone: "+971500000003",
    },
  });
  const org2 = await db.organization.upsert({
    where: { slug: "green-future" },
    update: {},
    create: {
      name: "مبادرة مستقبل أخضر",
      slug: "green-future",
      description:
        "مبادرة بيئية تطوعية تهدف إلى زراعة الأشجار وتنظيف الشواطئ وتوعية المجتمع بقضايا البيئة والاستدامة.",
      website: "https://example.org/green",
      email: "team@greenfuture.org",
      phone: "+971500000003",
      city: "دبي",
      verified: true,
      ownerId: org2User.id,
    },
  });

  const org3User = await db.user.upsert({
    where: { email: "help@relief-hands.org" },
    update: {},
    create: {
      email: "help@relief-hands.org",
      name: "خالد الإغاثي",
      passwordHash: orgPass,
      role: "ORG_ADMIN",
      city: "عمّان",
      phone: "+962700000004",
    },
  });
  const org3 = await db.organization.upsert({
    where: { slug: "relief-hands" },
    update: {},
    create: {
      name: "أيدٍ للإغاثة",
      slug: "relief-hands",
      description:
        "منظمة إغاثة تطوعية تعمل على دعم اللاجئين والمتضررين من الكوارث بتقديم الطعام والمأوى والمستلزمات الأساسية.",
      email: "help@relief-hands.org",
      phone: "+962700000004",
      city: "عمّان",
      verified: false,
      ownerId: org3User.id,
    },
  });
  console.log(`  ✓ ${3} demo organizations`);

  // --- Demo opportunities ---
  const oppData = [
    {
      title: "تطوع في تدريس اللغة العربية للأطفال",
      description:
        "نبحث عن متطوعين لتدريس اللغة العربية لأطفال اللاجئين في الفترة المسائية. سيتم توفير المنهج والتدريب اللازم. التزام أسبوعي بمعدل 3 ساعات.",
      organizationId: org1.id,
      ownerId: org1User.id,
      categoryId: categories.find((c) => c.slug === "education")!.id,
      city: "الرياض",
      isVirtual: false,
      skillsNeeded: "إتقان اللغة العربية، صبر، قدرة على التواصل مع الأطفال",
      capacity: 10,
      imageUrl: "https://images.unsplash.com/photo-1503676262397-0a83c3a4d1b4?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
      status: "OPEN",
    },
    {
      title: "مصمم جرافيك متطوع لتصميم مطويات توعوية",
      description:
        "نحتاج مصمماً جرافيكًا لتصميم 5 مطويات توعوية حول قضايا البيئة والاستدامة. العمل عن بُعد بمرونة كاملة، المدة المتوقعة 3 أسابيع.",
      organizationId: org2.id,
      ownerId: org2User.id,
      categoryId: categories.find((c) => c.slug === "environment")!.id,
      isVirtual: true,
      skillsNeeded: "Adobe Illustrator, Photoshop، خبرة سابقة في التصميم التوعوي",
      capacity: 2,
      imageUrl: "https://images.unsplash.com/photo-1626785774573-4b799315345d?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
      status: "OPEN",
    },
    {
      title: "يوم تطوعي لتنظيف شاطئ الجميرة",
      description:
        "انضم إلينا في يوم تطوعي لتنظيف شاطئ الجميرة بالتعاون مع بلدية دبي. سيتم توفير القفازات والأكياس والمرطبات. جميع الأعمار مرحب بهم.",
      organizationId: org2.id,
      ownerId: org2User.id,
      categoryId: categories.find((c) => c.slug === "environment")!.id,
      city: "دبي",
      isVirtual: false,
      startDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      capacity: 50,
      imageUrl: "https://images.unsplash.com/photo-1611273426858-450d8e3c9fce?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
      status: "OPEN",
    },
    {
      title: "توزيع وجبات إفطار على العائلات المتضررة",
      description:
        "حملة لتوزيع 1000 وجبة إفطار على العائلات المتضررة من الظروف المعيشية الصعبة. نحتاج متطوعين للتغليف والتوزيع.",
      organizationId: org3.id,
      ownerId: org3User.id,
      categoryId: categories.find((c) => c.slug === "relief")!.id,
      city: "عمّان",
      isVirtual: false,
      startDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
      capacity: 20,
      imageUrl: "https://images.unsplash.com/photo-1488521787991-ed7bbaae773c?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
      status: "OPEN",
    },
    {
      title: "مدرّب مهارات رقمية للشباب",
      description:
        "نبحث عن متطوعين لتدريب الشباب على المهارات الرقمية الأساسية (Word, Excel, استخدام الإنترنت). 6 جلسات أسبوعية.",
      organizationId: org1.id,
      ownerId: org1User.id,
      categoryId: categories.find((c) => c.slug === "technology")!.id,
      city: "الرياض",
      isVirtual: false,
      skillsNeeded: "إتقان مهارات الحاسب الآلي، قدرة على التدريس",
      capacity: 5,
      imageUrl: "https://images.unsplash.com/photo-1531482615713-2afd69097998?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
      status: "OPEN",
    },
    {
      title: "مرافقة كبار السن في دور الرعاية",
      description:
        "نبحث عن متطوعين لمرافقة كبار السن في دور الرعاية: قراءة، حوار، أنشطة ترفيهية. التزام أسبوعي 2 ساعة.",
      organizationId: org1.id,
      ownerId: org1User.id,
      categoryId: categories.find((c) => c.slug === "elderly")!.id,
      city: "الرياض",
      isVirtual: false,
      skillsNeeded: "الصبر، حس الاستماع، القدرة على بناء علاقات",
      capacity: 8,
      imageUrl: "https://images.unsplash.com/photo-1559757175-08c8e6c3a3a6?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
      status: "OPEN",
    },
  ];

  for (const o of oppData) {
    const existing = await db.opportunity.findFirst({ where: { title: o.title } });
    if (!existing) {
      await db.opportunity.create({ data: o as any });
    }
  }
  console.log(`  ✓ ${oppData.length} demo opportunities`);

  // --- Demo initiative by volunteer ---
  const initiative = await db.initiative.findFirst({
    where: { title: "مبادرة مكيّفات الكتب" },
  });
  if (!initiative) {
    await db.initiative.create({
      data: {
        title: "مبادرة مكيّفات الكتب",
        description:
          "مبادرة شبابية لجمع الكتب المستعملة وتوزيعها على المدارس الريفية. بدأت بصندوق واحد في حيّنا، واليوم نطمح لتغطية 10 مدارس.",
        ownerId: volunteer.id,
        categoryId: categories.find((c) => c.slug === "education")!.id,
        city: "جدة",
        isVirtual: false,
        capacity: 15,
        imageUrl: "https://images.unsplash.com/photo-1481627834876-b7833e8f5570?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80",
        status: "OPEN",
      },
    });
    console.log("  ✓ 1 demo initiative");
  }

  // --- FAQ entries ---
  const faqs = [
    { q: "ما هي مبادرتي؟", a: "مبادرتي منصة عربية مستقلة للتطوّع والمبادرات المجتمعية. نجمع بين فرص التطوّع المنشورة من المؤسسات والمبادرات الفردية في مكان واحد، وتمكّن الأفراد من البحث، التقديم، وإطلاق مبادراتهم الخاصة." },
    { q: "كيف أسجّل مؤسستي؟", a: "اضغط على \"انضم إلينا\" ثم اختر \"مؤسسة\". ستحتاج إلى اسم المؤسسة، بريد إلكتروني، وكلمة مرور. بعد التسجيل يمكنك نشر فرص التطوّع مباشرة من لوحة تحكم المؤسسة." },
    { q: "كيف أتطوّع لفرصة؟", a: "تصفّح فرص التطوّع من الصفحة الرئيسية أو صفحة البحث، اختر الفرصة التي تناسبك، ثم اضغط \"قدّم على الفرصة\". ستصل المؤسسة إشعاراً بطلبك وسترد عليك عبر الإشعارات." },
    { q: "هل المنصة مجانية؟", a: "نعم، مبادرتي مجانية بالكامل للأفراد والمؤسسات. لا توجد رسوم خفية ولا اشتراكات." },
    { q: "كيف أنشئ مبادرة؟", a: "بعد تسجيل الدخول كمتطوّع، اذهب إلى \"أطلق مبادرة\" من القائمة. املأ تفاصيل مبادرتك (العنوان، الوصف، المدينة، التاريخ) ثم انشرها. سيتمكّن المتطوّعون من الانضمام إليها مباشرة." },
    { q: "هل بياناتي آمنة؟", a: "نعم. كلمات المرور تُخزّن مشفّرة بـ bcrypt، والجلسات تُدار بـ JWT في cookies آمنة. لا نشارك بياناتك مع أي طرف ثالث، والمنصة لا تعتمد على أي خدمات خارجية." },
    { q: "ما الفرق بين الفرصة والمبادرة؟", a: "الفرصة تُنشر من مؤسسة غير ربحية مسجّلة وتُدار من لوحة تحكم المؤسسة. المبادرة يطلقها أي فرد من المجتمع ويمكن للجميع الانضمام إليها." },
    { q: "كيف أتواصل مع الدعم؟", a: "عبر صفحة \"تواصل معنا\". نرد على جميع الرسائل خلال 48 ساعة. للأمور العاجلة، يرجى ذكر ذلك في عنوان الرسالة." },
  ];
  for (let i = 0; i < faqs.length; i++) {
    await db.faqEntry.upsert({
      where: { id: `faq-${i + 1}` },
      update: { question: faqs[i].q, answer: faqs[i].a, order: i },
      create: { id: `faq-${i + 1}`, question: faqs[i].q, answer: faqs[i].a, order: i, category: "general" },
    });
  }
  console.log(`  ✓ ${faqs.length} FAQ entries`);

  console.log("\n✅ Seeding complete!");
  console.log("\n📋 Demo accounts (email / password):");
  console.log("   Admin:     admin@mubadirati.org / admin12345");
  console.log("   Volunteer: volunteer@example.com / volunteer123");
  console.log("   Org:       info@nour-education.org / org12345");
  console.log("               team@greenfuture.org / org12345");
  console.log("               help@relief-hands.org / org12345");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await db.$disconnect();
  });
