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
        landingPage: localStorage.getItem("utm_landing_page") || undefined,
    };
};
