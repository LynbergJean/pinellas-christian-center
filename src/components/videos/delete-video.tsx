"use client";

import { useTranslations } from "next-intl";
import { DeleteButton } from "@/components/delete-button";
import { deleteVideo } from "@/lib/video-actions";

export function DeleteVideo({ id, title }: { id: string; title: string }) {
  const t = useTranslations("videoEditor");
  return <DeleteButton title={title} question={t("confirmDelete")} onDelete={() => deleteVideo(id)} />;
}
