/** Display helpers that normalise CMS-entered values at render time. */

export function formatAddress(address: string): string {
  const trimmed = address.trim().replace(/\s+/g, " ");
  if (!trimmed) return "Krishak Nagar, Karond, Bhopal, Madhya Pradesh 462038";
  return trimmed
    .replace(/Krishak Nagar Karond Bhopal Mp (\d{6})/i, "Krishak Nagar, Karond, Bhopal, Madhya Pradesh $1")
    .replace(/\bMp\b/g, "Madhya Pradesh");
}

/** Format an Indian phone number as +91 XXXXX XXXXX when it has 10 digits. */
export function formatPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  const national = digits.length === 12 && digits.startsWith("91") ? digits.slice(2) : digits.length === 10 ? digits : null;
  if (!national) return phone.trim();
  return `+91 ${national.slice(0, 5)} ${national.slice(5)}`;
}

/**
 * Footer/header links stored in the CMS often point at homepage-only anchors
 * (e.g. "#home-blog-title"), which go nowhere from other pages. Rewrite those
 * to root-relative anchors, and map well-known labels to their real pages.
 */
export function normalizeSiteHref(href: string, label = ""): string {
  const value = (href || "").trim();
  const name = label.trim().toLowerCase();
  if (name === "articles" || name === "blogs" || name === "blog") return "/blog";
  if (name === "about us" || name === "about" || value === "/#about" || value === "#about") return "/about";
  if (name === "services") return "/services";
  if (value.startsWith("#")) return `/${value}`;
  if (value === "/about") return "/#about";
  return value || "/";
}

export function slugify(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}
