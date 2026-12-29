import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';

interface SEOProps {
    title?: string;
    description?: string;
    keywords?: string | string[];
    image?: string;
    url?: string;
    schemas?: any[];
    structuredData?: any;
    canonical?: string;
}

// Alias routes declare their primary URL as canonical. Keep in sync with
// CANONICAL_ALIASES in ssr/path.ts, which the server-rendered/prerendered HTML uses.
const CANONICAL_ALIASES: Record<string, string> = {
    '/ai-kundli': '/ai-kundali',
    '/AIkundali': '/ai-kundali',
    '/hindu-calendar': '/aaj-ki-tithi',
    '/naman-calendar': '/aaj-ki-tithi',
    '/app-early-access': '/namandarshan-app',
    '/blog/shirdi-yatra': '/shirdi-yatra',
    '/puja/shiv-rudrabhishek-puja': '/puja/shiv-rudrabhishek',
    // Static-JSON blog keys that duplicate a listed blog URL (same title, description and body).
    '/blog/index': '/blog',
    '/blog/mathurahurangablog': '/blog/mathura-janmabhoomi-huranga-2026-darshan-guide',
    '/blog/legend-of-kedarnath': '/blogs/legend-of-kedarnath',
<<<<<<< HEAD
=======
    '/blog/mysteries-of-jagannath-puri': '/blogs/mysteries-of-jagannath-puri',
>>>>>>> beac1847724bdbe3eaeb39f7cab1aadbef64d412
    '/festivals': '/occasions',
    '/occasion': '/occasions',
};

const SEO = ({
    title,
    description,
    keywords,
    image = '/og-image.png',
    url,
    schemas,
    structuredData,
    canonical
}: SEOProps) => {
    const siteTitle = "Namandarshan - Your Gateway to Divine India";
    const defaultDescription = "Book verified online darshan, puja, and offerings at India's most sacred temples. Experience spiritual journeys with ease and trust.";
    const defaultKeywords = "temple darshan booking, online puja booking, india pilgrimage, namandarshan, chadhava, prasadam";

    const fullTitle = title ? `${title}` : siteTitle;
    const metaDescription = description || defaultDescription;
    const metaKeywords = Array.isArray(keywords) ? keywords.join(', ') : (keywords || defaultKeywords);

    const location = useLocation();

    // Enforce strict self-canonicalization for Open Graph and Twitter tags
    // The initial-HTML <link rel="canonical"> comes from the SSR shell (ssr/shell.ts), served by
    // the Vercel edge middleware or, on Amplify, prerendered by scripts/prerender-ssg.mjs.
    // This tag (data-rh) replaces it after hydration with the same value.
    const getCanonicalUrl = (): string | null => {
        let path = location.pathname;
        if (!path) return 'https://namandarshan.com';

        // Clean leading/trailing dashes from path segments only (not within slug)
        path = path.split('/').map(segment => {
            return segment.replace(/^-+/, '').replace(/-+$/, '');
        }).join('/');

        // Omit for numeric ID legacy slugs (e.g. /temples/50)
        if (/\/\d+\/?$/.test(path)) {
            return null;
        }

        // Clean trailing slash for all paths except root '/'
        let cleanPath = path;
        if (cleanPath !== '/' && cleanPath.endsWith('/')) {
            cleanPath = cleanPath.slice(0, -1);
        }

        cleanPath = CANONICAL_ALIASES[cleanPath] ?? cleanPath;

        return `https://namandarshan.com${cleanPath === '' || cleanPath === '/' ? '' : cleanPath}`;
    };

    // Ignore the `url` prop and always enforce self-canonicalization unless `canonical` is explicitly provided
    let canonicalUrl = canonical || getCanonicalUrl();
    if (canonicalUrl) {
        if (!canonicalUrl.startsWith('http')) {
            canonicalUrl = `https://namandarshan.com${canonicalUrl.startsWith('/') ? '' : '/'}${canonicalUrl}`;
        }
        if (canonicalUrl === 'https://namandarshan.com/') {
            canonicalUrl = 'https://namandarshan.com';
        } else if (canonicalUrl.endsWith('/')) {
            canonicalUrl = canonicalUrl.slice(0, -1);
        }
    }

    return (
        <Helmet>
            {/* Standard Metadata */}
            <title>{fullTitle}</title>
            <meta name="description" content={metaDescription} />
            <meta name="keywords" content={metaKeywords} />

            {/* Performance Optimizations */}
            <link rel="preconnect" href="https://fonts.googleapis.com" />
            <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />

            <link
                rel="preload"
                as="style"
                href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;0,900;1,400&family=Poppins:wght@300;400;500;600;700&family=Tangerine:wght@700&display=swap"
            />
            {/* Helmet inserts this tag client-side (the SSR shell does not emit it), so it
                never blocks first paint. The previous media="print" + onLoad swap never
                fired through Helmet, which left the brand fonts permanently unapplied. */}
            <link
                rel="stylesheet"
                href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;0,900;1,400&family=Poppins:wght@300;400;500;600;700&family=Tangerine:wght@700&display=swap"
            />
            <noscript>
                {`
                    <link 
                        rel="stylesheet" 
                        href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,600;0,700;0,900;1,400&family=Poppins:wght@300;400;500;600;700&family=Tangerine:wght@700&display=swap" 
                    />
                `}
            </noscript>

            {/* Open Graph / Facebook */}
            <meta property="og:type" content="website" />
            <meta property="og:url" content={canonicalUrl || 'https://namandarshan.com'} />
            <meta property="og:title" content={fullTitle} />
            <meta property="og:description" content={metaDescription} />
            <meta property="og:image" content={image} />

            {/* Twitter */}
            <meta property="twitter:card" content="summary_large_image" />
            <meta property="twitter:url" content={canonicalUrl || 'https://namandarshan.com'} />
            <meta property="twitter:title" content={fullTitle} />
            <meta property="twitter:description" content={metaDescription} />
            <meta property="twitter:image" content={image} />

            {/* Canonical Tag for all environments */}
            {canonicalUrl && <link rel="canonical" href={canonicalUrl} />}

            {/* Server-side canonical is also handled by Vercel Edge Middleware */}

            {/* The Organization + WebSite identity ships once, from the site-wide graph
                in index.html (generated from src/seo/schema/siteIdentity.ts). It used to be
                repeated here with a different name, logo and no @id, which left every page
                declaring two conflicting organisations. */}

            {/* Structured data is no longer emitted here. Every route gets one page
                graph from <RoutePageSchema> in App, generated from the route's own
                content record. The `schemas` and `structuredData` props are kept so
                the ~22 pages still passing them keep compiling, but hand-authored
                schema is exactly the second, schema-only copy of a page that drifts
                from what the page shows — so it is no longer rendered.

                A route needing more than the URL-derived graph passes it through
                <RoutePageSchema page={...} /> instead. */}
        </Helmet>
    );
};

export default SEO;
