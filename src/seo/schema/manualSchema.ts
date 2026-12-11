// Manually authored JSON-LD from the Admin CMS (`structuredData` on the content
// record, e.g. Blog.structuredData in the backend).
//
// When a page carries a valid manual schema it is the ONLY structured data the
// page ships: no generated WebPage / Article / BreadcrumbList / FAQ graph and no
// site-wide Organization + WebSite block are added next to it. Pages without one
// keep the generated graph unchanged.
//
// The Admin field accepts either a raw JSON object/array or one or more complete
// <script type="application/ld+json"> tags, and the backend stores whatever was
// typed (usually a string; the Mongoose field is Mixed, so it may be an object).
// This module is shared by the edge renderer (ssr/shell.ts) and the React client
// (RoutePageSchema.tsx) so both sides emit byte-identical script tags.
//
// Content is never rewritten: each block is the author's own JSON text, validated
// with JSON.parse and emitted verbatim except that "<" becomes the equivalent JSON
// escape "<", which is what stops a value containing "</script>" from
// breaking out of the tag.

export type ManualSchema =
  | { status: 'none' }
  | { status: 'valid'; blocks: string[] }
  | { status: 'invalid'; error: string };

/** id of the n-th manual block. Stable across SSR and client renders. */
export const manualSchemaId = (index: number): string => `manual-jsonld-${index}`;

/** Marks a script as manual CMS schema (lets the client adopt the server's copy). */
export const MANUAL_SCHEMA_ATTR = 'data-schema-source';
export const MANUAL_SCHEMA_VALUE = 'manual';

/**
 * Emitted by the server, in place of any JSON-LD, when a page's manual schema is
 * invalid. Tells the client not to generate a graph for that page either. Not
 * structured data, and not managed by Helmet.
 */
export const MANUAL_SCHEMA_INVALID_META = 'schema-manual-invalid';
export const renderManualSchemaInvalidMarker = (): string =>
  `<meta name="${MANUAL_SCHEMA_INVALID_META}" content="true" />`;

const NONE: ManualSchema = { status: 'none' };
const invalid = (error: string): ManualSchema => ({ status: 'invalid', error });

const SCRIPT_BLOCK = /<script\b([^>]*)>([\s\S]*?)<\/script\s*>/gi;
const HTML_COMMENT = /<!--[\s\S]*?-->/g;
const TYPE_ATTR = /\btype\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i;

const escapeForScript = (json: string): string => json.replace(/</g, '\\u003c');

const isContainer = (value: unknown): boolean =>
  value !== null && typeof value === 'object';

const isEmptyContainer = (value: unknown): boolean =>
  Array.isArray(value) ? value.length === 0 : Object.keys(value as object).length === 0;

/** Validates one JSON text. Returns an error message, or null when it is usable. */
const checkJsonText = (text: string, label: string): string | null => {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch (err) {
    return `${label} is not valid JSON: ${(err as Error).message}`;
  }
  if (!isContainer(parsed)) return `${label} must be a JSON object or array.`;
  if (isEmptyContainer(parsed)) return `${label} is empty.`;
  return null;
};

/**
 * Splits the stored value into JSON-LD blocks.
 *
 *   none    – nothing configured; the page keeps its generated schema.
 *   valid   – the blocks to emit, in the order the author wrote them.
 *   invalid – something is configured but cannot be emitted safely. The caller
 *             must emit no JSON-LD for the page rather than fall back to the
 *             generated graph, so a broken manual schema is never silently masked.
 */
export function parseManualSchema(raw: unknown): ManualSchema {
  if (raw === undefined || raw === null || raw === '') return NONE;

  if (typeof raw !== 'string') {
    if (!isContainer(raw)) return invalid('Structured data must be a JSON object or array.');
    if (isEmptyContainer(raw)) return NONE;
    let text: string;
    try {
      text = JSON.stringify(raw);
    } catch {
      return invalid('Structured data could not be serialised.');
    }
    return { status: 'valid', blocks: [escapeForScript(text)] };
  }

  const text = raw.trim();
  if (!text) return NONE;

  // JSON never starts with "<", so only markup takes the <script> path; a raw JSON
  // value whose strings mention "<script" stays JSON.
  if (!text.startsWith('<')) {
    const error = checkJsonText(text, 'Structured data');
    return error ? invalid(error) : { status: 'valid', blocks: [escapeForScript(text)] };
  }

  const blocks: string[] = [];
  let index = 0;
  for (const [, attrs, body] of text.matchAll(SCRIPT_BLOCK)) {
    index += 1;
    const label = `Script tag ${index}`;
    const typeMatch = TYPE_ATTR.exec(attrs);
    const type = typeMatch ? (typeMatch[1] ?? typeMatch[2] ?? typeMatch[3] ?? '') : '';
    if (type.trim().toLowerCase() !== 'application/ld+json') {
      return invalid(`${label} must have type="application/ld+json".`);
    }
    const json = body.trim();
    const error = checkJsonText(json, label);
    if (error) return invalid(error);
    blocks.push(escapeForScript(json));
  }

  if (!blocks.length) {
    return invalid(
      /<script\b/i.test(text)
        ? 'Structured data contains an unclosed <script> tag.'
        : 'Structured data must be JSON or <script type="application/ld+json"> tags.'
    );
  }

  const outside = text.replace(SCRIPT_BLOCK, '').replace(HTML_COMMENT, '').trim();
  if (outside) {
    return invalid('Structured data has content outside its <script> tags.');
  }
  return { status: 'valid', blocks };
}

/**
 * Server markup for valid manual blocks.
 *
 * Carries `data-rh="true"` and exactly the attributes RoutePageSchema renders, so
 * on the client react-helmet-async treats these nodes as its own: identical nodes
 * are kept in place, and nothing is left behind next to Helmet's copy.
 */
export const renderManualSchemaScripts = (blocks: string[]): string =>
  blocks
    .map(
      (json, i) =>
        `<script id="${manualSchemaId(i)}" type="application/ld+json" ${MANUAL_SCHEMA_ATTR}="${MANUAL_SCHEMA_VALUE}" data-rh="true">${json}</script>`
    )
    .join('\n    ');
