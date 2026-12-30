/**
 * Pages that aren't ready for visitors. They're left out of the menu and the
 * home page, and their addresses say "We can't find that page". To show one,
 * delete it from this list.
 */
const hiddenPages: string[] = ["/events", "/staff"];

export const isHidden = (href: string) => hiddenPages.includes(href);

const allTabs = [
  { href: "/", label: "home" },
  { href: "/videos", label: "videos" },
  { href: "/events", label: "events" },
  { href: "/staff", label: "staff" },
  { href: "/connect", label: "connect" },
] as const;

/**
 * The menu, in order. It shows at the top and bottom of every page. To add a
 * tab, add a line to allTabs, its wording under "nav" in each messages file,
 * and a page in src/app/[locale].
 */
export const menuTabs = allTabs.filter(({ href }) => !isHidden(href));
