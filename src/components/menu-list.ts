/**
 * The menu, in order. It shows at the top and bottom of every page. To add a
 * tab, add a line here, its wording under "nav" in each messages file, and a
 * page in src/app/[locale]. To hide a tab, delete its line.
 */
export const menuTabs = [
  { href: "/", label: "home" },
  { href: "/sermons", label: "sermons" },
  { href: "/events", label: "events" },
  { href: "/staff", label: "staff" },
  { href: "/connect", label: "connect" },
] as const;
