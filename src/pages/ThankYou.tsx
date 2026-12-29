import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate, Link, useParams, useSearchParams } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Helmet } from "react-helmet-async";
import SEO from "@/components/SEO";
import namanLogo from "@/assets/naman.webp";
import { Button } from "@/components/ui/button";
import { CheckCircle2, MessageSquare, ArrowLeft, Flame, ShoppingBag, MapPin, Check } from "lucide-react";
import { getApiUrl } from "@/utils/api";
import { useUserActivity } from "@/hooks/useUserActivity";
import { getStoredUtmQueryParams, UTM_KEYS, type UtmQueryParams } from "@/utils/utm";

const validCategories = ['darshan', 'puja', 'prasadam', 'yatra', 'temples', 'astro-naman'];

const ThankYou = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { category, slug } = useParams();
    const [searchParams, setSearchParams] = useSearchParams();
    const { whatsappLink, returnUrl, serviceName, utm: stateUtm } = (location.state || {}) as {
        whatsappLink?: string;
        returnUrl?: string;
        serviceName?: string;
        utm?: UtmQueryParams;
    };
    const conversionFiredRef = useRef(false);

    const [contextEntity, setContextEntity] = useState<any>(null);
    const [relatedTemples, setRelatedTemples] = useState<any[]>([]);
    const [relatedPujas, setRelatedPujas] = useState<any[]>([]);
    const [relatedDarshans, setRelatedDarshans] = useState<any[]>([]);
    const [relatedPrasadams, setRelatedPrasadams] = useState<any[]>([]);
    const { logActivity } = useUserActivity();

    // Ensure UTM query parameters from location.state or localStorage appear in the Thank-You URL
    // without modifying the route pathname (so canonical stays strictly self-referencing without query params).
    useEffect(() => {
        const fallbackUtm = getStoredUtmQueryParams(location.search);
        const mergedUtm: UtmQueryParams = { ...fallbackUtm, ...(stateUtm || {}) };
        const nextParams = new URLSearchParams(searchParams);
        let changed = false;

        for (const key of UTM_KEYS) {
            const val = searchParams.get(key) || mergedUtm[key];
            if (val && !nextParams.get(key)) {
                nextParams.set(key, val);
                changed = true;
            }
        }

        if (changed) {
            setSearchParams(nextParams, { replace: true });
        }
    }, [location.search, searchParams, setSearchParams, stateUtm]);

    useEffect(() => {
        // Trigger Google Ads config / conversion tag and push UTM attribution once per thank-you visit
        if (typeof window !== "undefined" && !conversionFiredRef.current) {
            conversionFiredRef.current = true;
            const win = window as any;
            win.dataLayer = win.dataLayer || [];
            if (!win.gtag) {
                win.gtag = function () {
                    win.dataLayer.push(arguments);
                };
            }

            const resolvedUtm = {
                ...getStoredUtmQueryParams(location.search),
                ...(stateUtm || {}),
            };

            win.gtag('js', new Date());
            const clickIdentifiers: Record<string, string> = {};
            if (resolvedUtm.gclid) clickIdentifiers.gclid = resolvedUtm.gclid;
            if (resolvedUtm.gbraid) clickIdentifiers.gbraid = resolvedUtm.gbraid;
            if (resolvedUtm.wbraid) clickIdentifiers.wbraid = resolvedUtm.wbraid;
            if (Object.keys(clickIdentifiers).length > 0) {
                win.gtag('set', clickIdentifiers);
            }
            win.gtag('config', 'AW-18547998765');

            const conversionLabel = import.meta.env.VITE_GOOGLE_ADS_CONVERSION_LABEL;
            if (conversionLabel) {
                win.gtag('event', 'conversion', {
                    send_to: `AW-18547998765/${conversionLabel}`,
                    ...resolvedUtm,
                });
            }

            win.dataLayer.push({
                event: 'thank_you_conversion',
                page_path: location.pathname,
                service_name: serviceName || slug || '',
                ...resolvedUtm,
            });
        }
    }, [location.pathname, location.search, serviceName, slug, stateUtm]);



    useEffect(() => {
        const fetchContextAndRelated = async () => {
            try {
                let searchTerm = "";

                // 1. Fetch context if dynamic
                if (category && slug && validCategories.includes(category)) {
                    try {
                        let endpoint = `/api/${category}/${slug}`;
                        if (category === 'temple' || category === 'temples') endpoint = `/api/temples/${slug}`;
                        else if (category === 'darshan' || category === 'darshans') endpoint = `/api/darshan/${slug}`;
                        else if (category === 'puja' || category === 'pujas') endpoint = `/api/pujas/${slug}`;
                        else if (category === 'prasadam' || category === 'prasadams') endpoint = `/api/prasadams/${slug}`;
                        else if (category === 'chadhava' || category === 'chadhavas') endpoint = `/api/chadhava/${slug}`;

                        const res = await fetch(getApiUrl(endpoint));
                        if (res.ok) {
                            const json = await res.json();
                            const entityData = json.data || json;
                            setContextEntity(entityData);
                            searchTerm = entityData?.templeName || entityData?.name || slug.split('-').join(' ');
                        }
                    } catch (e) {
                        console.error("Error fetching context entity:", e);
                    }
                }

                // 2. Fetch all domains
                const [templesRes, pujasRes, darshansRes, prasadamsRes] = await Promise.allSettled([
                    fetch(getApiUrl("/api/temples")).then(r => r.json()),
                    fetch(getApiUrl("/api/pujas")).then(r => r.json()),
                    fetch(getApiUrl("/api/darshan")).then(r => r.json()),
                    fetch(getApiUrl("/api/prasadams")).then(r => r.json())
                ]);

                // 3. Helper to filter or fallback
                const filterOrFallback = (res: any) => {
                    if (res.status === 'fulfilled' && res.value) {
                        const items = res.value.data || res.value;
                        if (Array.isArray(items)) {
                            const validItems = items.filter(i => i.slug !== slug);

                            if (searchTerm) {
                                const filtered = validItems.filter(i => 
                                    i.templeName?.toLowerCase().includes(searchTerm.toLowerCase()) || 
                                    i.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                    i.title?.toLowerCase().includes(searchTerm.toLowerCase())
                                );
                                if (filtered.length > 0) return filtered.slice(0, 4);
                            }
                            // Fallback to top 4
                            return validItems.slice(0, 4);
                        }
                    }
                    return [];
                };

                setRelatedTemples(filterOrFallback(templesRes));
                setRelatedPujas(filterOrFallback(pujasRes));
                setRelatedDarshans(filterOrFallback(darshansRes));
                setRelatedPrasadams(filterOrFallback(prasadamsRes));

            } catch (error) {
                console.error("Failed to fetch related data:", error);
            }
        };

        fetchContextAndRelated();
    }, [category, slug]);

    const handleRedirect = () => {
        if (whatsappLink) {
            window.open(whatsappLink, "_blank");
        }
    };

    const hasAnyRecommendations = relatedTemples.length > 0 || relatedPujas.length > 0 || relatedDarshans.length > 0 || relatedPrasadams.length > 0;

    return (
        <div className="min-h-svh flex flex-col bg-gradient-to-br from-amber-100/60 via-orange-50 to-rose-100/60 relative overflow-hidden">
            {/* Soft background radial glowing orbs for aesthetics */}
            <div className="absolute top-[-10%] left-[-10%] w-[40rem] h-[40rem] bg-orange-400/20 rounded-full blur-3xl pointer-events-none mix-blend-multiply" />
            <div className="absolute bottom-[-10%] right-[-10%] w-[40rem] h-[40rem] bg-rose-400/20 rounded-full blur-3xl pointer-events-none mix-blend-multiply" />
            
            <SEO
                title="Booking Successful | Naman Darshan"
                description="Thank you for your submission. We will process your request shortly."
            />
            <Helmet>
                {/* Google tag (gtag.js) */}
                <script async src="https://www.googletagmanager.com/gtag/js?id=AW-18547998765" />
            </Helmet>

            {/* Minimal Header */}
            <header className="bg-white/80 backdrop-blur-md border-b border-orange-100/50 py-3 md:py-5 flex-shrink-0 sticky top-0 z-50">
                <div className="container mx-auto px-4 flex justify-between items-center">
                    <Link to="/" className="flex items-center gap-2">
                        <img src={namanLogo} alt="Naman" className="h-10 md:h-16 w-auto object-contain drop-shadow-sm hover:scale-105 transition-transform" />
                    </Link>
                    <div className="flex items-center gap-3">
                        <span className="text-stone-400 text-[10px] md:text-xs">Spiritual Excellence</span>
                    </div>
                </div>
            </header>

            <main className="flex-grow flex flex-col items-center justify-start p-3 md:p-6 pb-20">
                <div className="w-full max-w-5xl mx-auto flex flex-col lg:flex-row gap-6 my-4">
                    <div className="flex-1 bg-gradient-to-br from-orange-500 via-orange-600 to-amber-600 text-white rounded-[1.5rem] md:rounded-[2rem] shadow-2xl overflow-hidden relative flex flex-col">
                    {/* Background decoration inside card */}
                    <div className="absolute top-0 right-0 w-32 h-32 md:w-64 md:h-64 bg-white/10 rounded-full -mr-16 -mt-16 md:-mr-32 md:-mt-32 pointer-events-none blur-xl" />
                    <div className="absolute bottom-0 left-0 w-24 h-24 md:w-48 md:h-48 bg-amber-400/20 rounded-full -ml-12 -mb-12 md:-ml-24 md:-mb-24 pointer-events-none blur-lg" />

                    <div className="relative z-10 p-6 md:p-12 text-center flex flex-col flex-1 justify-center">
                        <div className="flex-shrink-0 mb-8">
                            <div className="w-16 h-16 md:w-24 md:h-24 bg-white/20 backdrop-blur-md rounded-full flex items-center justify-center mx-auto mb-6 animate-in zoom-in duration-500 shadow-inner ring-1 ring-white/30">
                                <CheckCircle2 className="w-8 h-8 md:w-12 md:h-12 text-white drop-shadow-md animate-bounce" />
                            </div>

                            <h1 className="font-display text-3xl md:text-5xl font-bold text-white mb-4 drop-shadow-sm">
                                Booking Successful! 🙏
                            </h1>
                            <p className="text-base md:text-lg text-orange-50 leading-relaxed max-w-lg mx-auto font-medium">
                                Your request {serviceName ? `for ${serviceName}` : ""} has been received with devotion. Our team will contact you shortly to confirm the details.
                            </p>
                        </div>

                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            {whatsappLink && (
                                <Button
                                    onClick={handleRedirect}
                                    className="bg-white hover:bg-stone-50 text-orange-600 font-bold h-12 md:h-14 px-6 md:px-8 rounded-xl shadow-lg transition-all hover:scale-105 flex items-center justify-center gap-2 text-sm md:text-base border-none"
                                >
                                    <MessageSquare className="w-5 h-5 text-[#25D366]" />
                                    Chat on WhatsApp
                                </Button>
                            )}
                            <Button
                                variant="outline"
                                onClick={() => navigate("/")}
                                className="bg-white/10 border-white/30 text-white hover:bg-white/20 hover:text-white font-bold h-12 md:h-14 px-6 md:px-8 rounded-xl flex items-center justify-center gap-2 text-sm md:text-base backdrop-blur-sm transition-colors"
                            >
                                <ArrowLeft className="w-5 h-5" />
                                Return to Home Page
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Sidebar Prasadam Upsell */}
                {relatedPrasadams.length > 0 && (
                    <div className="w-full lg:w-96 flex flex-col gap-4 animate-in fade-in slide-in-from-right-4 duration-700">
                        <div className="bg-gradient-to-br from-orange-50 to-orange-100/50 border border-orange-200 shadow-lg p-5 md:p-6 rounded-[2rem] flex flex-col gap-5 h-full">
                            <div className="flex items-center justify-between">
                                <h3 className="font-display text-xl font-bold text-orange-900 flex items-center gap-2">
                                    <ShoppingBag className="w-6 h-6 text-orange-500" />
                                    Add Sacred Prasadam
                                </h3>
                            </div>
                            <p className="text-sm text-orange-800/80 -mt-3">Complete your spiritual journey with divine offerings delivered to your home.</p>
                            
                            <div className="flex flex-col gap-4">
                                {relatedPrasadams.slice(0, 2).map(p => (
                                    <Link key={p.slug} to={`/prasadam/${p.slug}`} className="bg-white p-3 md:p-4 rounded-2xl border border-orange-100 shadow-sm flex items-center gap-4 group hover:shadow-md hover:border-orange-300 transition-all hover:-translate-y-1">
                                        <div className="w-20 h-20 md:w-24 md:h-24 rounded-xl bg-stone-100 overflow-hidden flex-shrink-0 relative">
                                            <img src={p.imageUrl || p.images?.[0] || p.image} alt={p.name || p.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                            <div className="absolute inset-0 ring-1 ring-inset ring-black/10 rounded-xl"></div>
                                        </div>
                                        <div className="flex-1 flex flex-col justify-center">
                                            <h4 className="text-sm md:text-base font-bold text-stone-800 line-clamp-2 leading-tight">{p.name || p.title}</h4>
                                            <div className="mt-3 inline-flex items-center justify-center bg-orange-100 text-orange-700 px-4 py-2 rounded-lg text-xs md:text-sm font-bold group-hover:bg-orange-500 group-hover:text-white transition-colors w-fit">
                                                Add to Cart +
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    </div>
                )}
                </div>

                {/* Recommendations Section */}
                {hasAnyRecommendations && (
                    <div className="w-full max-w-7xl mt-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
                        <div className="text-center mb-8">
                            <h2 className="text-xl md:text-2xl font-display font-bold text-stone-800">
                                Explore Divine Services
                            </h2>
                            {contextEntity && (
                                <p className="text-stone-500 text-sm mt-1">
                                    Curated services related to {contextEntity?.templeName || contextEntity?.name || slug?.replace(/-/g, ' ')}
                                </p>
                            )}
                        </div>

                        <div className="space-y-8">
                            {relatedTemples.length > 0 && (
                                <div className="space-y-4">
                                    <h3 className="text-lg md:text-xl font-bold text-stone-800 flex items-center gap-2">
                                        <MapPin className="w-5 h-5 text-orange-500" />
                                        Suggested Temples
                                    </h3>
                                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                                        {relatedTemples.map(t => (
                                            <Link key={t.slug} to={`/temples/${t.slug}`} className="bg-white p-3 rounded-xl border border-stone-100 shadow-sm hover:shadow-md transition-shadow group">
                                                <div className="aspect-square rounded-lg bg-stone-100 mb-3 overflow-hidden">
                                                    <img src={t.imageUrl || t.images?.[0] || t.image} alt={t.name || t.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                                </div>
                                                <h4 className="text-sm font-bold text-stone-800 line-clamp-2">{t.name || t.title}</h4>
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {relatedPujas.length > 0 && (
                                <div className="space-y-4">
                                    <h3 className="text-lg md:text-xl font-bold text-stone-800 flex items-center gap-2">
                                        <Flame className="w-5 h-5 text-orange-500" />
                                        Divine Pujas
                                    </h3>
                                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                                        {relatedPujas.map(p => (
                                            <Link key={p.slug} to={`/puja/${p.slug}`} className="bg-white p-3 rounded-xl border border-stone-100 shadow-sm hover:shadow-md transition-shadow group">
                                                <div className="aspect-square rounded-lg bg-stone-100 mb-3 overflow-hidden">
                                                    <img src={p.imageUrl || p.images?.[0] || p.image} alt={p.name || p.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                                </div>
                                                <h4 className="text-sm font-bold text-stone-800 line-clamp-2">{p.name || p.title}</h4>
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {relatedDarshans.length > 0 && (
                                <div className="space-y-4">
                                    <h3 className="text-lg md:text-xl font-bold text-stone-800 flex items-center gap-2">
                                        <Check className="w-5 h-5 text-orange-500" />
                                        VIP Darshans
                                    </h3>
                                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                                        {relatedDarshans.map(d => (
                                            <Link key={d.slug} to={`/darshan/${d.slug}`} className="bg-white p-3 rounded-xl border border-stone-100 shadow-sm hover:shadow-md transition-shadow group">
                                                <div className="aspect-square rounded-lg bg-stone-100 mb-3 overflow-hidden">
                                                    <img src={d.imageUrl || d.images?.[0] || d.image} alt={d.name || d.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                                </div>
                                                <h4 className="text-sm font-bold text-stone-800 line-clamp-2">{d.name || d.title}</h4>
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {relatedPrasadams.length > 0 && (
                                <div className="space-y-4">
                                    <h3 className="text-lg md:text-xl font-bold text-stone-800 flex items-center gap-2">
                                        <ShoppingBag className="w-5 h-5 text-orange-500" />
                                        Sacred Prasadam
                                    </h3>
                                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                                        {relatedPrasadams.map(p => (
                                            <Link key={p.slug} to={`/prasadam/${p.slug}`} className="bg-white p-3 rounded-xl border border-stone-100 shadow-sm hover:shadow-md transition-shadow group">
                                                <div className="aspect-square rounded-lg bg-stone-100 mb-3 overflow-hidden">
                                                    <img src={p.imageUrl || p.images?.[0] || p.image} alt={p.name || p.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                                                </div>
                                                <h4 className="text-sm font-bold text-stone-800 line-clamp-2">{p.name || p.title}</h4>
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </main>

            <Footer />
        </div>
    );
};

export default ThankYou;
