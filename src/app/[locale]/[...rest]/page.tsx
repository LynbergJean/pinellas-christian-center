import { notFound } from "next/navigation";

/** Catches addresses that don't exist, so they show not-found.tsx in the right language. */
export default function UnknownPage() {
  notFound();
}
