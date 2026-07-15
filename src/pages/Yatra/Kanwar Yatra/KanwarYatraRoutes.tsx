import { useState } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SEO from "@/components/SEO";
import { Link, useSearchParams } from "react-router-dom";
import BookingModal from "@/components/booking/BookingModal";
import { Calendar, Route, Droplets, Landmark, ArrowRight, Hotel } from "lucide-react";

type Difficulty = "Easy" | "Low–Moderate" | "Moderate" | "Moderate–High" | "High" | "Demanding" | "Extreme";

const difficultyStyles: Record<Difficulty, string> = {
  Easy: "bg-emerald-100 text-emerald-700",
  "Low–Moderate": "bg-emerald-100 text-emerald-700",
  Moderate: "bg-amber-100 text-amber-700",
  "Moderate–High": "bg-orange-100 text-orange-700",
  High: "bg-orange-100 text-orange-700",
  Demanding: "bg-rose-100 text-rose-700",
  Extreme: "bg-rose-100 text-rose-700",
};

const DifficultyBadge = ({ level }: { level: Difficulty }) => (
  <span
    className={`inline-block px-3 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${difficultyStyles[level]}`}
  >
    {level.toUpperCase()}
  </span>
);

type RouteItem = {
  name: string;
  distance: string;
  duration: string;
  difficulty: Difficulty;
  stops: string;
};

const RouteCard = ({ route }: { route: RouteItem }) => (
  <div className="border border-stone-200 rounded-2xl p-6 bg-white mb-4">
    <div className="flex items-start justify-between gap-4 mb-2">
      <h3 className="font-serif text-lg font-bold text-stone-900">{route.name}</h3>
      <DifficultyBadge level={route.difficulty} />
    </div>
    <div className="flex flex-wrap gap-x-4 gap-y-1 text-stone-700 font-semibold mb-2">
      <span>{route.distance}</span>
      <span className="text-stone-400 font-normal">•</span>
      <span>{route.duration}</span>
    </div>
    <p className="text-sm text-stone-600">
      <span className="font-medium text-stone-800">Key stops:</span> {route.stops}
    </p>
  </div>
);

const regions = [
  { id: "delhi", label: "Delhi", emoji: "🛕" },
  { id: "up", label: "UP", emoji: "🛕" },
  { id: "haryana", label: "Haryana", emoji: "🛕" },
  { id: "bihar", label: "Bihar", emoji: "🛕" },
];

const delhiRoutes: RouteItem[] = [
  {
    name: "Haridwar → Delhi",
    distance: "~220 km",
    duration: "4–5 days on foot",
    difficulty: "Moderate",
    stops: "Roorkee, Muzaffarnagar, Meerut, Ghaziabad",
  },
  {
    name: "Haridwar → Neelkanth Mahadev",
    distance: "~15 km",
    duration: "3–4 hrs",
    difficulty: "Easy",
    stops: "Rishikesh, Swarg Ashram",
  },
  {
    name: "Delhi → Haridwar (Gangajal collection leg)",
    distance: "~210 km",
    duration: "3–5 days on foot; ~5–6 hrs by vehicle",
    difficulty: "Moderate–High",
    stops: "Partapur, Modipuram, Muzaffarnagar",
  },
];

const upRoutes: RouteItem[] = [
  {
    name: "Haridwar → Meerut (Augharnath Temple)",
    distance: "~110 km",
    duration: "2–3 days",
    difficulty: "Moderate",
    stops: "Roorkee, Muzaffarnagar",
  },
  {
    name: "Haridwar → Baghpat (Pura Mahadeva Temple)",
    distance: "~140 km",
    duration: "3 days",
    difficulty: "Moderate–High",
    stops: "Muzaffarnagar, Shamli",
  },
  {
    name: "Haridwar → Muzaffarnagar (Shiv Temple)",
    distance: "~90 km",
    duration: "2 days",
    difficulty: "Moderate",
    stops: "Roorkee, Landhaura",
  },
];

