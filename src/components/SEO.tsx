import { Helmet } from 'react-helmet-async';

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

    // Enforce strict self-canonicalization for Open Graph and Twitter tags
    // The actual <link rel="canonical"> is now injected via Vercel Edge Middleware
    const getCanonicalUrl = (): string | null => {
        let path = typeof window !== 'undefined' ? window.location.pathname : '';
        if (!path) return 'https://namandarshan.com/';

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

        return `https://namandarshan.com${cleanPath === '' ? '/' : cleanPath}`;
    };

    // Ignore the `url` prop and always enforce self-canonicalization unless `canonical` is explicitly provided
    let canonicalUrl = canonical || getCanonicalUrl();
    if (canonicalUrl) {
        if (!canonicalUrl.startsWith('http')) {
            canonicalUrl = `https://namandarshan.com${canonicalUrl.startsWith('/') ? '' : '/'}${canonicalUrl}`;
        }
        if (canonicalUrl !== 'https://namandarshan.com/' && canonicalUrl.endsWith('/')) {
            canonicalUrl = canonicalUrl.slice(0, -1);
        }
    }

    const renderStructuredData = (data: any) => {
        if (!data) return null;

        if (typeof data === 'object') {
            try {
                return (
                    <script type="application/ld+json">
                        {JSON.stringify(data)}
                    </script>
                );
            } catch (e) {
                console.error("Failed to stringify structured data object", e);
                return null;
            }
        }

        if (typeof data === 'string' && data.trim()) {
            if (data.includes('<script')) {
                const regex = /<script\b[^>]*>([\s\S]*?)<\/script>/gi;
                const matches = [];
                let match;
                while ((match = regex.exec(data)) !== null) {
                    if (match[1] && match[1].trim()) {
                        matches.push(match[1].trim());
                    }
                }

                if (matches.length > 0) {
                    return matches.map((content, idx) => (
                        <script key={idx} type="application/ld+json">
                            {content}
                        </script>
                    ));
                }
            }

            return (
                <script type="application/ld+json">
                    {data.trim()}
                </script>
            );
        }

        return null;
    };

    return (
        <Helmet>
            {/* Standard Metadata */}
            <title>{fullTitle}</title>
            <meta name="description" content={metaDescription} />
            <meta name="keywords" content={metaKeywords} />
            {canonicalUrl && <link rel="canonical" href={canonicalUrl} />}

            {/* Performance Optimizations */}
            <link rel="preconnect" href="https://fonts.googleapis.com" />
            <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />

            <link
                rel="preload"
                as="style"
                href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Poppins:wght@300;400;500;600;700&family=Tangerine:wght@400;700&display=swap"
            />
            <link
                rel="stylesheet"
                href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Poppins:wght@300;400;500;600;700&family=Tangerine:wght@400;700&display=swap"
                media="print"
                onLoad={(e: any) => {
                    if (e.target.media !== 'all') e.target.media = 'all';
                }}
            />
            <noscript>
                {`
                    <link 
                        rel="stylesheet" 
                        href="https://fonts.googleapis.com/css2?family=Playfair+Display:ital,wght@0,400;0,500;0,600;0,700;1,400&family=Poppins:wght@300;400;500;600;700&family=Tangerine:wght@400;700&display=swap" 
                    />
                `}
            </noscript>

            {/* Open Graph / Facebook */}
            <meta property="og:type" content="website" />
            <meta property="og:url" content={canonicalUrl || 'https://namandarshan.com/'} />
            <meta property="og:title" content={fullTitle} />
            <meta property="og:description" content={metaDescription} />
            <meta property="og:image" content={image} />

            {/* Twitter */}
            <meta property="twitter:card" content="summary_large_image" />
            <meta property="twitter:url" content={canonicalUrl || 'https://namandarshan.com/'} />
            <meta property="twitter:title" content={fullTitle} />
            <meta property="twitter:description" content={metaDescription} />
            <meta property="twitter:image" content={image} />

            {/* Canonical Tag for SEO Tools */}
            {canonicalUrl && <link rel="canonical" href={canonicalUrl} />}

            {/* Server-side canonical is also handled by Vercel Edge Middleware */}

            {/* Global Organization Schema */}
            <script type="application/ld+json">
                {JSON.stringify({
                    "@context": "https://schema.org",
                    "@type": "Organization",
                    "name": "Namandarshan",
                    "url": canonicalUrl || "https://namandarshan.com/",
                    "logo": "https://namandarshan.com/logo.png",
                    "parentOrganization": {
                        "@type": "Organization",
                        "name": "Traininglobe Consultancy Private Limited",
                        "url": "https://namandarshan.com/"
                    }
                })}
            </script>

            {/* JSON-LD Schemas */}
            {schemas && schemas.map((schema, index) => (
                <script key={index} type="application/ld+json">
                    {JSON.stringify(schema)}
                </script>
            ))}

            {renderStructuredData(structuredData)}
        </Helmet>
    );
};

export default SEO;
