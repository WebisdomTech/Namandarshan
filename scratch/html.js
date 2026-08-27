"use strict";
// Small HTML primitives shared by every SSR renderer.
// Kept dependency-free so the module runs unchanged on the Vercel Edge runtime.
Object.defineProperty(exports, "__esModule", { value: true });
exports.mapJoin = exports.jsonForScript = exports.parseMarkdownLinks = exports.meta = exports.attr = exports.esc = void 0;
/** Escape a string for use in element text content. */
const esc = (value) => {
    if (value === null || value === undefined)
        return '';
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');
};
exports.esc = esc;
/** Escape a string for use inside a double-quoted attribute. */
const attr = (value) => {
    if (value === null || value === undefined)
        return '';
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/"/g, '&quot;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/\r?\n/g, ' ');
};
exports.attr = attr;
/** Collapse a value into a single-line meta tag value. */
const meta = (value, maxLength) => {
    let text = String(value ?? '').replace(/\s+/g, ' ').trim();
    if (maxLength && text.length > maxLength)
        text = text.slice(0, maxLength).trim();
    return text;
};
exports.meta = meta;
/**
 * The React pages render description copy through a markdown-link parser.
 * Mirrors `parseMarkdownLinks` used by the existing Darshan/Chadhava renderers.
 */
const parseMarkdownLinks = (text) => {
    if (!text)
        return '';
    return (0, exports.esc)(text).replace(/\[([^\]]+)\]\(([^)]+)\)/g, '<a href="$2" class="text-orange-600 hover:underline">$1</a>');
};
exports.parseMarkdownLinks = parseMarkdownLinks;
// U+2028 / U+2029 are valid in JSON but terminate a line inside a <script>, so they
// have to be escaped when embedding serialised data in the bootstrap block.
const SCRIPT_UNSAFE = new RegExp('[\\u2028\\u2029]', 'g');
/** Serialise data for a `window.__INITIAL_*__` bootstrap script without breaking out of it. */
const jsonForScript = (data) => JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(SCRIPT_UNSAFE, (ch) => (ch.charCodeAt(0) === 0x2028 ? '\\u2028' : '\\u2029'));
exports.jsonForScript = jsonForScript;
/** `Array.prototype.map` + join, the shape used repeatedly by the renderers. */
const mapJoin = (items, fn) => (items || []).map(fn).join('');
exports.mapJoin = mapJoin;
