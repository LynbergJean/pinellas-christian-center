const base =
  "inline-flex min-h-14 cursor-pointer items-center justify-center gap-2 rounded-full border px-5 py-2 text-center text-lg sm:px-7 leading-tight font-semibold transition active:scale-98 disabled:cursor-default disabled:opacity-60";

/** The main thing to do on a page. Use one per page. */
export const primaryButton = `${base} gloss border-brand bg-brand text-white hover:border-brand-dark hover:bg-brand-dark`;
export const secondaryButton = `${base} gloss border-brand/30 bg-white text-brand hover:border-brand hover:bg-brand-soft`;
export const dangerButton = `${base} gloss border-danger bg-danger text-white hover:brightness-90`;

/** For blue backgrounds. */
export const sunButton = `${base} gloss border-sun bg-sun text-ink hover:border-sun-dark hover:bg-sun-dark`;
export const outlineOnBrandButton = `${base} border-white/70 bg-white/12 text-white shadow-[inset_0_1px_0_rgb(255_255_255/0.4)] hover:bg-white hover:text-brand`;
/** For yellow backgrounds. */
export const inkButton = `${base} gloss border-ink bg-ink text-white hover:border-brand-dark hover:bg-brand-dark`;
