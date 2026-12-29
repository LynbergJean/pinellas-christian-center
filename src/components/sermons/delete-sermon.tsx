"use client";

import { useTranslations } from "next-intl";
import { DeleteButton } from "@/components/delete-button";
import { deleteSermon } from "@/lib/sermon-actions";

export function DeleteSermon({ id, title }: { id: string; title: string }) {
  const t = useTranslations("sermonEditor");
  return <DeleteButton title={title} question={t("confirmDelete")} onDelete={() => deleteSermon(id)} />;
}
