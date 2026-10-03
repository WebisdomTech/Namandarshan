/**
 * Central request security for the public website and the mobile apps.
 *
 * Installed once (see main.tsx). It wraps window.fetch for requests to OUR API only and:
 *   1. translates any old "/api/..." or "/ai/..." URL to the new "/v1/..." name (so no page needs editing),
 *   2. removes the retired identity headers (x-user-id, x-admin-request, ...) - the server ignores them and CORS rejects them,
 *   3. adds "Authorization: Bearer <login token>" unless the caller already set one.
 */
import { getApiBaseUrl } from "./api";
import { translateEndpoint } from "./endpointMap.generated";

const RETIRED_HEADERS = ["x-user-id", "admin-user-id", "x-admin-request", "x-portal", "x-admin-portal"];

const read = (key: string): string | null => {
    try { return localStorage.getItem(key); } catch { return null; }
};

/** Token for Socket.io handshakes (anonymous visitors simply have none). */
export const getSocketToken = (): string | null => read("userToken");

/** Returns the path (+query) when `url` points at our API, else null. */
const apiPathOf = (url: string, base: string): string | null => {
    if (url.startsWith("/") && !url.startsWith("//")) return url;
    if (base && url.startsWith(base)) return url.slice(base.length) || "/";
    return null;
};

let installed = false;

export function installApiSecurity(): void {
    if (installed || typeof window === "undefined") return;
    installed = true;
    const nativeFetch = window.fetch.bind(window);

    window.fetch = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
        const base = getApiBaseUrl();
        const original = typeof input === "string" ? input : input instanceof URL ? input.toString() : input.url;
        const apiPath = apiPathOf(original, base);
        if (apiPath === null) return nativeFetch(input, init);

        const newPath = translateEndpoint(apiPath);
        const url = original.startsWith("/") ? newPath : `${base}${newPath}`;

        const source = typeof input === "object" && !(input instanceof URL) ? input.headers : undefined;
        const headers = new Headers(init?.headers ?? source);
        RETIRED_HEADERS.forEach((h) => headers.delete(h));
        if (!headers.has("Authorization")) {
            const token = read("userToken");
            if (token) headers.set("Authorization", `Bearer ${token}`);
        }

        const nextInit: RequestInit = { ...init, headers };
        return typeof input === "object" && !(input instanceof URL)
            ? nativeFetch(new Request(url, input), nextInit)
            : nativeFetch(url, nextInit);
    };
}
