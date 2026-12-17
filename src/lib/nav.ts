export type NavItem = {
  label: string;
  href: string;
};

export type NavColumn = {
  title: string;
  items: NavItem[];
};

/** The id of the single main landmark. The skip link targets it. */
export const mainContentId = "main-content";

/** The six primary routes from PRODUCT_BLUEPRINT section 3. */
export const primaryNav: NavItem[] = [
  { label: "Home", href: "/" },
  { label: "Solutions", href: "/solutions" },
  { label: "Our Work", href: "/work" },
  { label: "About", href: "/about" },
  { label: "Insights", href: "/insights" },
];

export const primaryCta: NavItem = {
  label: "Start a project",
  href: "/start-a-project",
};

export const footerColumns: NavColumn[] = [
  { title: "Site", items: primaryNav },
  { title: "Enquiries", items: [primaryCta] },
];

/**
 * True when `href` is the current route, or a parent of it. The root only
 * matches itself, and a prefix only matches on a path boundary, so `/work`
 * never lights up on `/workshop`.
 */
export function isActiveHref(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}
