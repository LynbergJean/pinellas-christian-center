"use client";

import Script from "next/script";

declare global {
  interface Window {
    instgrm?: { Embeds: { process(): void } };
  }
}

/**
 * Instagram's own embed. Its script swaps the link for the post itself, so if
 * the script is blocked or slow, people still have a link to tap.
 */
export function InstagramPost({ url, label }: { url: string; label: string }) {
  return (
    <div>
      <blockquote className="instagram-media" data-instgrm-permalink={url} data-instgrm-version="14">
        <a
          href={url}
          target="_blank"
          rel="noopener"
          className="inline-flex min-h-12 items-center font-semibold text-brand underline"
        >
          {label}
        </a>
      </blockquote>
      <Script
        src="https://www.instagram.com/embed.js"
        strategy="lazyOnload"
        onReady={() => window.instgrm?.Embeds.process()}
      />
    </div>
  );
}
