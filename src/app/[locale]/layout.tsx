import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { Atkinson_Hyperlegible_Next, Gabarito } from "next/font/google";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { routing } from "@/i18n/routing";
import { CHURCH_NAME } from "@/lib/church";
import "../globals.css";

// Made by the Braille Institute to be easy to read with weak eyesight.
const atkinson = Atkinson_Hyperlegible_Next({
  variable: "--font-atkinson",
  subsets: ["latin"],
  fallback: ["Arial", "sans-serif"],
  adjustFontFallback: false, // Next.js has no size data for this font yet.
});

// For headings. Its round shapes echo the drawn block wall.
const gabarito = Gabarito({
  variable: "--font-gabarito",
  subsets: ["latin"],
  weight: ["700", "800"],
});

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export async function generateMetadata(): Promise<Metadata> {
  const t = await getTranslations("site");
  return {
    title: { default: CHURCH_NAME, template: `%s | ${CHURCH_NAME}` },
    description: t("description"),
  };
}

/** The frame around every page: header, menu tabs, and footer. */
export default async function RootLayout({ children }: LayoutProps<"/[locale]">) {
  const t = await getTranslations("layout");
  const locale = await getLocale();
  // Next.js keeps the last language's page hidden for a while, so the id has to differ.
  const contentId = `content-${locale}`;

  return (
    <html lang={locale} className={`${atkinson.variable} ${gabarito.variable}`}>
      <body className="flex min-h-dvh flex-col bg-white font-sans text-ink antialiased">
        <NextIntlClientProvider>
          <a
            href={`#${contentId}`}
            className="sr-only focus:not-sr-only focus:p-4 focus:font-bold focus:underline"
          >
            {t("skipToContent")}
          </a>
          <SiteHeader />
          <main id={contentId} className="page w-full flex-1">
            {children}
          </main>
          <SiteFooter />
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
