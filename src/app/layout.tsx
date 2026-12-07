import type { Metadata } from "next";
import { IBM_Plex_Sans_Arabic } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as SonnerToaster } from "@/components/ui/sonner";
import { AuthProvider } from "@/components/providers/auth-provider";
import { AssistantWidget } from "@/components/assistant/assistant-widget";
import { getSiteSettings } from "@/lib/site-settings";

const ibmArabic = IBM_Plex_Sans_Arabic({
  variable: "--font-ibm-arabic",
  subsets: ["arabic", "latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

// Build the metadata from the cached SiteSettings row. The cache is
// tagged "site-settings" so admin updates (which call revalidateTag)
// are reflected on the next request.
export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();

  // Build icons from faviconUrl + faviconSizes (JSON array of ints).
  let icons: Metadata["icons"] = { icon: "/favicon.svg" };
  if (settings.faviconUrl) {
    const sizes: number[] = settings.faviconSizes
      ? (() => {
          try {
            const arr = JSON.parse(settings.faviconSizes);
            return Array.isArray(arr) ? arr.filter((n) => typeof n === "number") : [];
          } catch {
            return [];
          }
        })()
      : [];
    const iconLinks = sizes.map((s) => ({
      url: `${settings.faviconUrl}-${s}.png`,
      sizes: `${s}x${s}`,
      type: "image/png",
    }));
    // 180 is reserved for apple-touch-icon (no sizes attr).
    const apple = iconLinks.find((l) => l.sizes === "180x180");
    const regular = iconLinks.filter((l) => l.sizes !== "180x180");
    icons = {
      icon: regular.length ? regular : "/favicon.svg",
      apple: apple ? apple.url : undefined,
    };
  }

  const openGraph: Metadata["openGraph"] = {
    title: settings.browserTitle,
    description: settings.description,
    siteName: settings.siteName,
    type: "website",
    locale: "ar_AR",
  };
  if (settings.ogImageUrl) {
    openGraph.images = [
      {
        url: settings.ogImageUrl,
        alt: settings.ogImageTitle || settings.siteName,
      },
    ];
  }

  return {
    title: settings.browserTitle,
    description: settings.description,
    keywords: [
      "مبادرتي",
      "تطوع",
      "مبادرات",
      "تبرع",
      "عمل خيري",
      "منصة تطوع",
      "فرص تطوعية",
    ],
    authors: [{ name: settings.siteName }],
    icons,
    openGraph,
  };
}

export default async function RootLayout({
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
