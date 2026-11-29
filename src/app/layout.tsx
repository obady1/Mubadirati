import type { Metadata } from "next";
import { IBM_Plex_Sans_Arabic } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as SonnerToaster } from "@/components/ui/sonner";
import { AuthProvider } from "@/components/providers/auth-provider";
import { AssistantWidget } from "@/components/assistant/assistant-widget";

const ibmArabic = IBM_Plex_Sans_Arabic({
  variable: "--font-ibm-arabic",
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "مبادرتي — منصة التطوّع والمبادرات المجتمعية",
  description:
    "مبادرتي: منصة عربية مستقلة للتطوّع والمبادرات المجتمعية. ابحث عن فرص التطوّع، سجّل مؤسستك، أطلق مبادرتك الخاصة، وحقّق أثراً مستداماً في مجتمعك.",
  keywords: [
    "مبادرتي",
    "تطوع",
    "مبادرات",
    "تبرع",
    "عمل خيري",
    "منصة تطوع",
    "فرص تطوعية",
  ],
  authors: [{ name: "Mubadirati" }],
  icons: {
    icon: "/favicon.svg",
  },
  openGraph: {
    title: "مبادرتي — منصة التطوّع والمبادرات",
    description:
      "منصة عربية مستقلة للتطوّع والمبادرات المجتمعية. ابحث عن فرص التطوّع، سجّل مؤسستك، أطلق مبادرتك الخاصة.",
    siteName: "مبادرتي",
    type: "website",
    locale: "ar_AR",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl" suppressHydrationWarning>
      <body
        className={`${ibmArabic.variable} antialiased bg-background text-foreground min-h-screen flex flex-col`}
      >
        <AuthProvider>
          {children}
          {/* Mubadirati Assistant — native floating chat, lazy-mounted */}
          <AssistantWidget />
        </AuthProvider>
        <Toaster />
        <SonnerToaster position="top-center" richColors />
      </body>
    </html>
  );
}
