import type { ReactNode } from "react";
import { BlockWall } from "./block-wall";

/** The blue band at the top of a page, with its title and an optional line under it. */
export function PageHeader({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="band band-top relative mb-8 overflow-hidden bg-brand text-white sm:mb-10">
      <div className="py-8 sm:max-w-[65%] sm:py-14">
        <h1 className="text-4xl leading-tight font-bold sm:text-5xl">{title}</h1>
        {children && <div className="mt-3 max-w-prose text-lg">{children}</div>}
      </div>
      <BlockWall cols={8} rows={2} className="absolute inset-y-0 right-0 hidden h-full w-[28%] sm:block" />
    </div>
  );
}
