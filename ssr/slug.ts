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
