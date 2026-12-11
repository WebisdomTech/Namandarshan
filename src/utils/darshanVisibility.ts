export const HIDDEN_DARSHAN_SLUGS = new Set<string>([
  "jagannath-temple-darshan-vipdarshan",
]);

export interface DarshanLike {
  slug?: string;
  url?: string;
  name?: string;
  title?: string;
  category?: string;
}

/**
 * Excludes retired duplicate Darshan records (e.g. "Puri Jagannath" /
 * jagannath-temple-darshan-vipdarshan) that redirect to canonical pages so
 * search results and public listings show only the canonical entry.
 */
export const isHiddenDarshanResult = (item: DarshanLike): boolean => {
  const slug = item.slug?.trim().toLowerCase().replace(/\/+$/, "");
  if (slug && HIDDEN_DARSHAN_SLUGS.has(slug)) {
    return true;
  }

  const url = item.url?.trim().toLowerCase().replace(/\/+$/, "");
  if (url) {
    for (const hiddenSlug of HIDDEN_DARSHAN_SLUGS) {
      if (url === `/darshan/${hiddenSlug}` || url.endsWith(`/darshan/${hiddenSlug}`)) {
        return true;
      }
    }
  }

  const label = (item.name || item.title || "").trim().toLowerCase();
  if (label === "puri jagannath" && (!item.category || item.category.trim().toLowerCase() === "darshan")) {
    return true;
  }

  return false;
};

