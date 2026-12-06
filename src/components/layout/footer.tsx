import Link from "next/link";
import { Mail, MapPin } from "lucide-react";
import { Logo } from "@/components/logo";

export function Footer() {
  return (
    <footer className="mt-auto border-t bg-secondary/30">
      <div className="container mx-auto px-4 py-12">
        <div className="grid gap-8 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-3">
              <Logo className="h-9 w-9" />
              <span className="text-lg font-bold">مبادرتي</span>
            </div>
            <p className="text-sm text-muted-foreground max-w-md leading-6">
              منصة يمنية تحتضن المتطوعين والمبادرات والمؤسسات في مكان واحد.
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
                <span>mubadrti.ye@gmail.com</span>
              </li>
              <li className="flex items-center gap-2 text-muted-foreground">
                <MapPin className="h-4 w-4" />
                <span>اليمن</span>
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
          <p>© {new Date().getFullYear()} مبادرتي — جميع الحقوق محفوظة.</p>
        </div>
      </div>
    </footer>
  );
}