const haryanaRoutes: RouteItem[] = [
  {
    name: "Panipat → Haridwar",
    distance: "~175 km",
    duration: "3–4 days",
    difficulty: "Moderate",
    stops: "Karnal, Roorkee",
  },
  {
    name: "Karnal → Haridwar",
    distance: "~145 km",
    duration: "3 days",
    difficulty: "Moderate",
    stops: "Roorkee",
  },
  {
    name: "Haridwar → Ambala / Chandigarh (return leg)",
    distance: "~225 km one way (~450 km round trip)",
    duration: "5–6 days round trip",
    difficulty: "High",
    stops: "Saharanpur, Yamunanagar",
  },
];

const biharRoutes: RouteItem[] = [
  {
    name: "Sultanganj → Deoghar (Baidyanath Dham)",
    distance: "~105 km one way",
    duration: "2–3 days, walked barefoot",
    difficulty: "Demanding",
    stops: "Bhagalpur border, Tarapith, Jharkhand crossing near Deoghar",
  },
];

const safetyTips = [
  "Carry enough water and electrolytes — most of the walk happens during monsoon heat and humidity; dehydration is the most common issue among Kanwariyas.",
  "Wear well-broken-in footwear (or go barefoot only if trained for it) — blisters and foot injuries are the top reason pilgrims drop out midway.",
  "Avoid peak crowd days — the final 2–3 days before Shivratri (this year, 9–11 August 2026) see the heaviest crowds and traffic restrictions on key highways.",
  "Start walking early morning, before 6 AM, to beat both the heat and the densest crowd hours.",
  "Travel in a group, especially at night or on long stretches — most official camps and langars are spaced along main routes, but groups are safer in case of medical issues.",
  "Carry a valid ID at all times — checkpoints on UP and Uttarakhand stretches require it.",
  "Carry a basic first-aid kit — blister pads, ORS sachets, and any personal medication, since government medical camps can get overwhelmed during peak days.",
  "Stick to marked camps (police, medical, or Kanwar Sangh–run) for rest stops — they carry basic medical aid and clean drinking water.",
  "Keep a charged phone and local emergency numbers — Haridwar and major UP towns set up dedicated Kanwar Yatra helplines during Shravan; note these before you start.",
  "Check local traffic advisories — NH334 and connecting highways see one-way diversions and vehicle bans during peak Kanwar days; budget 2–3 extra hours if driving a support vehicle.",
  "Keep music volume controlled near residential areas and hospitals — this is enforced in both Delhi and UP.",
  "Don't rest the kanwar on the ground if you're observing strict Dak Kanwar rules — plan your rest stops accordingly with support from your group.",
];

const quickLinks = [
  {
    icon: Calendar,
    label: "Dates & Calendar",
    desc: "Shravan 2026 dates, Shivratri, muhurtas.",
    to: "/kanwar-yatra-2026/dates",
    bgLight: "bg-amber-50 text-amber-600 group-hover:bg-amber-100/80 group-hover:text-amber-700",
    borderHover: "hover:border-amber-300",
  },
  {
    icon: Route,
    label: "Route Guides",
    desc: "Maps, rest camps, road closures.",
    to: "/kanwar-yatra-2026/routes",
    bgLight: "bg-emerald-50 text-emerald-600 group-hover:bg-emerald-100/80 group-hover:text-emerald-700",
    borderHover: "hover:border-emerald-300",
  },
  {
    icon: Droplets,
    label: "Samagri Checklist",
    desc: "Full puja item list & where to buy.",
    to: "/kanwar-yatra-2026/samagri",
    bgLight: "bg-sky-50 text-sky-600 group-hover:bg-sky-100/80 group-hover:text-sky-700",
    borderHover: "hover:border-sky-300",
  },
  {
    icon: Landmark,
    label: "Temple Guide",
    desc: "Darshan timings & dress code.",
    to: "/temples",
    bgLight: "bg-purple-50 text-purple-600 group-hover:bg-purple-100/80 group-hover:text-purple-700",
    borderHover: "hover:border-purple-300",
  },
];

