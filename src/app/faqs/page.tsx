import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { HelpCircle, Mail, MessageCircle } from "lucide-react";
import Link from "next/link";

const faqs: { question: string; answer: string }[] = [
  {
    question: "ما هي مبادرتي؟",
    answer:
      "مبادرتي منصة عربية مستقلة بالكامل تربط بين المتطوعين والمؤسسات والمبادرين في مكان واحد. تتيح المنصة للأفراد البحث عن فرص التطوع والتقديم عليها، وللمؤسسات نشر فعالياتها وإدارة المتقدمين، كما تتيح لأي شخص إطلاق مبادرة مجتمعية وجمع المتطوعين حولها. المنصة مملوكة بالكامل لصاحبها ولا تتبع لأي جهة خارجية.",
  },
  {
    question: "كيف أسجّل كمؤسسة على المنصة؟",
    answer:
      "انتقل إلى صفحة التسجيل واختر نوع الحساب \"مؤسسة\"، ثم أدخل بياناتك الشخصية مع اسم المؤسسة ومدينتها. بعد إنشاء الحساب ستتمكن من نشر فرصك التطوعية وإدارة المتقدمين من لوحة تحكم مخصصة. لا تُطلب أي رسوم مالية للتسجيل، ولا تحتاج إلى مستندات رسمية لتفعيل الحساب.",
  },
  {
    question: "كيف أتطوّع لفرصة منشورة على المنصة؟",
    answer:
      "أنشئ حساباً بصفتك متطوعاً، ثم استخدم صفحة \"فرص التطوع\" للبحث عن فرصة تناسب اهتماماتك وموقعك ووقتك. عند فتح صفحة الفرصة، اضغط على زر التقديم وستُسجّل طبيقتك مباشرة لدى المؤسسة صاحبة الفرصة. يمكنك متابعة حالة طلباتك من لوحة التحكم الخاصة بك.",
  },
  {
    question: "هل استخدام المنصة مجاني؟",
    answer:
      "نعم، جميع الميزات الأساسية في مبادرتي مجانية بالكامل: إنشاء الحساب، البحث عن الفرص، التقديم عليها، ونشر المبادرات. لا توجد رسوم خفية أو اشتراكات إلزامية. تعتمد المنصة على بنية مفتوحة المصدر قابلة للنشر المستقل دون أي قيود تجارية.",
  },
  {
    question: "كيف أنشئ مبادرة مجتمعية خاصة بي؟",
    answer:
      "بعد تسجيل الدخول بحساب متطوع، انتقل إلى قسم \"المبادرات\" واضغط على زر إنشاء مبادرة جديدة. ستحتاج إلى تحديد عنوان المبادرة ووصفها والمدينة والفئة المستهدفة، ثم يمكنك دعوة المتطوعين للانضمام إليها. تظل المبادرة مرتبطة بحسابك ويمكنك إدارتها بالكامل من لوحة التحكم.",
  },
  {
    question: "هل بياناتي الشخصية آمنة على المنصة؟",
    answer:
      "تُخزَّن بياناتك في قاعدة بيانات مستقلة يتحكم بها مالك المنصة فقط، ولا تُشارَك مع أي طرف ثالث. تُشفَّر كلمات المرور باستخدام خوارزميات تجزئة قوية قبل حفظها، ولا يتم بيع أو تأجير بيانات المستخدمين لأغراض تسويقية. يمكنك الاطلاع على تفاصيل سياسة الخصوصية في صفحة الشروط والأحكام.",
  },
  {
    question: "ما الفرق بين الفرصة والمبادرة؟",
    answer:
      "الفرصة التطوعية هي نشاط تنشره مؤسسة رسمية مسجّلة على المنصة وتطلب متطوعين له ضمن جدول زمني محدد. أما المبادرة فهي فكرة مجتمعية يطلقها أي مستخدم (ولو كان متطوعاً عادياً) لجمع متطوعين حول هدف مشترك، وقد تكون مرنة في توقيتها وأهدافها. كلاهما يظهر في المنصة لكنهما يُداران من لوحتين مختلفتين.",
  },
  {
    question: "كيف أتواصل مع الدعم الفني للمنصة؟",
    answer:
      "يمكنك استخدام نموذج التواصل في صفحة \"تواصل معنا\" لإرسال استفسارك مباشرة، وسنرد عليك عبر البريد الإلكتروني خلال 48 ساعة عمل. للقضايا العاجلة المتعلقة بالحساب أو المحتوى المخالف، يُرجى ذكر ذلك بوضوح في عنوان الرسالة حتى يتم إعطاؤها أولوية أعلى.",
  },
];

export default function FaqsPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        {/* Header */}
        <section className="border-b bg-secondary/30">
          <div className="container mx-auto px-4 py-12 md:py-16 text-center">
            <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary mb-3">
              <HelpCircle className="h-3 w-3" />
              مركز المساعدة
            </span>
            <h1 className="text-3xl md:text-4xl font-bold mb-3 text-balance">
              الأسئلة الشائعة
            </h1>
            <p className="text-muted-foreground max-w-2xl mx-auto leading-7">
              جمعنا لك إجابات لأكثر الأسئلة شيوعاً حول منصة مبادرتي. إذا لم تجد
              ما تبحث عنه، فلا تتردد في التواصل معنا مباشرة.
            </p>
          </div>
        </section>

        {/* Accordion */}
        <section className="py-12 md:py-16">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto">
              <Accordion type="single" collapsible className="w-full">
                {faqs.map((faq, idx) => (
                  <AccordionItem key={idx} value={`item-${idx}`}>
                    <AccordionTrigger className="text-right text-base md:text-lg font-semibold hover:no-underline">
                      {faq.question}
                    </AccordionTrigger>
                    <AccordionContent className="text-sm md:text-base text-muted-foreground leading-7 text-right">
                      {faq.answer}
                    </AccordionContent>
                  </AccordionItem>
                ))}
              </Accordion>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="border-t bg-secondary/30">
          <div className="container mx-auto px-4 py-12">
            <div className="max-w-3xl mx-auto text-center">
              <h2 className="text-xl md:text-2xl font-bold mb-2">
                لم تجد إجابتك؟
              </h2>
              <p className="text-muted-foreground mb-6">
                فريق مبادرتي جاهز لمساعدتك. راسلنا وسنرد عليك في أقرب وقت.
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <a
                  href="mailto:info@mubadirati.org"
                  className="inline-flex items-center justify-center gap-2 rounded-md border border-input bg-background px-4 py-2 text-sm font-medium hover:bg-accent hover:text-accent-foreground"
                >
                  <Mail className="h-4 w-4" />
                  info@mubadirati.org
                </a>
                <Link
                  href="/contact-us"
                  className="inline-flex items-center justify-center gap-2 rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                >
                  <MessageCircle className="h-4 w-4" />
                  نموذج التواصل
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
