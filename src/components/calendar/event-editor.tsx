"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useId, useState, useTransition, type SubmitEvent } from "react";
import { primaryButton, secondaryButton } from "@/components/announcements/button-styles";
import { errorStyle, inputStyle, labelStyle } from "@/components/form-styles";
import { Icon } from "@/components/icon";
import { Link } from "@/i18n/navigation";
import { languageNames, routing, type Locale } from "@/i18n/routing";
import type { AnnouncementText, AnnouncementTexts } from "@/lib/announcement-text";
import { WEEKDAYS } from "@/lib/calendar";
import { saveEvent, type EventProblem } from "@/lib/event-actions";

const LIST_PAGE = "/admin/calendar";

type Props = {
  /** Leave out to add a new event. */
  event?: {
    id: string;
    texts: AnnouncementTexts;
    weekday: number | null;
    date: string | null;
    start: string;
    end: string | null;
  };
};

/** The form for adding or changing an event. */
export function EventEditor(props: Props) {
  // Next.js keeps the last page for a while. A new visit gets a fresh form.
  const { bfcacheId } = useRouter();
  return <EditorForm key={bfcacheId} {...props} />;
}

function EditorForm({ event }: Props) {
  const t = useTranslations("calendarEditor");
  const days = useTranslations("days");
  const formId = useId();
  const idFor = (field: string) => `${formId}-${field}`;

  const [texts, setTexts] = useState(
    () =>
      Object.fromEntries(routing.locales.map((l) => [l, event?.texts[l] ?? { title: "", body: "" }])) as Record<
        Locale,
        AnnouncementText
      >,
  );
  const [isWeekly, setIsWeekly] = useState(event ? event.weekday !== null : true);
  const [weekday, setWeekday] = useState(event?.weekday ?? 0);
  const [date, setDate] = useState(event?.date ?? "");
  const [start, setStart] = useState(event?.start.slice(0, 5) ?? "");
  const [end, setEnd] = useState(event?.end?.slice(0, 5) ?? "");
  const [problem, setProblem] = useState<{ field: string; message: EventProblem } | null>(null);
  const [isDone, setIsDone] = useState(false);
  const [isSaving, startSaving] = useTransition();

  function changeText(locale: Locale, change: Partial<AnnouncementText>) {
    setTexts({ ...texts, [locale]: { ...texts[locale], ...change } });
  }

  function report(message: EventProblem) {
    const untitled = routing.locales.find((l) => texts[l].body.trim() && !texts[l].title.trim());
    const fields = {
      title: `title-${untitled ?? routing.locales[0]}`,
      date: "date",
      past: "date",
      start: "start",
      end: "end",
      login: "save",
      failed: "save",
    };
    setProblem({ field: fields[message], message });
    document.getElementById(idFor(fields[message]))?.focus();
  }

  function save(submit: SubmitEvent) {
    submit.preventDefault();
    if (isSaving) return;
    if (!isWeekly && !date) return report("date");
    if (!start) return report("start");
    setProblem(null);
    startSaving(async () => {
      const message = await saveEvent(event?.id ?? null, {
        texts,
        weekday: isWeekly ? weekday : null,
        date: isWeekly ? null : date,
        start,
        end: end || null,
      }).catch(() => "failed" as const);
      if (message) report(message);
      else setIsDone(true);
    });
  }

  if (isDone) {
    return (
      <div className="max-w-2xl rounded-3xl bg-brand-soft p-6 sm:p-8">
        <p role="status" className="flex items-start gap-3 font-display text-3xl leading-tight font-semibold">
          <Icon name="check" className="size-9 text-brand" />
          {t("done")}
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Link href={LIST_PAGE} className={primaryButton}>
            {t("back")}
          </Link>
          <Link href="/#calendar" className={secondaryButton}>
            {t("seeOnSite")}
          </Link>
        </div>
      </div>
    );
  }

  /** Links a field to its error message, for screen readers. */
  const errorProps = (field: string) =>
    problem?.field === field ? { "aria-invalid": true, "aria-describedby": idFor(`${field}-error`) } : {};
  const errorFor = (field: string) =>
    problem?.field === field && (
      <p id={idFor(`${field}-error`)} role="alert" className={`mt-3 ${errorStyle}`}>
        {t(`errors.${problem.message}`)}
      </p>
    );

  return (
    <form onSubmit={save} noValidate className="max-w-2xl space-y-10">
      <section>
        <h2 className="text-3xl leading-tight font-semibold">{t("what")}</h2>
        <p className="mt-2 text-lg">{t("languageHint")}</p>
        {routing.locales.map((locale) => (
          <fieldset key={locale} className="mt-4 rounded-3xl bg-brand-soft p-5 sm:p-8">
            <legend className="sr-only">{languageNames[locale]}</legend>
            <p aria-hidden="true" className="mb-4 font-display text-2xl leading-tight font-semibold text-brand">
              {languageNames[locale]}
            </p>
            <label htmlFor={idFor(`title-${locale}`)} className={labelStyle}>
              {t("name")}
            </label>
            <input
              id={idFor(`title-${locale}`)}
              lang={locale}
              maxLength={200}
              value={texts[locale].title}
              onChange={(e) => changeText(locale, { title: e.target.value })}
              className={inputStyle}
              {...errorProps(`title-${locale}`)}
            />
            {errorFor(`title-${locale}`)}
            <label htmlFor={idFor(`body-${locale}`)} className={`mt-5 ${labelStyle}`}>
              {t("details")}
            </label>
            <p id={idFor(`hint-${locale}`)} className="mt-1 text-ink-soft">
              {t("detailsHint")}
            </p>
            <textarea
              id={idFor(`body-${locale}`)}
              aria-describedby={idFor(`hint-${locale}`)}
              lang={locale}
              rows={2}
              maxLength={2000}
              value={texts[locale].body}
              onChange={(e) => changeText(locale, { body: e.target.value })}
              className={`${inputStyle} field-sizing-content min-h-24`}
            />
          </fieldset>
        ))}
      </section>

      <fieldset>
        <legend className="font-display text-3xl leading-tight font-semibold">{t("when")}</legend>
        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          {[true, false].map((weekly) => (
            <label
              key={String(weekly)}
              className="flex min-h-16 cursor-pointer items-center gap-3 rounded-2xl border-2 border-ink-soft/60 bg-white px-4 py-3 text-lg font-semibold hover:border-ink-soft has-checked:border-brand has-checked:bg-brand-soft"
            >
              <input
                type="radio"
                name={idFor("repeats")}
                checked={isWeekly === weekly}
                onChange={() => setIsWeekly(weekly)}
                className="size-6 shrink-0 accent-brand"
              />
              {t(weekly ? "weekly" : "once")}
            </label>
          ))}
        </div>
        <div className="mt-6">
          {isWeekly ? (
            <>
              <label htmlFor={idFor("weekday")} className={labelStyle}>
                {t("day")}
              </label>
              <select
                id={idFor("weekday")}
                value={weekday}
                onChange={(e) => setWeekday(Number(e.target.value))}
                className={inputStyle}
              >
                {WEEKDAYS.map((day, number) => (
                  <option key={day} value={number}>
                    {days(day)}
                  </option>
                ))}
              </select>
            </>
          ) : (
            <>
              <label htmlFor={idFor("date")} className={labelStyle}>
                {t("date")}
              </label>
              <input
                id={idFor("date")}
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className={inputStyle}
                {...errorProps("date")}
              />
              {errorFor("date")}
            </>
          )}
        </div>
        <div className="mt-6 grid gap-6 sm:grid-cols-2">
          <div>
            <label htmlFor={idFor("start")} className={labelStyle}>
              {t("start")}
            </label>
            <input
              id={idFor("start")}
              type="time"
              value={start}
              onChange={(e) => setStart(e.target.value)}
              className={inputStyle}
              {...errorProps("start")}
            />
            {errorFor("start")}
          </div>
          <div>
            <label htmlFor={idFor("end")} className={labelStyle}>
              {t("end")}
            </label>
            <input
              id={idFor("end")}
              type="time"
              value={end}
              onChange={(e) => setEnd(e.target.value)}
              className={inputStyle}
              {...errorProps("end")}
            />
            {errorFor("end")}
          </div>
        </div>
      </fieldset>

      <div className="border-t border-line pt-8">
        <div className="flex flex-col gap-3 sm:flex-row">
          <button id={idFor("save")} type="submit" disabled={isSaving} className={`${primaryButton} text-xl`}>
            {event ? t("save") : t("publish")}
          </button>
          <Link href={LIST_PAGE} className={secondaryButton}>
            {t("cancel")}
          </Link>
        </div>
        <p role="status" className="mt-3 text-lg font-semibold">
          {isSaving && t("saving")}
        </p>
        {errorFor("save")}
      </div>
    </form>
  );
}
