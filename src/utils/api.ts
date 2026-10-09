import { translateEndpoint } from "./endpointMap.generated";
// Local dev talks to the deployed API by default — the API's CORS allowlist
// includes localhost origins. Point this back at http://localhost:5001 (or set
// VITE_API_URL) when running the backend locally.
const DEFAULT_DEV_API_BASE_URL = "https://api.namandarshan.com";
const DEFAULT_PROD_API_BASE_URL = "https://api.namandarshan.com";

const trimTrailingSlash = (value: string) => value.replace(/\/$/, "");

const isAbsoluteUrl = (value: string) => /^https?:\/\//i.test(value);

/**
 * Authoritative endpoint mapping table (old -> new).
 * Sorted with longest old prefix first so specific paths match before general ones.
 */
const ENDPOINT_MAP: Array<{ old: string; new: string }> = [
    // Aliases and special customer paths
    { old: "/api/crm/leads/public", new: "/v1/public/leads" },
    { old: "/api/crm/bookings/ai-kundali/email", new: "/v1/public/ai-kundali/email" },
    { old: "/api/crm/bookings/ai-kundali", new: "/v1/public/ai-kundali" },
    { old: "/api/darshans", new: "/v1/public/darshan-services" },
    { old: "/api/prasadam", new: "/v1/public/prasadams" },
    { old: "/api/temples/new", new: "/v1/public/temples" },
    { old: "/api/astro-payments", new: "/v1/me/payments" },
    { old: "/ai/informative-chat", new: "/v1/ai/temple-guide" },
    { old: "/ai/chat", new: "/v1/ai/assistant" },
    { old: "/api/my-ip", new: "/v1/public/visitor-ip" },
    { old: "/api/sitemap", new: "/v1/public/sitemap" },
    { old: "/api/health", new: "/v1/health" },

    // Public Catalogue
    { old: "/api/temples", new: "/v1/public/temples" },
    { old: "/api/darshan", new: "/v1/public/darshan-services" },
    { old: "/api/pujas", new: "/v1/public/pujas" },
    { old: "/api/prasadams", new: "/v1/public/prasadams" },
    { old: "/api/chadhava", new: "/v1/public/chadhava-offerings" },
    { old: "/api/aarti", new: "/v1/public/aartis" },
    { old: "/api/blogs", new: "/v1/public/blogs" },
    { old: "/api/accommodations", new: "/v1/public/stays/accommodations" },
    { old: "/api/kanwar-stays", new: "/v1/public/stays/kanwar-yatra" },
    { old: "/api/panchang", new: "/v1/public/panchang" },
    { old: "/api/pincode", new: "/v1/public/pincodes" },
    { old: "/api/search", new: "/v1/public/search" },
    { old: "/api/seo-render", new: "/v1/public/seo-render" },
    { old: "/api/early-access", new: "/v1/public/early-access" },

    // Devotee Account & Commerce
    { old: "/api/auth", new: "/v1/auth" },
    { old: "/api/wallet", new: "/v1/me/wallet" },
    { old: "/api/notifications", new: "/v1/me/notifications" },
    { old: "/api/bookings", new: "/v1/me/consultations" },
    { old: "/api/astro-bookings", new: "/v1/me/astro-consultations" },
    { old: "/api/orders", new: "/v1/orders" },
    { old: "/api/package", new: "/v1/me/service-packages" },
    { old: "/api/payments", new: "/v1/me/payments" },
    { old: "/api/referrals", new: "/v1/referrals" },
    { old: "/api/upload", new: "/v1/uploads" },

    // Community & Analytics
    { old: "/api/posts", new: "/v1/community/posts" },
    { old: "/api/polls", new: "/v1/community/polls" },
    { old: "/api/newsletter", new: "/v1/community/newsletter" },
    { old: "/api/user-activity", new: "/v1/analytics/user-activity" },
    { old: "/api/utm-track", new: "/v1/analytics/utm-tracking" },
    { old: "/api/form-dumps", new: "/v1/analytics/form-abandonment" },

    // Pandit Portal
    { old: "/api/pandit/assigned-devotees", new: "/v1/pandit/assigned-devotees" },
    { old: "/api/pandit/my-payments", new: "/v1/pandit/my-payments" },
    { old: "/api/pandit/service-progress", new: "/v1/pandit/service-progress" },
    { old: "/api/pandit/register", new: "/v1/pandit/register" },
    { old: "/api/pandit-dashboard", new: "/v1/pandit/dashboard" },
    { old: "/api/pandit", new: "/v1/pandit/auth" },

    // CRM / Staff (if referenced)
    { old: "/api/crm/auth", new: "/v1/staff/crm/auth" },
    { old: "/api/crm/users", new: "/v1/staff/crm/users" },
    { old: "/api/crm/leads", new: "/v1/staff/crm/leads" },
    { old: "/api/crm/lead-transfers", new: "/v1/staff/crm/lead-transfers" },
    { old: "/api/crm/bookings", new: "/v1/staff/crm/bookings" },
    { old: "/api/crm/analytics", new: "/v1/staff/crm/analytics" },
    { old: "/api/crm/consolidated", new: "/v1/staff/crm/dashboard" },
    { old: "/api/crm/search", new: "/v1/staff/crm/search" },
    { old: "/api/crm/csv-import", new: "/v1/staff/crm/imports/csv" },
    { old: "/api/crm/whatsapp", new: "/v1/staff/crm/whatsapp" },
    { old: "/api/crm/email", new: "/v1/staff/crm/campaigns/email" },
    { old: "/api/crm/campaigns", new: "/v1/staff/crm/campaigns/whatsapp" },
    { old: "/api/crm/notifications", new: "/v1/staff/crm/campaigns/push" },
    { old: "/api/crm/frejun", new: "/v1/staff/crm/telephony/frejun" },
    { old: "/api/frejun", new: "/v1/staff/crm/telephony/frejun" },
    { old: "/api/crm/orders", new: "/v1/orders" },
];

