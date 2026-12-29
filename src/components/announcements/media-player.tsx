import { useTranslations } from "next-intl";
import { InstagramPost } from "./instagram-post";

type Props = { kind: "audio" | "video" | "instagram"; url: string };

/** Plays a voice note or video, or shows an Instagram post. */
export function MediaPlayer({ kind, url }: Props) {
  const t = useTranslations("announcements.media");
  if (kind === "instagram") return <InstagramPost url={url} label={t("instagram")} />;
  if (kind === "audio") {
    return <audio controls preload="metadata" src={url} aria-label={t("audio")} className="w-full" />;
  }
  return (
    <video
      controls
      playsInline
      preload="metadata"
      src={`${url}#t=0.1`} // iPhones show a blank box unless we point at a frame
      aria-label={t("video")}
      className="max-h-[70vh] w-full rounded-lg bg-black"
    />
  );
}
