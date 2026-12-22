import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SEO from "@/components/SEO";
import { Link, useSearchParams } from "react-router-dom";
import BookingModal from "@/components/booking/BookingModal";
import { Route, Landmark, ShieldAlert, Backpack, ArrowRight, Check, X, Sparkle } from "lucide-react";

const sections = [
  { id: "essentials", label: "Essentials" },
  { id: "clothing", label: "Clothing & Gear" },
  { id: "banned", label: "What's Banned" },
  { id: "tips", label: "Packing Tips" },
];

const essentialItems: [string, string, "MUST" | "OPTIONAL"][] = [
  ["Kanwar (decorated pole)", "To carry the holy water", "MUST"],
  ["Water containers (kalash)", "For Gangajal collection", "MUST"],
  ["Orange cloth covering", "Traditional kanwar covering", "MUST"],
  ["Bell & bells set", "Decoration, ritual sound", "OPTIONAL"],
];

const clothingItems = [
  "Saffron/orange kurta-dhoti or comfortable cotton wear",
  "Sturdy, broken-in footwear (or none, for barefoot kanwariyas)",
  "Lightweight backpack for personal essentials",
  "Rain cover — Shravan often brings sudden showers",
];

const bannedItems = [
  "Sharp objects & weapons of any kind",
  "Kanwars exceeding the official height limit",
  "Loudspeakers above the permitted decibel level",
];

const packingTips = [
  "Pack light — every extra kilo matters over multi-day walks.",
  "Use waterproof pouches for phone, ID, and cash.",
  "Carry electrolyte sachets for the heat and exertion.",
];

const quickLinks = [
  {
    icon: Route,
    label: "Routes Guide",
    desc: "Delhi, UP, Haryana & Bihar routes.",
    to: "/kanwar-yatra-2026/routes",
  },
  {
    icon: Landmark,
    label: "2026 Dates",
    desc: "Shravan calendar, Shivratri, muhurtas.",
    to: "/kanwar-yatra-2026/dates",
  },
  {
    icon: Sparkle,
    label: "At-Home Jalabhishek",
    desc: "Can't walk this year? Do it from home.",
    to: "/kanwar-yatra-2026/at-home-jalabhishek",
  },
  {
    icon: Backpack,
    label: "Full Yatra Guide",
    desc: "Everything about Kanwar Yatra 2026.",
    to: "/kanwar-yatra",
  },
];

