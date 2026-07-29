import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SEO from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Calendar, MapPin, Users, Star, Check, ArrowRight, ShieldCheck, Phone, Clock, CheckCircle2, Home, ChevronRight, AlertCircle, Info, ExternalLink, HelpCircle, ShieldAlert, Sparkles, Navigation, CheckSquare, ChevronDown, X } from "lucide-react";
import { useState } from "react";
import { useSearchParams, Link } from "react-router-dom";
import BookingModal from "@/components/booking/BookingModal";
import { ShareGuide } from "@/components/common/ShareGuide";

const JagannathYatra = () => {
    const packages = [
        {
            title: "Puri Divine Darshan",
            duration: "2 Nights / 3 Days",
            highlights: [
                "Day 1: Arrival, Jagannath Darshan, and Puri Beach.",
                "Day 2: Konark Sun Temple and Chandrabhaga Beach.",
                "Day 3: Gundicha Temple and local shopping."
            ]
        },
        {
            title: "Odisha Coastal Heritage",
            duration: "4 Nights / 5 Days",
            highlights: [
                "Detailed Jagannath Darshan and Mahaprasad experience.",
                "Excursion to Chilika Lake (Dolphin spotting).",
                "Visit Konark Sun Temple and Raghurajpur art village.",
                "Final prayers at Sakshigopal Temple."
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
                "@id": "https://namandarshan.com/jagannath-yatra#webpage",
                "url": "https://namandarshan.com/jagannath-yatra",
                "name": "Jagannath Puri Darshan — Quick, Respectful, and Supported by Naman Darshan",
                "description": "Advisory and planning guide for Jagannath Puri Darshan and Rath Yatra viewing, including timing, safety tips, Mahaprasad guidance, and microplans.",
                "publisher": {
                    "@type": "Organization",
                    "name": "Naman Darshan",
                    "url": "https://namandarshan.com",
                    "sameAs": [
                        "https://www.facebook.com/share/r/19DTG3r947/?mibextid=wwXIfr"
                    ]
                },
                "mainEntity": {
                    "@type": "Service",
                    "name": "Jagannath Puri Darshan & Rath Yatra Assistance",
                    "provider": {
                        "@type": "Organization",
                        "name": "Naman Darshan"
                    },
                    "description": "Planning, real-time crowd prompts, and on-ground assistance for a respectful Jagannath Puri Darshan experience."
                }
            },
            {
                "@type": "FAQPage",
                "@id": "https://namandarshan.com/jagannath-yatra#faq",
                "mainEntity": [
                    {
                        "@type": "Question",
                        "name": "Best Time Today?",
                        "acceptedAnswer": {
                            "@type": "Answer",
                            "text": "Generally, early morning just after opening or the afternoon lull. We confirm timings on the day of visit."
                        }
                    },
                    {
                        "@type": "Question",
                        "name": "VIP / Skip-the-Queue Access?",
                        "acceptedAnswer": {
                            "@type": "Answer",
                            "text": "No guaranteed skip-the-queue anywhere. We provide planning and on-ground assistance only; temple rules apply."
                        }
                    },
                    {
                        "@type": "Question",
                        "name": "Where to Stand for Rath Yatra?",
                        "acceptedAnswer": {
                            "@type": "Answer",
                            "text": "Recommended barriered segments on Bada Danda; a safe-zone map and regroup point will be shared."
                        }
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
                title={selectedPackage || "Jagannath Puri Darshan"}
                type="yatra"
                serviceName={selectedPackage || "Jagannath Puri Darshan"}
            />
            <SEO
                title="Jagannath Puri Darshan: Safe, Respectful Planning"
                description="Advisory and planning guide for Jagannath Puri Darshan and Rath Yatra viewing, including timing, safety tips, Mahaprasad guidance, and microplans."
                keywords={[
                    "Jagannath Puri Darshan",
                    "Jagannath Puri Rath Yatra 2026",
                    "Jagannath Temple Guided Darshan Assistance",
                    "Puri Darshan advisory",
                    "Mahaprasad Jagannath Puri",
                    "Jagannath Yatra crowd guide"
                ]}
                url="https://namandarshan.com/jagannath-yatra"
                schemas={[advisorySchema]}
            />
            <Header />
            <main className="flex-grow pt-40 md:pt-48 lg:pt-52">
                {/* Hero Section */}
                <div className="relative h-[420px] md:h-[520px] w-full overflow-hidden">
                    <img
                        src="/assets/jagannath_4k.png"
                        alt="Jagannath Puri Darshan Advisory"
                        className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-900/60 to-black/40 flex flex-col items-center justify-center text-center text-white p-4">
                        <span className="inline-flex items-center gap-2 rounded-full border border-amber-500/40 bg-amber-500/20 px-4 py-1.5 text-xs md:text-sm font-semibold text-amber-300 mb-4 backdrop-blur-sm">
                            <Sparkles className="w-4 h-4 text-amber-400" /> Ground Assistance & Live Crowd Advisory
                        </span>
                        <h1 className="font-display text-2xl sm:text-3xl md:text-5xl lg:text-6xl font-bold mb-3 md:mb-4 max-w-4xl leading-tight drop-shadow-lg text-stone-100 px-2">
                            Jagannath Puri Darshan Advisory – Essential Yatra Guidelines
                        </h1>
                        <p className="text-sm sm:text-base md:text-xl font-light max-w-2xl text-stone-200 drop-shadow-md mb-5 md:mb-6 px-3">
                            Personalized crowd routing, Rath Yatra safety zones, official Mahaprasad guidance, and dedicated on-ground coordination.
                        </p>
                        <div className="flex flex-wrap justify-center gap-3 px-3 w-full max-w-2xl mx-auto">
                            <Button 
                                onClick={() => handleBooking("Jagannath Puri Advisory Plan")} 
                                className="bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-bold px-6 sm:px-8 py-3.5 rounded-full shadow-lg text-xs sm:text-sm md:text-base sm:whitespace-nowrap whitespace-normal h-auto text-center max-w-full"
                            >
                                Plan Your Jagannath Yatra Darshan — Book Now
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
                            <span className="text-orange-600 font-medium">Jagannath Yatra Advisory</span>
                        </div>
                        <div className="flex flex-wrap items-center gap-3">
                            <span className="text-xs text-stone-500 font-medium bg-stone-200/70 px-3 py-1 rounded-full whitespace-nowrap">
                                Last updated: July 2026
                            </span>
                            <ShareGuide />
                        </div>
                    </div>
                </div>

                {/* Main Advisory Grid */}
                <div className="container mx-auto px-4 py-6 max-w-5xl space-y-10">



                    {/* Overview & Sacred Traditions */}
                    <div className="bg-white rounded-3xl p-8 md:p-10 shadow-sm border border-orange-100">
                        <h2 className="font-display text-2xl md:text-3xl font-bold text-orange-900 mb-6">Overview & Heritage of Puri Dham</h2>
                        <p className="text-gray-700 leading-relaxed text-base md:text-lg mb-6">
                            Jagannath Puri is one of India’s four sacred Char Dham pilgrimage sites. Located on the golden coast of the Bay of Bengal in Odisha, it is the holy seat of Lord Jagannath (the Lord of the Universe), worshipped alongside his brother Balabhadra and sister Subhadra.
                        </p>
                        <p className="text-gray-700 leading-relaxed text-base md:text-lg mb-6">
                            Unlike other temples where deities are made of stone or metal, the idols here are crafted from sacred Neem wood (Daru Devta). The city is world-renowned for its spiritual energy, the massive Rath Yatra, and the mystery of the Mahaprasad.
                        </p>

                        <div className="bg-orange-50/80 p-6 rounded-2xl border border-orange-100">
                            <h3 className="font-bold text-xl text-orange-800 mb-3">Spiritual Significance</h3>
                            <ul className="grid md:grid-cols-2 gap-4 text-gray-700 text-sm">
                                <li className="flex gap-2">
                                    <div className="w-2 h-2 mt-2 rounded-full bg-orange-500 flex-shrink-0" />
                                    <span><strong>Nilachala Dham:</strong> The temple represents the heart of spiritual consciousness.</span>
                                </li>
                                <li className="flex gap-2">
                                    <div className="w-2 h-2 mt-2 rounded-full bg-orange-500 flex-shrink-0" />
                                    <span><strong>The Living Lord:</strong> The Lord eats 56 varieties of food (Chappan Bhog) daily.</span>
                                </li>
                                <li className="flex gap-2">
                                    <div className="w-2 h-2 mt-2 rounded-full bg-orange-500 flex-shrink-0" />
                                    <span><strong>Mahaprasad:</strong> Cooked in earthen pots; said to be supervised by Goddess Lakshmi.</span>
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
                                    <strong>Note:</strong> This information is advisory and aligned with official sources. Final entry, timings, and policies are subject to local administration and temple rules. We do not promise queue-jumping or guaranteed entry.
                                </p>
                            </div>
                        </div>

                        {/* Popup Trigger Button Under Official Advisory */}
                        <div className="pt-3 border-t border-amber-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <span className="text-xs text-amber-900 font-medium flex items-center gap-1.5">
                                <Info className="w-4 h-4 text-amber-600 flex-shrink-0" />
                                Official Yatra guidelines, entry slots, dress code & safety rules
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

                    {/* History & Mysteries Section */}
                    <div className="space-y-6">
                        <div className="text-center">
                            <h2 className="font-serif text-3xl font-bold text-amber-950">
                                History &amp; Mysteries
                            </h2>
                        </div>
                        <div className="bg-amber-50/70 p-6 md:p-8 rounded-2xl border border-amber-200/60 space-y-6 text-stone-800 leading-relaxed text-sm md:text-base">
                            <div className="space-y-2">
                                <h3 className="font-serif text-lg font-bold text-amber-950">
                                    The Legend of Nilamadhav
                                </h3>
                                <p className="text-stone-700 leading-relaxed">
                                    Before the grand temple existed, Lord Jagannath was worshipped in secret as Nilamadhav by a tribal chief. King Indradyumna later discovered the deity and was instructed by a divine voice to carve new idols from a sacred log found floating in the sea.
                                </p>
                            </div>

                            <div className="space-y-2">
                                <h3 className="font-serif text-lg font-bold text-amber-950">
                                    Nabakalebara: The Ritual of Rebirth
                                </h3>
                                <p className="text-stone-700 leading-relaxed">
                                    Every 12 to 19 years, the old idols are buried, and new ones are carved from specific Neem trees. During a secret midnight ceremony, a mysterious “Life Force” (Brahma Padartha) is transferred from the old idol to the new one by a blindfolded priest.
                                </p>
                            </div>

                            <div className="space-y-2">
                                <h3 className="font-serif text-lg font-bold text-amber-950">
                                    The Living Kitchen
                                </h3>
                                <p className="text-stone-700 leading-relaxed">
                                    The temple kitchen uses a unique cooking method where seven earthen pots are stacked over a single fire, and the top-most pot cooks first—a divine defiance of physics.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Guided Darshan Assistance CTA */}
                    <div className="text-center space-y-4 py-4 max-w-2xl mx-auto">
                        <h3 className="font-serif text-2xl md:text-3xl font-bold text-amber-950">
                            Experience divine ease with Guided Darshan Assistance
                        </h3>
                        <p className="text-stone-600 text-sm md:text-base leading-relaxed">
                            A knowledgeable Pandit Ji will accompany you, guide you through the temple, and share insights about the temple’s history and significance, prioritizing tranquility and reverence.
                        </p>
                        <div className="pt-2">
                            <Button
                                onClick={() => handleBooking("Jagannath Puri Guided Darshan Assistance")}
                                className="bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-orange-700 text-white font-bold px-8 py-3.5 rounded-full text-base shadow-md"
                            >
                                Start Your Yatra
                            </Button>
                        </div>
                    </div>

                    {/* Packages Section */}
                    <div className="bg-stone-100 py-12 rounded-3xl p-6 md:p-10">
                        <div className="text-center mb-8">
                            <h2 className="font-display text-3xl md:text-4xl font-bold text-gray-900 mb-3">Available Yatra Packages</h2>
                            <div className="h-1 w-20 bg-orange-500 mx-auto rounded-full" />
                        </div>

                        <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                            {packages.map((pkg, index) => (
                                <div key={index} className="bg-white rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-all hover:-translate-y-1 flex flex-col border border-stone-200">
                                    <div className="bg-orange-600 p-4 text-white text-center">
                                        <h3 className="font-bold text-lg">{pkg.title}</h3>
                                    </div>
                                    <div className="p-6 flex-grow flex flex-col">
                                        <div className="flex items-center gap-2 text-gray-500 mb-4 bg-stone-50 p-2 rounded-lg justify-center">
                                            <Clock className="w-4 h-4" />
                                            <span className="font-medium text-sm">{pkg.duration}</span>
                                        </div>

                                        <ul className="space-y-3 mb-8 flex-grow">
                                            {pkg.highlights.map((highlight, idx) => (
                                                <li key={idx} className="flex gap-3 text-sm text-gray-600">
                                                    <div className="flex-shrink-0 mt-0.5"><CheckCircle2 className="w-4 h-4 text-green-600" /></div>
                                                    <span>{highlight}</span>
                                                </li>
                                            ))}
                                        </ul>

                                        <a
                                            href="tel:+919311973199"
                                            className="inline-flex items-center justify-center gap-2 text-orange-600 font-bold hover:text-orange-700 transition-colors mb-4"
                                        >
                                            <Phone className="w-5 h-5" />
                                            +91 87969 73199
                                        </a>
                                        <Button onClick={() => handleBooking(pkg.title)} className="w-full bg-stone-900 hover:bg-stone-800 text-white font-bold py-4 mt-auto">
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

                    {/* Bottom Legal Disclaimer */}
                    <div className="text-center text-xs text-stone-500 pt-4 pb-6">
                        <p>
                            Note: This information is advisory and aligned with official sources. Final entry, timings, and policies are subject to local administration and temple rules. We do not promise queue-jumping or guaranteed entry.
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
                                    Jagannath Puri Darshan Advisory – Essential Yatra Guidelines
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
                            {/* Section 1: What to Expect (and How We Help) */}
                            <div className="space-y-3">
                                <h4 className="font-bold text-base text-amber-950 flex items-center gap-2 border-b border-stone-200 pb-2">
                                    <Clock className="w-5 h-5 text-amber-600" /> What to Expect (and How We Help)
                                </h4>
                                <div className="grid md:grid-cols-2 gap-4 text-xs md:text-sm">
                                    <div className="bg-amber-50/70 p-4 rounded-xl border border-amber-200/80">
                                        <strong className="text-amber-950 block mb-1">Best Hours, Smoother Flow:</strong>
                                        <p className="text-stone-700 leading-relaxed">Experience darshan during early morning first light or the midafternoon lull. Naman Darshan aligns your time slot and walking route with real-time crowd patterns for a comfortable visit.</p>
                                    </div>
                                    <div className="bg-amber-50/70 p-4 rounded-xl border border-amber-200/80">
                                        <strong className="text-amber-950 block mb-1">Rath Yatra Viewing, Safely:</strong>
                                        <p className="text-stone-700 leading-relaxed">View the Rath Yatra from barriered stretches along Bada Danda while avoiding crowded junctions. We pre-mark a family regroup spot and a convenient side exit for safety.</p>
                                    </div>
                                    <div className="bg-amber-50/70 p-4 rounded-xl border border-amber-200/80">
                                        <strong className="text-amber-950 block mb-1">Mahaprasad, the Right Way:</strong>
                                        <p className="text-stone-700 leading-relaxed">Purchase Mahaprasad only at official counters. We provide guidance on serving portions, suitable containers to carry, and tips for cashless quick payments.</p>
                                    </div>
                                    <div className="bg-amber-50/70 p-4 rounded-xl border border-amber-200/80">
                                        <strong className="text-amber-950 block mb-1">Dress, Decorum, and Do’s:</strong>
                                        <p className="text-stone-700 leading-relaxed">Wear modest attire and follow footwear protocols near sanctified areas. Drones and filming in restricted zones are prohibited. Your group will be briefed thoroughly before departure.</p>
                                    </div>
                                </div>

                                {/* Social Update Callout */}
                                <div className="mt-4 bg-blue-50/90 border border-blue-200 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                                    <div className="flex items-center gap-3">
                                        <div className="w-8 h-8 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-xs flex-shrink-0">
                                            f
                                        </div>
                                        <div>
                                            <h5 className="font-bold text-stone-900">Explore Real-time Updates</h5>
                                            <p className="text-stone-600 text-xs">Follow Naman Darshan on Facebook for live crowd updates & announcements.</p>
                                        </div>
                                    </div>
                                    <a
                                        href="https://www.facebook.com/share/r/19DTG3r947/?mibextid=wwXIfr"
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs px-3.5 py-2 rounded-lg transition-colors whitespace-nowrap self-start sm:self-auto"
                                    >
                                        <span>Watch Video Updates</span>
                                        <ExternalLink className="w-3.5 h-3.5" />
                                    </a>
                                </div>
                            </div>

                            {/* Section 2: Your Personalized Microplan */}
                            <div className="space-y-3 pt-2">
                                <h4 className="font-bold text-base text-amber-950 flex items-center gap-2 border-b border-stone-200 pb-2">
                                    <MapPin className="w-5 h-5 text-amber-600" /> Your Personalized Microplan (Created by Us)
                                </h4>
                                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                                    <div className="bg-amber-50/60 p-3.5 rounded-xl border border-amber-200/70">
                                        <strong className="text-amber-900 block mb-1">Meet Point & Route:</strong>
                                        <p className="text-stone-700 leading-relaxed">Location pin and gentler approach paths for elders and children.</p>
                                    </div>
                                    <div className="bg-amber-50/60 p-3.5 rounded-xl border border-amber-200/70">
                                        <strong className="text-amber-900 block mb-1">Time Bands:</strong>
                                        <p className="text-stone-700 leading-relaxed font-mono">“Go now” or “Wait 20 mins” based on live crowd data.</p>
                                    </div>
                                    <div className="bg-amber-50/60 p-3.5 rounded-xl border border-amber-200/70">
                                        <strong className="text-amber-900 block mb-1">Egress Points:</strong>
                                        <p className="text-stone-700 leading-relaxed">Two clean exit points pre-flagged on your group route map.</p>
                                    </div>
                                    <div className="bg-amber-50/60 p-3.5 rounded-xl border border-amber-200/70">
                                        <strong className="text-amber-900 block mb-1">Essentials Kit:</strong>
                                        <p className="text-stone-700 leading-relaxed">Water, cap, small change, IDs, and clean containers checklist.</p>
                                    </div>
                                </div>
                            </div>

                            {/* Section 3: Fast FAQs */}
                            <div className="space-y-3 pt-2">
                                <h4 className="font-bold text-base text-amber-950 flex items-center gap-2 border-b border-stone-200 pb-2">
                                    <HelpCircle className="w-5 h-5 text-amber-600" /> Fast FAQs with Our Assistance
                                </h4>
                                <div className="space-y-2 text-xs">
                                    <div className="bg-stone-50 p-3 rounded-xl border border-stone-200">
                                        <strong className="text-stone-900 block">Best Time Today?</strong>
                                        <p className="text-stone-700">Generally early morning just after opening or midafternoon lull. Confirmed day-of based on live flow.</p>
                                    </div>
                                    <div className="bg-stone-50 p-3 rounded-xl border border-stone-200">
                                        <strong className="text-stone-900 block">VIP / Skip-the-Queue Access?</strong>
                                        <p className="text-stone-700">No guaranteed skip-the-queue anywhere. Planning & on-ground assistance only.</p>
                                    </div>
                                    <div className="bg-stone-50 p-3 rounded-xl border border-stone-200">
                                        <strong className="text-stone-900 block">Where to Stand for Rath Yatra?</strong>
                                        <p className="text-stone-700">Recommended barriered segments along Bada Danda; safe-zone map & regroup point shared with your group.</p>
                                    </div>
                                </div>
                            </div>

                            {/* Section 4: CTA Callout */}
                            <div className="bg-gradient-to-r from-amber-600 to-orange-600 rounded-2xl p-5 text-white flex flex-col sm:flex-row items-center justify-between gap-4 shadow-md">
                                <div>
                                    <h5 className="font-bold text-base md:text-lg">Plan Your Respectful Darshan with Assistance</h5>
                                    <p className="text-amber-100 text-xs">Official advisory and dedicated ground assistance by Naman Darshan.</p>
                                </div>
                                <Button
                                    onClick={() => {
                                        setShowFullAdvisory(false);
                                        handleBooking("Jagannath Puri Advisory Plan");
                                    }}
                                    className="bg-stone-900 hover:bg-stone-800 text-white font-bold px-6 py-3 rounded-full text-xs md:text-sm shadow-md whitespace-nowrap"
                                >
                                    Plan Your Jagannath Yatra Darshan - Book Now
                                </Button>
                            </div>

                            {/* Disclaimer Note */}
                            <div className="text-xs text-amber-900 bg-amber-50 p-3 rounded-lg border border-amber-200/80 leading-relaxed">
                                <strong>Note:</strong> This information is advisory and aligned with official sources. Final entry, timings, and policies are subject to local administration and temple rules. We do not promise queue-jumping or guaranteed entry.
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default JagannathYatra;