const KanwarYatraRoutes = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const formId = "kanwar-yatra-routes-booking";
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
        title="Kanwar Yatra Routes from Delhi, UP & Haryana"
        description="Plan your Kanwar Yatra 2026 route from Delhi, UP, Haryana, or Bihar — distances, durations, difficulty levels, key stops, and safety tips for every major path."
        keywords={[
          "kanwar yatra routes",
          "delhi to haridwar kanwar yatra",
          "sultanganj to deoghar route",
          "neelkanth mahadev route",
          "kanwar yatra route map",
        ]}
      />
      <Header />
      <BookingModal
        isOpen={isBookingOpen}
        onClose={handleBookingClose}
        title="Kanwar Yatra Support"
        type="yatra"
        serviceName="Kanwar Yatra Route Support"
        serviceId="kanwar-yatra-routes"
      />

      <main className="flex-grow">
        {/* Hero */}
<section className="relative overflow-hidden bg-stone-950 mt-12 pt-44 pb-20 md:pt-44 md:pb-28">
  {/* Background image layer */}
  <div className="absolute inset-0 z-0">
    {/* Mobile background */}
    <img
      src="/assets/BgKanwarYatraRoutesSmall.jpg"
      alt="Kanwar Yatra route through Delhi, UP and Haryana"
      className="block md:hidden w-full h-full object-cover"
    />
    {/* Desktop background */}
    <img
      src="/assets/BgKanwarYatraRoutes.jpg"
      alt="Kanwar Yatra route through Delhi, UP and Haryana"
      className="hidden md:block w-full h-full object-cover"
    />
    {/* Dark overlay so text stays readable */}
    <div className="absolute inset-0 bg-stone-950/60" />
  </div>

  {/* Content on top of the image */}
  <div className="relative z-10 max-w-6xl mx-auto px-4 sm:px-6 grid lg:grid-cols-[1.2fr_0.8fr] gap-12 items-center">
    {/* Left: headline */}
    <div>
      <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl font-bold leading-tight text-white mb-6">
        Kanwar Yatra Routes —{" "}
        <span className="bg-gradient-to-r from-amber-400 via-orange-400 to-red-400 bg-clip-text text-transparent">
          Delhi, UP &amp; Haryana
        </span>
      </h1>

      <p className="text-lg text-orange-50 leading-relaxed mb-8 max-w-xl">
        Planning your Kanwar Yatra route in 2026? Your starting point,
        fitness level, and time available will decide the right path for
        you — from a short walk to Neelkanth Mahadev, to multi-day treks
        covering hundreds of kilometers. This guide breaks down the major
        routes by region so you can pick the one that fits your journey.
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
          Route Maps by Region
        </span>
        <span className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
          Distance &amp; Difficulty
        </span>
        <span className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
          Rest Camps &amp; Facilities
        </span>
      </div>
    </div>

    {/* Right: route map image box — desktop only, hidden on mobile */}
    <div className="hidden md:block relative rounded-3xl border border-amber-500/30 bg-white/5 backdrop-blur-sm shadow-2xl">
      <div className="rounded-2xl overflow-hidden">
        <img
          src="/assets/BgKanwarYatraRoutesSmall.jpg"
          alt="Kanwar Yatra route map"
          className="w-full h-96 object-cover rounded-2xl"
        />
      </div>
    </div>
  </div>
