import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { photos } from "@/lib/photos";
import { BackgroundPhoto } from "./background-photo";
import { Icon } from "./icon";

/** The home page's photo links, in order. The first one is the biggest. */
const tiles = [
  { href: "/sermons", label: "sermons", photo: photos.sermons },
  { href: "/events", label: "events", photo: photos.events },
  { href: "/connect", label: "connect", photo: photos.connect },
] as const;

export function Explore() {
  const t = useTranslations();
  return (
    <section aria-labelledby="explore" className="pb-12 sm:pb-20">
      <h2 id="explore" className="mb-6 text-4xl leading-tight font-bold sm:mb-8 sm:text-5xl">
        {t("home.explore")}
      </h2>
      <ul className="grid grid-cols-1 gap-4 md:h-[34rem] md:grid-cols-[3fr_2fr] md:grid-rows-2">
        {tiles.map(({ href, label, photo }) => (
          <li key={href} className="md:first:row-span-2">
            <Link
              href={href}
              className="on-dark group relative isolate flex h-full min-h-56 items-end justify-between gap-4 overflow-hidden rounded-xl p-6 font-display text-3xl leading-tight font-bold text-white sm:p-8 sm:text-4xl"
            >
              <BackgroundPhoto photo={photo} shade="bottom" sizes="(min-width: 768px) 45rem, 100vw" />
              <span className="underline-offset-8 group-hover:underline">{t(`nav.${label}`)}</span>
              <Icon name="next" className="size-9 text-sun" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
