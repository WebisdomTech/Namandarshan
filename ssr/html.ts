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

/** Escape a string for use inside an HTML attribute. */
export const attr = (value: unknown): string => {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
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

// Strictly allowed tags produced by the Admin RichTextEditor.
// H1 is intentionally excluded to preserve storefront heading hierarchy and SEO structure.
const SSR_ALLOWED_TAGS = new Set([
  'p',
  'strong',
  'b',
  'em',
  'i',
  'u',
  's',
  'h2',
  'h3',
  'h4',
  'ul',
  'ol',
  'li',
  'blockquote',
  'hr',
  'span',
  'a',
  'br',
  'table',
  'thead',
  'tbody',
  'tfoot',
  'tr',
  'th',
  'td',
  'img',
  'div',
]);

/**
 * Server-side Edge-runtime compatible HTML sanitizer for rich text fields.
 * Narrowly scoped to the exact HTML produced by the Admin RichTextEditor:
 * - Neutralizes <script>, <style>, <iframe>, <object>, <embed>, <form>, <svg>, <math>, etc.
 * - Strips all inline event handlers (on* attributes)
 * - Strips dangerous URL schemes (javascript:, vbscript:, data:, file:)
 * - Restricts allowed tags to formatting tags (no H1)
 * - Enforces target="_blank" and rel="noopener noreferrer" on external links
 * - Filters inline styles to safe CSS properties (color, font-size, text-align)
 */
export const sanitizeRichTextSsr = (html: unknown): string => {
  if (html === null || html === undefined) return '';
  let str = String(html).trim();
  if (!str) return '';

  // If plain text with no tags, return escaped with line breaks
  if (!/<[a-z][\s\S]*>/i.test(str)) {
    return esc(str).replace(/\n/g, '<br />');
  }

  // 1. Remove dangerous blocks and their contents completely
  str = str.replace(/<\s*(script|style|iframe|object|embed|form|svg|math)[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, '');
  // Also remove self-closing or unclosed instances
  str = str.replace(/<\s*(script|style|iframe|object|embed|form|svg|math)[^>]*\/?>/gi, '');

  // 2. Tokenize and filter tags and attributes
  return str.replace(/<\/?([a-z0-9]+)([^>]*)>/gi, (match, rawTagName, rawAttrs) => {
    const tagName = rawTagName.toLowerCase();

    // Check if tag is in the strict allowlist
    if (!SSR_ALLOWED_TAGS.has(tagName)) {
      return '';
    }

    const isClosing = match.startsWith('</');
    if (isClosing) {
      return `</${tagName}>`;
    }

    // Process attributes for opening tags
    let allowedAttrsStr = '';
    const isSelfClosing = match.endsWith('/>');

    if (tagName === 'a') {
      const hrefMatch = rawAttrs.match(/\bhref\s*=\s*["']([^"']*)["']/i) || rawAttrs.match(/\bhref\s*=\s*([^\s>]+)/i);
      let href = hrefMatch ? hrefMatch[1].trim() : '';
      const lowerHref = href.toLowerCase();

      // Check for dangerous protocols
      if (
        lowerHref.startsWith('javascript:') ||
        lowerHref.startsWith('vbscript:') ||
        lowerHref.startsWith('data:') ||
        lowerHref.startsWith('file:')
      ) {
        href = '';
      }

      if (href) {
        const isExternal = /^(https?:)?\/\//i.test(href);
        const targetRel = isExternal ? ' target="_blank" rel="noopener noreferrer"' : '';
        allowedAttrsStr += ` href="${attr(href)}"${targetRel}`;
      }
    } else if (tagName === 'img') {
      const srcMatch = rawAttrs.match(/\bsrc\s*=\s*["']([^"']*)["']/i) || rawAttrs.match(/\bsrc\s*=\s*([^\s>]+)/i);
      let src = srcMatch ? srcMatch[1].trim() : '';
      const lowerSrc = src.toLowerCase();
      if (
        lowerSrc.startsWith('javascript:') ||
        lowerSrc.startsWith('vbscript:') ||
        lowerSrc.startsWith('data:') ||
        lowerSrc.startsWith('file:')
      ) {
        src = '';
      }
      if (src) {
        allowedAttrsStr += ` src="${attr(src)}"`;
        const altMatch = rawAttrs.match(/\balt\s*=\s*["']([^"']*)["']/i);
        if (altMatch) {
          allowedAttrsStr += ` alt="${attr(altMatch[1])}"`;
        }
      }
    }

    // Common safe attributes: class
    const classMatch = rawAttrs.match(/\bclass\s*=\s*["']([^"']*)["']/i);
    if (classMatch) {
      const safeClass = classMatch[1].replace(/[^a-zA-Z0-9_\-\s]/g, '').trim();
      if (safeClass) {
        allowedAttrsStr += ` class="${attr(safeClass)}"`;
      }
    }

    // Table cell attributes
    if (tagName === 'td' || tagName === 'th') {
      const colspanMatch = rawAttrs.match(/\bcolspan\s*=\s*["']?(\d+)["']?/i);
      if (colspanMatch) allowedAttrsStr += ` colspan="${colspanMatch[1]}"`;
      const rowspanMatch = rawAttrs.match(/\browspan\s*=\s*["']?(\d+)["']?/i);
      if (rowspanMatch) allowedAttrsStr += ` rowspan="${rowspanMatch[1]}"`;
      const scopeMatch = rawAttrs.match(/\bscope\s*=\s*["'](col|row|colgroup|rowgroup)["']/i);
      if (scopeMatch) allowedAttrsStr += ` scope="${scopeMatch[1]}"`;
    }

    // Safe inline style handling for formatting tags, span, div, table, th, td
    const styleMatch = rawAttrs.match(/\bstyle\s*=\s*["']([^"']*)["']/i);
    if (styleMatch) {
      const styleContent = styleMatch[1];
      const safeProps = [
        'color', 'font-size', 'text-align', 'font-weight', 'background-color',
        'width', 'max-width', 'min-width', 'border', 'border-collapse',
        'padding', 'margin', 'margin-bottom', 'margin-top', 'border-radius', 'overflow-x'
      ];
      const safeDeclarations: string[] = [];
      const declarations = styleContent.split(';');
      for (const decl of declarations) {
        const colonIdx = decl.indexOf(':');
        if (colonIdx !== -1) {
          const prop = decl.substring(0, colonIdx).trim().toLowerCase();
          const val = decl.substring(colonIdx + 1).trim();
          if (safeProps.includes(prop) && !/(url|expression|javascript)/i.test(val)) {
            safeDeclarations.push(`${prop}: ${attr(val)}`);
          }
        }
      }
      if (safeDeclarations.length > 0) {
        allowedAttrsStr += ` style="${safeDeclarations.join('; ')}"`;
      }
    }

    return `<${tagName}${allowedAttrsStr}${isSelfClosing ? ' />' : '>'}`;
  });
};

/**
 * Strips HTML tags and entities, returning clean plain text.
 * Essential for meta descriptions and JSON-LD schema strings.
 */
export const stripHtmlToText = (html: unknown): string => {
  if (!html) return '';
  return String(html)
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
};
