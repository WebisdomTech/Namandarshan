export const UTM_KEYS = [
    "utm_source",
    "utm_medium",
    "utm_campaign",
    "utm_term",
    "utm_content",
    "gclid",
    "gbraid",
    "wbraid",
] as const;

export type UtmKey = (typeof UTM_KEYS)[number];
export type UtmQueryParams = Partial<Record<UtmKey, string>>;

/**
 * Retrieves UTM parameters and landing page from localStorage
 */
export const getUtmParams = () => {
    return {
        utmSource: localStorage.getItem("utm_source") || undefined,
        utmMedium: localStorage.getItem("utm_medium") || undefined,
        utmCampaign: localStorage.getItem("utm_campaign") || undefined,
        utmTerm: localStorage.getItem("utm_term") || undefined,
        utmContent: localStorage.getItem("utm_content") || undefined,
        gclid: localStorage.getItem("gclid") || undefined,
        gbraid: localStorage.getItem("gbraid") || undefined,
        wbraid: localStorage.getItem("wbraid") || undefined,
        landingPage: localStorage.getItem("utm_landing_page") || undefined,
    };
};

/**
 * Returns normalized ad-click & UTM attribution fields to attach to booking,
 * lead, package, and order API payloads.
 */
export const getBookingAttributionPayload = (search?: string) => {
    const params = getStoredUtmQueryParams(search);
    const payload: Record<string, string> = {};
    if (params.gclid) payload.gclid = params.gclid;
    if (params.gbraid) payload.gbraid = params.gbraid;
    if (params.wbraid) payload.wbraid = params.wbraid;
    if (params.utm_source) payload.utmSource = params.utm_source;
    if (params.utm_medium) payload.utmMedium = params.utm_medium;
    if (params.utm_campaign) payload.utmCampaign = params.utm_campaign;
    if (params.utm_term) payload.utmTerm = params.utm_term;
    if (params.utm_content) payload.utmContent = params.utm_content;
    return payload;
};

/**
 * Reads active UTM key/value pairs from the current URL query string first,
 * falling back to localStorage so attribution survives across client navigations.
 */
export const getStoredUtmQueryParams = (search?: string): UtmQueryParams => {
    const result: UtmQueryParams = {};
    const searchStr =
        typeof search === "string"
            ? search
            : typeof window !== "undefined"
            ? window.location.search
            : "";

    const urlParams = new URLSearchParams(searchStr);
    let hasUrlUtm = false;
    for (const key of UTM_KEYS) {
        const val = urlParams.get(key);
        if (val) {
            result[key] = val;
            hasUrlUtm = true;
        }
    }

    if (hasUrlUtm) {
        return result;
    }

    if (typeof window !== "undefined") {
        try {
            const storage = window.localStorage;
            if (storage) {
                for (const key of UTM_KEYS) {
                    const val = storage.getItem(key);
                    if (val) {
                        result[key] = val;
                    }
                }
            }
        } catch {
            // Ignore storage access errors in restricted browser contexts
        }
    }

    return result;
};

/**
 * Appends UTM query parameters to a relative path without mutating pathname.
 */
export const appendUtmToPath = (path: string, utm: UtmQueryParams = getStoredUtmQueryParams()): string => {
    const [pathname, existingQuery = ""] = path.split("?");
    const params = new URLSearchParams(existingQuery);
    for (const key of UTM_KEYS) {
        const val = utm[key];
        if (val && !params.has(key)) {
            params.set(key, val);
        }
    }
    const queryString = params.toString();
    return queryString ? `${pathname}?${queryString}` : pathname;
};

/**
 * Builds the thank-you URL with preserved UTM query parameters and returns both
 * the destination URL and the UTM state object for React Router navigation.
 */
export const buildThankYouNavigation = (
    currentPath: string,
    specificSlug?: string | null,
    explicitBaseUrl?: string
): { url: string; utm: UtmQueryParams } => {
    let targetPath = explicitBaseUrl || "/thank-you";

    if (!explicitBaseUrl) {
        if (currentPath !== "/" && currentPath !== "") {
            if (specificSlug && !currentPath.includes(specificSlug)) {
                targetPath = `${currentPath}/${specificSlug}/thank-you`;
            } else {
                targetPath = `${currentPath}/thank-you`;
            }
        } else if (specificSlug) {
            targetPath = `/${specificSlug}/thank-you`;
        }
        targetPath = targetPath.replace(/\/+/g, "/");
    }

    const utm = getStoredUtmQueryParams();
    return {
        url: appendUtmToPath(targetPath, utm),
        utm,
    };
};
