"use client";

import { useTranslations } from "next-intl";
import { useSelectedLayoutSegment } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { Icon } from "./icon";

/** A way back from every page under /admin, but not on the dashboard itself. */
export function BackToDashboard() {
  const t = useTranslations("leaders");
  if (useSelectedLayoutSegment() === null) return null;
  return (
    <Link
      href="/admin"
      className="-mt-4 mb-2 inline-flex min-h-12 items-center gap-2 justify-self-start font-semibold sm:text-lg text-brand underline-offset-4 hover:underline"
    >
      <Icon name="back" />
      {t("back")}
    </Link>
  );
}
