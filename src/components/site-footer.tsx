import { CHURCH_NAME } from "@/lib/church";

export function SiteFooter() {
  return (
    <footer className="bg-brand text-white">
      <p className="mx-auto max-w-5xl px-4 py-6 font-bold">{CHURCH_NAME}</p>
    </footer>
  );
}
