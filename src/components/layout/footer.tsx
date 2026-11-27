import Link from "next/link";
import { Heart, Mail, MapPin } from "lucide-react";

export function Footer() {
  return (
    <footer className="mt-auto border-t bg-secondary/30">
      <div className="container mx-auto px-4 py-12">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Heart className="h-5 w-5" fill="currentColor" />
              </div>
              <span className="text-lg font-bold">مبادرتي</span>
            </div>
            <p className="text-sm text-muted-foreground max-w-md leading-6">
              منصة عربية مستقلة للتطوّع والمبادرات المجتمعية. نجمع المتطوعين
              والمؤسسات والمبادرين في مكان واحد، لصنع أثر مستدام في المجتمعات.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold mb-3">روابط سريعة</h3>
            <ul className="space-y-2 text-sm">
              <li><Link href="/search" className="text-muted-foreground hover:text-primary">فرص التطوّع</Link></li>
              <li><Link href="/initiatives" className="text-muted-foreground hover:text-primary">المبادرات</Link></li>
              <li><Link href="/register" className="text-muted-foreground hover:text-primary">سجّل مؤسستك</Link></li>
              <li><Link href="/faqs" className="text-muted-foreground hover:text-primary">الأسئلة الشائعة</Link></li>
              <li><Link href="/terms" className="text-muted-foreground hover:text-primary">الشروط والأحكام</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold mb-3">تواصل معنا</h3>
            <ul className="space-y-2 text-sm">
              <li className="flex items-center gap-2 text-muted-foreground">
                <Mail className="h-4 w-4" />
                <span>info@mubadirati.org</span>
              </li>
              <li className="flex items-center gap-2 text-muted-foreground">
                <MapPin className="h-4 w-4" />
                <span>منصة مستقلة بالكامل</span>
              </li>
              <li className="pt-2">
                <Link href="/contact-us" className="text-primary hover:underline">
                  نموذج التواصل ←
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t pt-6 flex flex-col md:flex-row items-center justify-between gap-3 text-xs text-muted-foreground">
          <p>© {new Date().getFullYear()} مبادرتي — جميع الحقوق محفوظة. منصة مستقلة لا تتبع لأي جهة خارجية.</p>
          <p>مبنية بتقنية Next.js + Prisma — مفتوحة المصدر وقابلة للنشر المستقل.</p>
        </div>
      </div>
    </footer>
  );
}
