import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

/**
 * Use these instead of the ones from next/link and next/navigation. They keep
 * people in the language they picked, so write href="/sermons", not "/ht/sermons".
 */
export const { Link, redirect, usePathname, useRouter, getPathname } = createNavigation(routing);
