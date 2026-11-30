export const withDarshanBookingForm = (route: string): string => {
  const match = route.match(/^\/darshan\/([^/?#]+)\/?([?#].*)?$/);
  if (!match) return route;

  const [, slug, suffix = ""] = match;
  const hashIndex = suffix.indexOf("#");
  const query = hashIndex === -1 ? suffix : suffix.slice(0, hashIndex);
  const hash = hashIndex === -1 ? "" : suffix.slice(hashIndex);
  const searchParams = new URLSearchParams(query.startsWith("?") ? query.slice(1) : "");

  searchParams.set("form", `booking-darshan-${slug}`);
  return `/darshan/${slug}?${searchParams.toString()}${hash}`;
};
