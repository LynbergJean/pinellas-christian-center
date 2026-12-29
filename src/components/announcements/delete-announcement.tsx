"use client";

import { useTranslations } from "next-intl";
import { DeleteButton } from "@/components/delete-button";
import { useRouter } from "@/i18n/navigation";

export function DeleteAnnouncement({ id, title }: { id: string; title: string }) {
  const t = useTranslations("announcementEditor");
  const router = useRouter();

  async function remove() {
    const response = await fetch(`/api/announcements/${id}`, { method: "DELETE" });
    // 404 means someone already deleted it, which is fine.
    if (!response.ok && response.status !== 404) return response.status === 401 ? "login" : "failed";
    router.refresh();
    return null;
  }

  return <DeleteButton title={title} question={t("confirmDelete")} onDelete={remove} />;
}
