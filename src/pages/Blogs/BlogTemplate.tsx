import { useState, useEffect, useRef } from "react";
import { useParams, Link } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SEO from "@/components/SEO";
import RichTextRenderer from "@/components/common/RichTextRenderer";
import { stripHtmlToText } from "@/utils/stripHtml";
import { getApiUrl } from "@/utils/api";
import { usePageSchema } from "@/seo/schema/PageSchemaContext";
import { 
    Clock, 
    User, 
    Calendar, 
    Tag, 
    Facebook, 
    Twitter, 
    Link as LinkIcon,
    ChevronRight,
    Check,
    Bookmark,
    Heart,
    MessageCircle,
    Instagram,
    Linkedin,
    Share2,
    Home,
    Compass,
    Sparkles,
    MapPin
} from "lucide-react";
import { Button } from "@/components/ui/button";

interface BlogData {
    _id: string;
    title: string;
    slug: string;
    author: string;
    publishDate: string;
    readTime: string;
    category: string;
    tags: string[];
    featuredImage: string;
    excerpt: string;
    content: string;
    faqs?: { question: string; answer: string; }[];
    relatedBlogs?: { _id: string; title: string; slug: string; featuredImage: string; publishDate: string; }[];
    seoTitle?: string;
    seoDescription?: string;
    seoKeywords?: string[];
    structuredData?: any;
    dateModified?: string;
    authorUrl?: string;
    reviewer?: string;
    reviewerUrl?: string;
    citations?: string[];
}

