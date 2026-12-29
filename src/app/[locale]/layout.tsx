import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import { getLocale, getTranslations } from "next-intl/server";
import { Geist } from "next/font/google";
import { SiteFooter } from "@/components/site-footer";
import { SiteHeader } from "@/components/site-header";
import { routing } from "@/i18n/routing";
import { CHURCH_NAME } from "@/lib/church";
import "../globals.css";

// The whole site uses this one font.
const geist = Geist({ variable: "--font-geist", subsets: ["latin"] });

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
    <html lang={locale} className={geist.variable}>
      <body className="flex min-h-dvh flex-col bg-mist font-sans text-ink antialiased">
        <NextIntlClientProvider>
          <a
            href={`#${contentId}`}
            className="sr-only focus:not-sr-only focus:p-4 focus:font-semibold focus:underline"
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
