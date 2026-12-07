import { useState, useEffect, useRef } from "react";

import { useParams, Link, useSearchParams, useLocation, useNavigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { getApiUrl } from "@/utils/api";
import { getInitialTempleData } from "@/utils/ssrData";
import { Button } from "@/components/ui/button";
import { MapPin, Clock, Calendar, ChevronRight, Star, HandHeart, Car, Landmark, BookOpen, Users, Heart, CheckCircle2, AlarmClock, Video, AlertTriangle } from "lucide-react";
import { testimonials } from "@/data/testimonialsData";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription,
    DialogFooter,
} from "@/components/ui/dialog";
import BookingModal from "@/components/booking/BookingModal";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SEO from "@/components/SEO";
import NotFound from "@/pages/NotFound";
import LinkifiedText from "@/components/common/LinkifiedText";
import { ShareGuide } from "@/components/common/ShareGuide";
import RichTextRenderer from "@/components/common/RichTextRenderer";
import { stripHtmlToText } from "@/utils/stripHtml";
import { liveChannels } from "@/data/liveDarshanData";
import { formatDarshanName, getBaseTempleName, getDarshanSeoDescription, getDarshanSeoTitle } from "@/utils/slugUtils";
import { usePageSchema } from "@/seo/schema/PageSchemaContext";

import InternationalTemple from "../InternationalTemple";

const containsHtml = (str: string): boolean => /<[a-z][\s\S]*>/i.test(str);

const renderDarshanFormattedText = (content: string | undefined | null, className?: string) => {
    if (!content) return null;
    const trimmed = content.trim();
    if (containsHtml(trimmed)) {
        return <RichTextRenderer content={trimmed} className={className} />;
    }
    return <LinkifiedText text={trimmed} className={className ? `whitespace-pre-line ${className}` : "whitespace-pre-line"} />;
};

