import { useEffect } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { getApiUrl } from "@/utils/api";
import { UTM_KEYS } from "@/utils/utm";

/**
 * UtmTracker captures UTM parameters and landing page from the URL,
 * stores them in localStorage, and sends them to the backend for tracking.
 */
const UtmTracker = () => {
    const [searchParams] = useSearchParams();
    const location = useLocation();

    useEffect(() => {
        const utmSource = searchParams.get("utm_source");
        const utmMedium = searchParams.get("utm_medium");
        const utmCampaign = searchParams.get("utm_campaign");
        const utmTerm = searchParams.get("utm_term");
        const utmContent = searchParams.get("utm_content");
        const gclid = searchParams.get("gclid");
        const gbraid = searchParams.get("gbraid");
        const wbraid = searchParams.get("wbraid");
        
        const hasUtmParams = utmSource || utmMedium || utmCampaign || utmTerm || utmContent || gclid || gbraid || wbraid;

        // Function to record tracking event in backend
        const recordUtmTrack = async (data: any) => {
            try {
                // generate a simple session ID if one doesn't exist
                let sessionId = sessionStorage.getItem("utm_session_id");
                if (!sessionId) {
                    sessionId = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15);
                    sessionStorage.setItem("utm_session_id", sessionId);
                }

                await fetch(getApiUrl("/api/utm-track"), {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        ...data,
                        sessionId,
                        landingPageUrl: window.location.href,
                    }),
                });
            } catch (err) {
                console.error("Failed to track UTM:", err);
            }
        };

        if (hasUtmParams) {
            console.log("UTM parameters detected, storing and tracking");
            for (const key of UTM_KEYS) {
                const val = searchParams.get(key);
                if (val) {
                    localStorage.setItem(key, val);
                } else {
                    localStorage.removeItem(key);
                }
            }
            
            localStorage.setItem("utm_landing_page", window.location.href);
            localStorage.setItem("utm_timestamp", new Date().toISOString());

            // Track this event (avoid duplicate POSTs on re-renders for the exact same URL in this session)
            const trackedKey = `utm_tracked:${location.pathname}${location.search}`;
            if (!sessionStorage.getItem(trackedKey)) {
                sessionStorage.setItem(trackedKey, "true");
                const hasGoogleClickId = Boolean(gclid || gbraid || wbraid);
                recordUtmTrack({
                    utmSource: utmSource || (hasGoogleClickId ? "google" : "direct"),
                    utmMedium: utmMedium || (hasGoogleClickId ? "cpc" : undefined),
                    utmCampaign,
                    utmTerm,
                    utmContent,
                    gclid: gclid || undefined,
                    gbraid: gbraid || undefined,
                    wbraid: wbraid || undefined,
                    referrer: document.referrer || undefined,
                });
            }
        } else {
             // Just record organic traffic on the first landing
             if (!sessionStorage.getItem("organic_tracked")) {
                sessionStorage.setItem("organic_tracked", "true");
                recordUtmTrack({
                    utmSource: "organic",
                    utmMedium: "direct",
                    referrer: document.referrer || undefined,
                });
             }
        }
    }, [searchParams, location]);

    return null; // This component doesn't render anything
};

export default UtmTracker;
