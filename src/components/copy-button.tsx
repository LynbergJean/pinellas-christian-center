"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";
import { primaryButton } from "./announcements/button-styles";
import { Icon } from "./icon";

/** Copies text, and says whether it worked. */
export function CopyButton({ text }: { text: string }) {
  const t = useTranslations("copy");
  const [result, setResult] = useState<"done" | "failed" | null>(null);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setResult("done");
    } catch {
      setResult("failed");
    }
  }

  return (
    <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2">
      <button type="button" onClick={copy} className={primaryButton}>
        <Icon name={result === "done" ? "check" : "copy"} />
        {t("button")}
      </button>
      <p role="status" className="text-lg font-semibold">
        {result && t(result)}
      </p>
    </div>
  );
}
