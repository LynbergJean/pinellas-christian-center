"use client";

import { useTranslations } from "next-intl";
import { useState, useTransition } from "react";
import { dangerButton, secondaryButton } from "@/components/announcements/button-styles";
import { Icon } from "@/components/icon";

/** Asks "are you sure?" first, because what's deleted is gone for good. */
export function DeleteButton({
  title,
  question,
  onDelete,
}: {
  /** What is being deleted, for screen readers. */
  title: string;
  question: string;
  /** Deletes it. Returns what went wrong, or null. */
  onDelete: () => Promise<"login" | "failed" | null>;
}) {
  const t = useTranslations("announcementEditor");
  const [isAsking, setIsAsking] = useState(false);
  const [error, setError] = useState<"login" | "failed" | null>(null);
  const [isDeleting, startDeleting] = useTransition();

  function remove() {
    setError(null);
    startDeleting(async () => {
      const problem = await onDelete().catch(() => "failed" as const);
      setError(problem);
    });
  }

  if (!isAsking) {
    return (
      <button
        type="button"
        aria-label={`${t("delete")}: ${title}`}
        className={secondaryButton}
        onClick={() => setIsAsking(true)}
      >
        <Icon name="trash" />
        {t("delete")}
      </button>
    );
  }
  return (
    <div role="group" aria-label={title} className="w-full rounded-2xl bg-danger-soft p-5">
      <p className="text-lg font-semibold">{question}</p>
      <div className="mt-3 flex flex-wrap gap-3">
        {/* Focus lands on the safe choice. */}
        <button autoFocus type="button" className={secondaryButton} disabled={isDeleting} onClick={() => setIsAsking(false)}>
          {t("noKeep")}
        </button>
        <button type="button" className={dangerButton} disabled={isDeleting} onClick={remove}>
          {t("yesDelete")}
        </button>
      </div>
      {error && (
        <p role="alert" className="mt-3 font-semibold text-danger">
          {t(`errors.${error}`)}
        </p>
      )}
    </div>
  );
}
