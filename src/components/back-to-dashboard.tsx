"use client";

import { useTranslations } from "next-intl";
import { useSelectedLayoutSegment } from "next/navigation";
import { Link } from "@/i18n/navigation";

/** A way back from every page under /admin, but not on the dashboard itself. */
export function BackToDashboard() {
  const t = useTranslations("leaders");
  if (useSelectedLayoutSegment() === null) return null;
  return (
    <Link href="/admin" className="mb-4 inline-flex min-h-12 items-center text-lg font-bold text-brand underline">
      ← {t("back")}
    </Link>
  );
}
