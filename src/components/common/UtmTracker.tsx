import { useEffect } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { getApiUrl } from "@/utils/api";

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
        
        const hasUtmParams = utmSource || utmMedium || utmCampaign || utmTerm || utmContent;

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
            if (utmSource) localStorage.setItem("utm_source", utmSource);
            if (utmMedium) localStorage.setItem("utm_medium", utmMedium);
            if (utmCampaign) localStorage.setItem("utm_campaign", utmCampaign);
            if (utmTerm) localStorage.setItem("utm_term", utmTerm);
            if (utmContent) localStorage.setItem("utm_content", utmContent);
            
            localStorage.setItem("utm_landing_page", window.location.href);
            localStorage.setItem("utm_timestamp", new Date().toISOString());

            // Track this event
            recordUtmTrack({
                utmSource,
                utmMedium,
                utmCampaign,
                utmTerm,
                utmContent
            });
        } else {
             // Just record organic traffic on the first landing
             if (!sessionStorage.getItem("organic_tracked")) {
                sessionStorage.setItem("organic_tracked", "true");
                recordUtmTrack({
                    utmSource: "organic",
                    utmMedium: "direct",
                });
             }
        }
    }, [searchParams, location]);

    return null; // This component doesn't render anything
};

export default UtmTracker;
