/**
 * Access to the data payload inlined into the page before React boots.
 *
 * Two producers write `window.__INITIAL_TEMPLE_DATA__`:
 *  - `middleware.ts` for the edge-rendered darshan slugs
 *  - `scripts/prerender.js` for statically prerendered pages
 *
 * Consumers must read it during the *initial* render (a `useState` initializer),
 * not from an effect. Reading it later means React's first render is a loading
 * stub that does not match the server markup, which is what produces the
 * minified React #418 hydration error in production.
 */

type InitialTempleData = { slug?: string;[key: string]: unknown };

/**
 * Returns the inlined payload if it belongs to `slug`, otherwise `null`.
 *
 * The slug check matters for client-side navigation: the global sticks around
 * for the life of the document, so without it a visitor moving from one darshan
 * page to another would be shown the previous temple's content.
 */
export function getInitialTempleData(slug?: string): InitialTempleData | null {
    if (!slug || typeof window === "undefined") return null;

    const data = (window as unknown as { __INITIAL_TEMPLE_DATA__?: InitialTempleData })
        .__INITIAL_TEMPLE_DATA__;
    if (!data || typeof data !== "object") return null;
    if (data.slug !== slug) return null;

    return data;
}
