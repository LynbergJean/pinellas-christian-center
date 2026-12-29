import type { ReactNode } from "react";

/** Stands in for church details we don't have yet. */
export function InfoComingSoon({ children }: { children: ReactNode }) {
  return <p className="rounded-lg border-2 border-dashed border-line p-4">{children}</p>;
}
