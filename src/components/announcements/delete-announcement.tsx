"use client";

import { useTranslations } from "next-intl";
import { useState, useTransition } from "react";
import { Icon } from "@/components/icon";
import { useRouter } from "@/i18n/navigation";
import { dangerButton, secondaryButton } from "./button-styles";

/** Asks "are you sure?" first, because a deleted announcement is gone for good. */
export function DeleteAnnouncement({ id, title }: { id: string; title: string }) {
  const t = useTranslations("announcementEditor");
  const router = useRouter();
  const [isAsking, setIsAsking] = useState(false);
  const [error, setError] = useState<"login" | "failed" | null>(null);
  const [isDeleting, startDeleting] = useTransition();

  function remove() {
    setError(null);
    startDeleting(async () => {
      const response = await fetch(`/api/announcements/${id}`, { method: "DELETE" }).catch(() => null);
      // 404 means someone already deleted it, which is fine.
      if (response?.ok || response?.status === 404) router.refresh();
      else setError(response?.status === 401 ? "login" : "failed");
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
      <p className="text-lg font-semibold">{t("confirmDelete")}</p>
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
