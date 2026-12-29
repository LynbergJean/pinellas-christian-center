import Image from "next/image";
import type { Photo } from "@/lib/photos";

/** Dark shading that keeps white words readable on any photo. */
const shades = {
  /** For words at the left on computers, and at the bottom on phones. */
  words:
    "bg-linear-to-t from-brand-dark via-brand-dark/70 via-50% to-transparent to-90% md:bg-linear-to-r md:from-ink/85 md:via-ink/60 md:via-45% md:to-transparent md:to-85%",
  /** The same, for words at the right on computers. */
  wordsRight:
    "bg-linear-to-t from-brand-dark via-brand-dark/60 via-40% to-transparent to-85% md:bg-linear-to-l md:from-ink/90 md:via-ink/65 md:via-45% md:to-transparent md:to-80%",
  /** For a few words along the bottom edge. */
  bottom: "bg-linear-to-t from-ink/90 via-ink/45 via-35% to-transparent to-75%",
  /** For words anywhere. */
  all: "bg-ink/80",
  none: "",
};

type Props = {
  photo: Photo;
  shade?: keyof typeof shades;
  /** How wide the photo shows, so phones download a smaller file. */
  sizes?: string;
  /** For the photo at the top of a page, so it loads first. */
  isFirst?: boolean;
  className?: string;
};

/**
 * Fills whatever it's inside with a photo. That element needs the "relative"
 * and "isolate" classes. The photos set the mood and carry no information, so
 * screen readers skip them.
 */
export function BackgroundPhoto({ photo, shade = "none", sizes = "100vw", isFirst = false, className = "" }: Props) {
  return (
    <div className={`absolute inset-0 -z-10 overflow-hidden bg-brand-dark ${className}`}>
      <Image
        src={photo.src}
        alt=""
        fill
        sizes={sizes}
        placeholder="blur"
        preload={isFirst}
        className="object-cover"
        style={{ objectPosition: photo.position }}
      />
      {shade !== "none" && <div className={`absolute inset-0 ${shades[shade]}`} />}
    </div>
  );
}
