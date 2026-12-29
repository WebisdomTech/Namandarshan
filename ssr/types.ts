import type { DocumentHead } from './shell.js';

export interface RenderResult {
  head: DocumentHead;
  /** Markup for the inside of #root. */
  body: string;
  /** Optional `window.__INITIAL_*__` assignments injected before the markup. */
  bootstrap?: string;
  /** Optional route-specific app chrome override (used by homepage). */
  chrome?: string;
  /** Non-rendered diagnostics, surfaced by the verification harness. */
  debug?: Record<string, number | string>;
}

export type SsrRenderer = (
  pathname: string,
  search: string,
  canonical: string
) => Promise<RenderResult | { status: 404 } | null>;
