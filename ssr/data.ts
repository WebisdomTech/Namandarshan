// Server-side access to the same API the React pages call.
import { translateEndpoint } from '../src/utils/endpointMap.generated.js';
// One request per dataset per render, with a short abort budget so a slow
// upstream degrades to the normal client-rendered shell instead of hanging the edge.

import { getApiUrl } from '../src/utils/api.js';

export const API_BASE = 'https://api.namandarshan.com';

// The listing endpoints measure 2–3.5s cold (the /api/pujas payload is ~840KB), so
// the budget has to clear that or slow-but-healthy responses get abandoned. Edge
// responses are cached, so this cost is paid on a revalidation, not on every hit.
const DEFAULT_TIMEOUT_MS = 5000;

/**
 * One retry after a failed attempt, with a wider budget on the retry.
 *
 * The budget above is sized for the common case: /api/temples has a median
 * around 1.6s. Its tail is much longer — measured spikes near 7s — and a cold
 * render additionally pays TCP + TLS setup. A single 5s attempt therefore clips
 * the tail often enough to matter.
 *
 * The consequence is not a clean CSR fallback. A renderer whose primary dataset
 * arrives but whose secondary one does not still emits a page, just a degraded
 * one: /prasadam falls back to name-derived temple slugs and links to different
 * URLs than the client does, with an identical link count, which is easy to miss.
 *
 * So: try once on the normal budget to keep the fast path fast, then once more
 * on a doubled budget to cover the tail. Worst case is 3x the base budget, paid
 * only on a cache revalidation, and still inside the edge execution limit.
 */
const RETRY_TIMEOUT_MULTIPLIER = 2;

const fetchOnce = async <T>(path: string, timeoutMs: number): Promise<T | null> => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${API_BASE}${translateEndpoint(path)}`, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch (error) {
    console.warn(`[ssr] API fetch failed for ${path}:`, error);
    return null;
  } finally {
    clearTimeout(timer);
  }
};

/** Fetch JSON from the app API. Returns null on any failure — callers fall back to CSR. */
export const fetchApi = async <T = any>(
  path: string,
  timeoutMs: number = DEFAULT_TIMEOUT_MS
): Promise<T | null> => {
  const first = await fetchOnce<T>(path, timeoutMs);
  if (first !== null) return first;
  return fetchOnce<T>(path, timeoutMs * RETRY_TIMEOUT_MULTIPLIER);
};

export const fetchApiDetailed = async <T = any>(
  path: string,
  timeoutMs: number = DEFAULT_TIMEOUT_MS
): Promise<{ data: T | null; status: number }> => {
  const fetchOnceDetailed = async (timeout: number): Promise<{ data: T | null; status: number }> => {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeout);
    try {
      const res = await fetch(`${API_BASE}${translateEndpoint(path)}`, {
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      });
      if (!res.ok) {
        return { data: null, status: res.status };
      }
      return { data: (await res.json()) as T, status: res.status };
    } catch (error) {
      console.warn(`[ssr] API fetchDetailed failed for ${path}:`, error);
      return { data: null, status: 0 };
    } finally {
      clearTimeout(timer);
    }
  };

  const first = await fetchOnceDetailed(timeoutMs);
  if (first.data !== null || first.status === 404) return first;
  return fetchOnceDetailed(timeoutMs * RETRY_TIMEOUT_MULTIPLIER);
};

/** Listing endpoints return a bare array; detail endpoints sometimes wrap in { data }. */
export const unwrap = <T = any>(payload: any): T | null => {
  if (!payload) return null;
  if (Array.isArray(payload)) return payload as unknown as T;
  if (payload.data && (payload.data.name || payload.data.title || Array.isArray(payload.data))) {
    return payload.data as T;
  }
  return payload as T;
};

export const asArray = <T = any>(payload: any): T[] => (Array.isArray(payload) ? payload : []);

/**
 * Cache headers for server-rendered pages.
 * Listing/detail content is public marketing data, so it is safe to cache at the
 * edge and revalidate in the background. No transactional or per-user data is
 * rendered here, so nothing user-specific can be served stale.
 */
export const SSR_CACHE_HEADERS: Record<string, string> = {
  'Content-Type': 'text/html; charset=utf-8',
  'Cache-Control': 's-maxage=600, stale-while-revalidate=86400',
};