const BlogTemplate = () => {
    const { slug } = useParams();
    const cleanSlug = (slug || "")
        .replace(/^https?:\/\/[^/]+/i, "")
        .replace(/^\/?blogs?\//i, "")
        .replace(/^\/+|\/+$/g, "");

    const [blog, setBlog] = useState<BlogData | null>(() => {
        if (typeof window !== 'undefined' && (window as any).__INITIAL_BLOG_DATA__) {
            const initialSlug = (window as any).__INITIAL_BLOG_DATA__.slug;
            if (initialSlug === cleanSlug || initialSlug === slug) {
                return (window as any).__INITIAL_BLOG_DATA__;
            }
        }
        return null;
    });
    const [loading, setLoading] = useState(() => !blog);
    const [toc, setToc] = useState<{ id: string; text: string; }[]>(() => {
        if (typeof window !== 'undefined' && (window as any).__INITIAL_BLOG_DATA__) {
            const initialSlug = (window as any).__INITIAL_BLOG_DATA__.slug;
            if (initialSlug === cleanSlug || initialSlug === slug) {
                const initialContent = (window as any).__INITIAL_BLOG_DATA__.content || '';
                const div = document.createElement('div');
                div.innerHTML = initialContent;
                const headings = div.querySelectorAll('h2');
                return Array.from(headings).map((h, index) => {
                    const id = `heading-${index}`;
                    return { id, text: h.innerText };
                });
            }
        }
        return [];
    });
    const [recentBlogs, setRecentBlogs] = useState<BlogData[]>([]);
    const [copied, setCopied] = useState(false);

    // Feeds the shared route graph with the article this page actually shows.
    // Never invent an author, reviewer, date, rating or citation solely to populate structured data.
    const authorSlug = blog?.author
        ? blog.author.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
        : undefined;
    const reviewerSlug = blog?.reviewer
        ? blog.reviewer.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '')
        : undefined;

    usePageSchema(
        blog
            ? {
                  pageType: "article" as const,
                  canonical: `https://namandarshan.com/blog/${cleanSlug}`,
                  title: blog.title,
                  description: blog.seoDescription || blog.excerpt || blog.title,
                  image: blog.featuredImage ? (blog.featuredImage.startsWith('http') ? blog.featuredImage : `https://namandarshan.com${blog.featuredImage}`) : undefined,
                  datePublished: blog.publishDate || undefined,
                  dateModified: blog.dateModified || undefined,
                  author: blog.author
                      ? {
                            type: "Person",
                            name: blog.author,
                            url: blog.authorUrl || (authorSlug ? `https://namandarshan.com/authors/${authorSlug}` : undefined),
                        }
                      : undefined,
                  reviewer: blog.reviewer
                      ? {
                            name: blog.reviewer,
                            url: blog.reviewerUrl || (reviewerSlug ? `https://namandarshan.com/reviewers/${reviewerSlug}` : undefined),
                        }
                      : undefined,
                  citations: blog.citations?.length ? blog.citations : undefined,
                  breadcrumbs: [
                      { name: "Home", url: "https://namandarshan.com/" },
                      { name: "Blog", url: "https://namandarshan.com/blog" },
                      { name: blog.title, url: `https://namandarshan.com/blog/${cleanSlug}` },
                  ],
                  faqsVisible: Boolean(blog.faqs?.length),
                  faqs: blog.faqs || [],
                  // Admin CMS JSON-LD; when valid it replaces the generated graph.
                  manualSchema: blog.structuredData ?? null,
              }
            : null
    );

    useEffect(() => {
        if (!cleanSlug) return;
        
        // If blog was already initialized from SSR, only fetch if slug changed
        if (!blog || blog.slug !== cleanSlug) {
            setLoading(true);
            
            // Fetch current blog
            fetch(getApiUrl(`/api/blogs/${cleanSlug}`))
                .then(res => res.json())
                .then(data => {
                    if (data.success) {
                        setBlog(data.data);
                        // Extract headings for TOC
                        const div = document.createElement('div');
                        div.innerHTML = data.data.content;
                        const headings = div.querySelectorAll('h2');
                        const tocItems = Array.from(headings).map((h, index) => {
                            const id = `heading-${index}`;
                            h.id = id; 
                            return { id, text: h.innerText };
                        });
                        setToc(tocItems);
                    }
                    setLoading(false);
                })
                .catch(err => {
                    console.error("Failed to fetch blog:", err);
                    setLoading(false);
                });
        }

        // Fetch recent blogs for sidebar
        fetch(getApiUrl('/api/blogs?limit=3'))
            .then(res => res.json())
            .then(data => {
                if (data.success) {
                    setRecentBlogs(data.data);
                }
            })
            .catch(err => console.error("Failed to fetch recent blogs:", err));
            
    }, [cleanSlug]);

    const copyToClipboard = () => {
        navigator.clipboard.writeText(window.location.href);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const shareBlog = (platform: string) => {
        const url = window.location.href;
        const title = blog?.title || "Namandarshan Blog";
        
        switch (platform) {
            case 'whatsapp':
                window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(title + " - " + url)}`, '_blank');
                break;
            case 'facebook':
                window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`, '_blank');
                break;
            case 'linkedin':
                window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`, '_blank');
                break;
            case 'twitter':
                window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`, '_blank');
                break;
            case 'instagram':
                window.open(`https://www.instagram.com/`, '_blank');
                break;
        }
    };

    if (loading) return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-stone-50">
            <div className="w-16 h-16 border-4 border-orange-200 border-t-orange-600 rounded-full animate-spin"></div>
            <p className="mt-4 text-stone-600 font-medium">Loading story...</p>
        </div>
    );
    
    if (!blog) return (
        <div className="min-h-screen flex flex-col items-center justify-center bg-stone-50">
            <h1 className="text-2xl font-bold text-stone-800 mb-4">Blog Not Found</h1>
            <Link to="/blogs">
                <Button>Back to Blogs</Button>
            </Link>
        </div>
    );

    // Related Promo Card configuration
    const getRelatedPromoCard = () => {
        const titleLower = (blog?.title || "").toLowerCase();
        const slugLower = (blog?.slug || "").toLowerCase();
        const categoryLower = (blog?.category || "").toLowerCase();

        // 1. Kanwar Yatra
        if (titleLower.includes("kanwar") || slugLower.includes("kanwar") || titleLower.includes("kawad")) {
            return {
                title: "Kanwar Yatra 2026",
                subtitle: "Special Pilgrimage Guide",
                description: "Get routes, dates, stay accommodations, and puja samagri details for your sacred Kanwar Yatra.",
                btnText: "Explore Kanwar Yatra",
                link: "/kanwar-yatra",
                gradient: "from-orange-500 via-red-500 to-yellow-600",
                icon: "compass"
            };
        }
        
        // 2. Astrology / Kundli
        if (titleLower.includes("astrology") || slugLower.includes("astrology") || 
            titleLower.includes("sign") || slugLower.includes("sign") || 
            titleLower.includes("gochar") || slugLower.includes("gochar") || 
            titleLower.includes("kundli") || slugLower.includes("kundali") ||
            categoryLower.includes("astrology") || categoryLower.includes("astro")) {
            return {
                title: "Personalized AI Kundli",
                subtitle: "Vedic Astrology Insights",
                description: "Get detailed insights into your life, career, and relationships with our advanced AI Kundli generator.",
                btnText: "Generate Free Kundli",
                link: "/ai-kundli",
                gradient: "from-indigo-600 via-purple-700 to-pink-700",
                icon: "sparkles"
            };
        }

        // 3. Pujas / Rituals
        if (titleLower.includes("puja") || slugLower.includes("puja") || 
            titleLower.includes("pooja") || slugLower.includes("pooja") || 
            titleLower.includes("vastu") || slugLower.includes("vastu") ||
            categoryLower.includes("puja") || categoryLower.includes("pooja")) {
            return {
                title: "Book Divine Pujas",
                subtitle: "Online Puja Seva",
                description: "Participate in authentic Vedic rituals and pujas performed by experienced Pandits at sacred temples.",
                btnText: "Book a Puja Now",
                link: "/puja",
                gradient: "from-amber-500 to-orange-700",
                icon: "heart"
            };
        }

        // 4. Temples / Darshan (Default Yatra / Darshan promo)
        return {
            title: "Temple Darshan",
            subtitle: "Hassle-free Pilgrimages",
            description: "Experience divine darshan at India's top temples with 100% confirmation, stays, and guided support.",
            btnText: "Explore Darshan Packages",
            link: "/darshan",
            gradient: "from-orange-600 via-amber-600 to-red-600",
            icon: "mapPin"
        };
    };

    const promo = getRelatedPromoCard();

    const renderPromoIcon = (iconName: string) => {
        const iconClasses = "w-16 h-16 text-white/10 absolute right-4 bottom-4 transform group-hover:scale-110 group-hover:rotate-6 transition-all duration-500";
        switch (iconName) {
            case 'compass':
                return <Compass className={iconClasses} />;
            case 'sparkles':
                return <Sparkles className={iconClasses} />;
            case 'heart':
                return <Heart className={iconClasses} />;
            case 'mapPin':
            default:
                return <MapPin className={iconClasses} />;
        }
    };

    // Inject IDs into content for scrolling
    let processedContent = blog.content;
    toc.forEach((item, index) => {
        processedContent = processedContent.replace(`<h2>${item.text}</h2>`, `<h2 id="${item.id}" class="scroll-mt-32">${item.text}</h2>`);
    });

    return (
        <div className="min-h-screen flex flex-col bg-[#F8F9FA] text-[#1D1D1F]">
            <SEO
                title={
                    blog.seoTitle && blog.seoTitle.trim().toLowerCase() !== (blog.title || '').trim().toLowerCase()
                        ? blog.seoTitle
                        : `${blog.title} | Namandarshan`
                }
                description={blog.seoDescription || (blog.excerpt ? stripHtmlToText(blog.excerpt) : undefined)}
                keywords={blog.seoKeywords || [blog.category, ...blog.tags]}
                image={blog.featuredImage}
            />
            <Header />

            <main className="flex-grow mt-44 md:mt-52 mb-20">
                <div className="container mx-auto px-4 max-w-7xl pt-10">
                    
                    {/* Top Row: Breadcrumbs & Share Bar */}
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                        {/* Breadcrumbs */}
                        <nav className="flex items-center gap-2 text-sm text-stone-600 font-medium">
                            <Link to="/" className="hover:text-orange-600 transition-colors flex items-center gap-1">
                                <Home className="w-4 h-4" /> Home
                            </Link>
                            <ChevronRight className="w-4 h-4 text-stone-400" />
                            <Link to="/blogs" className="hover:text-orange-600 transition-colors">Blog</Link>
                            <ChevronRight className="w-4 h-4 text-stone-400" />
                            <span className="text-orange-600 font-semibold truncate max-w-[200px] md:max-w-none">{blog.title}</span>
                        </nav>

                        {/* Share Bar (Orange Pill) */}
                        <div className="bg-orange-500 text-white rounded-full px-6 py-2 flex items-center gap-4 shadow-md shadow-orange-200">
                            <span className="font-bold text-sm uppercase tracking-wider">Share</span>
                            <div className="flex items-center gap-3">
                                <button 
                                    className="w-8 h-8 bg-white rounded-full flex items-center justify-center text-[#25D366] hover:scale-110 transition-transform"
                                    onClick={() => shareBlog('whatsapp')}
                                >
                                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                                        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.67-1.612-.916-2.207-.242-.579-.487-.5-.67-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.981.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.414 0 .018 5.393 0 12.03a11.77 11.77 0 001.59 5.92L0 24l6.135-1.61a11.75 11.75 0 005.915 1.595h.005c6.635 0 12.03-5.392 12.035-12.031a11.742 11.742 0 00-3.483-8.508z"/>
                                    </svg>
                                </button>
                                <button 
                                    className="w-8 h-8 bg-white rounded-full flex items-center justify-center text-[#1877F2] hover:scale-110 transition-transform"
                                    onClick={() => shareBlog('facebook')}
                                >
                                    <Facebook className="w-4 h-4" fill="currentColor" />
                                </button>
                                <button 
                                    className="w-8 h-8 bg-white rounded-full flex items-center justify-center text-[#0A66C2] hover:scale-110 transition-transform"
                                    onClick={() => shareBlog('linkedin')}
                                >
                                    <Linkedin className="w-4 h-4" fill="currentColor" />
                                </button>
                                <button 
                                    className="w-8 h-8 bg-white rounded-full flex items-center justify-center text-[#E4405F] hover:scale-110 transition-transform"
                                    onClick={() => shareBlog('instagram')}
                                >
                                    <Instagram className="w-4 h-4" />
                                </button>
                                <button 
                                    className="w-8 h-8 bg-white rounded-full flex items-center justify-center text-black hover:scale-110 transition-transform"
                                    onClick={() => shareBlog('twitter')}
                                >
                                    <span className="font-bold text-sm">X</span>
                                </button>
                                <button 
                                    className="w-8 h-8 bg-white rounded-full flex items-center justify-center text-stone-600 hover:scale-110 transition-transform" 
                                    onClick={copyToClipboard}
                                >
                                    {copied ? <Check className="w-4 h-4 text-green-500" /> : <LinkIcon className="w-4 h-4" />}
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* 3 Column Layout */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                        
                        {/* 1. Left Sidebar: Table of Contents */}
                        <div className="hidden lg:block lg:col-span-3 order-2 lg:order-1">
                            <div className="bg-white rounded-2xl p-6 shadow-sm border border-stone-100 sticky top-40 md:top-48 lg:top-52 self-start max-h-[calc(100vh-var(--header-height)-4rem)] overflow-y-auto">
                                <h3 className="font-display text-xl font-bold text-stone-800 mb-6 border-b pb-3">
                                    Table of Contents
                                </h3>
                                {toc.length > 0 ? (
                                    <ul className="space-y-4 text-sm">
                                        {toc.map((item, index) => (
                                            <li key={index} className="flex gap-2">
                                                <ChevronRight className="w-4 h-4 text-orange-500 flex-shrink-0 mt-0.5" />
                                                <a href={`#${item.id}`} className="text-stone-600 hover:text-orange-600 transition-colors font-medium leading-snug">
                                                    {item.text}
                                                </a>
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <p className="text-sm text-stone-500">No headings found.</p>
                                )}
                            </div>
                        </div>

                        {/* 2. Center Column: Main Content */}
                        <div className="lg:col-span-6 order-1 lg:order-2">
                            <div className="bg-white rounded-2xl p-6 md:p-8 shadow-sm border border-stone-100">
                                
                                {/* Meta Tags */}
                                <div className="flex flex-wrap gap-3 mb-6">
                                    <span className="bg-orange-50 text-orange-600 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                                        <Calendar className="w-3.5 h-3.5" /> Updated 2026
                                    </span>
                                    <span className="bg-stone-50 text-stone-600 px-3 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                                        📍 India
                                    </span>
                                </div>

                                {/* Title */}
                                <h1 className="font-display text-3xl md:text-4xl font-bold text-[#1D1D1F] mb-4 leading-tight">
                                    {blog.title}
                                </h1>
                                <p className="text-stone-500 text-sm mb-6 flex items-center gap-2">
                                    By <span className="font-semibold text-stone-700">{blog.author}</span> 
                                    <span className="w-1 h-1 bg-stone-400 rounded-full"></span>
                                    <span>{blog.readTime} read</span>
                                </p>

                                {/* Featured Image */}
                                <div className="rounded-xl overflow-hidden mb-8">
                                    <img 
                                        src={blog.featuredImage} 
                                        alt={blog.title} 
                                        className="w-full h-auto object-cover"
                                    />
                                </div>

                                {/* Content */}
                                <div className="blog-content mb-12">
                                    <style>{`
                                        .blog-content h2 {
                                            font-size: 1.75rem;
                                            font-weight: 700;
                                            color: #1D1D1F;
                                            margin-top: 2.5rem;
                                            margin-bottom: 1rem;
                                            font-family: inherit;
                                        }
                                        .blog-content h3 {
                                            font-size: 1.25rem;
                                            font-weight: 700;
                                            color: #2D2D2F;
                                            margin-top: 1.5rem;
                                            margin-bottom: 0.75rem;
                                        }
                                        .blog-content p {
                                            font-size: 1rem;
                                            line-height: 1.8;
                                            color: #4A4A4F;
                                            margin-bottom: 1.5rem;
                                        }
                                        .blog-content ul {
                                            list-style-type: disc;
                                            padding-left: 1.5rem;
                                            margin-bottom: 1.5rem;
                                            color: #4A4A4F;
                                        }
                                        .blog-content ol {
                                            list-style-type: decimal;
                                            padding-left: 1.5rem;
                                            margin-bottom: 1.5rem;
                                            color: #4A4A4F;
                                        }
                                        .blog-content li {
                                            margin-bottom: 0.5rem;
                                        }
                                        .blog-content img {
                                            border-radius: 1rem;
                                            margin: 2rem auto;
                                            width: 100%;
                                            max-width: 100%;
                                            height: auto;
                                            box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1);
                                        }
                                        .blog-content .blog-table-wrapper {
                                            width: 100%;
                                            overflow-x: auto;
                                            margin-bottom: 1.5rem;
                                            -webkit-overflow-scrolling: touch;
                                        }
                                        .blog-content table {
                                            width: 100%;
                                            border-collapse: collapse;
                                            margin-bottom: 1.5rem;
                                            display: table;
                                        }
                                        .blog-content th, .blog-content td {
                                            border: 1px solid #e5e7eb;
                                            padding: 0.75rem 1rem;
                                            text-align: left;
                                            min-width: 120px;
                                        }
                                        .blog-content th {
                                            background-color: #f8fafc;
                                            font-weight: 600;
                                            color: #1e293b;
                                        }
                                        .blog-content tr:nth-child(even) td {
                                            background-color: #fafafa;
                                        }
                                    `}</style>
                                    <RichTextRenderer 
                                        content={processedContent}
                                        className="prose max-w-none"
                                    />
                                </div>

                                {/* FAQs Section */}
                                {blog.faqs && blog.faqs.length > 0 && (
                                    <div className="mt-12 border-t pt-8">
                                        <h2 className="text-2xl font-bold text-[#1D1D1F] mb-6">Frequently Asked Questions</h2>
                                        <div className="space-y-6">
                                            {blog.faqs.map((faq, index) => (
                                                <div key={index} className="bg-stone-50 p-6 rounded-xl border border-stone-100">
                                                    <h3 className="font-bold text-lg text-[#1D1D1F] mb-2">{faq.question}</h3>
                                                    <RichTextRenderer content={faq.answer} className="text-[#4A4A4F] text-sm leading-relaxed" />
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* 3. Right Sidebar: Recent Posts & Related Promo */}
                        <div className="lg:col-span-3 order-3">
                            <div className="sticky top-40 md:top-48 lg:top-52 self-start space-y-6">
                                {/* Recent Posts Card */}
                                <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-stone-100">
                                    {/* Header */}
                                    <div className="bg-orange-500 text-white p-4">
                                        <h3 className="font-display text-lg font-bold">Recent Posts</h3>
                                    </div>
                                    
                                    {/* List */}
                                    <div className="p-4">
                                        {recentBlogs.length > 0 ? (
                                            <ul className="space-y-4">
                                                {recentBlogs.map((rBlog, index) => (
                                                    <li key={index} className="border-b last:border-none pb-4 last:pb-0">
                                                        <Link to={`/blog/${rBlog.slug}`} className="group">
                                                            <h4 className="text-sm font-semibold text-stone-800 group-hover:text-orange-600 transition-colors line-clamp-2 leading-snug">
                                                                {rBlog.title}
                                                            </h4>
                                                            <p className="text-xs text-stone-400 mt-1">
                                                                {new Date(rBlog.publishDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}
                                                            </p>
                                                        </Link>
                                                    </li>
                                                ))}
                                            </ul>
                                        ) : (
                                            <p className="text-sm text-stone-500">No recent posts.</p>
                                        )}
                                    </div>
                                </div>

                                {/* Dynamic Related Promo Card */}
                                {promo && (
                                    <Link to={promo.link} className="block group">
                                        <div className={`relative overflow-hidden rounded-2xl p-6 text-white bg-gradient-to-br ${promo.gradient} shadow-md hover:shadow-xl hover:-translate-y-0.5 transition-all duration-300 border border-white/10 flex flex-col justify-between min-h-[220px]`}>
                                            {/* Decorative Background Glow */}
                                            <div className="absolute -top-10 -left-10 w-24 h-24 bg-white/5 rounded-full blur-xl pointer-events-none" />
                                            <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-black/10 rounded-full blur-lg pointer-events-none" />
                                            
                                            {renderPromoIcon(promo.icon)}

                                            <div>
                                                <span className="inline-block bg-white/20 backdrop-blur-sm text-white text-[10px] font-extrabold uppercase px-2.5 py-1 rounded-full mb-3 tracking-wider">
                                                    {promo.subtitle}
                                                </span>
                                                <h4 className="font-display text-lg font-bold leading-tight mb-2 group-hover:text-amber-100 transition-colors">
                                                    {promo.title}
                                                </h4>
                                                <p className="text-white/80 text-xs leading-relaxed font-medium mb-6 max-w-[85%]">
                                                    {promo.description}
                                                </p>
                                            </div>

                                            <div className="flex items-center gap-1.5 text-xs font-bold bg-white text-stone-900 px-4 py-2.5 rounded-full self-start shadow-md hover:bg-stone-50 transition-colors mt-auto">
                                                <span>{promo.btnText}</span>
                                                <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                                            </div>
                                        </div>
                                    </Link>
                                )}
                            </div>
                        </div>

                    </div>
                </div>
            </main>

            <Footer />
        </div>
    );
};

export default BlogTemplate;
