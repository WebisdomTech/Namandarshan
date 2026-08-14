// Server-side access to the same API the React pages call.
// One request per dataset per render, with a short abort budget so a slow
// upstream degrades to the normal client-rendered shell instead of hanging the edge.

export const API_BASE = 'https://api.namandarshan.com';

// The listing endpoints measure 2–3.5s cold (the /api/pujas payload is ~840KB), so
// the budget has to clear that or slow-but-healthy responses get abandoned. Edge
// responses are cached, so this cost is paid on a revalidation, not on every hit.
const DEFAULT_TIMEOUT_MS = 5000;

/** Fetch JSON from the app API. Returns null on any failure — callers fall back to CSR. */
export const fetchApi = async <T = any>(
  path: string,
  timeoutMs: number = DEFAULT_TIMEOUT_MS
): Promise<T | null> => {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(`${API_BASE}${path}`, {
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
