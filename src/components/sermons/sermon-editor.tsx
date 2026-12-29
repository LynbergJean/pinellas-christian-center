"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useId, useRef, useState, useTransition, type SubmitEvent } from "react";
import { primaryButton, secondaryButton } from "@/components/announcements/button-styles";
import { errorStyle, inputStyle, labelStyle } from "@/components/form-styles";
import { Icon } from "@/components/icon";
import { Link } from "@/i18n/navigation";
import { lookUpVideo, saveSermon, type SermonProblem } from "@/lib/sermon-actions";
import { youtubeId } from "@/lib/youtube";
import { YoutubePlayer } from "./youtube-player";

const LIST_PAGE = "/admin/sermons";

/** Which field each problem is shown under. */
const fields: Record<SermonProblem, "link" | "title" | "date" | "save"> = {
  link: "link",
  unavailable: "link",
  duplicate: "link",
  title: "title",
  date: "date",
  future: "date",
  login: "save",
  failed: "save",
};

type Props = {
  /** Leave the id out to add a new sermon. */
  id?: string;
  start: { link: string; title: string; date: string };
};

/** The form for adding or changing a sermon. */
export function SermonEditor(props: Props) {
  // Next.js keeps the last page for a while. A new visit gets a fresh form.
  const { bfcacheId } = useRouter();
  return <EditorForm key={bfcacheId} {...props} />;
}

function EditorForm({ id, start }: Props) {
  const t = useTranslations("sermonEditor");
  const formId = useId();
  const idFor = (field: string) => `${formId}-${field}`;

  const [link, setLink] = useState(start.link);
  const [title, setTitle] = useState(start.title);
  const [date, setDate] = useState(start.date);
  const [problem, setProblem] = useState<SermonProblem | null>(null);
  const [isLooking, setIsLooking] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const [isSaving, startSaving] = useTransition();
  /** The video in the link box now, so a slow answer about an older one is ignored. */
  const currentVideo = useRef(youtubeId(start.link));
  /** The title YouTube gave us. We only replace a title the pastor didn't write. */
  const titleFromYoutube = useRef("");
  const videoId = youtubeId(link);

  async function changeLink(value: string) {
    setLink(value);
    if (problem && fields[problem] === "link") setProblem(null);
    const video = youtubeId(value);
    if (video === currentVideo.current) return;
    currentVideo.current = video;
    setIsLooking(video !== null);
    if (!video) return;

    const answer = await lookUpVideo(value).catch(() => ({ title: "" }));
    if (currentVideo.current !== video) return;
    setIsLooking(false);
    if (answer === "unavailable") return setProblem("unavailable");
    if (!answer.title) return;
    const previous = titleFromYoutube.current;
    titleFromYoutube.current = answer.title;
    setTitle((now) => (now.trim() === "" || now === previous ? answer.title : now));
    setProblem((now) => (now === "title" ? null : now));
  }

  function report(message: SermonProblem) {
    setProblem(message);
    document.getElementById(idFor(fields[message]))?.focus();
  }

  function save(submit: SubmitEvent) {
    submit.preventDefault();
    if (isSaving || isLooking) return;
    if (!videoId) return report("link");
    if (problem === "unavailable") return report("unavailable");
    if (!title.trim()) return report("title");
    if (!date) return report("date");
    setProblem(null);
    startSaving(async () => {
      const message = await saveSermon(id ?? null, { link, title, date }).catch(() => "failed" as const);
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
          <Link href="/sermons" className={primaryButton}>
            {t("seeOnSite")}
          </Link>
          <Link href={LIST_PAGE} className={secondaryButton}>
            {t("back")}
          </Link>
        </div>
      </div>
    );
  }

  const hasError = (field: string) => problem !== null && fields[problem] === field;
  /** Links a field to its hint and error message, for screen readers. */
  const describe = (field: string, hint?: string) => ({
    "aria-invalid": hasError(field) || undefined,
    "aria-describedby": [hint, hasError(field) && idFor(`${field}-error`)].filter(Boolean).join(" ") || undefined,
  });
  const errorFor = (field: string) =>
    problem &&
    hasError(field) && (
      <p id={idFor(`${field}-error`)} role="alert" className={`mt-3 ${errorStyle}`}>
        {t(`errors.${problem}`)}
      </p>
    );

  return (
    <form onSubmit={save} noValidate className="max-w-2xl space-y-8">
      <div>
        <label htmlFor={idFor("link")} className={labelStyle}>
          {t("link")}
        </label>
        <p id={idFor("link-hint")} className="mt-1 text-lg text-ink-soft">
          {t("linkHint")}
        </p>
        <input
          id={idFor("link")}
          inputMode="url"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="https://youtu.be/…"
          value={link}
          onChange={(e) => changeLink(e.target.value)}
          className={inputStyle}
          {...describe("link", idFor("link-hint"))}
        />
        {errorFor("link")}
        <p role="status" className="mt-3 text-lg font-semibold empty:hidden">
          {isLooking && t("looking")}
        </p>
        {videoId && problem !== "unavailable" && (
          <div className="mt-4 overflow-hidden rounded-2xl">
            <YoutubePlayer key={videoId} id={videoId} title={title || t("preview")} />
          </div>
        )}
      </div>

      <div>
        <label htmlFor={idFor("title")} className={labelStyle}>
          {t("title")}
        </label>
        <p id={idFor("title-hint")} className="mt-1 text-lg text-ink-soft">
          {t("titleHint")}
        </p>
        <input
          id={idFor("title")}
          maxLength={200}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className={inputStyle}
          {...describe("title", idFor("title-hint"))}
        />
        {errorFor("title")}
      </div>

      <div>
        <label htmlFor={idFor("date")} className={labelStyle}>
          {t("date")}
        </label>
        <input
          id={idFor("date")}
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className={inputStyle}
          {...describe("date")}
        />
        {errorFor("date")}
      </div>

      <div className="border-t border-line pt-8">
        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            id={idFor("save")}
            type="submit"
            disabled={isSaving || isLooking}
            className={`${primaryButton} text-xl`}
          >
            {id ? t("save") : t("publish")}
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
