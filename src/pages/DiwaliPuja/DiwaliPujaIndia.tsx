import React, { useState } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SEO from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Flame, Sparkles, ShieldCheck, CheckCircle2, Clock, MapPin, 
  Phone, Mail, ArrowRight, Home, Building2, Video, CreditCard, 
  HelpCircle, MessageCircle, AlertCircle, Coins, Award, Star, Globe
} from "lucide-react";
import { 
  DiwaliPackage, DIWALI_PACKAGES, DIWALI_FAQS, 
  FORGOTTEN_SAMAGRI_ITEMS 
} from "./data/diwaliData";
import { DiwaliBookingModal } from "./components/DiwaliBookingModal";
import { DiwaliPricingSection } from "./components/DiwaliPricingSection";
import { DiwaliSamagriChecklist } from "./components/DiwaliSamagriChecklist";
import { DiwaliMantraGuide } from "./components/DiwaliMantraGuide";
import { DiwaliVidhiTimeline } from "./components/DiwaliVidhiTimeline";

const DiwaliPujaIndia: React.FC = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPackage, setSelectedPackage] = useState<DiwaliPackage>(DIWALI_PACKAGES[1]);
  const [defaultPujaType, setDefaultPujaType] = useState<"home" | "business">("home");
  const [defaultPujaMode, setDefaultPujaMode] = useState<"offline" | "online">("offline");

  const openBooking = (pkg?: DiwaliPackage, type: "home" | "business" = "home", mode: "offline" | "online" = "offline") => {
    if (pkg) setSelectedPackage(pkg);
    setDefaultPujaType(type);
    setDefaultPujaMode(mode);
    setIsModalOpen(true);
  };

  return (
    <div className="min-h-screen flex flex-col bg-stone-950 text-stone-100 selection:bg-amber-500 selection:text-black">
      <SEO 
        title="Diwali Lakshmi-Ganesh Puja 2026 | Book Pandit Ji for Home & Business | Namandarshan"
        description="Book traditional Diwali Lakshmi-Ganesh Puja at your Home or Shop/Office across India. Verified Vedic Pandits, complete samagri kit, Sri Suktam Path, and Muhurat timing. Packages start at ₹11,000."
        canonical="https://namandarshan.com/puja/diwali-lakshmi-puja"
        keywords={[
          "Diwali Lakshmi Puja booking",
          "Diwali Ganesh Puja at home",
          "Diwali business puja pandit",
          "Bahi khata puja Diwali",
          "Diwali puja samagri kit",
          "Diwali puja packages ₹11000 ₹21000 ₹51000",
          "Online Diwali puja India",
          "Pandit for Diwali puja Delhi Mumbai Bangalore"
        ]}
      />

      <Header />

      <main 
        className="flex-grow pb-20 space-y-16 md:space-y-24"
        style={{ paddingTop: "var(--header-height, 164px)" }}
      >
        {/* HERO SECTION */}
        <section className="relative overflow-hidden pt-6 md:pt-8 pb-12 md:pb-16 bg-gradient-to-b from-stone-900 via-stone-950 to-stone-950 border-b border-amber-500/20">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-600/15 via-transparent to-transparent pointer-events-none" />

          <div className="container mx-auto px-4 relative z-10">
            {/* Cross-link banner to NRI page */}
            <div className="flex flex-wrap items-center justify-between gap-2 p-2.5 px-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-300 mb-6">
              <span className="flex items-center gap-1.5 font-medium">
                <Globe className="w-4 h-4 text-amber-400 shrink-0" />
                Celebrating Diwali outside India? (Singapore, UK, Canada, USA, UAE...)
              </span>
              <a href="/puja/diwali-puja-nri" className="font-bold underline hover:text-white flex items-center gap-1 text-amber-200">
                Diwali Puja for NRIs <ArrowRight className="w-3.5 h-3.5" />
              </a>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
              {/* Left Column: Headlines & Highlights */}
              <div className="lg:col-span-7 space-y-6 text-left">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold uppercase tracking-widest shadow-sm">
                  <Flame className="w-4 h-4 text-amber-400 animate-pulse" />
                  <span>Diwali 2026 Sacred Festival of Lights</span>
                </div>

                <h1 className="font-serif text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-tight">
                  Welcome Goddess Lakshmi & Lord Ganesha into Your{" "}
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-amber-400 to-orange-400">
                    Home & Business
                  </span>
                </h1>

                <p className="text-base sm:text-lg text-stone-300 leading-relaxed max-w-2xl">
                  Celebrate Deepawali with devotion, authentic Vedic rituals, and the eternal blessings of Maa Maha Lakshmi and Shri Ganesh Ji. Available <strong>In-Person at your doorstep</strong> or via <strong>Interactive HD Live Video</strong> across India.
                </p>

                {/* Quick Feature Badges */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-2 text-xs">
                  <div className="p-3 rounded-xl bg-stone-900/90 border border-amber-500/20 flex items-center gap-2">
                    <Home className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>Puja at Your Home</span>
                  </div>
                  <div className="p-3 rounded-xl bg-stone-900/90 border border-amber-500/20 flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>Shop & Office Puja</span>
                  </div>
                  <div className="p-3 rounded-xl bg-stone-900/90 border border-amber-500/20 flex items-center gap-2">
                    <Video className="w-4 h-4 text-amber-400 shrink-0" />
                    <span>Online / Doorstep Pandit</span>
                  </div>
                </div>

                {/* Pricing quick view & CTA buttons */}
                <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
                  <Button
                    size="lg"
                    onClick={() => openBooking(DIWALI_PACKAGES[1])}
                    className="py-6 px-8 text-base font-black bg-gradient-to-r from-amber-500 via-amber-600 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-stone-950 rounded-xl shadow-xl shadow-amber-600/30 transition-all flex items-center justify-center gap-2"
                  >
                    <CreditCard className="w-5 h-5" />
                    <span>Book Puja (Packages from ₹11,000)</span>
                    <ArrowRight className="w-5 h-5" />
                  </Button>

                  <a
                    href="https://api.whatsapp.com/send/?phone=919311973199&text=Namaste%2C%20I%20want%20to%20inquire%20about%20Diwali%20Puja%20booking%20in%20India"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-3.5 px-5 rounded-xl bg-stone-900 hover:bg-stone-800 border border-stone-700 text-stone-300 hover:text-emerald-400 text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 text-emerald-400" />
                    <span>Chat with Acharya (+91 93119 73199)</span>
                  </a>
                </div>

                {/* Trust Metrics */}
                <div className="pt-4 border-t border-stone-800/80 flex flex-wrap items-center gap-6 text-xs text-stone-400">
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-400" />
                    <span>100% Certified Vedic Shastris</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-amber-400" />
                    <span>Authentic Samagri Verified</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                    <span>4.9/5 Devotee Satisfaction</span>
                  </div>
                </div>
              </div>

              {/* Right Column: Hero Visual Altar Card */}
              <div className="lg:col-span-5 relative">
                <div className="relative rounded-3xl overflow-hidden border-2 border-amber-500/50 shadow-2xl shadow-amber-600/20 group">
                  <img 
                    src="/assets/diwali/diwali_puja_hero.jpg" 
                    alt="Diwali Lakshmi-Ganesh Puja Sacred Altar"
                    className="w-full h-[380px] sm:h-[450px] object-cover group-hover:scale-105 transition-transform duration-700"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/40 to-transparent" />
                  
                  {/* Floating Altar Badge */}
                  <div className="absolute bottom-4 left-4 right-4 p-4 rounded-2xl bg-stone-950/90 border border-amber-500/40 backdrop-blur-md space-y-2">
                    <div className="flex items-center justify-between text-xs text-amber-400 font-bold uppercase tracking-wider">
                      <span className="flex items-center gap-1.5">
                        <Flame className="w-4 h-4 text-amber-400 animate-pulse" />
                        Auspicious Sthir Lagna Muhurat
                      </span>
                      <span className="text-emerald-400">Slots Filling Fast</span>
                    </div>
                    <p className="text-xs text-stone-300 leading-snug">
                      Diwali Lakshmi-Ganesh worship invokes prosperity, removes obstacles, and protects your family treasury & business ledgers.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION: SIGNIFICANCE OF DIWALI LAKSHMI-GANESH PUJA */}
        <section className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center space-y-4 mb-10">
            <Badge className="bg-amber-500/10 text-amber-400 border-amber-500/30 text-xs uppercase px-3 py-1">
              Spiritual Essence
            </Badge>
            <h2 className="font-serif text-3xl md:text-4xl font-bold text-amber-200">
              Significance of Diwali Lakshmi-Ganesh Puja
            </h2>
            <p className="text-stone-300 text-sm md:text-base leading-relaxed">
              Diwali, the sacred festival of lights, is celebrated on the Amavasya of Kartik month. It is the pinnacle moment when Goddess Lakshmi, the deity of spiritual and material abundance, visits pristine homes and honest business houses alongside Lord Ganesha, the remover of all hindrances.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-stone-900/80 border border-amber-500/20 space-y-3">
              <div className="w-12 h-12 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold text-lg">
                <Coins className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-lg font-bold text-white">Maa Lakshmi's Grace</h3>
              <p className="text-xs md:text-sm text-stone-400 leading-relaxed">
                Invoking Sthir (permanent) Lakshmi for financial well-being, freedom from debt, and peaceful prosperity for all household members.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-stone-900/80 border border-amber-500/20 space-y-3">
              <div className="w-12 h-12 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold text-lg">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-lg font-bold text-white">Lord Ganesha's Wisdom</h3>
              <p className="text-xs md:text-sm text-stone-400 leading-relaxed">
                Lord Ganesha is worshipped first to dispel ignorance, remove hurdles from your trade and career, and bestow prudent financial wisdom.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-stone-900/80 border border-amber-500/20 space-y-3">
              <div className="w-12 h-12 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center font-bold text-lg">
                <Flame className="w-6 h-6" />
              </div>
              <h3 className="font-serif text-lg font-bold text-white">Triumph of Light</h3>
              <p className="text-xs md:text-sm text-stone-400 leading-relaxed">
                Lighting earthen lamps (Mitti ke deepak) commemorates the triumph of righteous knowledge over darkness and invites pure positive energy.
              </p>
            </div>
          </div>
        </section>

        {/* SECTION: RESIDENTIAL (HOME) VS BUSINESS (SHOP/OFFICE) VALUE JUSTIFICATION */}
        <section className="container mx-auto px-4">
          <div className="p-8 md:p-12 rounded-3xl bg-gradient-to-br from-stone-900 via-amber-950/20 to-stone-900 border border-amber-500/30 space-y-8">
            <div className="text-center max-w-3xl mx-auto space-y-3">
              <Badge className="bg-amber-500/20 text-amber-300 border-amber-500/40 text-xs uppercase px-3 py-1">
                Value Justified by Purpose
              </Badge>
              <h2 className="font-serif text-3xl md:text-4xl font-bold text-white">
                Puja at Your Home or Puja at Your Business
              </h2>
              <p className="text-stone-300 text-sm md:text-base leading-relaxed">
                Whether sanctifying your family living space or blessing your business premises, our Vedic Acharyas customize every shloka and offering to your specific aspirations.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Home Puja Card */}
              <div className="p-6 md:p-8 rounded-2xl bg-stone-950/80 border border-stone-800 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-xl bg-amber-500/20 text-amber-400">
                    <Home className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-serif font-bold text-amber-300">Puja at Your Home (Residential)</h3>
                    <span className="text-xs text-stone-400">Peace, Family Health & Household Abundance</span>
                  </div>
                </div>

                <ul className="space-y-2.5 text-xs md:text-sm text-stone-300">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Complete Kalash Sthapana and Gauri-Ganesh invocation in your private mandir.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Consecration of 11/21 mitti ke deepak to illuminate every corner of your home.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Worship of family jewelry, gold coins, and tijori (safe) for multi-generational stability.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Choral Lakshmi-Ganesh Aarti with all family members joining the shared Gotra Sankalp.</span>
                  </li>
                </ul>

                <Button
                  onClick={() => openBooking(DIWALI_PACKAGES[1], "home")}
                  className="w-full mt-4 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs"
                >
                  Book Residential Home Puja
                </Button>
              </div>

              {/* Business / Shop Puja Card */}
              <div className="p-6 md:p-8 rounded-2xl bg-stone-950/80 border border-stone-800 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-xl bg-amber-500/20 text-amber-400">
                    <Building2 className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-serif font-bold text-amber-300">Puja at Your Shop / Business / Office</h3>
                    <span className="text-xs text-stone-400">Vyapar Vriddhi, Bahi-Khata & Commercial Expansion</span>
                  </div>
                </div>

                <ul className="space-y-2.5 text-xs md:text-sm text-stone-300">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span><strong>Bahi-Khata Pujan:</strong> Traditional blessing of new accounting ledgers, ERP software, billing laptops & red ink pens.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Special <strong>Kuber Devta & Vyapar Vriddhi Yantra</strong> energization for honest profitability and debt elimination.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Auspicious Swastik marking on the cash drawer, entrance threshold, and safe doors.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>Blessings for staff unity, customer goodwill, and prosperous financial fiscal year.</span>
                  </li>
                </ul>

                <Button
                  onClick={() => openBooking(DIWALI_PACKAGES[1], "business")}
                  className="w-full mt-4 bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs"
                >
                  Book Business / Shop Puja
                </Button>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION: 3 PACKAGES & PRICING WITH VALUE BREAKDOWN */}
        <section id="packages" className="container mx-auto px-4 space-y-6">
          <div className="text-center max-w-3xl mx-auto space-y-3">
            <Badge className="bg-amber-500/10 text-amber-400 border-amber-500/30 text-xs uppercase px-3 py-1">
              Transparent Vedic Packages
            </Badge>
            <h2 className="font-serif text-3xl md:text-5xl font-bold text-amber-200">
              Three Sacred Diwali Puja Packages
            </h2>
            <p className="text-stone-300 text-sm md:text-base leading-relaxed">
              Fixed, transparent Dakshina with complete Vedic ritual justification. Choose between ₹11,000, ₹21,000, and ₹51,000 packages.
            </p>
          </div>

          <DiwaliPricingSection 
            onSelectPackage={(pkg, type, mode) => openBooking(pkg, type, mode)}
          />
        </section>

        {/* SECTION: WORSHIP OF WEALTH & PERSONAL VALUABLES (CRITICAL DOC GUIDELINE) */}
        <section className="container mx-auto px-4">
          <div className="p-6 md:p-8 rounded-3xl bg-stone-900 border-2 border-amber-500/40 space-y-4">
            <div className="flex items-start gap-3">
              <div className="p-3 rounded-2xl bg-amber-500/20 text-amber-400 shrink-0">
                <Coins className="w-6 h-6 text-amber-400" />
              </div>
              <div className="space-y-2">
                <h3 className="font-serif text-xl md:text-2xl font-bold text-amber-300">
                  Worship of Wealth & Personal Valuables (Devotee Custody)
                </h3>
                <p className="text-xs md:text-sm text-stone-300 leading-relaxed">
                  An essential highlight of Diwali Lakshmi Puja is the symbolic placement and blessing of wealth. Devotees may place cash currency notes, gold ornaments, silver coins, jewellery, business account books, and ledger pens before Maa Lakshmi and Shri Ganesh Ji.
                </p>
                <div className="p-4 rounded-xl bg-stone-950 border border-stone-800 text-xs text-stone-300 space-y-1">
                  <p className="font-semibold text-emerald-400">
                    ✓ Reassurance on Personal Property:
                  </p>
                  <p className="text-stone-400">
                    These items are personal belongings supplied and placed directly by household members in your designated puja altar. They are <strong>never</strong> required to be handed over to the priest or service provider. The worship expresses pure gratitude for existing blessings and seeks spiritual wisdom for ethical and responsible use of wealth.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* SECTION: INTERACTIVE SAMAGRI CHECKLIST & COMMONLY FORGOTTEN ITEMS */}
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

        {/* SECTION: WHY CHOOSE NAMAN PUJA / NAMANDARSHAN */}
        <section className="container mx-auto px-4">
          <div className="text-center max-w-3xl mx-auto space-y-3 mb-10">
            <Badge className="bg-amber-500/10 text-amber-400 border-amber-500/30 text-xs uppercase px-3 py-1">
              Devotee Trust
            </Badge>
            <h2 className="font-serif text-3xl md:text-4xl font-bold text-amber-200">
              Why Book Diwali Puja with Naman Darshan?
            </h2>
            <p className="text-stone-400 text-sm">
              We connect your home to the highest standards of Sanatan Dharma traditions with complete peace of mind.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-2xl bg-stone-900 border border-stone-800 space-y-3 text-center md:text-left">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto md:mx-0">
                <Award className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-white text-base">Verified Vedic Acharyas</h4>
              <p className="text-xs text-stone-400 leading-relaxed">
                All priests are thoroughly vetted from authentic Gurukuls and Sanskrit universities, well-versed in Shukla Yajurveda and Rigveda traditions.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-stone-900 border border-stone-800 space-y-3 text-center md:text-left">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto md:mx-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-white text-base">Unbroken Puja Samagri</h4>
              <p className="text-xs text-stone-400 leading-relaxed">
                We supply genuine Gomti Chakras, consecrated Kamal Gatta, yellow cowrie shells, and sacred herbs so you don't worry about missing ritual essentials.
              </p>
            </div>

            <div className="p-6 rounded-2xl bg-stone-900 border border-stone-800 space-y-3 text-center md:text-left">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center mx-auto md:mx-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <h4 className="font-bold text-white text-base">Clear Upfront Pricing</h4>
              <p className="text-xs text-stone-400 leading-relaxed">
                No awkward negotiations on Diwali night. Fixed ₹11,000, ₹21,000, and ₹51,000 transparent packages with secure online payment gateway.
              </p>
            </div>
          </div>
        </section>

        {/* SECTION: FREQUENTLY ASKED QUESTIONS */}
        <section className="container mx-auto px-4 max-w-4xl">
          <div className="text-center space-y-3 mb-8">
            <h2 className="font-serif text-3xl font-bold text-amber-200">
              Frequently Asked Questions
            </h2>
            <p className="text-stone-400 text-sm">
              Everything you need to know before booking your Diwali Lakshmi-Ganesh Puja.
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

        {/* FINAL CALL TO ACTION BANNER */}
        <section className="container mx-auto px-4">
          <div className="p-8 md:p-12 rounded-3xl bg-gradient-to-r from-amber-600 via-orange-600 to-amber-700 text-stone-950 text-center space-y-6 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 transform translate-x-12 -translate-y-12 w-64 h-64 bg-white/10 rounded-full blur-2xl pointer-events-none" />

            <div className="max-w-2xl mx-auto space-y-2">
              <span className="text-xs font-black uppercase tracking-widest text-stone-900 bg-white/30 px-3 py-1 rounded-full">
                Diwali 2026 Reservations Open
              </span>
              <h2 className="font-serif text-3xl md:text-4xl font-extrabold text-stone-950">
                Invite Maa Lakshmi & Lord Ganesha with Complete Devotion
              </h2>
              <p className="text-stone-900/90 text-sm md:text-base font-medium">
                Reserve your Pandit Ji and complete Puja Samagri today. Secure your auspicious Muhurat slot before availability fills up.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-2">
              <Button
                size="lg"
                onClick={() => openBooking(DIWALI_PACKAGES[1])}
                className="py-6 px-8 text-base font-black bg-stone-950 hover:bg-stone-900 text-amber-300 rounded-xl shadow-xl transition-all flex items-center gap-2"
              >
                <CreditCard className="w-5 h-5 text-amber-400" />
                <span>Book Diwali Puja & Pay with Gateway</span>
              </Button>

              <a
                href="https://api.whatsapp.com/send/?phone=919311973199&text=Namaste%2C%20I%20wish%20to%20reserve%20a%20Diwali%20Puja%20slot"
                target="_blank"
                rel="noopener noreferrer"
                className="py-3.5 px-6 rounded-xl bg-white/20 hover:bg-white/30 text-stone-950 font-bold text-sm transition-colors flex items-center gap-2"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp Helpline: +91 93119 73199</span>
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
        isNRI={false}
      />

      <Footer />
    </div>
  );
};

export default DiwaliPujaIndia;
