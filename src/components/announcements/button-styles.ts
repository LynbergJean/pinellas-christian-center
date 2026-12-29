const base =
  "inline-flex min-h-14 cursor-pointer items-center justify-center gap-2 rounded-lg border-2 px-6 py-2 text-center text-lg leading-tight font-bold transition-colors disabled:cursor-default disabled:opacity-60";

/** The main thing to do on a page. Use one per page. */
export const primaryButton = `${base} border-brand bg-brand text-white hover:border-brand-dark hover:bg-brand-dark`;
export const secondaryButton = `${base} border-brand bg-white text-brand hover:bg-brand-soft`;
export const dangerButton = `${base} border-danger bg-danger text-white hover:brightness-90`;

/** For blue backgrounds. */
export const sunButton = `${base} border-sun bg-sun text-ink hover:border-sun-dark hover:bg-sun-dark`;
export const outlineOnBrandButton = `${base} border-white text-white hover:bg-white hover:text-brand`;
/** For yellow backgrounds. */
export const inkButton = `${base} border-ink bg-ink text-white hover:border-brand-dark hover:bg-brand-dark`;
