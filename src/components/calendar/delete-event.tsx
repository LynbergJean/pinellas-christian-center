"use client";

import { useTranslations } from "next-intl";
import { DeleteButton } from "@/components/delete-button";
import { deleteEvent } from "@/lib/event-actions";

export function DeleteEvent({ id, title, isWeekly }: { id: string; title: string; isWeekly: boolean }) {
  const t = useTranslations("calendarEditor");
  return (
    <DeleteButton
      title={title}
      question={t(isWeekly ? "confirmDeleteWeekly" : "confirmDelete")}
      onDelete={() => deleteEvent(id)}
    />
  );
}
