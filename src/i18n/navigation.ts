import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

/**
 * Use these instead of the ones from next/link and next/navigation. They keep
 * people in the language they picked, so write href="/videos", not "/ht/videos".
 */
export const { Link, redirect, usePathname, useRouter, getPathname } = createNavigation(routing);
