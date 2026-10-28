import React, { useState } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SEO from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Globe, Flame, Sparkles, ShieldCheck, CheckCircle2, Clock, MapPin, 
  Phone, Mail, ArrowRight, Home, Building2, Video, CreditCard, 
  HelpCircle, MessageCircle, AlertTriangle, Coins, Award, Plane
} from "lucide-react";
import { 
  DiwaliPackage, DIWALI_PACKAGES, DIWALI_FAQS, 
  COUNTRIES_CONFIG, CountryConfig 
} from "./data/diwaliData";
import { DiwaliBookingModal } from "./components/DiwaliBookingModal";
import { DiwaliPricingSection } from "./components/DiwaliPricingSection";
import { DiwaliSamagriChecklist } from "./components/DiwaliSamagriChecklist";
import { DiwaliMantraGuide } from "./components/DiwaliMantraGuide";
import { DiwaliVidhiTimeline } from "./components/DiwaliVidhiTimeline";

const DiwaliPujaNRI: React.FC = () => {
  const [selectedCountry, setSelectedCountry] = useState<CountryConfig>(COUNTRIES_CONFIG[0]); // Default Singapore
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<DiwaliPackage>(DIWALI_PACKAGES[1]);
  const [defaultPujaType, setDefaultPujaType] = useState<"home" | "business">("home");
  const [defaultPujaMode, setDefaultPujaMode] = useState<"offline" | "online">("online");

  const openBooking = (pkg?: DiwaliPackage, type: "home" | "business" = "home", mode: "offline" | "online" = "online") => {
    if (pkg) setSelectedPackage(pkg);
    setDefaultPujaType(type);
    setDefaultPujaMode(mode);
    setIsModalOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-stone-950 text-stone-100 selection:bg-amber-500 selection:text-black">
      <SEO 
        title="Diwali Lakshmi-Ganesh Puja for NRIs 2026 | Singapore, UK, Canada, USA, UAE | Namandarshan"
        description="Connect with authentic Vedic Acharyas for traditional Diwali Lakshmi-Ganesh Puja abroad. Time-zone synchronized Muhurats, customs-friendly samagri, and 2-way interactive live puja for Singapore, UK, Canada, USA, and Australia."
        canonical="https://namandarshan.com/puja/diwali-puja-nri"
        keywords={[
          "Diwali puja in Singapore",
          "Diwali puja UK London",
          "Diwali puja Canada Toronto",
          "Diwali puja USA NRI",
          "Online Diwali puja for NRI",
          "Diwali lakshmi ganesh puja abroad",
          "Diwali pandit booking Singapore UK Canada",
          "International card payment Diwali puja"
        ]}
      />

      <Header />

      <main 
        className="flex-grow pb-20 space-y-16 md:space-y-24"
        style={{ paddingTop: "var(--header-height, 164px)" }}
      >
        {/* HERO SECTION FOR NRIS */}
        <section className="relative overflow-hidden pt-6 md:pt-8 pb-12 md:pb-16 bg-gradient-to-b from-stone-900 via-stone-950 to-stone-950 border-b border-amber-500/20">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-600/15 via-transparent to-transparent pointer-events-none" />

          <div className="container mx-auto px-4 relative z-10">
            {/* Cross-link banner to India page */}
            <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 px-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-300 mb-6">
              <span className="flex items-center gap-1.5 font-medium">
                <Flame className="w-4 h-4 text-amber-400 shrink-0" />
                Looking to book Diwali Puja for Home or Business in India?
              </span>
              <a href="/puja/diwali-lakshmi-puja" className="font-bold underline hover:text-white flex items-center gap-1 text-amber-200">
                Diwali Puja (India) <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>

            {/* Country Selector Header Tabs */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-6 p-3 rounded-2xl bg-stone-900/90 border border-amber-500/30">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400">
                <Globe className="w-4 h-4 text-amber-400" />
                <span>Select Your NRI Location:</span>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {COUNTRIES_CONFIG.map((c) => {
                  const isCurrent = selectedCountry.code === c.code;
                  return (
                    <button
                      key={c.code}
                      onClick={() => setSelectedCountry(c)}
                      className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                        isCurrent
                          ? "bg-amber-500 text-stone-950 font-bold shadow-md shadow-amber-500/30 ring-1 ring-amber-400"
                          : "bg-stone-800 text-stone-300 hover:bg-stone-700 hover:text-white"
                      }`}
                    >
                      <span>{c.flag}</span>
                      <span>{c.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              {/* Left Column */}
              <div className="lg:col-span-7 space-y-6 text-left">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold uppercase tracking-widest shadow-sm">
                  <Plane className="w-4 h-4 text-amber-400 animate-pulse" />
                  <span>Diwali 2026 for Non-Resident Indians & Global Diaspora</span>
                </div>

                <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-tight">
                  Traditional Diwali Lakshmi-Ganesh Puja at{" "}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-amber-400 to-orange-400">
                    {selectedCountry.name}
                  </span>
                </h1>

                <p className="text-base sm:text-lg text-stone-300 leading-relaxed max-w-2xl">
                  Living outside India does not mean you have to compromise on the sacred traditions that make Diwali unforgettable. Celebrate with authentic Vedic Acharyas, <strong>synchronized to {selectedCountry.name} auspicious Muhurat</strong> ({selectedCountry.muhuratWindow}), via high-definition interactive live stream or local verified priests.
                </p>

                {/* Country Muhurat & Timezone Badge */}
                <div className="p-4 rounded-2xl bg-amber-950/30 border border-amber-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div>
                    <span className="text-stone-400 uppercase tracking-wider text-[10px] font-bold">Local Auspicious Muhurat</span>
                    <div className="text-base font-bold text-amber-300 flex items-center gap-2">
                      <Clock className="w-4 h-4 text-amber-400" />
                      {selectedCountry.muhuratWindow}
                    </div>
                  </div>
                  <div className="text-left sm:text-right">
                    <span className="text-stone-400 uppercase tracking-wider text-[10px] font-bold">Time Zone</span>
                    <div className="text-stone-200 font-semibold">{selectedCountry.timezone}</div>
                  </div>
                </div>

                {/* Pricing & CTA */}
                <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                  <Button
                    size="lg"
                    onClick={() => openBooking(DIWALI_PACKAGES[1], "home", "online")}
                    className="py-6 px-8 text-base font-black bg-gradient-to-r from-amber-500 via-amber-600 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-stone-950 rounded-xl shadow-xl shadow-amber-600/30 transition-all flex items-center justify-center gap-2"
                  >
                    <CreditCard className="w-5 h-5" />
                    <span>Book Puja for {selectedCountry.name} (from ~{selectedCountry.currencySymbol}{DIWALI_PACKAGES[0].currencyEquivalents[selectedCountry.currency]})</span>
                    <ArrowRight className="w-5 h-5" />
                  </Button>

                  <a
                    href={`https://api.whatsapp.com/send/?phone=919311973199&text=Namaste%20Naman%20Darshan%2C%20I%20am%20in%20${encodeURIComponent(selectedCountry.name)}%20and%20want%20to%20book%20Diwali%20Puja`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-3.5 px-5 rounded-xl bg-stone-900 hover:bg-stone-800 border border-stone-700 text-stone-300 hover:text-emerald-400 text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 text-emerald-400" />
                    <span>NRI WhatsApp Concierge (+91 93119 73199)</span>
                  </a>
                </div>

                {/* Trust Badges */}
                <div className="pt-4 border-t border-stone-800/80 flex flex-wrap items-center gap-6 text-xs text-stone-400">
                  <div className="flex items-center gap-1.5">
                    <CreditCard className="w-4 h-4 text-emerald-400" />
                    <span>International Cards & Razorpay Supported</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Video className="w-4 h-4 text-amber-400" />
                    <span>2-Way HD Private Zoom / Meet Link</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-amber-400" />
                    <span>Personal Gotra Sankalp for NRI Family</span>
                  </div>
                </div>
              </div>

              {/* Right Column: Hero Visual NRI Celebration */}
              <div className="lg:col-span-5 relative">
                <div className="relative rounded-3xl overflow-hidden border-2 border-amber-500/50 shadow-2xl shadow-amber-600/20 group">
                  <img 
                    src="/assets/diwali/diwali_nri_puja.jpg" 
                    alt="NRI Family Celebrating Diwali Lakshmi-Ganesh Puja Abroad"
                    className="w-full h-[380px] sm:h-[450px] object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/40 to-transparent" />
                  
                  {/* Floating Global Badge */}
                  <div className="absolute bottom-4 left-4 right-4 p-4 rounded-2xl bg-stone-950/90 border border-amber-500/40 backdrop-blur-md space-y-2">
                    <div className="flex items-center justify-between text-xs text-amber-400 font-bold uppercase tracking-wider">
                      <span className="flex items-center gap-1.5">
                        <Globe className="w-4 h-4 text-amber-400" />
                        Global Diaspora Service
                      </span>
                      <span className="text-emerald-400">Serving 25+ Countries</span>
                    </div>
                    <p className="text-xs text-stone-300 leading-snug">
                      Bringing the warmth and purity of authentic Vedic temples directly into your overseas living room.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION: NRI-SPECIFIC VALUE PROPOSITION & CUSTOMS GUIDANCE */}
        <section className="container mx-auto px-4">
          <div className="p-8 md:p-12 rounded-3xl bg-gradient-to-br from-stone-900 via-amber-950/20 to-stone-900 border border-amber-500/30 space-y-8">
            <div className="text-center max-w-3xl mx-auto space-y-3">
              <Badge className="bg-amber-500/20 text-amber-300 border-amber-500/40 text-xs uppercase px-3 py-1">
                International Tailoring
              </Badge>
              <h2 className="font-serif text-3xl md:text-4xl font-bold text-white">
                How Diwali Puja Works for Indians Living Abroad
              </h2>
              <p className="text-stone-300 text-sm md:text-base leading-relaxed">
                We understand the unique challenges faced by NRI families: biosecurity import laws, locating genuine priests in foreign cities, and calculating the exact Pradosh Kaal Muhurat in different time zones.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Pillar 1: Time Zone Synchronization */}
              <div className="p-6 rounded-2xl bg-stone-950/80 border border-stone-800 space-y-3">
                <div className="w-12 h-12 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold text-lg">
                  <Clock className="w-6 h-6" />
                </div>
                <h3 className="font-serif text-lg font-bold text-amber-300">City-Specific Muhurat Timing</h3>
                <p className="text-xs md:text-sm text-stone-400 leading-relaxed">
                  We don't force Indian Standard Time (IST) on your family. Our Vedic Jyotish Acharyas calculate the precise Pradosh Kaal and Sthir Lagna for your city ({selectedCountry.popularCities.join(", ")}) so the puja takes place during the most auspicious local window.
                </p>
              </div>

              {/* Pillar 2: Biosecurity & Customs Compliance */}
              <div className="p-6 rounded-2xl bg-stone-950/80 border border-stone-800 space-y-3">
                <div className="w-12 h-12 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold text-lg">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="font-serif text-lg font-bold text-amber-300">Customs-Permitted Samagri & Substitutes</h3>
                <p className="text-xs md:text-sm text-stone-400 leading-relaxed">
                  Importing fresh seeds, raw soil, or plants to {selectedCountry.name} can breach customs. We provide a tailored checklist of easily procured local items and sacred Vedic substitutes (dry Akshat, metallic yantras, purified attar).
                </p>
              </div>

              {/* Pillar 3: Interactive Family Gotra Sankalp */}
              <div className="p-6 rounded-2xl bg-stone-950/80 border border-stone-800 space-y-3">
                <div className="w-12 h-12 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold text-lg">
                  <Video className="w-6 h-6" />
                </div>
                <h3 className="font-serif text-lg font-bold text-amber-300">2-Way Interactive HD Video</h3>
                <p className="text-xs md:text-sm text-stone-400 leading-relaxed">
                  Not a passive YouTube video! A senior Vedic Brahmin chants live directly to you, hears your children, and pronounces your family Gotra and names in the sacred Sankalp with full dignity and warm personal attention.
                </p>
              </div>
            </div>

            {/* Customs Note Banner */}
            <div className="p-4 rounded-2xl bg-stone-950 border border-amber-500/40 text-xs text-stone-300 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <strong className="text-amber-300">Customs Advisory for {selectedCountry.name}:</strong>{" "}
                {selectedCountry.customsNote} Availability of physical samagri dispatch or in-person priest visits varies by metropolitan area and must be confirmed prior to booking.
              </div>
            </div>
          </div>
        </section>

        {/* SECTION: 3 PACKAGES & PRICING WITH DYNAMIC CURRENCY */}
        <section id="packages" className="container mx-auto px-4 space-y-6">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <Badge className="bg-amber-500/10 text-amber-400 border-amber-500/30 text-xs uppercase px-3 py-1">
              Transparent Global Pricing
            </Badge>
            <h2 className="font-serif text-3xl md:text-5xl font-bold text-amber-200">
              Three Packages for Global Indian Families
            </h2>
            <p className="text-stone-300 text-sm md:text-base leading-relaxed">
              Standardized pricing in INR (₹11,000, ₹21,000, and ₹51,000) with equivalent estimates in {selectedCountry.currency}. Pay easily via your International Credit/Debit Card or NRE/NRO NetBanking.
            </p>
          </div>

          <DiwaliPricingSection 
            onSelectPackage={(pkg, type, mode) => openBooking(pkg, type, mode)}
            isNRI={true}
            selectedCountry={selectedCountry}
          />
        </section>

        {/* SECTION: WORSHIP OF WEALTH & PERSONAL VALUABLES */}
        <section className="container mx-auto px-4">
          <div className="p-6 md:p-8 rounded-3xl bg-stone-900 border-2 border-amber-500/40 space-y-4">
            <div className="flex items-start gap-3">
              <div className="p-3 rounded-2xl bg-amber-500/20 text-amber-400 shrink-0">
                <Coins className="w-6 h-6 text-amber-400" />
              </div>
              <div className="space-y-2">
                <h3 className="font-serif text-xl md:text-2xl font-bold text-amber-300">
                  Worship of Wealth & Personal Valuables for Overseas Households
                </h3>
                <p className="text-xs md:text-sm text-stone-300 leading-relaxed">
                  NRI families and business owners may place foreign currency notes ({selectedCountry.currency}), gold coins, family jewelry, laptops, investment journals, and key ledgers in their designated home puja altar.
                </p>
                <div className="p-4 rounded-xl bg-stone-950 border border-stone-800 text-xs text-stone-300 space-y-1">
                  <p className="font-semibold text-emerald-400">
                    ✓ 100% Retained in Devotee Custody:
                  </p>
                  <p className="text-stone-400">
                    All valuables, currency, and instruments remain safely in your private home. Devotees simply place them in front of the altar during the live interactive ceremony to seek Maa Lakshmi's divine grace and wisdom for responsible wealth creation.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION: INTERACTIVE SAMAGRI CHECKLIST */}
        <section id="samagri" className="container mx-auto px-4">
          <DiwaliSamagriChecklist />
        </section>

        {/* SECTION: 8-STEP PUJA VIDHI TIMELINE */}
        <section id="vidhi" className="container mx-auto px-4">
          <DiwaliVidhiTimeline />
        </section>

        {/* SECTION: SACRED MANTRAS GUIDE */}
        <section id="mantras" className="container mx-auto px-4">
          <DiwaliMantraGuide />
        </section>

        {/* SECTION: FREQUENTLY ASKED QUESTIONS */}
        <section className="container mx-auto px-4 max-w-4xl">
          <div className="text-center space-y-3 mb-8">
            <h2 className="font-serif text-3xl font-bold text-amber-200">
              Frequently Asked Questions for NRI Devotees
            </h2>
            <p className="text-stone-400 text-sm">
              Answers regarding international booking, time zones, samagri customs, and video connectivity.
            </p>
          </div>

          <div className="space-y-4">
            {DIWALI_FAQS.map((faq, idx) => (
              <div key={idx} className="p-5 rounded-2xl bg-stone-900 border border-stone-800 space-y-2">
                <h4 className="font-bold text-white text-base flex items-start gap-2.5">
                  <HelpCircle className="w-4 h-4 text-amber-400 shrink-0 mt-1" />
                  <span>{faq.q}</span>
                </h4>
                <p className="text-xs md:text-sm text-stone-400 pl-6 leading-relaxed">
                  {faq.a}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* FINAL CALL TO ACTION FOR NRIS */}
        <section className="container mx-auto px-4">
          <div className="p-8 md:p-12 rounded-3xl bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 text-stone-950 text-center space-y-6 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 transform translate-x-12 -translate-y-12 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none" />

            <div className="max-w-2xl mx-auto space-y-2">
              <span className="text-xs font-black uppercase tracking-widest text-stone-900 bg-white/30 px-3 py-1 rounded-full">
                Global NRI Diwali Bookings Open
              </span>
              <h2 className="font-serif text-3xl md:text-4xl font-extrabold text-stone-950">
                Celebrate Diwali in {selectedCountry.name} with Complete Spiritual Sanctity
              </h2>
              <p className="text-stone-900/90 text-sm md:text-base font-medium">
                Lock your family's auspicious time slot today. Seamless international card payments powered by Razorpay.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
              <Button
                size="lg"
                onClick={() => openBooking(DIWALI_PACKAGES[1], "home", "online")}
                className="py-6 px-8 text-base font-black bg-stone-950 hover:bg-stone-900 text-amber-300 rounded-xl shadow-xl transition-all flex items-center gap-2"
              >
                <CreditCard className="w-5 h-5 text-amber-400" />
                <span>Book Puja for {selectedCountry.name} (from ~{selectedCountry.currencySymbol}{DIWALI_PACKAGES[0].currencyEquivalents[selectedCountry.currency]})</span>
              </Button>

              <a
                href={`https://api.whatsapp.com/send/?phone=919311973199&text=Namaste%20Naman%20Darshan%2C%20I%20am%20located%20in%20${encodeURIComponent(selectedCountry.name)}%20and%20need%20assistance%20with%20Diwali%20Puja%20booking`}
                target="_blank"
                rel="noopener noreferrer"
                className="py-3.5 px-6 rounded-xl bg-white/20 hover:bg-white/30 text-stone-950 font-bold text-sm transition-colors flex items-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                <span>International WhatsApp: +91 93119 73199</span>
              </a>
            </div>
          </div>
        </section>
      </main>

      {/* Dedicated Diwali Booking Modal */}
      <DiwaliBookingModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        selectedPackage={selectedPackage}
        defaultPujaType={defaultPujaType}
        defaultPujaMode={defaultPujaMode}
        isNRI={true}
        selectedCountry={selectedCountry}
      />

      <Footer />
    </div>
  );
};

export default DiwaliPujaNRI;
