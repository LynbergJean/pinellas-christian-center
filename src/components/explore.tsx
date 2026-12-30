import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { photos } from "@/lib/photos";
import { BackgroundPhoto } from "./background-photo";
import { Icon } from "./icon";
import { isHidden } from "./menu-list";

/** The home page's photo links, in order. With three, the first one is the biggest. */
const allTiles = [
  { href: "/videos", label: "videos", photo: photos.sermons },
  { href: "/events", label: "events", photo: photos.events },
  { href: "/connect", label: "connect", photo: photos.connect },
] as const;

const tiles = allTiles.filter(({ href }) => !isHidden(href));

export function Explore() {
  const t = useTranslations();
  return (
    <section aria-labelledby="explore" className="pb-12 sm:pb-20">
      <h2 id="explore" className="mb-6 text-4xl leading-tight font-semibold sm:mb-8 sm:text-5xl">
        {t("home.explore")}
      </h2>
      <ul className="grid grid-cols-1 gap-4 md:h-[34rem] md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] md:grid-rows-2">
        {tiles.map(({ href, label, photo }) => (
          <li key={href} className="rise md:first:row-span-2 md:[&:nth-child(2):last-child]:row-span-2">
            <Link
              href={href}
              className="on-dark group relative isolate flex h-full min-h-56 items-end justify-between gap-2 overflow-hidden rounded-3xl p-4 pl-5 font-display text-[clamp(1.5rem,7.5vw,1.875rem)] leading-tight font-semibold text-white shadow-[0_24px_48px_-24px_rgb(22_29_63/0.6)] md:text-2xl lg:p-6 lg:pl-8 lg:text-4xl"
            >
              <BackgroundPhoto photo={photo} shade="bottom" sizes="(min-width: 768px) 45rem, 100vw" className="transition duration-700 group-hover:scale-105 motion-reduce:transition-none" />
              <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-3xl border border-white/25 bg-linear-160 from-white/25 to-transparent to-35%" />
              <span className="relative underline-offset-8 group-hover:underline">{t(`nav.${label}`)}</span>
              <span className="glass-dark relative flex size-12 shrink-0 items-center justify-center rounded-full">
                <Icon name="next" className="size-7 text-sun" />
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