const KanwarYatraSamagri = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const formId = "kanwar-yatra-samagri-booking";
  const isBookingOpen = searchParams.get("form") === formId;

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

  return (
    <div className="min-h-screen flex flex-col bg-stone-50">
      <SEO
        title="Kanwar Yatra 2026 Packing List & Samagri Guide | Naman Darshan"
        description="Everything a kanwariya needs to pack for Kanwar Yatra 2026 — essential items, clothing, gear, what's banned on official routes, and smart packing tips."
        keywords={[
          "kanwar yatra samagri list",
          "kanwar yatra packing list",
          "what to carry kanwar yatra",
          "kanwar yatra banned items",
          "kanwar yatra 2026",
        ]}
      />
      <Header />
      <BookingModal
        isOpen={isBookingOpen}
        onClose={handleBookingClose}
        title="Kanwar Yatra Support"
        type="yatra"
        serviceName="Kanwar Yatra Packing Support"
        serviceId="kanwar-yatra-samagri"
      />

      <main className="flex-grow">
        {/* Hero */}
       <section className="relative overflow-hidden bg-stone-950 mt-12 pt-44 pb-20 md:pt-44 md:pb-28">
  {/* Background image layer */}
  <div className="absolute inset-0 z-0">
    {/* Mobile background */}
    <img
      src="/assets/BgKanwarYatraRoutesSmall.webp"
      alt="Kanwar Yatra packing essentials"
      className="block md:hidden w-full h-full object-cover"
    />
    {/* Desktop background */}
    <img
      src="/assets/BgKanwarYatraRoutes.webp"
      alt="Kanwar Yatra packing essentials"
      className="hidden md:block w-full h-full "
    />
    {/* Dark overlay so text stays readable */}
    <div className="absolute inset-0 bg-stone-950/60" />
  </div>

  {/* Content on top of the image */}
  <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 grid lg:grid-cols-[1.2fr_0.8fr] gap-12 items-center">
    {/* Left: headline */}
    <div>
      <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-4 py-1.5 text-xs font-semibold text-amber-300 mb-6">
        <span className="text-amber-400">★</span>
        Don't Leave Without These
      </div>

      <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl font-bold leading-tight text-white mb-6">
        Kanwar Yatra 2026:{" "}
        <span className="bg-gradient-to-r from-amber-400 via-orange-400 to-red-400 bg-clip-text text-transparent">
          Complete Packing List
        </span>
      </h1>

      <p className="text-lg text-orange-50 leading-relaxed mb-8 max-w-xl">
        Everything a kanwariya needs to carry — the essential samagri,
        clothing and gear, what's banned on official routes, and a few
        tips to pack smart for the walk.
      </p>

      <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-8 w-full max-w-md sm:max-w-none">
        <button
          onClick={handleBookingOpen}
          className="relative inline-flex items-center justify-center gap-2 text-white font-semibold text-sm px-5 py-3 sm:px-6 sm:py-3.5 rounded-full whitespace-nowrap bg-gradient-to-r from-amber-600 via-orange-500 to-red-600 shadow-lg shadow-orange-500/40 animate-pulse hover:animate-none transition w-full sm:w-auto"
        >
          Join Kanwar Yatra
          <ArrowRight size={16} />
        </button>
        <Link
          to="/kanwar-yatra-2026/at-home-jalabhishek"
          className="inline-flex items-center justify-center text-amber-700 bg-white font-semibold text-sm px-5 py-3 sm:px-6 sm:py-3.5 rounded-full border border-stone-300 hover:bg-stone-50 transition whitespace-nowrap w-full sm:w-auto text-center"
        >
          Jalabhishek from Home
        </Link>
        <Link
          to="/kanwar-yatra-2026/stays"
          className="inline-flex items-center justify-center text-white bg-[#D77E1E] hover:bg-[#b86a16] font-semibold text-sm px-5 py-3 sm:px-6 sm:py-3.5 rounded-full shadow-lg transition whitespace-nowrap w-full sm:w-auto text-center"
        >
          Book Stays &amp; Hotels
        </Link>
      </div>

      <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-amber-100">
        <span className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
          Essential Samagri
        </span>
        <span className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
          Clothing &amp; Gear
        </span>
        <span className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
          Banned Items on Route
        </span>
      </div>
    </div>

    {/* Right: packing list image box — desktop only, hidden on mobile */}
    <div className="hidden md:block relative rounded-3xl border border-amber-500/30 bg-white/5 backdrop-blur-sm shadow-2xl">
      <div className="rounded-2xl overflow-hidden">
        <img
          src="/assets/BgKanwarYatraRoutesSmall.webp"
          alt="Kanwar Yatra packing list essentials"
          className="w-full h-96 object-cover rounded-2xl"
        />
      </div>
    </div>
  </div>
</section>

        {/* Section jump nav */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid lg:grid-cols-[80%_20%] gap-10">
          {/* Section pills — aligns with main content column */}
          <div className="flex flex-wrap gap-3 -mt-6 mb-4 relative z-10">
            {sections.map((section, i) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className={`px-5 py-2 rounded-full text-sm font-semibold border transition ${
                  i === 0
                    ? "bg-amber-600 text-white border-amber-600 shadow-lg"
                    : "bg-white text-stone-700 border-stone-200 hover:border-amber-300"
                }`}
              >
                {section.label}
              </a>
            ))}

            <Link
              to="/kanwar-yatra-2026/dates"
              className="px-5 py-2 rounded-full text-sm font-semibold border bg-red-950 text-white border-red-950 hover:border-red-900 transition"
            >
              2026 Dates
            </Link>
          </div>

          {/* Book Your Yatra — aligns with the Quick Links sidebar column */}
          <div className="hidden lg:block -mt-6 mb-4 relative z-10">
            <button
              onClick={handleBookingOpen}
              className="w-full px-5 py-2 rounded-full text-sm font-semibold border bg-gradient-to-r from-amber-600 to-rose-700 text-white border-transparent shadow-lg hover:shadow-xl transition"
            >
              Book Your Yatra
            </button>
          </div>
        </div>

        {/* ================= BODY: 80 / 20 ================= */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 grid lg:grid-cols-[80%_20%] gap-10 items-start">
          {/* ---------- MAIN CONTENT (80%) ---------- */}
          <div className="min-w-0">
            {/* Essential Items */}
            <div id="essentials" className="scroll-mt-24">
              <div className="text-xs uppercase tracking-widest font-semibold text-amber-700 mb-2">
                Essential Items
              </div>
              <h2 className="font-serif text-3xl font-bold text-stone-900 mb-6">
                🎒 Essential Items
              </h2>

              <div className="overflow-x-auto mb-10 rounded-2xl border border-stone-200">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-stone-900 text-white">
                      <th className="px-4 py-3 font-semibold">Item</th>
                      <th className="px-4 py-3 font-semibold">Purpose</th>
                      <th className="px-4 py-3 font-semibold">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {essentialItems.map(([item, purpose, status]) => (
                      <tr key={item} className="odd:bg-white even:bg-stone-50 border-t border-stone-200">
                        <td className="px-4 py-3 font-semibold text-stone-900">{item}</td>
                        <td className="px-4 py-3 text-stone-600">{purpose}</td>
                        <td className="px-4 py-3">
                          <span
                            className={`text-xs font-bold px-3 py-1 rounded-full ${
                              status === "MUST"
                                ? "bg-rose-100 text-rose-700"
                                : "bg-stone-100 text-stone-600"
                            }`}
                          >
                            {status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="border-l-4 border-amber-600 bg-amber-50 rounded-r-lg px-5 py-4 text-stone-700 mt-2 mb-14">
                📍 The kanwar and kalash are non-negotiable — buy these a few
                days early near your starting point, since prices and stock
                get tight closer to the peak Shravan dates.
              </div>
            </div>

            {/* Clothing & Gear */}
            <div id="clothing" className="scroll-mt-24">
              <div className="text-xs uppercase tracking-widest font-semibold text-amber-700 mb-2">
                Clothing &amp; Gear
              </div>
              <h2 className="font-serif text-3xl font-bold text-stone-900 mb-6">
                👕 Clothing &amp; Gear
              </h2>

              <div className="border border-stone-200 rounded-2xl p-6 bg-white mb-14">
                <ul className="space-y-4">
                  {clothingItems.map((item) => (
                    <li key={item} className="flex gap-3 items-start">
                      <span className="flex-shrink-0 w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mt-0.5">
                        <Check size={14} strokeWidth={3} />
                      </span>
                      <p className="text-stone-700 leading-relaxed">{item}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* What's Banned */}
            <div id="banned" className="scroll-mt-24">
              <div className="text-xs uppercase tracking-widest font-semibold text-amber-700 mb-2">
                What's Banned
              </div>
              <h2 className="font-serif text-3xl font-bold text-stone-900 mb-6">
                ⚠️ What's Banned
              </h2>

              <div className="border-l-4 border-rose-500 bg-rose-50 rounded-r-lg px-5 py-5 mb-14">
                <div className="font-semibold text-rose-800 mb-3 flex items-center gap-2">
                  <ShieldAlert size={16} />
                  Prohibited on most official routes:
                </div>
                <ul className="space-y-3">
                  {bannedItems.map((item) => (
                    <li key={item} className="flex gap-3 items-start">
                      <span className="flex-shrink-0 w-6 h-6 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center mt-0.5">
                        <X size={14} strokeWidth={3} />
                      </span>
                      <p className="text-stone-700 leading-relaxed">{item}</p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Smart Packing Tips */}
            <div id="tips" className="scroll-mt-24">
              <div className="text-xs uppercase tracking-widest font-semibold text-amber-700 mb-2">
                Smart Packing Tips
              </div>
              <h2 className="font-serif text-3xl font-bold text-stone-900 mb-6">
                💡 Smart Packing Tips
              </h2>

              <ul className="space-y-4 mb-6">
                {packingTips.map((tip) => (
                  <li key={tip} className="flex gap-3 items-start">
                    <span className="flex-shrink-0 w-2 h-2 rounded-full bg-amber-600 mt-2" />
                    <p className="text-stone-700 leading-relaxed">{tip}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div> <div className="block md:hidden"> 
            <div className="text-xs uppercase tracking-widest font-semibold text-amber-700 mb-2">
              Explore by Topic
            </div>
            <h2 className="font-serif text-3xl font-bold text-stone-900 mb-4">
              Explore by Topic
            </h2>
            <p className="text-stone-700 leading-relaxed mb-6">
              Use the links below to go deeper on any aspect of Kanwar Yatra 2026.
            </p>

            <div className=" grid grid-cols-1 md:grid-cols-2 gap-5 mb-14">
              <div className="border border-stone-200 rounded-2xl p-6 bg-white hover:shadow-lg hover:border-amber-300 transition">
                <h4 className="font-serif text-lg font-bold text-stone-900 mb-2">Dates &amp; Calendar</h4>
                <p className="text-stone-600 text-sm mb-3">Full Shravan 2026 calendar with auspicious muhurtas, Ekadashi and Shivratri dates.</p>
                <Link to="/kanwar-yatra-2026/dates" className="text-amber-700 font-semibold text-sm hover:text-amber-800">
                  Dates →
                </Link>
              </div>
              <div className="border border-stone-200 rounded-2xl p-6 bg-white hover:shadow-lg hover:border-amber-300 transition">
                <h4 className="font-serif text-lg font-bold text-stone-900 mb-2">Route Guides</h4>
                <p className="text-stone-600 text-sm mb-3">Detailed route maps, rest camp locations, road closure schedules, and safety contacts.</p>
                <Link to="/kanwar-yatra-2026/routes" className="text-amber-700 font-semibold text-sm hover:text-amber-800">
                  Routes →
                </Link>
              </div>
              <div className="border border-stone-200 rounded-2xl p-6 bg-white hover:shadow-lg hover:border-amber-300 transition">
                <h4 className="font-serif text-lg font-bold text-stone-900 mb-2">Samagri Checklist</h4>
                <p className="text-stone-600 text-sm mb-3">Complete puja item list — what to carry, quantities needed, and where to buy.</p>
                <Link to="/kanwar-yatra-2026/samagri" className="text-amber-700 font-semibold text-sm hover:text-amber-800">
                  Samagri List →
                </Link>
              </div>
              <div className="border border-stone-200 rounded-2xl p-6 bg-white hover:shadow-lg hover:border-amber-300 transition">
                <h4 className="font-serif text-lg font-bold text-stone-900 mb-2">Temple Guide</h4>
                <p className="text-stone-600 text-sm mb-3">Darshan timings, queue management, dress code, and offerings accepted at key temples.</p>
                <Link to="/temples" className="text-amber-700 font-semibold text-sm hover:text-amber-800">
                  Temples →
                </Link>
              </div>
              <div className="md:col-span-2 border border-stone-200 rounded-2xl p-6 bg-white hover:shadow-lg hover:border-amber-300 transition">
                <h4 className="font-serif text-lg font-bold text-stone-900 mb-2">At-Home Jalabhishek</h4>
                <p className="text-stone-600 text-sm mb-3">Can't travel? Step-by-step guide to performing jalabhishek at your nearest mandir or home.</p>
                <Link to="/kanwar-yatra-2026/at-home-jalabhishek" className="text-amber-700 font-semibold text-sm hover:text-amber-800">
                  At-Home Jalabhishek
                </Link>
              </div>
            </div></div>


          {/* ---------- SIDEBAR (20%) ---------- */}
          <aside className="hidden lg:block">
            <div className="sticky top-24 z-20 space-y-4">
              <div className="text-xs uppercase tracking-widest font-semibold text-red-900 mb-1 px-1">
                Quick Links
              </div>
              {quickLinks.map(({ icon: Icon, label, desc, to }) => (
                <Link
                  key={label}
                  to={to}
                  className="group block rounded-2xl border border-stone-200 bg-white p-4 hover:border-orange-300 hover:shadow-md transition"
                >
                  <div className="h-10 w-10 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center mb-3 group-hover:bg-orange-100 transition">
                    <Icon size={18} />
                  </div>
                  <div className="font-serif font-bold text-stone-900 text-sm mb-1">
                    {label}
                  </div>
                  <p className="text-stone-500 text-xs leading-relaxed mb-2">
                    {desc}
                  </p>
                  <span className="text-orange-600 text-xs font-semibold inline-flex items-center gap-1">
                    Explore <ArrowRight size={12} />
                  </span>
                </Link>
              ))}

              <button
                onClick={handleBookingOpen}
                className="w-full rounded-2xl bg-gradient-to-br from-amber-600 to-orange-600 text-white font-semibold text-sm px-4 py-4 shadow-lg shadow-orange-500/30 hover:shadow-orange-500/50 transition"
              >
                Book Yatra Support →
              </button>
            </div>
          </aside>
        </div>

        {/* CTA */}
        <div className="bg-gradient-to-br from-amber-600 to-rose-800 py-16 px-4">
          <div className="max-w-2xl mx-auto text-center text-white">
            <h3 className="font-serif text-3xl font-bold mb-4">
              Can't make the yatra this year?
            </h3>
            <p className="text-amber-50 leading-relaxed mb-1">
              Offer Ganga jal from your nearest temple — or perform jalabhishek at
              home during Shravan Maas 2026.
            </p>
            <em className="block text-amber-100 mb-8">
              The devotion is the same. The distance is different.
            </em>
            <Link
              to="/kanwar-yatra-2026/at-home-jalabhishek"
              className="inline-block bg-white text-amber-700 font-semibold px-7 py-3 rounded-full hover:bg-stone-100 transition"
            >
              Do Jalabhishek from Home →
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default KanwarYatraSamagri;