/**
 * Translates legacy /api/* and /ai/* paths to the authoritative /v1/* backend contract.
 */
export const translateApiPath = (path: string): string => {
    if (!path || isAbsoluteUrl(path)) {
        return path;
    }

    const normalized = path.startsWith("/") ? path : `/${path}`;

    // Already on v1? Return directly
    if (normalized.startsWith("/v1/")) {
        return normalized;
    }

    // Match longest prefix
    for (const entry of ENDPOINT_MAP) {
        if (
            normalized === entry.old ||
            normalized.startsWith(entry.old + "/") ||
            normalized.startsWith(entry.old + "?")
        ) {
            return entry.new + normalized.slice(entry.old.length);
        }
    }

    return normalized;
};

export const getApiBaseUrl = () => {
    // Current environment check
    const isProd = !import.meta.env.DEV;
    const envBaseUrl = (import.meta.env.VITE_API_URL || import.meta.env.VITE_API_BASE_URL)?.trim();

    // 1. Production Mode - Strict Domain Fallbacks
    if (isProd) {
        if (envBaseUrl && isAbsoluteUrl(envBaseUrl)) {
            return trimTrailingSlash(envBaseUrl);
        }
        return DEFAULT_PROD_API_BASE_URL;
    }

    // 2. Development Mode (Localhost)
    return trimTrailingSlash(envBaseUrl || DEFAULT_DEV_API_BASE_URL);
};

/**
 * Constructs a full API URL using the authoritative /v1 backend route.
 * @param path - The API endpoint path or full URL
 * @returns Full URL
 */
export const getApiUrl = (path: string) => {
    if (isAbsoluteUrl(path)) {
        return path;
    }
    const base = getApiBaseUrl();
    const translated = translateApiPath(path);

    return `${base}${translated}`;
};

/**
 * Standard Bearer Auth headers helper for customer requests.
 */
export const getAuthHeaders = (includeContentType = false): Record<string, string> => {
    const token = localStorage.getItem("userToken");
    const headers: Record<string, string> = {};
    if (includeContentType) {
        headers["Content-Type"] = "application/json";
    }
    if (token) {
        headers["Authorization"] = `Bearer ${token}`;
    }
    return headers;
};

/**
 * Safe, defensive array extractor to normalize bare array, { data: [...] }, or wrapped responses.
 * Prevents .filter() / .forEach() crashes when API returns unexpected shapes or errors.
 */
export const extractDataArray = <T = any>(payload: any): T[] => {
    if (!payload) return [];
    if (Array.isArray(payload)) return payload;
    if (Array.isArray(payload.data)) return payload.data;
    if (Array.isArray(payload.items)) return payload.items;
    if (Array.isArray(payload.results)) return payload.results;
    if (Array.isArray(payload.pandits)) return payload.pandits;
    return [];
};

export const readJsonResponse = async <T = any>(response: Response): Promise<T> => {
    const payload = await response.text();
    const contentType = response.headers.get("content-type") || "";

    if (!payload && response.ok) {
        return {} as T;
    }

    if (!contentType.toLowerCase().includes("application/json")) {
        console.error(`[API] Unexpected content-type: "${contentType}". Body preview:`, payload.slice(0, 500));
        throw new Error("Server returned an unexpected (non-JSON) response. This usually happens if the API URL is wrong or the server is down.");
    }

    try {
        return JSON.parse(payload) as T;
    } catch (error) {
        console.error("[API] Failed to parse JSON response:", error, "Body preview:", payload.slice(0, 500));
        throw new Error("Server returned an unreadable response. Please refresh and try again.");
    }
};

// Simple helper for those who just want the base string
export const API_URL = getApiBaseUrl();

