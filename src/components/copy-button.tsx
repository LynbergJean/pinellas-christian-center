"use client";

import { useTranslations } from "next-intl";
import { useState } from "react";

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
    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2">
      <button
        type="button"
        onClick={copy}
        className="min-h-12 cursor-pointer rounded-lg bg-brand px-6 font-bold text-white hover:underline"
      >
        {t("button")}
      </button>
      <p role="status">{result && t(result)}</p>
    </div>
  );
}
