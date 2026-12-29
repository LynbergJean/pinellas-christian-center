import type { ReactNode } from "react";
import { photos, type Photo } from "@/lib/photos";
import { BackgroundPhoto } from "./background-photo";

/** The photo at the top of a page, with its title and an optional line under it. */
export function PageHeader({
  title,
  photo = photos.hero,
  children,
}: {
  title: string;
  photo?: Photo;
  children?: ReactNode;
}) {
  return (
    <div className="band band-top on-dark relative isolate mb-8 flex min-h-104 flex-col justify-end overflow-hidden rounded-b-[2rem] pt-44 pb-8 text-white sm:mb-12 sm:min-h-112 sm:pb-12">
      <BackgroundPhoto photo={photo} shade="words" isFirst />
      <h1 className="text-[clamp(2rem,13vw,3rem)] leading-none font-semibold sm:text-6xl">{title}</h1>
      {children && <div className="mt-3 max-w-prose text-xl">{children}</div>}
    </div>
  );
}
