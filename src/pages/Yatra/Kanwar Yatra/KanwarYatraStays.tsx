import React, { useState, useEffect } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SEO from "@/components/SEO";
import { Link, useSearchParams, useNavigate, useParams } from "react-router-dom";
import AccommodationBookingModal from "@/components/booking/AccommodationBookingModal";
import { getApiUrl } from "@/utils/api";
import { Search, MapPin, Building2, ShieldCheck, Clock, ArrowRight, Eye, Phone, HelpCircle } from "lucide-react";

interface Stay {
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
  images: string[];
  phoneNumber?: string;
}

interface KanwarYatraStaysProps {
  initialCity?: string;
}

const KanwarYatraStays: React.FC<KanwarYatraStaysProps> = ({ initialCity }) => {
  const { city } = useParams<{ city?: string }>();
  const navigate = useNavigate();
  const activeCity = initialCity || (city ? city.charAt(0).toUpperCase() + city.slice(1).toLowerCase() : undefined);

  const [stays, setStays] = useState<Stay[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [searchParams, setSearchParams] = useSearchParams();
  const [searchTerm, setSearchTerm] = useState(searchParams.get("searchTerm") || "");
  const [selectedState, setSelectedState] = useState("All");
  const [selectedType, setSelectedType] = useState("All");
  const [selectedPlace, setSelectedPlace] = useState(activeCity || "All");
  const [selectedStayForModal, setSelectedStayForModal] = useState<Stay | null>(null);
  
  const formId = "kanwar-yatra-stay-booking";
  const [activeStayName, setActiveStayName] = useState("Kanwar Yatra Stay");
  const [activeStayId, setActiveStayId] = useState("kanwar-yatra-stays");
  const isBookingOpen = searchParams.get("form") === formId;

  useEffect(() => {
    if (activeCity) {
      setSelectedPlace(activeCity);
    }
  }, [activeCity]);

  // Permanently redirect legacy ?searchTerm= URLs to clean city route URLs
  useEffect(() => {
    const rawSearchTerm = searchParams.get("searchTerm");
    if (rawSearchTerm) {
      const termLower = rawSearchTerm.toLowerCase();
      if (termLower === "haridwar") {
        navigate("/kanwar-yatra-2026/stays/haridwar", { replace: true });
      } else if (termLower === "deoghar") {
        navigate("/kanwar-yatra-2026/stays/deoghar", { replace: true });
      } else {
        navigate(`/kanwar-yatra-2026/stays/city/${termLower}`, { replace: true });
      }
    }
  }, [searchParams, navigate]);

  useEffect(() => {
    fetchStays();
  }, []);

  const fetchStays = async () => {
    try {
      setLoading(true);
      const res = await fetch(getApiUrl("/api/kanwar-stays"));
      const data = await res.json();
      if (data.success && Array.isArray(data.data)) {
        setStays(data.data);
      } else if (Array.isArray(data)) {
        setStays(data);
      } else {
        setStays([]);
      }
    } catch (err) {
      console.error("Error loading Kanwar stays:", err);
      setError(true);
    } finally {
      setLoading(false);
    }
  };

  const handleBookingOpen = (stayItem: Stay) => {
    setSelectedStayForModal(stayItem);
    setActiveStayName(stayItem.name);
    setActiveStayId(stayItem._id);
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

  // Get all unique places from the stays list
  const uniquePlaces = ["All", ...Array.from(new Set(stays.map((s) => s.temple).filter(Boolean)))];

  // Get all unique states from the stays list
  const uniqueStates = ["All", ...Array.from(new Set(stays.map((s) => s.state).filter(Boolean)))];

  const filteredStays = stays.filter((stay) => {
    const matchesSearch = 
      stay.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      stay.temple.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (stay.subtitle || "").toLowerCase().includes(searchTerm.toLowerCase());
      
    const matchesState = selectedState === "All" || stay.state === selectedState;
    const matchesType = selectedType === "All" || stay.type === selectedType;
    const matchesPlace = selectedPlace === "All" || stay.temple === selectedPlace;

    return matchesSearch && matchesState && matchesType && matchesPlace;
  });

  return (
    <div className="min-h-screen flex flex-col bg-orange-50/30">
      <SEO
        title="Kanwar Yatra 2026 Stays | Verified Dharamshalas & Hotels"
        description="Book verified Dharamshalas, Ashrams, and budget hotels along the Kanwar Yatra route in Haridwar, Roorkee, Muzaffarnagar, Shamli, Baghpat, and Karnal."
        keywords={[
          "kanwar yatra stays",
          "kanwar yatra dharamshalas",
          "haridwar stays kanwar yatra",
          "kanwar route hotels",
          "naman verified dharamshalas",
        ]}
      />
      <Header />
      
      <AccommodationBookingModal
        isOpen={isBookingOpen}
        onClose={handleBookingClose}
        templeName={selectedStayForModal?.temple || "Haridwar Kanwar Route"}
        propertyName={selectedStayForModal?.name || activeStayName}
        accommodationType={selectedStayForModal?.type || "Dharamshala"}
      />

      <main className="flex-grow pb-24" style={{ paddingTop: "var(--header-height)" }}>
        {/* ================= HERO BANNER ================= */}
        <div className="relative bg-gradient-to-br from-red-950 via-red-900 to-amber-950 text-white py-16 px-6 sm:px-10 overflow-hidden shadow-md">
          {/* Decorative pattern overlay */}
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(circle_at_70%_120%,#fdba74_0%,transparent_50%)]" />
          <div className="absolute inset-0 bg-gradient-to-t from-red-950/70 to-transparent" />
          
          <div className="relative max-w-6xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div className="max-w-2xl space-y-6">
              <div>
                <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] font-semibold text-orange-400 mb-4">
                  <span className="w-6 h-px bg-orange-400" />
                  Pilgrimage Accommodations
                </div>
                <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl font-bold leading-tight text-white">
                  Kanwar Yatra 2026 Stays & Dharamshalas
                </h1>
                <p className="text-orange-100/90 leading-relaxed mt-4 text-sm sm:text-base">
                  Find clean, secure, and yatri-friendly accommodations along the holy routes. Explore verified hotels, ashrams, and community dharamshalas with private ghat access and pure vegetarian food options.
                </p>
              </div>
              
              <div className="flex flex-wrap gap-4 pt-2">
                <Link
                  to="/kanwar-yatra-2026/routes"
                  className="inline-flex items-center justify-center gap-2 text-white font-semibold px-6 py-3 rounded-full border border-white/20 bg-white/10 backdrop-blur-sm hover:bg-white/20 transition text-sm text-center"
                >
                  View Route Maps
                </Link>
                <Link
                  to="/kanwar-yatra"
                  className="inline-flex items-center justify-center gap-2 text-amber-950 font-bold px-6 py-3 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 hover:from-amber-300 hover:to-orange-400 transition text-sm text-center"
                >
                  Yatra Full Guide
                </Link>
              </div>
            </div>
            
            {/* Mahadev Trishul SVG on the right side */}
            <div className="hidden md:flex justify-center items-center shrink-0 pr-8">
              <svg viewBox="0 0 100 150" className="w-36 h-52 text-orange-400/20 fill-current hover:text-orange-400/40 transition-colors duration-500 filter drop-shadow-[0_0_15px_rgba(251,146,60,0.2)]">
                {/* Spear Tip */}
                <path d="M 50 10 L 53 32 C 53 32, 51 35, 50 35 C 49 35, 47 32, 47 32 Z" />
                {/* Center Staff */}
                <rect x="49" y="32" width="2" height="110" rx="1" />
                {/* Left Prong */}
                <path d="M 50 48 C 30 48, 22 36, 22 22 C 22 32, 28 58, 50 58 Z" />
                {/* Right Prong */}
                <path d="M 50 48 C 70 48, 78 36, 78 22 C 78 32, 72 58, 50 58 Z" />
                {/* Damru (Double-headed drum) */}
                <path d="M 45 68 L 55 68 L 47 78 L 55 78 Z" className="text-orange-500/30" />
                {/* Ribbon/Saffron Flag */}
                <path d="M 50 82 C 58 82, 68 78, 74 86 C 68 90, 58 88, 50 90 Z" className="text-amber-500/40" />
              </svg>
            </div>
          </div>
        </div>

        {/* ================= FILTERS PANEL ================= */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 -mt-6 relative z-20">
          <div className="bg-white rounded-2xl border border-stone-200 shadow-xl p-5 md:p-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Search Bar */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-stone-400 w-5 h-5" />
                <input
                  type="text"
                  placeholder="Search by property name or city..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 text-sm transition"
                />
              </div>

              {/* State Filter */}
              <div>
                <select
                  value={selectedState}
                  onChange={(e) => setSelectedState(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 text-sm transition"
                >
                  <option value="All">Select State</option>
                  {uniqueStates.filter(s => s !== "All").map((state) => (
                    <option key={state} value={state}>
                      {state === "UP" ? "Uttar Pradesh (UP)" : state}
                    </option>
                  ))}
                </select>
              </div>

              {/* Type Filter */}
              <div>
                <select
                  value={selectedType}
                  onChange={(e) => setSelectedType(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl border border-stone-200 bg-stone-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-orange-500/20 text-sm transition"
                >
                  <option value="All">All Accommodation Types</option>
                  <option value="Dharamshala">Dharamshala</option>
                  <option value="Ashram">Ashram</option>
                  <option value="Hotel">Hotel</option>
                </select>
              </div>
            </div>
            
            {/* Active filters status summary */}
            {(searchTerm || selectedState !== "All" || selectedType !== "All" || selectedPlace !== "All") && (
              <div className="flex items-center justify-between mt-4 pt-3 border-t border-stone-100 text-xs text-stone-500">
                <div>
                  Showing {filteredStays.length} stays matching active filters
                </div>
                <button
                  onClick={() => {
                    setSearchTerm("");
                    setSelectedState("All");
                    setSelectedType("All");
                    setSelectedPlace("All");
                    setSearchParams((prev) => {
                      const newParams = new URLSearchParams(prev);
                      newParams.delete("searchTerm");
                      return newParams;
                    }, { replace: true });
                  }}
                  className="text-orange-600 hover:text-orange-800 font-semibold"
                >
                  Clear All Filters
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Quick Places Filter Pills */}
        {uniquePlaces.length > 1 && (
          <div className="max-w-6xl mx-auto px-4 sm:px-6 mt-8">
            <div className="flex items-center gap-2 overflow-x-auto pb-2 no-scrollbar">
              <span className="text-xs font-extrabold text-stone-500 uppercase tracking-wider whitespace-nowrap mr-2 flex items-center gap-1">
                <MapPin size={13} className="text-orange-500" /> Filter by City/Place:
              </span>
              {uniquePlaces.map((place) => {
                const count = stays.filter((s) => place === "All" || s.temple === place).length;
                return (
                  <button
                    key={place}
                    onClick={() => {
                      setSelectedPlace(place);
                      if (place === "All") {
                        navigate("/kanwar-yatra-2026/stays");
                      } else if (place.toLowerCase() === "haridwar") {
                        navigate("/kanwar-yatra-2026/stays/haridwar");
                      } else if (place.toLowerCase() === "deoghar") {
                        navigate("/kanwar-yatra-2026/stays/deoghar");
                      } else {
                        navigate(`/kanwar-yatra-2026/stays/city/${place.toLowerCase()}`);
                      }
                    }}
                    className={`px-4 py-2 rounded-full text-xs font-bold transition-all whitespace-nowrap border flex items-center gap-2 shadow-sm ${
                      selectedPlace === place
                        ? "bg-orange-600 text-white border-orange-600 shadow-md transform scale-[1.02]"
                        : "bg-white text-stone-700 border-stone-200 hover:border-orange-300 hover:bg-orange-50/20"
                    }`}
                  >
                    <span>{place === "All" ? "All Places" : place}</span>
                    <span className={`inline-flex items-center justify-center px-1.5 py-0.5 rounded-full text-[9px] font-black ${
                      selectedPlace === place
                        ? "bg-white/20 text-white"
                        : "bg-stone-100 text-stone-500"
                    }`}>
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ================= MAIN CONTENT LISTING ================= */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 mt-8">
          {loading ? (
            <div className="py-24 text-center">
              <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
              <p className="text-stone-500 font-medium">Loading pilgrimage accommodations...</p>
            </div>
          ) : error ? (
            <div className="py-16 text-center border border-red-200 rounded-2xl bg-red-50 max-w-xl mx-auto">
              <span className="text-4xl">⚠️</span>
              <h3 className="text-lg font-bold text-red-900 mt-2">Failed to load accommodations</h3>
              <p className="text-red-700 text-sm mt-1">Please check your network connection and try again.</p>
              <button
                onClick={fetchStays}
                className="mt-4 px-6 py-2 bg-red-950 text-white rounded-full text-sm font-semibold hover:bg-red-900 transition"
              >
                Retry
              </button>
            </div>
          ) : filteredStays.length === 0 ? (
            <div className="py-20 text-center border border-stone-200 rounded-2xl bg-white max-w-xl mx-auto shadow-sm">
              <Building2 className="w-12 h-12 text-stone-300 mx-auto mb-3" />
              <h3 className="text-lg font-bold text-stone-800">No accommodations found</h3>
              <p className="text-stone-500 text-sm mt-1">We couldn't find any stays matching your current criteria. Try widening your search or state filters.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredStays.map((stay) => (
                <div
                  key={stay._id}
                  className="group bg-white rounded-2xl border border-stone-200 shadow-sm overflow-hidden flex flex-col hover:shadow-xl hover:-translate-y-1 transition duration-300"
                >
                  {/* Image container */}
                  <div className="h-48 bg-stone-100 relative overflow-hidden shrink-0">
                    {stay.images && stay.images.length > 0 ? (
                      <img
                        src={stay.images[0]}
                        alt={stay.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-stone-400">
                        <Building2 className="w-12 h-12" />
                      </div>
                    )}
                    
                    {/* Tags overlay */}
                    <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
                      {stay.verified && (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 bg-emerald-600 text-white rounded-full text-[10px] font-bold uppercase tracking-wider shadow-sm">
                          <ShieldCheck size={11} /> Naman Verified
                        </span>
                      )}
                      <span className="inline-flex items-center px-2.5 py-1 bg-orange-600 text-white rounded-full text-[10px] font-bold uppercase tracking-wider shadow-sm w-fit">
                        {stay.type}
                      </span>
                    </div>
                    
                    {/* Price Tag Overlay */}
                    <div className="absolute bottom-3 right-3 bg-stone-900/80 backdrop-blur-sm text-white px-3 py-1.5 rounded-lg text-xs font-bold shadow-sm">
                      Starting ₹{stay.price}
                    </div>
                  </div>
                  
                  {/* Content container */}
                  <div className="p-5 flex-grow flex flex-col justify-between">
                    <div>
                      {/* State tag + location */}
                      <div className="flex items-center gap-1 text-stone-500 text-xs font-semibold mb-2">
                        <MapPin size={14} className="text-orange-500 shrink-0" />
                        <span>{stay.temple}, {stay.state} Route</span>
                      </div>
                      
                      {/* Name */}
                      <h3 className="font-serif text-lg font-bold text-stone-900 group-hover:text-orange-600 transition leading-tight mb-2">
                        {stay.name}
                      </h3>
                      
                      {/* Subtitle */}
                      {stay.subtitle && (
                        <p className="text-stone-600 text-xs leading-relaxed line-clamp-2 mb-4">
                          {stay.subtitle}
                        </p>
                      )}
                      
                      {/* Walking time & Distance */}
                      {(stay.walkingTime || stay.distance) && (
                        <div className="flex flex-wrap gap-x-4 gap-y-1.5 border-t border-stone-100 pt-3 mb-4">
                          {stay.walkingTime && (
                            <div className="flex items-center gap-1 text-stone-600 text-[11px]">
                              <Clock size={12} className="text-orange-400" />
                              <span>{stay.walkingTime} walk to ghat</span>
                            </div>
                          )}
                          {stay.distance && (
                            <div className="flex items-center gap-1 text-stone-600 text-[11px]">
                              <MapPin size={12} className="text-orange-400" />
                              <span>{stay.distance} from holy site</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                    
                    {/* Actions */}
                    <div className="grid grid-cols-2 gap-3 pt-3 border-t border-stone-100">
                      <Link
                        to={`/kanwar-yatra-2026/stays/${stay.slug}`}
                        className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl border border-stone-200 hover:border-orange-500 hover:text-orange-600 text-stone-700 text-xs font-bold transition"
                      >
                        <Eye size={14} /> Details
                      </Link>
                      <button
                        onClick={() => handleBookingOpen(stay)}
                        className="inline-flex items-center justify-center gap-1.5 py-2.5 rounded-xl bg-orange-600 hover:bg-orange-700 text-white text-xs font-bold shadow-sm transition"
                      >
                        Book Now
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default KanwarYatraStays;
