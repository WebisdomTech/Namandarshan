import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SEO from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Calendar, MapPin, Users, Star, Check, ArrowRight, ShieldCheck, Phone, Clock, CheckCircle2, Home, ChevronRight, AlertTriangle, ShieldAlert, Sparkles, Footprints, Flame, Plane, HeartPulse, Thermometer, Briefcase, ExternalLink, HelpCircle, FileCheck, CheckSquare, X, Info } from "lucide-react";
import { useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import BookingModal from "@/components/booking/BookingModal";
import { ShareGuide } from "@/components/common/ShareGuide";

const KedarnathYatra = () => {
    const packages = [
        {
            title: "Kedarnath Short Trip",
            duration: "2 Nights / 3 Days",
            highlights: [
                "Quick Darshan package for time-constrained pilgrims.",
                "Includes helicopter or trek assistance options."
            ]
        },
        {
            title: "Kedarnath Standard",
            duration: "4 Nights / 5 Days",
            highlights: [
                "Relaxed itinerary with acclimatization stops.",
                "Visit to Triyuginarayan and Guptkashi."
            ]
        },
        {
            title: "Kedarnath Extended",
            duration: "8 Nights / 9 Days",
            highlights: [
                "Comprehensive tour including surrounding spiritual sites.",
                "Ample time for meditation and rituals."
            ]
        },
        {
            title: "Kedarnath Complete",
            duration: "10 Nights / 11 Days",
            highlights: [
                "Full spiritual immersion with visits to Panch Kedar sites.",
                "Detailed guided tours and premium stay options."
            ]
        }
    ];

    const [searchParams, setSearchParams] = useSearchParams();
    const [showFullAdvisory, setShowFullAdvisory] = useState(false);

    const formId = "yatra-booking";
    const isBookingOpen = searchParams.get("form") === formId;
    const selectedPackage = searchParams.get("package") || "";

    const handleBooking = (packageName: string) => {
        setSearchParams(prev => {
            const newParams = new URLSearchParams(prev);
            newParams.set("form", formId);
            newParams.set("package", packageName);
            return newParams;
        }, { replace: false });
    };

    const handleClose = () => {
        setSearchParams(prev => {
            const newParams = new URLSearchParams(prev);
            newParams.delete("form");
            newParams.delete("package");
            return newParams;
        }, { replace: true });
    };

    const advisorySchema = {
        "@context": "https://schema.org",
        "@graph": [
            {
                "@type": "WebPage",
                "@id": "https://namandarshan.com/kedarnath-yatra#webpage",
                "url": "https://namandarshan.com/kedarnath-yatra",
                "name": "Kedarnath Yatra — Advisory",
                "description": "Comprehensive travel advisory and route planning for Kedarnath Yatra by Naman Darshan, covering permits, trek/pony/helicopter routes, weather readiness, altitude acclimatization, and crowd windows.",
                "publisher": {
                    "@type": "Organization",
                    "name": "Naman Darshan",
                    "url": "https://namandarshan.com"
                },
                "mainEntity": {
                    "@type": "Service",
                    "name": "Kedarnath Yatra Assistance and Advisory",
                    "provider": {
                        "@type": "Organization",
                        "name": "Naman Darshan"
                    },
                    "description": "Planning and on-ground guidance including permit verification, route maps, altitude acclimatization tips, weather packing checklists, and crowd control cues."
                }
            },
            {
                "@type": "HowTo",
                "@id": "https://namandarshan.com/kedarnath-yatra#howto",
                "name": "How to Prepare and Travel for Kedarnath Yatra",
                "description": "Essential guidance and steps for planning a safe Kedarnath Yatra pilgrimage.",
                "step": [
                    {
                        "@type": "HowToStep",
                        "name": "Entry, Permits, and Registration",
                        "text": "Complete mandatory Char Dham/Kedarnath registration and keep your e-acknowledgement and a valid ID handy. Verify slot and permit status before travel."
                    },
                    {
                        "@type": "HowToStep",
                        "name": "Select Route Options",
                        "text": "Choose between trekking (Gaurikund to Kedarnath), pre-booked pony or palki through authorized operators, or weather-dependent helicopter slots with a ground backup plan."
                    },
                    {
                        "@type": "HowToStep",
                        "name": "Prepare for Weather, Altitude, and Health",
                        "text": "Pack layered clothing and rain gear. Allow one night for acclimatization (in Rudraprayag, Guptkashi, or Sonprayag belt), maintain a slow ascent, and hydrate."
                    },
                    {
                        "@type": "HowToStep",
                        "name": "Pack Essential Baggage",
                        "text": "Pack light with a rain shell, warm layer, cap, gloves, 1–2 L water, ORS, dry snacks, ID copies, power bank, and cash."
                    }
                ]
            }
        ]
    };

    return (
        <div className="min-h-screen flex flex-col bg-stone-50">
            <BookingModal
                isOpen={isBookingOpen}
                onClose={handleClose}
                title={selectedPackage || "Kedarnath Yatra Coordination"}
                type="yatra"
                serviceName={selectedPackage || "Kedarnath Yatra Coordination"}
            />
            <SEO
                title="Kedarnath Yatra Advisory: Permits, Routes, Safety"
                description="Comprehensive travel advisory and route planning for Kedarnath Yatra by Naman Darshan, covering permits, trek/pony/helicopter routes, weather readiness, altitude acclimatization, and crowd windows."
                keywords={[
                    "Kedarnath Yatra advisory",
                    "Kedarnath permit registration",
                    "Kedarnath trek route Gaurikund",
                    "Kedarnath helicopter booking backup",
                    "Kedarnath altitude health safety",
                    "Kedarnath stay coordination"
                ]}
                url="https://namandarshan.com/kedarnath-yatra"
                schemas={[advisorySchema]}
            />
            <Header />
            <main className="flex-grow pt-40 md:pt-48 lg:pt-52">
                {/* Hero Section */}
                <div className="relative h-[420px] md:h-[520px] w-full overflow-hidden">
                    <img
                        src="/images/kedarnath-yatra-banner.jpg"
                        alt="Kedarnath Yatra Advisory"
                        className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-900/65 to-black/40 flex flex-col items-center justify-center text-center text-white p-4">
                        <span className="inline-flex items-center gap-2 rounded-full border border-sky-400/40 bg-sky-500/20 px-4 py-1.5 text-xs md:text-sm font-semibold text-sky-200 mb-4 backdrop-blur-sm">
                            <Sparkles className="w-4 h-4 text-sky-300" /> Ground Alignment & Advisory Guide
                        </span>
                        <h1 className="font-display text-2xl sm:text-3xl md:text-5xl lg:text-6xl font-bold mb-3 md:mb-4 max-w-4xl leading-tight drop-shadow-lg text-stone-100 px-2">
                            Kedarnath Yatra — Advisory
                        </h1>
                        <p className="text-sm sm:text-base md:text-xl font-light max-w-2xl text-stone-200 drop-shadow-md mb-5 md:mb-6 px-3">
                            Permits, route options, weather readiness, altitude health, and ground alignment for a safe pilgrimage to Baba Kedar.
                        </p>
                        <div className="flex flex-wrap justify-center gap-3 px-3 w-full max-w-2xl mx-auto">
                            <Button 
                                onClick={() => handleBooking("Kedarnath Yatra Coordination")} 
                                className="bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-bold px-6 sm:px-8 py-3.5 rounded-full shadow-lg text-xs sm:text-sm md:text-base sm:whitespace-nowrap whitespace-normal h-auto text-center max-w-full"
                            >
                                Plan Kedarnath Yatra with Assistance — Book Now
                            </Button>
                        </div>
                    </div>
                </div>

                <div className="container mx-auto px-4 pt-6 max-w-5xl">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                        <div className="flex items-center gap-2 text-sm text-slate-600">
                            <Link to="/" className="hover:text-orange-600 flex items-center gap-1">
                                <Home className="w-4 h-4" /> Home
                            </Link>
                            <ChevronRight className="w-4 h-4" />
                            <span className="text-orange-600 font-medium">Kedarnath Yatra Advisory</span>
                        </div>
                        <div className="flex flex-wrap items-center gap-3">
                            <span className="text-xs text-stone-500 font-medium bg-stone-200/70 px-3 py-1 rounded-full whitespace-nowrap">
                                Last updated: July 2026
                            </span>
                            <ShareGuide />
                        </div>
                    </div>
                </div>

                {/* Main Content Grid */}
                <div className="container mx-auto px-4 py-6 max-w-5xl space-y-10">

                    {/* Overview & Holy Significance Section */}
                    <div className="bg-white rounded-3xl p-8 md:p-10 shadow-sm border border-stone-200 space-y-6">
                        <h2 className="font-serif text-3xl font-bold text-amber-950">
                            Overview
                        </h2>
                        <p className="text-stone-700 leading-relaxed text-base">
                            The Kedarnath Yatra is one of the most sacred pilgrimages in Hinduism, dedicated to Lord Shiva and located amidst the majestic Garhwal Himalayas of Uttarakhand. Situated near the Mandakini River and surrounded by snow-clad peaks, Kedarnath Dham is one of the twelve Jyotirlingas of Lord Shiva and holds immense spiritual significance for devotees.
                        </p>
                        <p className="text-stone-700 leading-relaxed text-base">
                            Every year, lakhs of pilgrims undertake this challenging yet deeply rewarding journey to seek the blessings of Lord Kedarnath. The yatra is believed to grant forgiveness of sins, inner peace, and spiritual liberation.
                        </p>

                        <div className="bg-amber-50/70 p-6 md:p-8 rounded-2xl border border-amber-200/60 space-y-4">
                            <h3 className="font-serif text-xl font-bold text-amber-950">
                                Holy Significance
                            </h3>
                            <p className="text-stone-700 text-sm leading-relaxed">
                                Kedarnath Dham represents the highest form of spiritual detachment and surrender. It is believed that a pilgrimage to Kedarnath liberates devotees from the cycle of birth and death.
                            </p>
                            <ul className="space-y-2.5 text-stone-800 text-sm pt-1">
                                <li className="flex items-start gap-2.5">
                                    <span className="w-2 h-2 mt-2 rounded-full bg-orange-600 flex-shrink-0" />
                                    <span><strong>Kedarnath:</strong> Lord Shiva – forgiveness of sins and spiritual liberation</span>
                                </li>
                                <li className="flex items-start gap-2.5">
                                    <span className="w-2 h-2 mt-2 rounded-full bg-orange-600 flex-shrink-0" />
                                    <span><strong>Jyotirlinga:</strong> One of the twelve sacred manifestations of Lord Shiva</span>
                                </li>
                                <li className="flex items-start gap-2.5">
                                    <span className="w-2 h-2 mt-2 rounded-full bg-orange-600 flex-shrink-0" />
                                    <span><strong>Panch Kedar:</strong> Kedarnath is the most prominent shrine among the five Kedars</span>
                                </li>
                            </ul>
                        </div>
                    </div>

                    {/* Official Advisory Banner Below Overview */}
                    <div className="bg-amber-50/90 border border-amber-200 rounded-2xl p-5 md:p-6 shadow-sm space-y-4">
                        <div className="flex flex-col sm:flex-row items-start gap-4">
                            <ShieldAlert className="w-7 h-7 text-amber-700 flex-shrink-0 mt-1" />
                            <div className="text-sm text-amber-950 space-y-1 leading-relaxed flex-grow">
                                <span className="font-bold text-amber-900 text-base block">Official Advisory</span>
                                <p>
                                    <strong>Note:</strong> No queue jump guarantees. No assured helicopter operations. All entries, flights, and timings are strictly per temple board, local administration, and flight operators. Information aligns with on-ground practices and seasonal norms.
                                </p>
                            </div>
                        </div>

                        {/* Popup Trigger Button Under Official Advisory */}
                        <div className="pt-3 border-t border-amber-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <span className="text-xs text-amber-900 font-medium flex items-center gap-1.5">
                                <Info className="w-4 h-4 text-amber-600 flex-shrink-0" />
                                Official permit rules, trek & helicopter guidance, altitude health & safety
                            </span>
                            <Button
                                onClick={() => setShowFullAdvisory(true)}
                                className="bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white font-semibold text-xs md:text-sm px-5 py-2.5 rounded-xl shadow-md transition-all flex items-center justify-center gap-2"
                            >
                                <span>View Full Official Advisory Content</span>
                                <ExternalLink className="w-4 h-4" />
                            </Button>
                        </div>
                    </div>

                    {/* History & Legend Section */}
                    <div className="space-y-6">
                        <div className="text-center">
                            <h2 className="font-serif text-3xl font-bold text-amber-950">
                                History & Legend
                            </h2>
                        </div>
                        <div className="bg-amber-50/70 p-6 md:p-8 rounded-2xl border border-amber-200/60 space-y-4 text-stone-700 leading-relaxed text-sm md:text-base">
                            <p>
                                According to ancient Hindu scriptures, the Kedarnath temple was originally built by the Pandavas after the Mahabharata war to seek forgiveness from Lord Shiva for their sins. Lord Shiva, however, avoided them and took the form of a bull. When discovered, he dived into the earth, leaving his hump at Kedarnath.
                            </p>
                            <p>
                                The present temple structure is believed to have been revived and restored by Adi Shankaracharya in the 8th century. The temple has withstood centuries of harsh weather and natural calamities, standing as a powerful symbol of faith and divine protection.
                            </p>
                        </div>
                    </div>

                    {/* Guided Darshan Assistance CTA */}
                    <div className="text-center space-y-4 py-4 max-w-2xl mx-auto">
                        <h3 className="font-serif text-2xl md:text-3xl font-bold text-amber-950">
                            Experience divine ease with Guided Darshan Assistance
                        </h3>
                        <p className="text-stone-600 text-sm md:text-base leading-relaxed">
                            A knowledgeable Pandit Ji will accompany you, guide you through the temple, and share insights about the temple's history and significance, prioritizing tranquility and reverence.
                        </p>
                        <div className="pt-2">
                            <Button
                                onClick={() => handleBooking("Kedarnath Guided Darshan Assistance")}
                                className="bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white font-bold px-8 py-3.5 rounded-full text-base shadow-md"
                            >
                                Start Your Yatra
                            </Button>
                        </div>
                    </div>

                    {/* Available Packages */}
                    <div className="bg-stone-100 py-12 rounded-3xl p-4 sm:p-6 md:p-8 -mx-4 sm:-mx-8 lg:-mx-16">
                        <div className="text-center mb-8">
                            <h2 className="font-display text-3xl md:text-4xl font-bold text-gray-900 mb-3">Available Packages</h2>
                            <div className="h-1 w-20 bg-orange-500 mx-auto rounded-full" />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5 max-w-7xl mx-auto">
                            {packages.map((pkg, index) => (
                                <div key={index} className="bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all hover:-translate-y-1 flex flex-col border border-stone-200">
                                    <div className="bg-orange-600 p-4 md:p-5 text-white text-center">
                                        <h3 className="font-serif font-bold text-lg md:text-xl leading-snug">{pkg.title}</h3>
                                    </div>
                                    <div className="p-5 md:p-6 flex-grow flex flex-col">
                                        <div className="flex items-center gap-2 text-stone-700 mb-5 bg-stone-50 p-2.5 rounded-xl justify-center text-xs md:text-sm font-semibold border border-stone-200/50">
                                            <Clock className="w-4 h-4 text-orange-600 flex-shrink-0" />
                                            <span>{pkg.duration}</span>
                                        </div>

                                        <ul className="space-y-3 mb-6 flex-grow">
                                            {pkg.highlights.map((highlight, idx) => (
                                                <li key={idx} className="flex gap-2.5 text-xs md:text-sm text-stone-700 leading-snug">
                                                    <CheckCircle2 className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                                                    <span>{highlight}</span>
                                                </li>
                                            ))}
                                        </ul>

                                        <a
                                            href="tel:+918796973199"
                                            className="inline-flex items-center justify-center gap-2 text-orange-600 font-bold hover:text-orange-700 transition-colors mb-4 text-xs md:text-sm"
                                        >
                                            <Phone className="w-4 h-4" />
                                            +9187969 73199
                                        </a>

                                        <Button onClick={() => handleBooking(pkg.title)} className="w-full bg-stone-900 hover:bg-stone-800 text-white font-bold py-3 text-xs md:text-sm rounded-xl shadow-sm">
                                            Inquire Now
                                        </Button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Official Advisory Button At End */}
                    <div className="flex justify-center pt-4 pb-2">
                        <Button
                            onClick={() => setShowFullAdvisory(true)}
                            className="bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white font-bold text-sm md:text-base px-8 py-3.5 rounded-2xl shadow-lg transition-all flex items-center justify-center gap-2"
                        >
                            <Info className="w-5 h-5 text-amber-200" />
                            <span>View Full Official Advisory Content</span>
                            <ExternalLink className="w-5 h-5" />
                        </Button>
                    </div>

                    {/* Bottom Disclaimer */}
                    <div className="text-center text-xs text-stone-500 pt-2 pb-6">
                        <p>
                            Note: Information aligns with on-ground practices and seasonal norms. Policies and timings change; follow official temple/administration announcements on the day.
                        </p>
                    </div>

                </div>

            </main>
            <Footer />

            {/* Official Advisory Popup Modal */}
            {showFullAdvisory && (
                <div 
                    className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 animate-fadeIn"
                    onClick={() => setShowFullAdvisory(false)}
                >
                    <div 
                        className="relative w-full max-w-4xl max-h-[85vh] bg-white rounded-3xl shadow-2xl border border-amber-200 flex flex-col overflow-hidden text-stone-800 animate-in zoom-in-95"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {/* Modal Header (Solid, Fixed Top) */}
                        <div className="flex items-start justify-between border-b border-amber-200/80 p-5 md:px-8 md:py-6 bg-white z-20 flex-shrink-0 gap-4">
                            <div>
                                <h3 className="font-display font-bold text-xl md:text-2xl text-amber-950 flex items-center gap-2">
                                    <ShieldCheck className="w-6 h-6 text-amber-600 flex-shrink-0" />
                                    Kedarnath Yatra Advisory – Guidelines & Safety Details
                                </h3>
                                <p className="text-xs text-amber-800 font-medium mt-1">Last updated: July 2026</p>
                            </div>
                            <button
                                onClick={() => setShowFullAdvisory(false)}
                                className="w-9 h-9 rounded-full bg-stone-100 hover:bg-amber-100 text-stone-600 hover:text-amber-900 flex items-center justify-center transition-colors flex-shrink-0"
                                aria-label="Close modal"
                            >
                                <X className="w-5 h-5" />
                            </button>
                        </div>

                        {/* Modal Body (Scrolls Underneath Header) */}
                        <div className="p-5 md:p-8 space-y-6 overflow-y-auto flex-grow">
                            {/* Section 1: Mandatory Entry & Registration */}
                            <div className="space-y-3">
                                <h4 className="font-bold text-base text-amber-950 flex items-center gap-2 border-b border-stone-200 pb-2">
                                    <FileCheck className="w-5 h-5 text-amber-600" /> Mandatory Entry, Registration & Permits
                                </h4>
                                <p className="text-xs md:text-sm text-stone-700 bg-amber-50/70 p-4 rounded-xl border border-amber-200/80 leading-relaxed">
                                    Registration/permit is <strong>mandatory</strong> for Char Dham / Kedarnath. Keep your e-acknowledgement and a valid government ID handy. Naman Darshan verifies your slot/permit status before travel and shares a complete documents checklist.
                                </p>
                            </div>

                            {/* Section 2: Route Options */}
                            <div className="space-y-3 pt-2">
                                <h4 className="font-bold text-base text-amber-950 flex items-center gap-2 border-b border-stone-200 pb-2">
                                    <Footprints className="w-5 h-5 text-amber-600" /> Route Options We Help You Choose
                                </h4>
                                <div className="grid md:grid-cols-3 gap-4 text-xs">
                                    <div className="bg-amber-50/60 p-4 rounded-xl border border-amber-200/70">
                                        <strong className="text-amber-900 block mb-1">Trek Route (Gaurikund → Kedarnath):</strong>
                                        <p className="text-stone-700 leading-relaxed">We map ideal start times, designated rest points, water/toilet stops, and safer overtaking etiquette. For seniors, we structure shorter stages with rest pauses.</p>
                                    </div>
                                    <div className="bg-amber-50/60 p-4 rounded-xl border border-amber-200/70">
                                        <strong className="text-amber-900 block mb-1">Pony or Palki:</strong>
                                        <p className="text-stone-700 leading-relaxed">We pre-book through authorized operators (where available) and brief you on official pricing counters, weight restrictions, and safety checks.</p>
                                    </div>
                                    <div className="bg-amber-50/60 p-4 rounded-xl border border-amber-200/70">
                                        <strong className="text-amber-900 block mb-1">Helicopter (Seasonal & Weather):</strong>
                                        <p className="text-stone-700 leading-relaxed">We align helicopter slot attempts with a mandatory ground backup (stay + trek plan). No "assured" flights; weather & DGCA operations prevail.</p>
                                    </div>
                                </div>
                            </div>

                            {/* Section 3: Weather, Altitude & Health */}
                            <div className="space-y-3 pt-2">
                                <h4 className="font-bold text-base text-amber-950 flex items-center gap-2 border-b border-stone-200 pb-2">
                                    <Thermometer className="w-5 h-5 text-amber-600" /> Weather, Altitude & Health Readiness
                                </h4>
                                <div className="grid md:grid-cols-2 gap-4 text-xs">
                                    <div className="bg-amber-50/60 p-4 rounded-xl border border-amber-200/70">
                                        <strong className="text-amber-900 block mb-1">Weather & Clothing Swings:</strong>
                                        <p className="text-stone-700 leading-relaxed">Weather swings rapidly in high altitude; evenings turn freezing fast. We send a layered clothing and rain gear list, plus headlamp and glove reminders night before.</p>
                                    </div>
                                    <div className="bg-amber-50/60 p-4 rounded-xl border border-amber-200/70">
                                        <strong className="text-amber-900 block mb-1">Altitude Readiness & Acclimatization:</strong>
                                        <p className="text-stone-700 leading-relaxed">We advise one night's acclimatization (Rudraprayag / Guptkashi / Sonprayag belt), a slow-paced ascent, and hydrate-first pacing. Carry personal medicines.</p>
                                    </div>
                                </div>
                            </div>

                            {/* Section 4: Crowd, Stays & Safety */}
                            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs pt-2">
                                <div className="bg-stone-50 p-3.5 rounded-xl border border-stone-200">
                                    <strong className="text-stone-900 block mb-1">Crowd Windows & Timing:</strong>
                                    <p className="text-stone-700">Early starts reduce crowding and afternoon storm risks. We share "Go now" or "Hold 20 min" cues based on day-of updates.</p>
                                </div>
                                <div className="bg-stone-50 p-3.5 rounded-xl border border-stone-200">
                                    <strong className="text-stone-900 block mb-1">Baggage & Essentials:</strong>
                                    <p className="text-stone-700">Pack light: rain shell, warm layer, cap, gloves, water, ORS, dry snacks, ID, power bank. We send a packing SMS.</p>
                                </div>
                                <div className="bg-stone-50 p-3.5 rounded-xl border border-stone-200">
                                    <strong className="text-stone-900 block mb-1">Accommodation Contingency:</strong>
                                    <p className="text-stone-700">Staggered stays (Sonprayag / Sitapur / Guptkashi) with a weather fallback plan if trails or helicopters pause.</p>
                                </div>
                            </div>

                            {/* Facebook Link & CTA */}
                            <div className="bg-gradient-to-r from-amber-600 to-orange-600 rounded-2xl p-5 text-white flex flex-col sm:flex-row items-center justify-between gap-4 shadow-md">
                                <div>
                                    <h5 className="font-bold text-base md:text-lg">Plan Your Kedarnath Yatra with Assistance</h5>
                                    <p className="text-amber-100 text-xs">Full coordination for permits, route choices, stays, and safety briefings.</p>
                                </div>
                                <div className="flex items-center gap-3">
                                    <a
                                        href="https://www.facebook.com/share/r/1L2jpm8ogY/?mibextid=wwXIfr"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 py-2.5 rounded-full text-xs shadow-md"
                                    >
                                        Facebook Updates <ExternalLink className="w-3.5 h-3.5" />
                                    </a>
                                    <Button
                                        onClick={() => {
                                            setShowFullAdvisory(false);
                                            handleBooking("Kedarnath Yatra Coordination");
                                        }}
                                        className="bg-stone-900 hover:bg-stone-800 text-white font-bold px-6 py-3 rounded-full text-xs md:text-sm shadow-md whitespace-nowrap"
                                    >
                                        Book Assistance Now
                                    </Button>
                                </div>
                            </div>

                            {/* Modal Disclaimer Note */}
                            <div className="text-xs text-amber-900 bg-amber-50 p-3 rounded-lg border border-amber-200/80 leading-relaxed">
                                <strong>Note:</strong> No queue jump guarantees. No assured helicopter operations. All entries, flights, and timings are strictly per temple board, local administration, and flight operators.
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default KedarnathYatra;