</section>
        {/* Region jump nav */}
       {/* Region jump nav */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 grid lg:grid-cols-[80%_20%] gap-10">
          {/* Region pills — aligns with main content column */}
          <div className="flex flex-wrap gap-3 -mt-6 mb-4 relative z-10">
            {regions.map((region, i) => (
              <a
                key={region.id}
                href={`#${region.id}`}
                className={`px-5 py-2 rounded-full text-sm font-semibold border transition ${
                  i === 0
                    ? "bg-amber-600 text-white border-amber-600 shadow-lg"
                    : "bg-white text-stone-700 border-stone-200 hover:border-amber-300"
                }`}
              >
                {region.label}
              </a>
            ))}

            <Link
              to="/kanwar-yatra-2026/dates"
              className="px-5 py-2 rounded-full text-sm font-semibold border bg-red-950 text-stone-700 text-white border-red-950 hover:border-red-900 transition"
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

        {/* ================= BODY: 3-Column Layout ================= */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14 grid grid-cols-1 lg:grid-cols-[280px_1fr_240px] gap-8 items-start">
          {/* ---------- LEFT COL: ACCOMMODATIONS (280px) ---------- */}
          <aside className="hidden lg:block space-y-6">
            <div className="sticky top-24 z-20 space-y-4">
              <div className="text-xs uppercase tracking-widest font-extrabold text-[#D77E1E] mb-2 px-1">
                Accommodations
              </div>
              
              {/* Main Card */}
              <Link
                to="/kanwar-yatra-2026/stays"
                className="group block rounded-2xl border border-orange-100 bg-gradient-to-br from-amber-50/60 to-white p-5 hover:border-orange-300 hover:shadow-lg hover:-translate-y-1 transition-all duration-300 relative overflow-hidden"
              >
                <div className="absolute top-0 right-0 w-24 h-24 bg-orange-100/30 rounded-full blur-2xl -mr-6 -mt-6 group-hover:bg-orange-200/40 transition-colors" />
                <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 text-white flex items-center justify-center mb-4 group-hover:scale-110 transition-transform shadow-md shadow-orange-500/20">
                  <Hotel size={20} />
                </div>
                <div className="font-serif font-black text-stone-900 text-base mb-1.5 flex items-center gap-1.5">
                  Kanwar Yatra Stays
                  <span className="inline-flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                </div>
                <p className="text-stone-600 text-xs leading-relaxed mb-3 font-sans">
                  Verified hotels, ashrams &amp; dharamshalas for pilgrims.
                </p>
                <span className="text-[#D77E1E] text-xs font-bold inline-flex items-center gap-1 font-sans group-hover:translate-x-1 transition-transform">
                  Explore Stays <ArrowRight size={13} />
                </span>
              </Link>

              {/* Sub-cards */}
              <div className="space-y-4 pt-2">
                {/* Card 1: Haridwar Stays */}
                <div className="group border border-stone-200/80 rounded-2xl p-5 bg-white hover:shadow-lg hover:border-amber-300 hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between relative overflow-hidden">
                  <div>
                    <span className="inline-block bg-amber-100/70 text-amber-800 border border-amber-200/60 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full mb-3 uppercase tracking-wider">
                      Starting Point
                    </span>
                    <h4 className="font-serif text-sm font-bold text-stone-900 mb-1.5 group-hover:text-amber-700 transition-colors">Stays in Haridwar</h4>
                    <p className="text-stone-500 text-[11px] leading-relaxed mb-4">
                      Find clean hotels, ashrams, and community dharamshalas near Har Ki Pauri and bathing ghats in Haridwar.
                    </p>
                  </div>
                  <Link
                    to="/kanwar-yatra-2026/stays?searchTerm=Haridwar"
                    className="text-amber-700 font-bold text-xs hover:text-amber-800 flex items-center gap-1 mt-auto font-sans group-hover:translate-x-1 transition-transform"
                  >
                    Explore Haridwar Stays <ArrowRight size={13} />
                  </Link>
                </div>

                {/* Card 2: Deoghar Stays */}
                <div className="group border border-stone-200/80 rounded-2xl p-5 bg-white hover:shadow-lg hover:border-orange-300 hover:-translate-y-0.5 transition-all duration-300 flex flex-col justify-between relative overflow-hidden">
                  <div>
                    <span className="inline-block bg-orange-100/70 text-orange-800 border border-orange-200/60 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full mb-3 uppercase tracking-wider">
                      Destination Point
                    </span>
                    <h4 className="font-serif text-sm font-bold text-stone-900 mb-1.5 group-hover:text-orange-600 transition-colors">Stays in Deoghar</h4>
                    <p className="text-stone-500 text-[11px] leading-relaxed mb-4">
                      Book convenient stays adjacent to Baba Baidyanath Dham temple for smooth jalabhishek and rest.
                    </p>
                  </div>
                  <Link
                    to="/kanwar-yatra-2026/stays?searchTerm=Deoghar"
                    className="text-orange-600 font-bold text-xs hover:text-[#D77E1E] flex items-center gap-1 mt-auto font-sans group-hover:translate-x-1 transition-transform"
                  >
                    Explore Deoghar Stays <ArrowRight size={13} />
                  </Link>
                </div>
              </div>
            </div>
          </aside>

          {/* ---------- MAIN CONTENT ---------- */}
          <div className="min-w-0">
            {/* Distance disclaimer */}
            <p className="text-xs text-stone-500 italic mb-10">
              Distances and durations are approximate and may vary by exact
              route. Confirm current road status locally before departure.
            </p>

            {/* Delhi */}
            <div id="delhi" className="scroll-mt-24">
              <div className="text-xs uppercase tracking-widest font-semibold text-amber-700 mb-2">
                Delhi Region Routes
              </div>
              <h2 className="font-serif text-3xl font-bold text-stone-900 mb-4">
                🛕 Routes from Delhi
              </h2>
              <p className="text-stone-700 leading-relaxed mb-6">
                Most Delhi-based Kanwariyas head to Haridwar first to collect
                Gangajal, then either return to local temples in Delhi-NCR or
                continue on to Neelkanth Mahadev near Rishikesh.
              </p>

              {delhiRoutes.map((route) => (
                <RouteCard key={route.name} route={route} />
              ))}

              <div className="border-l-4 border-amber-600 bg-amber-50 rounded-r-lg px-5 py-4 text-stone-700 mt-2 mb-14">
                📍 Most Delhi Kanwariyas walk to Haridwar and either return on
                foot to local Shiva temples or use vehicle support for the
                return leg, especially for elderly or first-time participants.
              </div>
            </div>

            {/* Route map placeholder — Haridwar to Neelkanth */}
            <div className="mb-14">
              <div className="w-full aspect-[16/9] rounded-2xl overflow-hidden shadow-xl border border-stone-200 bg-stone-200 flex items-center justify-center">
                <img
                  src="/assets/referral/RouteKanwarA.jpg"
                  alt="Map of the Haridwar to Neelkanth Mahadev Kanwar Yatra route"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* UP */}
            <div id="up" className="scroll-mt-24">
              <div className="text-xs uppercase tracking-widest font-semibold text-amber-700 mb-2">
                UP Routes
              </div>
              <h2 className="font-serif text-3xl font-bold text-stone-900 mb-4">
                🛕 Routes from Uttar Pradesh
              </h2>
              <p className="text-stone-700 leading-relaxed mb-6">
                UP has some of the most walked stretches of the entire Kanwar
                Yatra network, with most routes running out of Haridwar
                toward nearby district towns.
              </p>

              {upRoutes.map((route) => (
                <RouteCard key={route.name} route={route} />
              ))}

              <div className="border-l-4 border-amber-600 bg-amber-50 rounded-r-lg px-5 py-4 text-stone-700 mt-2 mb-14">
                📍 The Muzaffarnagar Shiv temple parikrama is a key ritual
                stop for well over a million Kanwariyas each year — don't
                rush this stretch, and expect the heaviest crowds of your UP
                leg here.
              </div>
            </div>

            {/* Haryana */}
            <div id="haryana" className="scroll-mt-24">
              <div className="text-xs uppercase tracking-widest font-semibold text-amber-700 mb-2">
                Haryana Routes
              </div>
              <h2 className="font-serif text-3xl font-bold text-stone-900 mb-4">
                🛕 Routes from Haryana
              </h2>
              <p className="text-stone-700 leading-relaxed mb-6">
                Haryana's Kanwariyas largely funnel through the same Haridwar
                corridor as Delhi pilgrims, with several towns organizing
                group walks (Baand Kanwar).
              </p>

              {haryanaRoutes.map((route) => (
                <RouteCard key={route.name} route={route} />
              ))}

              <div className="border-l-4 border-amber-600 bg-amber-50 rounded-r-lg px-5 py-4 text-stone-700 mt-2 mb-14">
                📍 The Haridwar → Ambala/Chandigarh return leg is the longest
                average round-trip distance of the four regions — first-time
                Haryana Kanwariyas should plan rest days accordingly.
              </div>
            </div>

            {/* Route map placeholder — Delhi/NCR to Haridwar corridor */}
            <div className="mb-14">
              <div className="w-full aspect-[16/9] rounded-2xl overflow-hidden shadow-xl border border-stone-200 bg-stone-200 flex items-center justify-center">
                <img
                  src="/assets/referral/RouteKanwarB.jpg"
                  alt="Map of the Delhi NCR to Haridwar Kanwar Yatra corridor"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>

            {/* Bihar */}
            <div id="bihar" className="scroll-mt-24">
              <div className="text-xs uppercase tracking-widest font-semibold text-amber-700 mb-2">
                Bihar Routes
              </div>
              <h2 className="font-serif text-3xl font-bold text-stone-900 mb-4">
                🛕 Routes from Bihar
              </h2>
              <p className="text-stone-700 leading-relaxed mb-6">
                Bihar's signature route — the "Kanwariya Path" — is entirely
                different from the North Indian corridor, centered on
                Sultanganj, where the Ganga famously flows northward
                (Uttarvahini), considered especially sacred.
              </p>

              {biharRoutes.map((route) => (
                <RouteCard key={route.name} route={route} />
              ))}

              <div className="border-l-4 border-amber-600 bg-amber-50 rounded-r-lg px-5 py-4 text-stone-700 mt-2 mb-4">
                📍 This route is part of the month-long Shravani Mela and is
                walked almost entirely barefoot by pilgrims — it's considered
                one of the oldest and most spiritually significant Kanwar
                routes in India.
              </div>

              <div className="border-l-4 border-rose-500 bg-rose-50 rounded-r-lg px-5 py-4 text-stone-700 mb-14">
                ⚠️ Unlike the Delhi, UP, and Haryana routes above, the
                Sultanganj → Deoghar path is walked year-round by tradition,
                not only during Shravan — so don't assume it follows the same
                2026 date window used elsewhere on this page.
              </div>
            </div>

            {/* Route map placeholder — Sultanganj to Deoghar */}
            <div className="mb-14">
              <div className="w-full aspect-[16/9] rounded-2xl overflow-hidden shadow-xl border border-stone-200 bg-stone-200 flex items-center justify-center">
                <img
                  src="/assets/referral/RouteKanwarC.jpg"
                  alt="Map of the Sultanganj to Baidyanath Dham Kanwar Yatra route"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <div className="block md:hidden"> 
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

            {/* Stays & Accommodations */}
            <div className="lg:hidden">
              <div className="text-xs uppercase tracking-widest font-semibold text-amber-700 mb-2 mt-8">
                Accommodations
              </div>
              <h2 className="font-serif text-3xl font-bold text-stone-900 mb-4">
                Stays &amp; Dharamshalas for Kanwar Yatra 2026
              </h2>
              <p className="text-stone-700 leading-relaxed mb-6">
                Compare and book verified accommodations near major Kanwar Yatra points like Haridwar (starting point) and Deoghar / Baidyanath Dham (destination).
              </p>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-14">
                {/* Card 1: Haridwar Stays */}
                <div className="border border-stone-200 rounded-2xl p-6 bg-white hover:shadow-lg hover:border-amber-300 transition flex flex-col justify-between">
                  <div>
                    <span className="inline-block bg-amber-50 text-amber-700 border border-amber-200 text-xs font-bold px-2.5 py-1 rounded-md mb-3">
                      Starting Point Stays
                    </span>
                    <h4 className="font-serif text-xl font-bold text-stone-900 mb-2">Stays in Haridwar</h4>
                    <p className="text-stone-600 text-sm mb-6">
                      Find clean hotels, ashrams, and community dharamshalas near Har Ki Pauri and bathing ghats in Haridwar.
                    </p>
                  </div>
                  <Link
                    to="/kanwar-yatra-2026/stays?searchTerm=Haridwar"
                    className="text-amber-700 font-semibold text-sm hover:text-amber-800 flex items-center gap-1 mt-auto font-sans"
                  >
                    Explore Haridwar Stays <ArrowRight size={14} />
                  </Link>
                </div>

                {/* Card 2: Deoghar Stays */}
                <div className="border border-stone-200 rounded-2xl p-6 bg-white hover:shadow-lg hover:border-amber-300 transition flex flex-col justify-between">
                  <div>
                    <span className="inline-block bg-orange-50 text-[#D77E1E] border border-orange-100 text-xs font-bold px-2.5 py-1 rounded-md mb-3">
                      Destination Point Stays
                    </span>
                    <h4 className="font-serif text-xl font-bold text-stone-900 mb-2">Stays in Deoghar</h4>
                    <p className="text-stone-600 text-sm mb-6">
                      Book convenient stays adjacent to Baba Baidyanath Dham temple for smooth jalabhishek and rest.
                    </p>
                  </div>
                  <Link
                    to="/kanwar-yatra-2026/stays?searchTerm=Deoghar"
                    className="text-amber-700 font-semibold text-sm hover:text-amber-800 flex items-center gap-1 mt-auto font-sans"
                  >
                    Explore Deoghar Stays <ArrowRight size={14} />
                  </Link>
                </div>
              </div>
            </div>

            {/* Safety & Crowd Tips */}
            <div className="text-xs uppercase tracking-widest font-semibold text-amber-700 mb-2">
              Before You Go
            </div>
            <h2 className="font-serif text-3xl font-bold text-stone-900 mb-8">
              ⚠️ Safety &amp; Crowd Tips
            </h2>

            <ul className="space-y-4 mb-14">
              {safetyTips.map((tip) => (
                <li key={tip} className="flex gap-3 items-start">
                  <span className="flex-shrink-0 w-2 h-2 rounded-full bg-amber-600 mt-2" />
                  <p className="text-stone-700 leading-relaxed">{tip}</p>
                </li>
              ))}
            </ul>
          </div>

          {/* ---------- SIDEBAR (20%) ---------- */}
          <aside className="hidden lg:block">
            <div className="sticky top-24 z-20 space-y-4">
              <div className="text-xs uppercase tracking-widest font-semibold text-red-900 mb-1 px-1">
                Quick Links
              </div>
              {quickLinks.map(({ icon: Icon, label, desc, to, bgLight, borderHover }) => (
                <Link
                  key={label}
                  to={to}
                  className={`group block rounded-2xl border border-stone-200/80 bg-white p-5 hover:shadow-lg ${borderHover} hover:-translate-y-1 transition-all duration-300 relative overflow-hidden`}
                >
                  <div className={`h-11 w-11 rounded-xl ${bgLight} flex items-center justify-center mb-4 transition-all duration-300 group-hover:scale-110 shadow-sm`}>
                    <Icon size={20} />
                  </div>
                  <div className="font-serif font-bold text-stone-900 text-sm mb-1.5 group-hover:text-orange-600 transition-colors">
                    {label}
                  </div>
                  <p className="text-stone-500 text-xs leading-relaxed mb-3">
                    {desc}
                  </p>
                  <span className="text-orange-600 text-xs font-bold inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform">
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
        
      </main>

      <Footer />
    </div>
  );
};

export default KanwarYatraRoutes;
