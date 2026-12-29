import type { ReactNode } from "react";
import { BackgroundPhoto } from "@/components/background-photo";
import { photos } from "@/lib/photos";

/** The frame for logging in and choosing a password: the form, next to a photo. */
export function AuthPage({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) {
  return (
    <div className="band band-top band-end relative isolate pt-44 md:pt-0">
      <BackgroundPhoto
        photo={photos.hero}
        sizes="(min-width: 768px) 45vw, 100vw"
        isFirst
        className="bottom-auto h-44 md:bottom-0 md:left-[55%] md:h-auto"
      />
      <div className="max-w-md py-8 md:min-h-144 md:max-w-[min(28rem,50%)] md:py-16">
        <h1 className="text-4xl leading-tight font-bold sm:text-5xl">{title}</h1>
        {hint && <p className="mt-3 text-lg">{hint}</p>}
        <div className="mt-7">{children}</div>
      </div>
    </div>
  );
}
