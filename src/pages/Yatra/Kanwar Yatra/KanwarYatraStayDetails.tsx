import React, { useState, useEffect } from "react";
import { useParams, useNavigate, useSearchParams, Link } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SEO from "@/components/SEO";
import { Helmet } from "react-helmet-async";
import AccommodationBookingModal from "@/components/booking/AccommodationBookingModal";
import { getApiUrl } from "@/utils/api";
import { 
  ChevronRight, Star, ShieldCheck, MapPin, Clock, Phone, Utensils, 
  Wind, Users, Accessibility, CheckCircle2, ChevronDown, Sparkles, 
  HelpCircle, ArrowLeft, Building2, Calendar, Share2 
} from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";

interface RoomType {
  typeName: string;
  capacity: string;
  priceRange: string;
  bestSuitableFor: string;
}

interface Attraction {
  name: string;
  distance: string;
  time: string;
}

interface FAQ {
  question: string;
  answer: string;
}

interface Review {
  name: string;
  rating: number;
  text: string;
}

interface StayDetails {
  _id: string;
  name: string;
  type: string;
  slug: string;
  temple: string;
  state: string;
  price: number;
  verified: boolean;
  walkingTime?: string;
  distance?: string;
  subtitle?: string;
  food?: string;
  ac?: string;
  occupancy?: string;
  accessibility?: string;
  phoneNumber?: string;
  images: string[];
  altTexts?: string[];
  
  // Premium details
  seoTitle?: string;
  seoKeywords?: string;
  h1?: string;
  metaDescription?: string;
  heroContent?: string;
  address?: string;
  about?: string;
  whyChoose?: string;
  checkInTime?: string;
  checkOutTime?: string;
  earlyCheckIn?: string;
  lateCheckOut?: string;
  amenities?: string;
  facilities?: string;
  whyBookNaman?: string;
  benefitsNaman?: string;
  rules?: string;
  
  // Arrays
  roomTypes?: RoomType[];
  attractions?: Attraction[];
  faqs?: FAQ[];
  reviews?: Review[];
  
  structuredData?: any;
}

