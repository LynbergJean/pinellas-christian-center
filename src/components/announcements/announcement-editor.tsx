"use client";

import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useId, useRef, useState, useSyncExternalStore, type ChangeEvent, type SubmitEvent } from "react";
import { errorStyle, inputStyle, labelStyle } from "@/components/form-styles";
import { Icon } from "@/components/icon";
import { Link } from "@/i18n/navigation";
import { languageNames, routing, type Locale } from "@/i18n/routing";
import type { AnnouncementText, AnnouncementTexts } from "@/lib/announcement-text";
import { fileTypeFromName, MAX_FILE_BYTES, normalizeInstagramUrl, type MediaInput } from "@/lib/media";
import { uploadMedia } from "@/lib/upload-media";
import { primaryButton, secondaryButton } from "./button-styles";
import { MediaPlayer } from "./media-player";

const MAX_MEDIA = 5;
const LIST_PAGE = "/admin/announcements";

type SavedMedia = { input: MediaInput; url: string };
type Props = {
  /** Leave out to write a new announcement. */
  announcement?: { id: string; texts: AnnouncementTexts; media: SavedMedia[] };
};

type Draft = { texts: Record<Locale, AnnouncementText>; instagram: string };
type Problem = { field: string; message: "title" | "file" | "size" | "count" | "instagram" | "login" | "failed" };

/** The form for writing or changing an announcement. */
export function AnnouncementEditor(props: Props) {
  const t = useTranslations("announcementEditor");
  // The form starts from a draft kept in the browser, which the server can't see.
  const isInBrowser = useSyncExternalStore(() => () => {}, () => true, () => false);
  const { bfcacheId } = useRouter(); // a new visit gets a fresh form
  return isInBrowser ? <EditorForm key={bfcacheId} {...props} /> : <p>{t("loading")}</p>;
}

