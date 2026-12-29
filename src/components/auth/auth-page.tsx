import type { ReactNode } from "react";
import { BlockWall } from "@/components/block-wall";

/** The frame for logging in and choosing a password: the form, next to the drawn wall. */
export function AuthPage({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <div className="band band-top band-end relative overflow-hidden">
      <BlockWall cols={9} rows={2} className="-mx-4 block w-[calc(100%+2rem)] max-w-none md:hidden" />
      <div className="max-w-md py-8 md:min-h-144 md:py-16">
        <h1 className="text-4xl leading-tight font-bold sm:text-5xl">{title}</h1>
        {hint && <p className="mt-3 text-lg">{hint}</p>}
        <div className="mt-7">{children}</div>
      </div>
      <BlockWall
        cols={8}
        rows={6}
        className="absolute inset-y-0 right-0 hidden h-full w-[36%] md:block"
      />
    </div>
  );
}
