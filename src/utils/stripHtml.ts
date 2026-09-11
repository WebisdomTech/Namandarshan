/**
 * Strips HTML tags and entities from a string, converting it to clean plain text.
 * Used at SEO boundaries (meta description, OG tags), card summaries, and share links
 * where raw HTML tags would leak into plain-text UI contexts.
 */
export const stripHtmlToText = (html: string | null | undefined): string => {
    if (!html) return '';
    return String(html)
        .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, '')
        .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, '')
        .replace(/<[^>]+>/g, ' ')
        .replace(/&nbsp;/gi, ' ')
        .replace(/&amp;/gi, '&')
        .replace(/&lt;/gi, '<')
        .replace(/&gt;/gi, '>')
        .replace(/&quot;/gi, '"')
        .replace(/&#39;/gi, "'")
        .replace(/\s+/g, ' ')
        .trim();
};

export default stripHtmlToText;
