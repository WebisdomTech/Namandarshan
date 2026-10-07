import { useEffect, useState } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { Helmet } from 'react-helmet-async';
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SEO from "@/components/SEO";
import { Offering } from "./data";
import BookingModal from "./components/BookingModal";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Check, Sparkles, UserCheck, Video, ShieldCheck, Star, Loader2, Home, ChevronRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { getApiUrl } from "@/utils/api";
import { ShareGuide } from "@/components/common/ShareGuide";
import RichTextRenderer from "@/components/common/RichTextRenderer";
import { stripHtmlToText } from "@/utils/stripHtml";
import { usePageSchema } from "@/seo/schema/PageSchemaContext";
import NotFound from "@/pages/NotFound";

const ChadhavaDetails = () => {
    const { slug } = useParams();
    const navigate = useNavigate();
    const [offering, setOffering] = useState<Offering | null>(null);

    // Feeds the shared route graph with the offering this page describes.
    usePageSchema(
        offering
            ? {
                  pageType: "pujaDetail" as const,
                  title: offering.name,
                  service: { name: offering.name, description: offering.description ? stripHtmlToText(offering.description) : undefined },
                  faqsVisible: Boolean(offering.faqs?.length),
                  faqs: offering.faqs,
              }
            : null
    );
    const [isLoading, setIsLoading] = useState(true);
    const [isNotFound, setIsNotFound] = useState(false);
    const [allOfferings, setAllOfferings] = useState<Offering[]>([]);

    const [searchParams, setSearchParams] = useSearchParams();
    const formId = "chadhava-booking";
    const [isModalOpen, setIsModalOpen] = useState(searchParams.get("form") === formId);

    useEffect(() => {
        setIsModalOpen(searchParams.get("form") === formId);
    }, [searchParams]);

    const handleOpen = () => {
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

    useEffect(() => {
        if (!slug) return;
        if (slug === "36") {
            navigate("/chadhava/Maha-Swarnakarshana-Bhairavar-Homam-&-Dhanakarshana-Puja", { replace: true });
            return;
        }
        const fetchOffering = async () => {
            try {
                const response = await fetch(getApiUrl(`/api/chadhava/${slug}`));
                if (response.ok) {
                    const data = await response.json();
                    setOffering(data);
                } else {
                    setIsNotFound(true);
                }
            } catch (error) {
                console.error("Failed to fetch chadhava details:", error);
                setIsNotFound(true);
            } finally {
                setIsLoading(false);
            }
        };

        const fetchAllOfferings = async () => {
            try {
                const response = await fetch(getApiUrl("/api/chadhava"));
                if (response.ok) {
                    const data = await response.json();
                    setAllOfferings(data);
                }
            } catch (error) {
                console.error("Failed to fetch all chadhava offerings:", error);
            }
        };

        fetchOffering();
        fetchAllOfferings();
    }, [slug, navigate]);

    if (isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-background">
                <Loader2 className="w-10 h-10 animate-spin text-orange-500" />
            </div>
        );
    }

    if (isNotFound) {
        return <NotFound />;
    }

    if (!offering) return null;

    return (
        <div className="min-h-screen flex flex-col bg-background">
            <SEO
                title={offering.seoTitle || `${offering.name} - ${offering.templeName}`}
                keywords={offering.seoKeywords || ["Chadhava", "Temple Offering", "Online Donation", "Hindu Rituals", offering.name, offering.templeName]}
                description={offering.seoDescription || `Offer ${offering.name} at ${offering.templeName}. ${stripHtmlToText(offering.description)}`}
                image={offering.image}
            />
            <Header />

            <div className="flex-grow container mx-auto px-4 md:px-8 py-8 mt-32 md:mt-44 lg:mt-48">
                {/* Breadcrumb and Share */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                        <Link to="/" className="hover:text-orange-600 transition-colors">Home</Link>
                        <ChevronRight className="w-4 h-4" />
                        <Link to="/chadhava" className="hover:text-orange-600 transition-colors">Chadhava</Link>
                        <ChevronRight className="w-4 h-4" />
                        <span className="text-[#1a365d] font-medium">{offering.name}</span>
                    </div>
                    <ShareGuide 
                        pageTitle={offering.name} 
                        description={offering.seoDescription || stripHtmlToText(offering.description)?.slice(0, 160)}
                    />
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 mb-16">

                    {/* Left Column: Image */}
                    <div className="space-y-8 animate-fade-in">
                        <div className="relative rounded-3xl overflow-hidden shadow-2xl border-4 border-white aspect-[4/3]">
                            <img
                                src={offering.image}
                                alt={offering.name}
                                className="w-full h-full object-cover"
                            />
                            <div className="absolute top-4 right-4 bg-orange-500 text-white px-4 py-2 rounded-full text-sm font-bold shadow-lg">
                                {offering.tag}
                            </div>
                        </div>

                        {/* Description */}
                        <div>
                            <RichTextRenderer
                                content={offering.longDescription || offering.description}
                                className="text-xl text-muted-foreground leading-relaxed whitespace-pre-line mt-8"
                            />
                        </div>
                    </div>

                    {/* Right Column: Title, Features, CTA */}
                    <div className="space-y-8 animate-slide-up">
                        <div>
                            <h1 className="font-display text-4xl md:text-5xl font-bold text-[#1a365d] leading-tight mb-6">
                                Book {offering.name} at {offering.templeName}
                            </h1>
                        </div>

                        {/* Seva Inclusions */}
                        {offering.features && (
                            <div className="space-y-4">
                                <h2 className="font-display text-xl font-bold text-gray-900">What This Seva Includes</h2>
                                <div className="border border-dashed border-gray-300 rounded-xl p-6">
                                    <div className="space-y-4">
                                        {offering.features.map((feature, idx) => (
                                            <div key={idx} className="flex items-center gap-3">
                                                <div className="bg-[#22C55E] rounded-full p-1 flex-shrink-0">
                                                    <Check className="w-3 h-3 text-white stroke-[3]" />
                                                </div>
                                                <span className="text-gray-700 font-medium text-base">{feature}</span>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* CTA Section */}
                        <div className="mt-8">
                            <div className="flex flex-col items-start gap-6">
                                <Button
                                    size="lg"
                                    onClick={handleOpen}
                                    className="bg-[#FF7F50] hover:bg-[#FF6347] text-white rounded-full px-10 py-7 text-lg font-bold shadow-lg hover:shadow-orange-200"
                                >
                                    Book Seva Now <Sparkles className="ml-2 w-5 h-5" />
                                </Button>
                            </div>
                        </div>

                        {/* Power/Significance Box */}
                        {offering.significance && (
                            <div className="bg-[#FFF5F1] border-l-4 border-[#EA580C] rounded-r-xl p-6 mt-8">
                                <div className="flex items-center gap-2 mb-4">
                                    <span className="text-[#EA580C] font-bold text-2xl">ॐ</span>
                                    <h2 className="font-display text-xl font-bold text-[#9A3412]">
                                        Spiritual Significance of {offering.name}
                                    </h2>
                                </div>
                                <div className="space-y-4">
                                    {offering.significance.map((item, idx) => (
                                        <div key={idx}>
                                            <div className="text-gray-700 leading-relaxed text-sm">
                                                <span className="font-bold text-gray-900">{item.title}: </span>
                                                <RichTextRenderer content={item.description} className="inline" />
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Trust Indicators */}
                        <div className="border border-dashed border-gray-200 rounded-xl p-6 mt-8">
                            <div className="grid grid-cols-3 gap-4 text-center">
                                <div className="flex flex-col items-center gap-2">
                                    <UserCheck className="w-8 h-8 text-orange-500" />
                                    <span className="text-xs md:text-sm font-bold text-gray-600">Verified Pandits</span>
                                </div>
                                <div className="flex flex-col items-center gap-2">
                                    <Video className="w-8 h-8 text-orange-500" />
                                    <span className="text-xs md:text-sm font-bold text-gray-600">Live Sankalp Proof</span>
                                </div>
                                <div className="flex flex-col items-center gap-2">
                                    <ShieldCheck className="w-8 h-8 text-orange-500" />
                                    <span className="text-xs md:text-sm font-bold text-gray-600">100% Authentic</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Description & Significance (Full Width Below) */}

                        {/* Chadhava Service Disclaimer */}
<div className="border border-dashed border-gray-300 rounded-xl p-6 md:p-8 bg-gray-50 mt-8">
    <h2 className="font-display text-xl font-bold text-gray-900 mb-4">
        {offering.name} – Service Disclaimer
    </h2>
    <div className="space-y-4">
        <div>
            <h3 className="font-bold text-gray-900 text-sm mb-1">1. Independent Representative Service</h3>
            <p className="text-gray-600 text-sm leading-relaxed">
                Namandarshan is an independent, private platform that facilitates spiritual services for devotees. We are not a temple trust, nor are we affiliated with, endorsed by, or acting as official representatives of any temple administration or board.
            </p>
        </div>
        <div>
            <h3 className="font-bold text-gray-900 text-sm mb-1">2. Facilitation and Service Fees</h3>
            <p className="text-gray-600 text-sm leading-relaxed">
                Our Chadhava service acts strictly as a proxy, where our representatives make the offering at the temple on your behalf. The payment collected on Namandarshan includes the actual cost of the offering items (such as flowers, sweets, or garments) as well as our platform's facilitation and logistical fees.
            </p>
        </div>
        <div>
            <h3 className="font-bold text-gray-900 text-sm mb-1">3. Tax Exemptions and Receipts</h3>
            <p className="text-gray-600 text-sm leading-relaxed">
                Payments made for the Chadhava service through Namandarshan are for proxy facilitation and are not direct charitable donations to the temple trust. Therefore, these payments do not qualify for tax exemptions (such as Section 80G) unless explicitly stated otherwise with an official temple receipt.
            </p>
        </div>
        <div>
            <h3 className="font-bold text-gray-900 text-sm mb-1">4. Proof of Offering</h3>
            <p className="text-gray-600 text-sm leading-relaxed">
                While we execute every Chadhava with the utmost devotion and sincerity, temple rules often prohibit photography or videography inside the sanctum sanctorum. Consequently, Namandarshan may not always be able to provide digital media (photos/videos) as proof of the offering. We will provide updates based on our representative's confirmation of completion.
            </p>
        </div>
        <div>
            <h3 className="font-bold text-gray-900 text-sm mb-1">5. Sourcing of Chadhava Items</h3>
            <p className="text-gray-600 text-sm leading-relaxed">
                The items offered on your behalf are procured from local vendors surrounding the temple premises. Namandarshan ensures the items meet the standard requirements for temple offerings but does not manufacture these items.
            </p>
        </div>
        <div>
            <h3 className="font-bold text-gray-900 text-sm mb-1">6. Temple Timings and Restrictions</h3>
            <p className="text-gray-600 text-sm leading-relaxed">
                Chadhava executions are subject to temple operating hours, sudden administrative closures, VIP movements, or heavy crowds. In the event that an offering cannot be made on the exact requested date, Namandarshan will ensure it is completed on the next available auspicious day.
            </p>
        </div>
    </div>
</div>

                {/* Devotee Experiences */}
                {offering.reviews && offering.reviews.length > 0 && (
                    <div className="mt-24 pt-16 border-t border-gray-100">
                        <h2 className="font-display text-3xl font-bold text-center text-gray-900 mb-12">Devotee Experiences</h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {offering.reviews.map((review, idx) => (
                                <div key={idx} className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm">
                                    <div className="flex items-center justify-between mb-4">
                                        <div>
                                            <h4 className="font-bold text-gray-900">{review.name}</h4>
                                            <p className="text-sm text-gray-500">{review.location}</p>
                                        </div>
                                        <div className="flex items-center gap-1 bg-green-50 px-2 py-1 rounded">
                                            <span className="text-green-700 font-bold text-sm">{review.rating}</span>
                                            <Star className="w-3 h-3 text-green-700 fill-current" />
                                        </div>
                                    </div>
                                    <p className="text-gray-700 italic">"{review.comment}"</p>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Frequently Asked Questions */}
                {offering.faqs && offering.faqs.length > 0 && (
                    <div className="mt-24 pt-16 border-t border-gray-100 max-w-3xl mx-auto">
                        <h2 className="font-display text-3xl font-bold text-center text-gray-900 mb-12">Common Questions About {offering.name}</h2>
                        <Accordion type="single" collapsible className="w-full">
                            {offering.faqs.map((faq, idx) => (
                                <AccordionItem key={idx} value={`item-${idx}`}>
                                    <AccordionTrigger className="text-left font-medium text-gray-900 hover:text-orange-600 text-lg">
                                        <span>{faq.question}</span>
                                    </AccordionTrigger>
                                    <AccordionContent forceMount={true} className="text-gray-600 leading-relaxed">
                                        <RichTextRenderer content={faq.answer} />
                                    </AccordionContent>
                                </AccordionItem>
                            ))}
                        </Accordion>
                    </div>
                )}

                {/* Other Offerings / Related */}
                <div className="mt-24 pt-16 border-t border-gray-100">
                    <h2 className="font-display text-3xl font-bold text-center text-gray-900 mb-12">Other Sacred Offerings</h2>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        {allOfferings
                            .filter(o => o.id !== offering.id)
                            .map(item => (
                                <div
                                    key={item.id}
                                    className="group cursor-pointer"
                                    onClick={() => {
                                        const urlSlug = item.slug ? item.slug : item.id;
                                        navigate(`/chadhava/${urlSlug}`);
                                    }}
                                >
                                    <div className="overflow-hidden rounded-xl mb-4 aspect-video">
                                        <img
                                            src={item.image}
                                            alt={item.name}
                                            className="w-full h-full object-cover transform transition-transform duration-500 group-hover:scale-105"
                                        />
                                    </div>
                                    <h3 className="font-bold text-xl text-gray-900 group-hover:text-orange-600 transition-colors">{item.name}</h3>
                                    <span className="text-sm font-bold text-orange-500 mt-1 inline-block">{item.tag}</span>
                                </div>
                            ))}
                    </div>
                </div>

            </div>

            <BookingModal
                isOpen={isModalOpen}
                onClose={handleClose}
                selectedOffering={offering}
                termsContext="chadhava"
            />

            <Footer />
        </div>
    );
};

export default ChadhavaDetails;
