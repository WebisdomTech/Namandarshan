// Small HTML primitives shared by every SSR renderer.
// Kept dependency-free so the module runs unchanged on the Vercel Edge runtime.

/** Escape a string for use in element text content. */
export const esc = (value: unknown): string => {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
};

/** Escape a string for use inside a double-quoted attribute. */
export const attr = (value: unknown): string => {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/\r?\n/g, ' ');
};

/** Collapse a value into a single-line meta tag value. */
export const meta = (value: unknown, maxLength?: number): string => {
  let text = String(value ?? '').replace(/\s+/g, ' ').trim();
  if (maxLength && text.length > maxLength) text = text.slice(0, maxLength).trim();
  return text;
};

/**
 * The React pages render description copy through a markdown-link parser.
 * Mirrors `parseMarkdownLinks` used by the existing Darshan/Chadhava renderers.
 */
export const parseMarkdownLinks = (text: unknown): string => {
  if (!text) return '';
  return esc(text).replace(
    /\[([^\]]+)\]\(([^)]+)\)/g,
    '<a href="$2" class="text-orange-600 hover:underline">$1</a>'
  );
};

// U+2028 / U+2029 are valid in JSON but terminate a line inside a <script>, so they
// have to be escaped when embedding serialised data in the bootstrap block.
const SCRIPT_UNSAFE = new RegExp('[\\u2028\\u2029]', 'g');

/** Serialise data for a `window.__INITIAL_*__` bootstrap script without breaking out of it. */
export const jsonForScript = (data: unknown): string =>
  JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(SCRIPT_UNSAFE, (ch) => (ch.charCodeAt(0) === 0x2028 ? '\\u2028' : '\\u2029'));

/** `Array.prototype.map` + join, the shape used repeatedly by the renderers. */
export const mapJoin = <T>(
  items: T[] | undefined | null,
  fn: (item: T, index: number) => string
): string => (items || []).map(fn).join('');