function EditorForm({ announcement }: Props) {
  const t = useTranslations("announcementEditor");
  // Next.js keeps the last page hidden for a while, so plain ids could clash with it.
  const formId = useId();
  const idFor = (field: string) => `${formId}-${field}`;
  const draftKey = `announcement-draft:${announcement?.id ?? "new"}`;
  const [draft, setDraft] = useState<Draft>(() => readDraft(draftKey) ?? emptyDraft(announcement?.texts));
  const [savedMedia, setSavedMedia] = useState(announcement?.media ?? []);
  const [files, setFiles] = useState<File[]>([]);
  const uploaded = useRef(new Map<File, MediaInput>()); // so trying again doesn't upload twice
  const [problem, setProblem] = useState<Problem | null>(null);
  const [status, setStatus] = useState<"writing" | "saving" | "done">("writing");

  function change(next: Draft) {
    setDraft(next);
    setProblem(null);
    // Keeps the words safe if the pastor switches language, or if the phone
    // closes the page while they're in WhatsApp fetching a voice note.
    sessionStorage.setItem(draftKey, JSON.stringify(next));
  }

  function changeText(locale: Locale, text: Partial<AnnouncementText>) {
    change({ ...draft, texts: { ...draft.texts, [locale]: { ...draft.texts[locale], ...text } } });
  }

  function report(field: string, message: Problem["message"]) {
    setProblem({ field, message });
    document.getElementById(idFor(field))?.focus();
  }

  function addFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = ""; // lets them pick the same file again after removing it
    if (!file) return;
    if (!fileTypeFromName(file.name)) return report("file", "file");
    if (file.size > MAX_FILE_BYTES) return report("file", "size");
    if (savedMedia.length + files.length >= MAX_MEDIA) return report("file", "count");
    setProblem(null);
    setFiles([...files, file]);
  }

  async function save(event: SubmitEvent) {
    event.preventDefault();
    if (status === "saving") return;

    const written = routing.locales.filter((l) => draft.texts[l].title.trim() || draft.texts[l].body.trim());
    if (written.length === 0) return report(`title-${routing.locales[0]}`, "title");
    const untitled = written.find((l) => !draft.texts[l].title.trim());
    if (untitled) return report(`title-${untitled}`, "title");

    const media = savedMedia.map((item) => item.input);
    if (draft.instagram.trim()) {
      const url = normalizeInstagramUrl(draft.instagram);
      if (!url) return report("instagram", "instagram");
      if (!media.some((item) => item.kind === "instagram" && item.url === url)) media.push({ kind: "instagram", url });
    }
    if (media.length + files.length > MAX_MEDIA) return report("file", "count");

    setProblem(null);
    setStatus("saving");
    try {
      for (const file of files) {
        const input = uploaded.current.get(file) ?? (await uploadMedia(file));
        uploaded.current.set(file, input);
        media.push(input);
      }
      const [language, ...others] = written;
      const response = await fetch(announcement ? `/api/announcements/${announcement.id}` : "/api/announcements", {
        method: announcement ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...draft.texts[language],
          language,
          translations: Object.fromEntries(others.map((l) => [l, draft.texts[l]])),
          media,
        }),
      });
      if (!response.ok) {
        setStatus("writing");
        return report("save", response.status === 401 ? "login" : "failed");
      }
      sessionStorage.removeItem(draftKey);
      setStatus("done");
    } catch (error) {
      console.error("Could not save the announcement", error);
      setStatus("writing");
      report("save", "failed");
    }
  }

  if (status === "done") {
    return (
      <div className="max-w-2xl rounded-3xl bg-brand-soft p-6 sm:p-8">
        <p role="status" className="flex items-start gap-3 font-display text-3xl leading-tight font-semibold">
          <Icon name="check" className="size-9 text-brand" />
          {t("done")}
        </p>
        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Link href="/announcements" className={primaryButton}>
            {t("seeOnSite")}
          </Link>
          <Link href={LIST_PAGE} className={secondaryButton}>
            {t("back")}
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
      <fieldset disabled={status === "saving"} className="space-y-10">
        <p className="text-xl">{t("languageHint")}</p>
        {routing.locales.map((locale) => (
          <fieldset key={locale} className="rounded-3xl bg-brand-soft p-5 sm:p-8">
            <legend className="sr-only">{languageNames[locale]}</legend>
            <p aria-hidden="true" className="mb-4 font-display text-3xl leading-tight font-semibold text-brand">
              {languageNames[locale]}
            </p>
            <label htmlFor={idFor(`title-${locale}`)} className={labelStyle}>
              {t("title")}
            </label>
            <input
              id={idFor(`title-${locale}`)}
              lang={locale}
              maxLength={200}
              value={draft.texts[locale].title}
              onChange={(event) => changeText(locale, { title: event.target.value })}
              className={inputStyle}
              {...errorProps(`title-${locale}`)}
            />
            {errorFor(`title-${locale}`)}
            <label htmlFor={idFor(`body-${locale}`)} className={`mt-5 ${labelStyle}`}>
              {t("message")}
            </label>
            <textarea
              id={idFor(`body-${locale}`)}
              lang={locale}
              rows={5}
              maxLength={10_000}
              value={draft.texts[locale].body}
              onChange={(event) => changeText(locale, { body: event.target.value })}
              className={`${inputStyle} field-sizing-content min-h-40`}
            />
          </fieldset>
        ))}

        <section>
          <h2 className="text-3xl leading-tight font-semibold">{t("media")}</h2>
          <p className="mt-2 text-lg">{t("mediaHint")}</p>
          <ul className="mt-4 space-y-4">
            {savedMedia.map((item) => (
              <li key={item.url} className="rounded-3xl border-2 border-line p-4">
                <MediaPlayer kind={item.input.kind} url={item.url} />
                <button
                  type="button"
                  className={`${secondaryButton} mt-3`}
                  onClick={() => setSavedMedia(savedMedia.filter((other) => other !== item))}
                >
                  {t("remove")}
                </button>
              </li>
            ))}
            {files.map((file, index) => (
              <li key={index} className="rounded-3xl border-2 border-line p-4">
                <p className="text-lg font-semibold wrap-anywhere">{file.name}</p>
                <button
                  type="button"
                  className={`${secondaryButton} mt-3`}
                  onClick={() => setFiles(files.filter((other) => other !== file))}
                >
                  {t("remove")}
                </button>
              </li>
            ))}
          </ul>
          {/* No "accept" list: phones may gray out WhatsApp's .opus files. addFile checks the file instead. */}
          <input id={idFor("file")} type="file" onChange={addFile} className="peer sr-only" {...errorProps("file")} />
          <label
            htmlFor={idFor("file")}
            className={`${secondaryButton} mt-4 w-full peer-focus-visible:outline-3 peer-focus-visible:outline-offset-3 peer-focus-visible:outline-brand sm:w-auto`}
          >
            <Icon name="attach" />
            {t("chooseFile")}
          </label>
          {errorFor("file")}
        </section>

        <div>
          <label htmlFor={idFor("instagram")} className="font-display text-3xl leading-tight font-semibold">
            {t("instagram")}
          </label>
          <p className="mt-2 text-lg">{t("instagramHint")}</p>
          <input
            id={idFor("instagram")}
            type="url"
            autoComplete="off"
            value={draft.instagram}
            onChange={(event) => change({ ...draft, instagram: event.target.value })}
            className={inputStyle}
            {...errorProps("instagram")}
          />
          {errorFor("instagram")}
        </div>
      </fieldset>

      <div className="border-t border-line pt-8">
        <div className="flex flex-col gap-3 sm:flex-row">
          <button id={idFor("save")} type="submit" disabled={status === "saving"} className={`${primaryButton} text-xl`}>
            {announcement ? t("save") : t("publish")}
          </button>
          <Link href={LIST_PAGE} onClick={() => sessionStorage.removeItem(draftKey)} className={secondaryButton}>
            {t("cancel")}
          </Link>
        </div>
        <p role="status" className="mt-3 text-lg font-semibold">
          {status === "saving" && t("saving")}
        </p>
        {errorFor("save")}
      </div>
    </form>
  );
}

function emptyDraft(texts: AnnouncementTexts = {}): Draft {
  const blank = { title: "", body: "" };
  return {
    texts: Object.fromEntries(routing.locales.map((l) => [l, texts[l] ?? blank])) as Draft["texts"],
    instagram: "",
  };
}

function readDraft(key: string): Draft | null {
  const saved = sessionStorage.getItem(key);
  return saved ? (JSON.parse(saved) as Draft) : null;
}