const KanwarYatraStayDetails = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [stay, setStay] = useState<StayDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  
  const [searchParams, setSearchParams] = useSearchParams();
  const formId = "kanwar-yatra-stay-booking";
  const isBookingOpen = searchParams.get("form") === formId;

  useEffect(() => {
    if (!slug) return;
    fetchStayDetails();
  }, [slug]);

  const fetchStayDetails = async () => {
    try {
      setLoading(true);
      const res = await fetch(getApiUrl(`/api/kanwar-stays/slug/${slug}`));
      if (!res.ok) throw new Error("Stay not found");
      const data = await res.json();
      if (data.success && data.data) {
        setStay(data.data);
      } else if (data) {
        setStay(data);
      } else {
        setStay(null);
      }
    } catch (err) {
      console.error("Failed to load stay details:", err);
      setStay(null);
    } finally {
      setLoading(false);
    }
  };

  const handleBookingOpen = () => {
    setSearchParams((prev) => {
      const newParams = new URLSearchParams(prev);
      newParams.set("form", formId);
      return newParams;
    }, { replace: false });
  };

  const handleBookingClose = () => {
    setSearchParams((prev) => {
      const newParams = new URLSearchParams(prev);
      newParams.delete("form");
      return newParams;
    }, { replace: true });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-stone-50">
        <Header />
        <div className="flex-grow flex flex-col items-center justify-center">
          <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mb-4" />
          <p className="text-stone-600 font-medium">Loading accommodation details...</p>
        </div>
        <Footer />
      </div>
    );
  }

  if (!stay) {
    return (
      <div className="min-h-screen flex flex-col bg-stone-50">
        <Header />
        <div className="flex-grow flex flex-col items-center justify-center py-20 px-6 text-center">
          <Building2 className="w-16 h-16 text-stone-300 mb-4" />
          <h1 className="font-serif text-2xl font-bold text-stone-850 mb-2">Accommodation Not Found</h1>
          <p className="text-stone-500 max-w-sm mb-6">The stay details you are looking for might have been moved or updated.</p>
          <Button onClick={() => navigate("/kanwar-yatra-2026/stays")} className="bg-orange-600 hover:bg-orange-700 text-white rounded-full">
            Back to Stays Directory
          </Button>
        </div>
        <Footer />
      </div>
    );
  }

  const images = stay.images && stay.images.length > 0 ? stay.images : [""];
  const altTexts = stay.altTexts || [];

  return (
    <div className="min-h-screen flex flex-col bg-stone-50">
      <SEO
        title={stay.seoTitle || `${stay.name} | Kanwar Yatra Stays`}
        description={stay.metaDescription || stay.subtitle || `Book ${stay.name} - verified ${stay.type} in ${stay.temple} for Kanwar Yatra pilgrims.`}
        keywords={[
          ...(stay.seoKeywords?.split(",").map(k => k.trim()) || []),
          stay.name,
          stay.temple,
          stay.type,
          "kanwar yatra stay",
        ]}
      />
      
      {stay.structuredData && (
        <Helmet>
          <script type="application/ld+json">
            {typeof stay.structuredData === "string" ? stay.structuredData : JSON.stringify(stay.structuredData)}
          </script>
        </Helmet>
      )}

      <Header />
      
      <AccommodationBookingModal
        isOpen={isBookingOpen}
        onClose={handleBookingClose}
        templeName={stay.temple || "Haridwar Kanwar Route"}
        propertyName={stay.name}
        accommodationType={stay.type || "Dharamshala"}
      />

      <main className="flex-grow pb-24" style={{ paddingTop: "var(--header-height)" }}>
        {/* ================= BREADCRUMBS ================= */}
        <div className="bg-[#fffdf4] py-3 border-b border-stone-200 shadow-sm w-full mb-8">
          <div className="container mx-auto px-4 max-w-7xl">
            <div className="flex items-center gap-2 text-xs sm:text-sm text-stone-500 flex-wrap">
              <Link to="/" className="hover:text-orange-600 transition-colors">Home</Link>
              <ChevronRight className="w-4 h-4" />
              <Link to="/kanwar-yatra" className="hover:text-orange-600 transition-colors">Kanwar Yatra</Link>
              <ChevronRight className="w-4 h-4" />
              <Link to="/kanwar-yatra-2026/stays" className="hover:text-orange-600 transition-colors">Stays</Link>
              <ChevronRight className="w-4 h-4" />
              <span className="text-stone-900 font-medium truncate">{stay.name}</span>
            </div>
          </div>
        </div>

        {/* ================= MAIN DETAIL GRID ================= */}
        <div className="container mx-auto px-4 max-w-7xl">
          <div className="flex flex-col lg:flex-row gap-8 items-start">
            
            {/* LEFT COLUMN: Media & Content Description */}
            <div className="w-full lg:w-[65%] space-y-8">
              {/* Header Info */}
              <div className="space-y-4">
                <div className="flex flex-wrap gap-2 items-center">
                  <span className="inline-flex items-center px-2.5 py-1 bg-orange-600 text-white rounded-full text-[10px] font-bold uppercase tracking-wider shadow-sm">
                    {stay.type}
                  </span>
                  {stay.verified && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-600 text-white rounded-full text-[10px] font-bold uppercase tracking-wider shadow-sm">
                      <ShieldCheck size={11} /> Naman Verified Property
                    </span>
                  )}
                </div>
                
                <h1 className="font-serif text-3xl sm:text-4xl font-bold text-stone-900 leading-tight">
                  {stay.h1 || stay.name}
                </h1>
                
                {stay.subtitle && (
                  <p className="text-lg text-stone-600 leading-relaxed font-serif italic">
                    "{stay.subtitle}"
                  </p>
                )}
                
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-stone-600 pt-2">
                  <div className="flex items-center gap-1.5">
                    <MapPin size={16} className="text-orange-500 shrink-0" />
                    <span className="font-medium">{stay.temple}, {stay.state} Route</span>
                  </div>
                  {stay.walkingTime && (
                    <div className="flex items-center gap-1.5">
                      <Clock size={16} className="text-orange-500 shrink-0" />
                      <span>{stay.walkingTime} walk to ghat</span>
                    </div>
                  )}
                  {stay.distance && (
                    <div className="flex items-center gap-1.5">
                      <MapPin size={16} className="text-orange-500 shrink-0" />
                      <span>{stay.distance} from holy site</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Media Gallery / Slider */}
              <div className="space-y-3">
                <div className="relative aspect-video rounded-3xl overflow-hidden shadow-md border border-stone-200 bg-stone-100">
                  {images[activeImageIndex] ? (
                    <img 
                      src={images[activeImageIndex]} 
                      alt={altTexts[activeImageIndex] || stay.name} 
                      className="w-full h-full object-cover transition-all duration-300"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-stone-400">
                      <Building2 className="w-20 h-20" />
                    </div>
                  )}
                </div>
                
                {/* Thumbnails list */}
                {images.length > 1 && (
                  <div className="flex gap-2 overflow-x-auto pb-2 no-scrollbar">
                    {images.map((img, idx) => (
                      <button
                        key={idx}
                        onClick={() => setActiveImageIndex(idx)}
                        className={`w-20 h-20 rounded-xl overflow-hidden shrink-0 border-2 transition ${
                          activeImageIndex === idx ? "border-orange-500 shadow-sm" : "border-transparent hover:border-stone-300"
                        }`}
                      >
                        <img src={img} alt={`Thumb ${idx + 1}`} className="w-full h-full object-cover" />
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {/* Quick Specs Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-5 bg-white border border-stone-200 rounded-2xl shadow-sm">
                <div className="space-y-1 text-center sm:text-left">
                  <div className="text-[10px] uppercase font-bold text-stone-400">Food Option</div>
                  <div className="flex items-center justify-center sm:justify-start gap-1.5 text-stone-850 font-bold text-sm">
                    <Utensils size={16} className="text-orange-500" />
                    <span>{stay.food || "Pure Veg"}</span>
                  </div>
                </div>
                
                <div className="space-y-1 text-center sm:text-left border-l border-stone-100 sm:pl-4">
                  <div className="text-[10px] uppercase font-bold text-stone-400">Air Conditioning</div>
                  <div className="flex items-center justify-center sm:justify-start gap-1.5 text-stone-850 font-bold text-sm">
                    <Wind size={16} className="text-orange-500" />
                    <span>{stay.ac || "No AC"}</span>
                  </div>
                </div>
                
                <div className="space-y-1 text-center sm:text-left border-l border-stone-100 pl-0 sm:pl-4">
                  <div className="text-[10px] uppercase font-bold text-stone-400">Occupancy</div>
                  <div className="flex items-center justify-center sm:justify-start gap-1.5 text-stone-850 font-bold text-sm">
                    <Users size={16} className="text-orange-500" />
                    <span>{stay.occupancy || "All Yatris"}</span>
                  </div>
                </div>
                
                <div className="space-y-1 text-center sm:text-left border-l border-stone-100 pl-0 sm:pl-4">
                  <div className="text-[10px] uppercase font-bold text-stone-400">Accessibility</div>
                  <div className="flex items-center justify-center sm:justify-start gap-1.5 text-stone-850 font-bold text-sm">
                    <Accessibility size={16} className="text-orange-500" />
                    <span>{stay.accessibility || "Standard"}</span>
                  </div>
                </div>
              </div>

              {/* About section */}
              {stay.about && (
                <div className="bg-white p-6 md:p-8 rounded-2xl border border-stone-200 shadow-sm space-y-4">
                  <h3 className="font-display text-xl font-bold text-stone-900 flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-orange-600" />
                    About the Property
                  </h3>
                  <div 
                    className="text-stone-600 leading-relaxed text-sm prose prose-stone max-w-none"
                    dangerouslySetInnerHTML={{ __html: stay.about }}
                  />
                </div>
              )}

              {/* Why Choose Section */}
              {stay.whyChoose && (
                <div className="bg-white p-6 md:p-8 rounded-2xl border border-stone-200 shadow-sm space-y-4">
                  <h3 className="font-display text-xl font-bold text-stone-900 flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-orange-600" />
                    Why Pilgrims Choose This Stay
                  </h3>
                  <div 
                    className="text-stone-600 leading-relaxed text-sm prose prose-stone max-w-none"
                    dangerouslySetInnerHTML={{ __html: stay.whyChoose }}
                  />
                </div>
              )}

              {/* Room Categories & Rates Table */}
              {stay.roomTypes && stay.roomTypes.length > 0 && (
                <div className="bg-white p-6 md:p-8 rounded-2xl border border-stone-200 shadow-sm space-y-4">
                  <h3 className="font-display text-xl font-bold text-stone-900 flex items-center gap-2">
                    <Building2 className="w-5 h-5 text-orange-600" />
                    Available Room Configurations
                  </h3>
                  <div className="overflow-x-auto rounded-xl border border-stone-200">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="bg-orange-100 text-stone-950">
                          <th className="px-4 py-3 font-bold">Room Category</th>
                          <th className="px-4 py-3 font-bold">Capacity</th>
                          <th className="px-4 py-3 font-bold">Price Range</th>
                          <th className="px-4 py-3 font-bold">Suitable For</th>
                        </tr>
                      </thead>
                      <tbody>
                        {stay.roomTypes.map((room, idx) => (
                          <tr key={idx} className="odd:bg-white even:bg-stone-50 border-t border-stone-200">
                            <td className="px-4 py-3 font-semibold text-stone-900">{room.typeName}</td>
                            <td className="px-4 py-3 text-stone-600">{room.capacity}</td>
                            <td className="px-4 py-3 font-medium text-orange-700">{room.priceRange}</td>
                            <td className="px-4 py-3 text-stone-600 text-xs">{room.bestSuitableFor}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Amenities & Facilities list */}
              {stay.amenities && (
                <div className="bg-white p-6 md:p-8 rounded-2xl border border-stone-200 shadow-sm space-y-4">
                  <h3 className="font-display text-xl font-bold text-stone-900 flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-orange-600" />
                    Amenities & Services
                  </h3>
                  <div 
                    className="text-stone-600 leading-relaxed text-sm prose prose-stone max-w-none"
                    dangerouslySetInnerHTML={{ __html: stay.amenities }}
                  />
                </div>
              )}

              {/* Famous Nearby Attractions Table */}
              {stay.attractions && stay.attractions.length > 0 && (
                <div className="bg-white p-6 md:p-8 rounded-2xl border border-stone-200 shadow-sm space-y-4">
                  <h3 className="font-display text-xl font-bold text-stone-900 flex items-center gap-2">
                    <MapPin className="w-5 h-5 text-orange-600" />
                    Sightseeing & Route Attractions
                  </h3>
                  <div className="overflow-x-auto rounded-xl border border-stone-200">
                    <table className="w-full text-left border-collapse text-sm">
                      <thead>
                        <tr className="bg-stone-100 text-stone-950">
                          <th className="px-4 py-3 font-bold">Attraction</th>
                          <th className="px-4 py-3 font-bold">Distance</th>
                          <th className="px-4 py-3 font-bold">Approx. Time</th>
                        </tr>
                      </thead>
                      <tbody>
                        {stay.attractions.map((attr, idx) => (
                          <tr key={idx} className="odd:bg-white even:bg-stone-50 border-t border-stone-200">
                            <td className="px-4 py-3 font-semibold text-stone-900">{attr.name}</td>
                            <td className="px-4 py-3 text-stone-600">{attr.distance}</td>
                            <td className="px-4 py-3 text-stone-600">{attr.time}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* Why Book through Naman Darshan */}
              {stay.whyBookNaman && (
                <div className="bg-white p-6 md:p-8 rounded-2xl border border-stone-200 shadow-sm space-y-4">
                  <h3 className="font-display text-xl font-bold text-stone-900 flex items-center gap-2">
                    <ShieldCheck className="w-5 h-5 text-orange-600" />
                    Why Book Through Naman Darshan?
                  </h3>
                  <div 
                    className="text-stone-600 leading-relaxed text-sm prose prose-stone max-w-none"
                    dangerouslySetInnerHTML={{ __html: stay.whyBookNaman }}
                  />
                  {stay.benefitsNaman && (
                    <div 
                      className="text-stone-600 leading-relaxed text-xs border-t border-stone-100 pt-4 prose prose-stone max-w-none"
                      dangerouslySetInnerHTML={{ __html: stay.benefitsNaman }}
                    />
                  )}
                </div>
              )}

              {/* Guidelines & Rules */}
              {stay.rules && (
                <div className="bg-white p-6 md:p-8 rounded-2xl border border-stone-200 shadow-sm space-y-4">
                  <h3 className="font-display text-xl font-bold text-stone-900 flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-orange-600" />
                    Guidelines & Guest Rules
                  </h3>
                  <div 
                    className="text-stone-600 leading-relaxed text-sm prose prose-stone max-w-none"
                    dangerouslySetInnerHTML={{ __html: stay.rules }}
                  />
                </div>
              )}

              {/* FAQs Collapsible Accordion */}
              {stay.faqs && stay.faqs.length > 0 && (
                <div className="bg-white p-6 md:p-8 rounded-2xl border border-stone-200 shadow-sm space-y-4">
                  <h3 className="font-display text-xl font-bold text-stone-900 mb-6">Frequently Asked Questions</h3>
                  <Accordion type="single" collapsible className="w-full space-y-4">
                    {stay.faqs.map((faq, idx) => (
                      <AccordionItem key={idx} value={`item-${idx}`} className="bg-stone-50 border border-stone-150 px-6 rounded-xl">
                        <AccordionTrigger className="text-left font-semibold text-stone-900 hover:text-orange-600 py-4 text-sm">
                          <span>{faq.question}</span>
                        </AccordionTrigger>
                        <AccordionContent className="text-stone-600 leading-relaxed pb-4 text-xs">
                          {faq.answer}
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                </div>
              )}

              {/* Pilgrim Reviews */}
              {stay.reviews && stay.reviews.length > 0 && (
                <div className="bg-white p-6 md:p-8 rounded-2xl border border-stone-200 shadow-sm space-y-6">
                  <h3 className="font-display text-xl font-bold text-stone-900">Pilgrim Reviews</h3>
                  <div className="space-y-4">
                    {stay.reviews.map((rev, idx) => (
                      <div key={idx} className="p-4 rounded-xl bg-stone-50 border border-stone-100 space-y-2">
                        <div className="flex justify-between items-center">
                          <div className="font-bold text-stone-850 text-sm">{rev.name}</div>
                          <div className="flex gap-0.5 text-amber-500">
                            {Array.from({ length: rev.rating }).map((_, i) => (
                              <Star key={i} size={14} className="fill-current" />
                            ))}
                          </div>
                        </div>
                        <p className="text-stone-600 text-xs leading-relaxed italic">
                          "{rev.text}"
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            
            {/* RIGHT COLUMN: Booking Sidebar */}
            <div className="w-full lg:w-[35%] space-y-6 lg:sticky lg:top-[120px] z-30">
              
              {/* Address details */}
              {stay.address && (
                <div className="bg-gradient-to-br from-amber-50 to-[#fffdf4] p-6 rounded-2xl border border-amber-200/80 shadow-sm space-y-3 relative overflow-hidden">
                  <div className="absolute -right-12 -top-12 w-24 h-24 bg-amber-200/20 rounded-full blur-xl pointer-events-none" />
                  
                  <div className="flex items-center gap-2 border-b border-amber-100 pb-2">
                    <MapPin className="text-orange-600 shrink-0" size={18} />
                    <h4 className="font-serif font-bold text-stone-900 text-sm">Property Location</h4>
                  </div>
                  <p className="text-stone-700 text-xs sm:text-sm leading-relaxed font-sans font-medium">
                    {stay.address}
                  </p>
                </div>
              )}
              
              {/* Sidebar Booking Card */}
              <div className="bg-gradient-to-br from-orange-600 to-amber-700 text-white p-6 rounded-2xl shadow-md border border-orange-500/20 space-y-5 relative overflow-hidden">
                {/* Decorative elements */}
                <div className="absolute -right-8 -bottom-8 w-24 h-24 bg-white/10 rounded-full blur-xl pointer-events-none" />
                <div className="absolute -left-8 -top-8 w-24 h-24 bg-amber-500/20 rounded-full blur-xl pointer-events-none" />
                
                <div className="relative space-y-4">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 backdrop-blur-sm text-xs font-black uppercase tracking-wider">
                    <Sparkles className="w-3.5 h-3.5 text-yellow-300 fill-yellow-300" />
                    Special Yatra Support
                  </div>
                  
                  {/* Price Banner */}
                  <div className="bg-white/10 backdrop-blur-md border border-white/10 p-4 rounded-xl flex justify-between items-center">
                    <div>
                      <span className="text-stone-200 text-[10px] uppercase font-bold tracking-wider">Standard Rates</span>
                      <div className="text-white text-xs">Starting from</div>
                    </div>
                    <div className="text-right">
                      <span className="text-3xl font-extrabold font-display tracking-tight text-yellow-300">₹{stay.price}</span>
                      <span className="text-[10px] text-stone-200 block">/ night</span>
                    </div>
                  </div>
                  
                  <div className="space-y-2.5 pt-2 border-t border-white/10">
                    <div className="flex items-center gap-2.5 text-xs font-semibold">
                      <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center shrink-0">✓</div>
                      <span>Clean, Pilgrim-friendly Rooms</span>
                    </div>
                    <div className="flex items-center gap-2.5 text-xs font-semibold">
                      <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center shrink-0">✓</div>
                      <span>Luggage & Saffron Kanwar Storage</span>
                    </div>
                    <div className="flex items-center gap-2.5 text-xs font-semibold">
                      <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center shrink-0">✓</div>
                      <span>Pure Vegetarian Rest Halts</span>
                    </div>
                  </div>

                  <Button
                    onClick={handleBookingOpen}
                    className="w-full bg-white text-orange-700 hover:bg-orange-50 hover:text-orange-900 font-extrabold py-5 rounded-xl shadow-lg transition-all hover:scale-[1.02]"
                  >
                    Check Availability
                  </Button>
                  
                  {stay.phoneNumber && (
                    <a
                      href={`tel:${stay.phoneNumber}`}
                      className="flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl bg-orange-700/50 hover:bg-orange-750/70 border border-orange-500/30 text-xs font-bold text-white transition-all hover:scale-[1.02]"
                    >
                      <Phone size={14} className="text-yellow-300" />
                      <span>Contact Support: {stay.phoneNumber}</span>
                    </a>
                  )}
                </div>
              </div>

              {/* Timing details */}
              <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm space-y-4">
                <div className="flex items-center gap-2 border-b border-stone-100 pb-2">
                  <Clock className="text-orange-500 shrink-0" size={18} />
                  <h4 className="font-serif font-bold text-stone-900 text-sm">Check-in / Check-out</h4>
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-stone-50 p-3 rounded-xl border border-stone-100 text-center">
                    <div className="text-[10px] text-stone-400 uppercase font-bold tracking-wider">Standard Check-In</div>
                    <div className="text-stone-850 font-bold text-sm mt-1">{stay.checkInTime || "12:00 PM"}</div>
                  </div>
                  <div className="bg-stone-50 p-3 rounded-xl border border-stone-100 text-center">
                    <div className="text-[10px] text-stone-400 uppercase font-bold tracking-wider">Standard Check-Out</div>
                    <div className="text-stone-850 font-bold text-sm mt-1">{stay.checkOutTime || "11:00 AM"}</div>
                  </div>
                </div>
                
                {(stay.earlyCheckIn || stay.lateCheckOut) && (
                  <div className="border-t border-stone-100 pt-3 space-y-2 text-xs text-stone-500 leading-relaxed">
                    {stay.earlyCheckIn && (
                      <p><strong>Early Check-in:</strong> {stay.earlyCheckIn}</p>
                    )}
                    {stay.lateCheckOut && (
                      <p><strong>Late Check-out:</strong> {stay.lateCheckOut}</p>
                    )}
                  </div>
                )}
              </div>
            </div>

          </div>
        </div>
      </main>
      
      {/* Mobile Floating Book Now Bar */}
      <div className="fixed bottom-0 left-0 right-0 bg-white/95 backdrop-blur-md border-t border-stone-250/80 p-4 z-40 flex items-center justify-between gap-4 shadow-[0_-4px_16px_rgba(0,0,0,0.1)] lg:hidden safe-area-bottom">
        <div className="flex flex-col">
          <span className="text-[10px] text-stone-500 uppercase font-bold tracking-wider">Starting From</span>
          <div className="flex items-baseline gap-1">
            <span className="text-xl font-extrabold text-stone-900">₹{stay.price}</span>
            <span className="text-xs text-stone-500">/ night</span>
          </div>
        </div>
        <Button
          onClick={handleBookingOpen}
          className="bg-orange-600 hover:bg-orange-700 text-white font-extrabold py-3.5 px-6 rounded-xl shadow-md transition-transform active:scale-[0.98] text-sm"
        >
          Book Now
        </Button>
      </div>

      <Footer />
    </div>
  );
};

export default KanwarYatraStayDetails;