const DarshanBookingPage = () => {
    const { slug: rawSlug } = useParams();
    const slug = rawSlug ? rawSlug.replace(/\/+$/, "") : "";
    const location = useLocation();
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();

    useEffect(() => {
        if (slug === "sri-potuluri-veera-brahmendra-swamy-vipdarshan") {
            navigate("/darshan/sri-potuluri-veera-brahmendra-swamy-matam-vipdarshan", { replace: true });
        } else if (slug === "padmanabha-swamy-temple-vipdarshan") {
            navigate("/darshan/padmanabhaswamy-temple-vipdarshan", { replace: true });
        } else if (slug === "sabarimala-temple-vipdarshan") {
            navigate("/darshan/sabarimala-sastha-temple-pathanamthitta-vipdarshan", { replace: true });
        } else if (slug === "jagannath-temple-darshan-vipdarshan") {
            navigate("/darshan/jagannath-puri-temple-darshan-vipdarshan", { replace: true });
        }
    }, [slug, navigate]);

    // Read the SSR/prerender payload during the *initial* render, not in an
    // effect. Reading it later means the first paint is a "Loading..." stub,
    // which neither matches the server markup (React #418) nor avoids the
    // flash of empty content before the data lands.
    const initialTemple = getInitialTempleData(slug);

    const [temple, setTemple] = useState<any>(initialTemple);

    // Feeds the shared route graph. Independent assistance, described as such.
    const baseName = getBaseTempleName(temple?.name) || formatDarshanName(temple?.name || '');
    usePageSchema(
        temple
            ? {
                  pageType: "darshanAssistance" as const,
                  canonical: `https://namandarshan.com/darshan/${slug}`,
                  title: `${baseName} Temple Visit and Darshan Assistance`,
                  description: `Independent assistance for planning a ${baseName} Temple visit. Naman Darshan is not the temple authority and does not guarantee priority entry.`,
                  breadcrumbs: [
                      { name: "Home", url: "https://namandarshan.com/" },
                      { name: "Darshan Assistance", url: "https://namandarshan.com/darshan" },
                      { name: baseName, url: `https://namandarshan.com/darshan/${slug}` },
                  ],
                  service: {
                      name: `${baseName} Temple Visit Assistance`,
                      serviceType: "Independent pilgrimage planning assistance",
                      description: `Independent help with visit planning and supported coordination. Naman Darshan does not operate the temple, control queues or guarantee entry or waiting time.`,
                      showOffer: false,
                  },
                  faqsVisible: Boolean(temple.faqs?.length),
                  faqs: temple.faqs || [],
              }
            : null
    );
    const [loading, setLoading] = useState(!initialTemple);
    const [isNotFound, setIsNotFound] = useState(false);
    const hasScrolledRef = useRef(false);
    const scrollTimerRef = useRef<any>(null);

    // URL Tracking Logic
    const formId = `booking-darshan-${slug}`;
    const [isBookingOpen, setIsBookingOpen] = useState(searchParams.get("form") === formId);
    const [darshanType, setDarshanType] = useState<"guided" | "full">("full");
    const isYatraTemple = slug === "dwarkadhish-darshan-vipdarshan" || slug === "somnath-jyotirlinga-darshan-vipdarshan";
    const hideGuidedDarshan = false;

    useEffect(() => {
        setIsBookingOpen(searchParams.get("form") === formId);
    }, [searchParams, formId]);

    const handleOpen = (selectedType: "guided" | "full") => {
    setDarshanType(selectedType);
    setSearchParams(prev => {
        const newParams = new URLSearchParams(prev);
        newParams.set("form", formId);
        return newParams;
    }, { replace: false });
};

    const handleClose = () => {
        setSearchParams(prev => {
            const newParams = new URLSearchParams(prev);
            newParams.delete("form");
            return newParams;
        }, { replace: true });
    };

    const [activeTab, setActiveTab] = useState(() => {
        return new URLSearchParams(window.location.search).get("tab") || "About";
    });

    const scrollToSection = (sectionId: string) => {
        setActiveTab(sectionId);
        const element = document.getElementById(sectionId);
        if (element) {
            const headerHeight = parseInt(getComputedStyle(document.documentElement).getPropertyValue('--header-height')) || 140;
            const yOffset = -(headerHeight + 56); // Dynamic header height + tab nav height
            const y = element.getBoundingClientRect().top + window.pageYOffset + yOffset;
            window.scrollTo({ top: y, behavior: 'smooth' });
        }
    };

    // Smoothly scroll active tab into view in the tab navigation bar
    useEffect(() => {
        const activeTabElement = document.querySelector(`[data-tab="${activeTab}"]`);
        if (activeTabElement) {
            activeTabElement.scrollIntoView({
                behavior: "smooth",
                block: "nearest",
                inline: "center"
            });
        }
    }, [activeTab]);

    // Scrollspy logic to update active tab based on scroll position
    useEffect(() => {
        if (loading || !temple) return;

        const sections = ["About", "Timings", "Types of Darshan", "Why Us", "What Naman Darshan Provides", "Reviews", "Info & FAQs"];
        const observerOptions = {
            root: null,
            rootMargin: "-200px 0px -40% 0px",
            threshold: 0,
        };

        const observerCallback = (entries: IntersectionObserverEntry[]) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    setActiveTab(entry.target.id);
                }
            });
        };

        const observer = new IntersectionObserver(observerCallback, observerOptions);

        const timeoutId = setTimeout(() => {
            sections.forEach((sectionId) => {
                const element = document.getElementById(sectionId);
                if (element) observer.observe(element);
            });
        }, 500);

        return () => {
            clearTimeout(timeoutId);
            observer.disconnect();
        };
    }, [loading, temple]);

    useEffect(() => {
        if (!slug || slug === "jagannath-temple-darshan-vipdarshan") return;

        // Already served by SSR/prerender for this exact slug — no fetch needed.
        const ssrData = getInitialTempleData(slug);
        if (ssrData) {
            setTemple(ssrData);
            setLoading(false);
            setIsNotFound(false);
            return;
        }

        // Client-side navigation to a different slug: show the loader again.
        setLoading(true);
        setIsNotFound(false);

        fetch(getApiUrl(`/api/darshan/${slug}`))
            .then(res => {
                if (!res.ok) {
                    setIsNotFound(true);
                }
                return res.json();
            })
            .then(data => {
                if (data.message || !data.name) {
                    console.error("Temple not found:", data);
                    setTemple(null);
                    setIsNotFound(true);
                    setLoading(false);
                    return;
                }
                setTemple(data);
                setLoading(false);
            })
            .catch(err => {
                console.error("Failed to fetch temple:", err);
                setIsNotFound(true);
                setLoading(false);
            });
    }, [slug]);

    useEffect(() => {
        if (loading || !temple || hasScrolledRef.current) return;
        const targetSection = searchParams.get("tab") || location.state?.scrollToSection || window.location.hash.replace('#', '');
        if (targetSection) {
            hasScrolledRef.current = true;
            scrollTimerRef.current = setTimeout(() => {
                scrollToSection(targetSection);
            }, 200);

            if (searchParams.has("tab")) {
                setSearchParams(prev => {
                    const newParams = new URLSearchParams(prev);
                    newParams.delete("tab");
                    return newParams;
                }, { replace: true });
            }
        }
    }, [loading, temple, searchParams, location.state, setSearchParams]);

    useEffect(() => {
        return () => {
            if (scrollTimerRef.current) {
                clearTimeout(scrollTimerRef.current);
            }
        };
    }, []);

    if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
    
    if (isNotFound) {
        return <NotFound />;
    }
    
    if (!temple) return null;

    // Check for International Temple
    const isInternational = temple.seoKeywords?.toLowerCase().includes("international") ||
        temple.category === "International"; // Check category if available in model

    if (isInternational) {
        return <InternationalTemple initialData={temple} />;
    }

    const darshanName = formatDarshanName(temple?.name);
    const baseTempleName = getBaseTempleName(temple?.name) || darshanName;

    // Helper to enforce Jyotirlinga capitalization (Case-insensitive catch)
    const fixCase = (text: string) => text ? text.replace(/jyotirlinga/gi, 'Jyotirlinga') : text;

    // Uniform SEO title / description across every darshan page, built from the
    // same base temple name the section H2s use.
    const pageTitle = getDarshanSeoTitle(temple?.name);
    const pageDescription = getDarshanSeoDescription(temple?.name);

    return (
        <div className="min-h-screen flex flex-col bg-background">
            <SEO
                title={pageTitle}
                description={pageDescription}
                keywords={temple?.seoKeywords || ["Darshan Assistance", temple?.name || "Temple", temple?.location || "India", "Temple Darshan Guide", "Online Assistance"]}
                image={temple?.image || ""}
            />
            {temple?.structuredData && (
                <Helmet>
                    {(() => {
                        const strData = typeof temple.structuredData === 'string' ? temple.structuredData : '';
                        if (strData.includes('<script')) {
                            const regex = /<script\b[^>]*>([\s\S]*?)<\/script>/gi;
                            const scripts = [];
                            let match;
                            while ((match = regex.exec(strData)) !== null) {
                                scripts.push(match[1]);
                            }
                            if (scripts.length > 0) {
                                return scripts.map((scriptContent, idx) => (
                                    <script key={idx} type="application/ld+json">
                                        {scriptContent}
                                    </script>
                                ));
                            }
                        }
                        return (
                            <script type="application/ld+json">
                                {typeof temple.structuredData === 'string'
                                    ? temple.structuredData
                                    : JSON.stringify(temple.structuredData)}
                            </script>
                        );
                    })()}
                </Helmet>
            )}
            <Header />
            <BookingModal
                isOpen={isBookingOpen}
                onClose={handleClose}
                type="darshan"
                darshanType={darshanType}
                serviceName={temple ? temple.name : ""}
    serviceId={slug}
/>



            {/* New Hero Section */}
            <div
                className="container mx-auto px-6 md:px-16 pb-8"
                style={{ paddingTop: "calc(var(--header-height, 140px) + 24px)" }}
            >
                {/* Breadcrumb and Share */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Link to="/" className="hover:text-primary transition-colors">Home</Link>
                        <ChevronRight className="w-4 h-4" />
                        <Link to="/darshan" className="hover:text-primary transition-colors">Darshan</Link>
                        <ChevronRight className="w-4 h-4" />
                        <span className="text-foreground font-medium">{darshanName}</span>
                    </div>
                    <ShareGuide
                        pageTitle={darshanName}
                        description={fixCase(temple.seoDescription) || stripHtmlToText(temple.description)?.slice(0, 160)}
                    />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
                    {/* Left Column - Image */}
                    <div className="relative h-[300px] md:h-[500px] w-full rounded-3xl overflow-hidden shadow-2xl">
                        <img
                            src={temple.image}
                            alt={darshanName}
                            className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                        />
                    </div>

                    {/* Right Column - Details */}
                    <div className="space-y-6">
                        <div className="flex items-center gap-2 text-orange-600 font-medium">
                            <MapPin className="w-5 h-5" />
                            <span>{temple.location}</span>
                        </div>

                        <div>
                            <h1 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 leading-tight">
                                {darshanName}
                            </h1>
                        </div>

                        {temple.subtitle && (
                            <p className="text-xl text-orange-600 font-medium">{temple.subtitle}</p>
                        )}

                        <RichTextRenderer
                            content={temple.description}
                            className="text-lg text-muted-foreground leading-relaxed"
                        />

                        {/* Social Proof */}
                        <div className="flex items-center gap-4 py-2">
                            <div className="flex -space-x-3">
                                {[1, 2, 3, 4, 5].map((i) => (
                                    <div key={i} className="w-10 h-10 rounded-full border-2 border-white overflow-hidden bg-gray-200">
                                        <img
                                            src={`https://i.pravatar.cc/100?img=${i + 10}`}
                                            alt="Devotee sharing their darshan experience at the temple"
                                            className="w-full h-full object-cover"
                                        />
                                    </div>
                                ))}
                            </div>
                            <div className="flex items-center gap-1 text-orange-500 font-bold text-lg">
                                <Star className="w-5 h-5 fill-current" />
                                <span>4.7</span>
                                <span className="text-muted-foreground font-normal text-base ml-1">(10k+ Successful Temple Darshan)</span>
                            </div>
                        </div>

                        <p className="text-gray-600 italic">
                            Plan your darshan in advance.
                        </p>

                        <div className="flex flex-col sm:flex-row gap-4">

                        
                        {!hideGuidedDarshan && (
                        <Button
                                className="w-full md:w-auto px-6 py-4 text-lg font-bold bg-orange-500 hover:bg-orange-600 shadow-lg hover:shadow-xl transition-all rounded-xl h-auto whitespace-normal break-words"
                                onClick={() => handleOpen("guided")}
                            >
                                Book Guided Darshan
                            </Button>
                            )}

                            <div className="w-full md:w-auto">
                            <Button
                            className="w-full px-6 py-4 text-lg font-bold bg-orange-500 hover:bg-orange-600 text-white shadow-lg hover:shadow-xl transition-all rounded-xl h-auto whitespace-normal break-words"
                            onClick={() => handleOpen("full")}
                            >
                            {isYatraTemple ? "Book Full Yatra Package" : "Book Full Package"}
                            </Button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Tab Navigation */}
            <div
                className="sticky z-40 bg-white/95 backdrop-blur-md border-b border-stone-200 shadow-sm mb-4"
                style={{ top: "var(--header-height, 140px)" }}
            >
                <div className="container mx-auto px-4 max-w-7xl">
                    <div className="flex justify-between items-center text-sm font-bold text-stone-500 overflow-x-auto whitespace-nowrap gap-6 no-scrollbar pt-3">
                        {["About", "Timings", "Types of Darshan", "Why Us", "What Naman Darshan Provides", "Reviews", "Info & FAQs"].map((tab) => (
                            <button
                                key={tab}
                                data-tab={tab}
                                className={`transition-all duration-200 flex-shrink-0 pb-3 border-b-2 cursor-pointer ${
                                    activeTab === tab
                                        ? "text-saffron border-saffron font-extrabold"
                                        : "text-stone-500 border-transparent hover:text-saffron"
                                }`}
                                onClick={() => scrollToSection(tab)}
                            >
                                {tab}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            {/* Content Sections */}
            <main className="flex-grow container mx-auto px-6 md:px-16 pt-2 md:pt-4 pb-8 md:pb-16 space-y-12 md:space-y-24">

                {/* About Section */}
                <section id="About" className="scroll-mt-32">
                    <h2 className="font-display text-2xl md:text-3xl font-bold text-orange-500 mb-6 flex items-center gap-3">
                        <span className="text-3xl">🕉</span>
                        About {darshanName}
                    </h2>
                    <div className="space-y-6 text-lg text-gray-700 leading-relaxed">
                        {/* <p className="whitespace-pre-line">{temple.description}</p> */}
                        {temple.historyArchitectureDesc && (
                            renderDarshanFormattedText(temple.historyArchitectureDesc)
                        )}

                      
                    </div>
                </section>

                {/* Timings Section */}
                <section id="Timings" className="scroll-mt-32">
                    <h2 className="font-display text-2xl md:text-3xl font-bold text-orange-500 mb-8 flex items-center gap-2">
                        <Clock className="w-8 h-8" />
                        {baseTempleName} Darshan & Seva Timings
                    </h2>

                    {temple.scheduleDescription && (
                        renderDarshanFormattedText(temple.scheduleDescription, "text-lg text-gray-700 mb-8 max-w-4xl leading-relaxed")
                    )}

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                        {/* Left Column - Schedule */}
                        <div>
                            {/* Default Schedule - Only show if no seasonal schedule exists */}
                            {(!temple.scheduleSummer?.length && !temple.scheduleWinter?.length) && (
                                <>
                                    <h3 className="font-bold text-xl text-gray-805 mb-6">{darshanName} Timing</h3>
                                    <div className="space-y-4 text-gray-700">
                                        {temple.schedule && temple.schedule.length > 0 ? (
                                            temple.schedule.map((slot: any, index: number) => (
                                                <div key={index} className="flex justify-between py-2 border-b border-dashed border-gray-200">
                                                    <span className="font-medium">{slot.label ? `${slot.label.replace(/:+$/, '')}:` : ""}</span>
                                                    <span>{slot.time}</span>
                                                </div>
                                            ))
                                        ) : (
                                            <div className="text-gray-500 italic py-4">
                                                Timings will be updated soon.
                                            </div>
                                        )}
                                    </div>
                                </>
                            )}

                            {/* Summer Schedule */}
                            {temple.scheduleSummer && temple.scheduleSummer.length > 0 && (
                                <div className="mt-6 border-t pt-4">
                                    <h4 className="font-semibold text-gray-800 mb-3 text-lg">Summer Schedule</h4>
                                    <div className="space-y-4 text-gray-700">
                                        {temple.scheduleSummer.map((slot: any, index: number) => (
                                            <div key={index} className="flex justify-between py-2 border-b border-dashed border-gray-200">
                                                <span className="font-medium">{slot.label ? `${slot.label.replace(/:+$/, '')}:` : ""}</span>
                                                <span>{slot.time}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Winter Schedule */}
                            {temple.scheduleWinter && temple.scheduleWinter.length > 0 && (
                                <div className="mt-6 border-t pt-4">
                                    <h4 className="font-semibold text-gray-800 mb-3 text-lg">Winter Schedule</h4>
                                    <div className="space-y-4 text-gray-700">
                                        {temple.scheduleWinter.map((slot: any, index: number) => (
                                            <div key={index} className="flex justify-between py-2 border-b border-dashed border-gray-200">
                                                <span className="font-medium">{slot.label ? `${slot.label.replace(/:+$/, '')}:` : ""}</span>
                                                <span>{slot.time}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}


                            {temple.scheduleNote && (
                                <div className="flex items-start gap-2 mt-6 text-gray-700 text-lg italic">
                                    <AlarmClock className="w-6 h-6 text-red-500 mt-1 flex-shrink-0" />
                                    <p>{temple.scheduleNote}</p>
                                </div>
                            )}
                        </div>

                        {/* Right Column - Map/Image */}
                        <div className="flex flex-col items-center">
                            <div className="w-full aspect-video bg-amber-50/50 rounded-xl overflow-hidden flex items-center justify-center relative p-2">
                                <img
                                    src={slug?.includes('bhimashankar') ? "/images/bhimashankar_map.webp" : (temple.mapImage || "https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=800&q=80")}
                                    alt={`${darshanName} Map`}
                                    onError={(e) => {
                                        if (slug?.includes('bhimashankar')) return; // Don't replace if it's our custom local image
                                        (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1524661135-423995f22d0b?auto=format&fit=crop&w=800&q=80";
                                    }}
                                    className="w-auto h-auto max-w-full max-h-full object-contain rounded-lg border-4 border-double border-amber-200 shadow-md hover:scale-105 transition-all duration-500"
                                />
                                <div className="absolute top-2 right-2 pointer-events-none">
                                    <span className="bg-white/90 px-2 py-0.5 rounded text-[10px] font-bold text-amber-900 shadow-sm border border-amber-200">Map</span>
                                </div>
                            </div>
                            <a
                                href={temple.googleMapLink || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(temple.name + " " + temple.location)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-4 text-orange-500 font-bold hover:underline"
                            >
                                View on Google Maps
                            </a>
                        </div>
                    </div>
                </section>

                {/* Types of Darshan Section */}
                {temple.darshanOptions && temple.darshanOptions.length > 0 && (
                    <section id="Types of Darshan" className="scroll-mt-32">
                        <h2 className="font-display text-2xl md:text-3xl font-bold text-orange-500 mb-8 flex items-center gap-3">
                            <Star className="w-8 h-8" />
                            Types of Darshan at {baseTempleName}
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {temple.darshanOptions.map((option: any, idx: number) => (
                                <div key={idx} className="bg-white p-6 rounded-xl border border-orange-100 shadow-sm hover:shadow-md transition-shadow">
                                    <h3 className="font-bold text-xl text-gray-900 mb-3">{option.title}</h3>
                                    <RichTextRenderer content={option.description} className="text-gray-600 mb-4" />
                                    {option.price && (
                                        <div className="inline-block bg-orange-100/50 text-orange-700 px-3 py-1 rounded-full text-sm font-semibold">
                                            {option.price}
                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>

                        {/* Small Banner Type for Guided Darshan Support */}
                        <div className="bg-gradient-to-r from-orange-50 via-amber-50 to-orange-50 p-6 md:p-8 rounded-2xl border border-orange-200/80 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-6 mt-8">
                            <div className="flex items-start gap-4">
                                <div className="w-12 h-12 rounded-2xl bg-orange-500 text-white flex items-center justify-center flex-shrink-0 shadow-md">
                                    <HandHeart className="w-6 h-6" />
                                </div>
                                <div>
                                    <h3 className="font-display text-xl md:text-2xl font-bold text-gray-900 mb-1">
                                        Guided Darshan Support
                                    </h3>
                                    <p className="text-gray-700 text-base md:text-lg leading-relaxed">
                                        Assistance with darshan planning and temple visit coordination for a seamless experience.
                                    </p>
                                </div>
                            </div>
                            <Button
                                onClick={() => handleOpen("guided")}
                                className="w-full md:w-auto px-6 py-3 bg-orange-500 hover:bg-orange-600 text-white font-bold text-base rounded-xl transition-all shadow-md flex-shrink-0 h-auto whitespace-normal"
                            >
                                Book Guided Support
                            </Button>
                        </div>
                    </section>
                )}


                {/* Significance Section (New) */}
                {temple.significance && (temple.significance.title || temple.significance.description || (temple.significance.points && temple.significance.points.length > 0)) && (
                    <section>
                        <h2 className="font-display text-2xl md:text-3xl font-bold text-orange-500 mb-6 flex items-center gap-3">
                            <span className="text-3xl">✨</span>
                            {temple.significance.title || `Significance of ${temple.name}`}
                        </h2>
                        <div className="space-y-4 text-lg text-gray-700 leading-relaxed">
                            {temple.significance.description && <RichTextRenderer content={temple.significance.description} />}
                            {temple.significance.points && temple.significance.points.length > 0 && (
                                <ul className="list-disc pl-6 space-y-2">
                                    {temple.significance.points.map((point: string, idx: number) => (
                                        <li key={idx}>{renderDarshanFormattedText(point)}</li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </section>
                )}



                {/* Live Darshan Section */}
                {liveChannels.find(channel => slug?.includes(channel.slug)) && (
                    <section id="LiveDarshan" className="scroll-mt-32">
                        <div className="bg-orange-50/50 p-8 rounded-2xl border border-orange-100 flex flex-col md:flex-row items-center justify-between gap-6">
                            <div className="space-y-2">
                                <h2 className="font-display text-2xl md:text-3xl font-bold text-orange-500 flex items-center gap-3">
                                    <Video className="w-8 h-8" />
                                    Watch Live Darshan
                                </h2>
                                <p className="text-lg text-gray-700">
                                    Can't visit in person? Experience the divine presence from anywhere.
                                </p>
                            </div>
                            <Link to={`/live-darshan/${liveChannels.find(channel => slug?.includes(channel.slug))?.slug}`}>
                                <Button className="bg-orange-500 hover:bg-orange-600 text-white font-bold text-lg px-8 py-6 rounded-lg shadow-lg hover:shadow-xl transition-all h-auto">
                                    Watch Now
                                </Button>
                            </Link>
                        </div>
                    </section>
                )}


                {/* Why Us Section */}
                <section id="Why Us" className="scroll-mt-32">
                    <h2 className="font-display text-2xl md:text-3xl font-bold text-orange-500 mb-8 flex items-center gap-3">
                        <Heart className="w-8 h-8 fill-current" />
                        {temple.whyUs?.title?.trim() || "Why Devotees Trust Naman Darshan?"}
                    </h2>
                    <ul className="space-y-4">
                        {(temple.whyUs?.items && temple.whyUs.items.length > 0
                            ? temple.whyUs.items.map((item: any) => item.title).filter((t: any) => Boolean(t && t.trim()))
                            : [
                                "Guided entry assistance",
                                "Experienced spiritual coordinators",
                                "Senior & special care help",
                                "Devotee-first service approach",
                                "Complete yatra coordination"
                            ]
                        ).map((item: string, idx: number) => (
                            <li key={idx} className="flex items-center gap-4 text-lg font-bold text-gray-800">
                                <CheckCircle2 className="w-6 h-6 text-green-600 fill-green-100" />
                                {item}
                            </li>
                        ))}
                    </ul>
                </section>

                {/* Trust Points Section (New) */}
                {temple.trustPoints && temple.trustPoints.length > 0 && (
                    <section className="mt-8 px-4 py-6 bg-orange-50/50 rounded-2xl border border-orange-100">
                        <ul className="space-y-3">
                            {temple.trustPoints.map((point: string, idx: number) => {
                                const plainPoint = stripHtmlToText(point).toLowerCase();
                                const isBookCta = plainPoint.includes("book");
                                let icon = <CheckCircle2 className="w-5 h-5 text-gray-700" />;
                                let className = "text-gray-700 font-medium flex items-start gap-3 text-lg";

                                if (plainPoint.includes("trusted")) {
                                    icon = <Star className="w-6 h-6 text-yellow-500 fill-yellow-500" />;
                                    className = "text-gray-800 font-bold flex items-start gap-3 text-xl";
                                } else if (isBookCta) {
                                    icon = <span className="text-2xl">👉</span>;
                                    className = "text-orange-600 font-bold flex items-center gap-3 text-xl mt-2 cursor-pointer hover:bg-orange-100 p-2 rounded-lg transition-colors -ml-2";
                                } else {
                                    icon = <span className="text-xl font-bold text-gray-700">✓</span>;
                                }

                                return (
                                    <li
                                        key={idx}
                                        className={className}
                                        onClick={isBookCta ? () => handleOpen("guided") : undefined}
                                        >
                                        <span className="mt-1 flex-shrink-0">{icon}</span>
                                        <div className="min-w-0 flex-1">
                                            {renderDarshanFormattedText(point, "[&_p]:m-0 [&_p]:text-inherit [&_strong]:text-inherit [&_b]:text-inherit [&_strong]:font-bold [&_b]:font-bold")}
                                        </div>
                                    </li>
                                );
                            })}
                        </ul>
                    </section>
                )}

                {/* What We Provide Section */}
                <section id="What Naman Darshan Provides" className="scroll-mt-32">
                    <h2 className="font-display text-2xl md:text-3xl font-bold text-orange-500 mb-4 flex items-center gap-3">
                        <HandHeart className="w-8 h-8" />
                        {temple.services?.title?.trim() || "What Naman Darshan Provides"}
                    </h2>
                    {temple.services?.description && (
                        <RichTextRenderer
                            content={temple.services.description}
                            className="text-lg text-gray-700 mb-8 w-full"
                        />
                    )}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {(temple.services?.items && temple.services.items.length > 0
                            ? temple.services.items
                            : [
                                {
                                    title: "Personal Pickup Assistance",
                                    description: "Pickup from nearby temple points or pre-decided locations."
                                },
                                {
                                    title: "Crowd Management",
                                    description: "Guidance through the optimal entry gates to reduce waiting time."
                                },
                                {
                                    title: "Logistical Support",
                                    description: "Help with locker facilities for belongings where items are restricted."
                                },
                                {
                                    title: "Senior-Friendly Care",
                                    description: "Priority support ensuring elders reach comfortably with minimal strain."
                                },
                                {
                                    title: "Holistic Itinerary Guidance",
                                    description: "Assistance planning visits to nearby sacred sites and temples."
                                },
                                {
                                    title: "Dedicated Darshan Assistance",
                                    description: "End-to-end coordination from arrival to successful darshan."
                                }
                            ]
                        ).map((item: any, idx: number) => (
                            <div key={idx} className="bg-orange-50/50 p-8 rounded-xl border border-orange-100/50">
                                <div className="mb-4">
                                    <HandHeart className="w-8 h-8 text-orange-500" />
                                </div>
                                <h3 className="font-bold text-lg text-gray-900 mb-2">{item.title}</h3>
                                {renderDarshanFormattedText(item.description || item.desc, "text-gray-600 leading-relaxed text-sm")}
                            </div>
                        ))}
                    </div>
                </section>

                {/* Booking Process Section */}
                {temple.bookingProcess && temple.bookingProcess.length > 0 && (
                    <section id="BookingProcess" className="scroll-mt-32">
                        <h2 className="font-display text-2xl md:text-3xl font-bold text-orange-500 mb-8 flex items-center gap-3">
                            <BookOpen className="w-8 h-8" />
                            {temple.bookingProcessTitle || "How to Book"}
                        </h2>
                        <div className="bg-white rounded-2xl p-8 border border-gray-100 shadow-sm">
                            <div className="space-y-8 relative before:absolute before:inset-0 before:ml-5 before:w-0.5 before:-translate-x-px before:h-full before:bg-gradient-to-b before:from-transparent before:via-orange-200 before:to-transparent">
                                {temple.bookingProcess.map((step: any, idx: number) => (
                                    <div key={idx} className="relative flex items-start gap-6 group">
                                        <div className="flex-shrink-0 flex items-center justify-center w-10 h-10 rounded-full border-4 border-white bg-orange-100 group-hover:bg-orange-500 group-hover:text-white transition-colors z-10 shadow-sm font-bold text-orange-600 relative">
                                            {idx + 1}
                                        </div>
                                        <div className="pt-1">
                                            <h3 className="font-bold text-xl text-gray-900 mb-2">{step.step}</h3>
                                            {renderDarshanFormattedText(step.description, "text-gray-600")}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </section>
                )}







                {/* Reviews Section */}
                <section id="Reviews" className="scroll-mt-32">
                    <h2 className="font-display text-2xl md:text-3xl font-bold text-orange-500 mb-8 flex items-center gap-2">
                        <span className="w-1.5 h-8 bg-orange-500 rounded-full"></span>
                        {baseTempleName} Pilgrim Reviews
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {testimonials.slice(0, 3).map((testimonial) => (
                            <div key={testimonial.id} className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col">
                                <div className="flex items-center gap-1 text-yellow-400 mb-4">
                                    {[...Array(testimonial.rating)].map((_, i) => (
                                        <Star key={i} className="w-4 h-4 fill-current" />
                                    ))}
                                </div>
                                <p className="text-gray-600 mb-6 italic flex-grow">
                                    "{testimonial.text}"
                                </p>
                                <div className="flex items-center gap-3">
                                    <div className="w-10 h-10 rounded-full bg-gray-200 overflow-hidden">
                                        <img src={testimonial.image} alt={`${testimonial.name} sharing their darshan experience at the temple`} className="w-full h-full object-cover" />
                                    </div>
                                    <div>
                                        <p className="font-bold text-sm text-gray-900">{testimonial.name}</p>
                                        <p className="text-xs text-gray-500">{testimonial.location}</p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </section>

                {/* Info & FAQs Section */}
                <section id="Info & FAQs" className="scroll-mt-32">
                    <h2 className="font-display text-3xl font-bold text-gray-900 mb-8 flex items-center gap-2">
                        <span className="w-1.5 h-8 bg-orange-500 rounded-full"></span>
                        {baseTempleName} Info & FAQs
                    </h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="md:col-span-2">
                            {temple.faqs && temple.faqs.length > 0 ? (
                                <Accordion type="single" collapsible className="w-full">
                                    {temple.faqs.map((faq: any, index: number) => (
                                        <AccordionItem key={index} value={`item-${index}`} className="border-b-0 mb-4 rounded-xl bg-gray-50 px-4">
                                            <AccordionTrigger className="text-left font-semibold hover:text-orange-600 hover:no-underline">
                                                <span>{faq.question}</span>
                                            </AccordionTrigger>
                                            <AccordionContent forceMount={true} className="text-muted-foreground text-base leading-relaxed pb-4">
                                                <RichTextRenderer content={faq.answer} />
                                            </AccordionContent>
                                        </AccordionItem>
                                    ))}
                                </Accordion>
                            ) : (
                                <p className="text-muted-foreground">No FAQs available.</p>
                            )}
                        </div>
                        <div className="space-y-6">
                            {/* Location Sidebar removed */}
                        </div>
                    </div>
                </section>

                {/* Crowd Free Experience Section */}
                {temple.crowdFreeExperience && (temple.crowdFreeExperience.title || temple.crowdFreeExperience.description) && (
                    <section id="CrowdFreeExperience" className="scroll-mt-32 mb-12">
                        <div className="bg-orange-50/50 p-8 rounded-2xl border border-orange-100">
                            {temple.crowdFreeExperience.title && (
                                <h2 className="font-display text-2xl md:text-3xl font-bold text-gray-900 mb-4">
                                    {temple.crowdFreeExperience.title}
                                </h2>
                            )}
                            {temple.crowdFreeExperience.description && (
                                <RichTextRenderer
                                    content={temple.crowdFreeExperience.description}
                                    className="text-lg text-gray-700 leading-relaxed"
                                />
                            )}

                            {temple.crowdFreeExperience.ctaText && (
                                <button
                                     onClick={() => handleOpen("guided")}
                                    className="mt-6 w-full md:w-auto px-8 py-3 bg-orange-500 hover:bg-orange-600 text-white font-bold text-lg rounded-xl transition-all shadow-md flex items-center justify-center gap-2 h-auto whitespace-normal break-words"
                                >
                                    <span>🕉️</span>
                                    {temple.crowdFreeExperience.ctaText}
                                </button>
                            )}
                        </div>
                    </section>
                )}
            </main>
            <Footer />
        </div >
    );
};

export default DarshanBookingPage;
