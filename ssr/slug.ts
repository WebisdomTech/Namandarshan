// Ports of src/utils/slugUtils.ts so server-rendered links resolve to the same
// URLs the client-side cards produce.

export type SlugType = 'temple' | 'darshan' | 'puja' | 'chadhava' | 'prasadam' | 'accommodation';

export const generateSlug = (name: string, type: SlugType): string => {
  if (!name) return '';

  let slug = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');

  const suffix = type === 'darshan' ? '-vipdarshan' : `-${type}`;
  if (!slug.endsWith(suffix)) slug += suffix;

  return slug;
};

export const formatDarshanName = (name: string): string => {
  if (!name) return '';
  const trimmed = name.trim();
  if (!/darshan/i.test(trimmed)) return `${trimmed} Darshan`;
  return trimmed;
};

// Strips the trailing "Darshan" / "VIP Darshan" wording off an API temple name.
// "Vontimitta Kodandarama Swamy Temple Darshan" -> "Vontimitta Kodandarama Swamy Temple".
// This is the base name the section H2s already render.
export const getBaseTempleName = (name?: string): string =>
  name ? name.trim().replace(/\s+(vip\s+)?darshan$/i, '').trim() : '';

// Base name guaranteed to read as "<Temple Name> Temple", without doubling the
// word when the record already carries it.
export const getTempleSeoName = (name?: string): string => {
  const base = getBaseTempleName(name);
  if (!base) return 'Temple';
  return /\btemples?\b/i.test(base) ? base : `${base} Temple`;
};

// Uniform SEO title / meta description for every darshan detail page.
export const getDarshanSeoTitle = (name?: string): string =>
  `${getTempleSeoName(name)} VIP Darshan Assistance | Namandarshan`;

export const getDarshanSeoDescription = (name?: string): string =>
  `Get ${getTempleSeoName(name)} Vip Darshan support and guidance with yatra planning, temple timings, pujas, sevas and local coordination.`;
