import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SEO from "@/components/SEO";
import { Link } from "react-router-dom";

type Difficulty = "Low" | "Low–Moderate" | "Moderate" | "Moderate–High" | "High" | "Extreme";

const difficultyStyles: Record<Difficulty, string> = {
  Low: "bg-emerald-100 text-emerald-700",
  "Low–Moderate": "bg-emerald-100 text-emerald-700",
  Moderate: "bg-amber-100 text-amber-700",
  "Moderate–High": "bg-orange-100 text-orange-700",
  High: "bg-orange-100 text-orange-700",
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
  difficulty: Difficulty;
  stops: string;
};

const RouteCard = ({ route }: { route: RouteItem }) => (
  <div className="border border-stone-200 rounded-2xl p-6 bg-white mb-4">
    <div className="flex items-start justify-between gap-4 mb-2">
      <h3 className="font-serif text-lg font-bold text-stone-900">{route.name}</h3>
      <DifficultyBadge level={route.difficulty} />
    </div>
    <div className="text-stone-700 font-semibold mb-2">{route.distance}</div>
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
    name: "Delhi → Haridwar → Local Delhi Temples",
    distance: "~200–230 km one way",
    difficulty: "Moderate–High",
    stops: "Sonipat, Panipat, Karnal, Roorkee, Haridwar (Har-ki-Pauri)",
  },
  {
    name: "Delhi → Haridwar → Neelkanth Mahadev (Rishikesh)",
    distance: "~250–280 km total",
    difficulty: "High",
    stops: "Haridwar, Rishikesh, uphill stretch to Neelkanth Temple",
  },
  {
    name: "Delhi → Haridwar (Gangajal collection only, return by vehicle)",
    distance: "~205 km one way",
    difficulty: "Low–Moderate",
    stops: "Har-ki-Pauri Ghat, Roorkee",
  },
];

const upRoutes: RouteItem[] = [
  {
    name: "Haridwar → Pura Mahadeva Temple, Baghpat",
    distance: "~150 km one way",
    difficulty: "High",
    stops: "Roorkee, Muzaffarnagar, Baghpat",
  },
  {
    name: "Haridwar → Augharnath Temple, Meerut",
    distance: "~140–150 km one way",
    difficulty: "High",
    stops: "Muzaffarnagar, Meerut",
  },
  {
    name: "Gangotri/Gaumukh → Kashi Vishwanath, Varanasi",
    distance: "~900–1000 km one way",
    difficulty: "Extreme",
    stops: "Uttarkashi, Haridwar, Prayagraj, Varanasi",
  },
  {
    name: "Local town → Nearest Haridwar route",
    distance: "Varies (100–300 km)",
    difficulty: "Moderate–High",
    stops: "Depends on origin town",
  },
];

const haryanaRoutes: RouteItem[] = [
  {
    name: "Panipat/Karnal → Haridwar → Local Temples",
    distance: "~100–150 km one way",
    difficulty: "Moderate",
    stops: "Karnal, Roorkee, Haridwar",
  },
  {
    name: "Gurugram/Faridabad → Haridwar (via Delhi)",
    distance: "~250–270 km one way",
    difficulty: "High",
    stops: "Delhi, Sonipat, Roorkee, Haridwar",
  },
  {
    name: "Haridwar → Neelkanth Mahadev (for Haryana groups continuing on)",
    distance: "~40–55 km additional",
    difficulty: "Moderate",
    stops: "Rishikesh, uphill mountain path to temple",
  },
];

const biharRoutes: RouteItem[] = [
  {
    name: "Sultanganj → Baba Baidyanath Dham, Deoghar (Jharkhand)",
    distance: "~105–110 km one way",
    difficulty: "High",
    stops: "Kamrai, Asarganj, Katoria, Lakshman Jhula, Deoghar",
  },
  {
    name: "Local Bihar towns → Sultanganj (to begin yatra)",
    distance: "Varies",
    difficulty: "Low–Moderate",
    stops: "Depends on origin town",
  },
];

const safetyTips = [
  "Carry enough water and electrolytes — most of the walk happens during monsoon heat and humidity; dehydration is the most common issue among Kanwariyas.",
  "Wear well-broken-in footwear (or go barefoot only if trained for it) — blisters and foot injuries are the top reason pilgrims drop out midway.",
  "Avoid peak crowd days — the final 2–3 days before Shivratri (this year, 9–11 August 2026) see the heaviest crowds and traffic restrictions on key highways.",
  "Travel in a group, especially at night or on long stretches — most official camps and langars are spaced along main routes, but groups are safer in case of medical issues.",
  "Carry a basic first-aid kit — blister pads, ORS sachets, and any personal medication, since government medical camps can get overwhelmed during peak days.",
  "Keep a charged phone and local emergency numbers — Haridwar and major UP towns set up dedicated Kanwar Yatra helplines during Shravan; note these before you start.",
  "Check local traffic advisories — several highways (especially NH-34 near Haridwar/Roorkee) see one-way diversions and vehicle bans during peak Kanwar days.",
  "Don't rest the kanwar on the ground if you're observing strict Dak Kanwar rules — plan your rest stops accordingly with support from your group.",
];

const KanwarYatraRoutes = () => {
  return (
    <div className="min-h-screen flex flex-col bg-stone-50">
      <SEO
        title="Kanwar Yatra Routes from Delhi, UP & Haryana"
        description="Plan your Kanwar Yatra 2026 route from Delhi, UP, Haryana, or Bihar — distances, difficulty levels, key stops, and safety tips for every major path."
        keywords={[
          "kanwar yatra routes",
          "delhi to haridwar kanwar yatra",
          "sultanganj to deoghar route",
          "neelkanth mahadev route",
          "kanwar yatra route map",
        ]}
      />
      <Header />

      <main className="flex-grow">
        {/* Hero */}
        <div className="bg-gradient-to-br from-amber-700 to-rose-900 mt-56">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-16 md:pt-20 pb-16 md:pb-20">
            <div className="text-xs uppercase tracking-widest font-semibold text-amber-200 mb-3">
              Find Your Path
            </div>
            <h1 className="font-serif text-4xl md:text-5xl font-bold leading-tight text-white mb-6">
              Kanwar Yatra Routes — Delhi, UP &amp; Haryana
            </h1>
            <p className="text-lg text-amber-50 leading-relaxed">
              Planning your Kanwar Yatra route in 2026? Your starting point,
              fitness level, and time available will decide the right path for
              you — from a short walk to Neelkanth Mahadev, to multi-day treks
              covering hundreds of kilometers. This guide breaks down the major
              routes by region so you can pick the one that fits your journey.
            </p>
          </div>
        </div>

        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          {/* Region jump nav */}
          <div className="flex flex-wrap gap-3 -mt-6 mb-14 relative z-10">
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
          </div>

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
              foot to local Shiva temples or use vehicle support for the return
              leg, especially for elderly or first-time participants.
            </div>
          </div>

          {/* Route map placeholder — Haridwar to Neelkanth */}
          <div className="mb-14">
            <div className="w-full aspect-[16/9] rounded-2xl overflow-hidden shadow-xl border border-stone-200 bg-stone-200 flex items-center justify-center">
              
                <img
                  src="/public/KNROUTES1.png"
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
              UP has some of the most varied routes — from short regional walks
              to the long, historic trek toward Kashi Vishwanath.
            </p>

            {upRoutes.map((route) => (
              <RouteCard key={route.name} route={route} />
            ))}

            <div className="border-l-4 border-amber-600 bg-amber-50 rounded-r-lg px-5 py-4 text-stone-700 mt-2 mb-14">
              📍 The Gaumukh-to-Varanasi route is one of the longest and most
              demanding in the entire Kanwar Yatra — typically done only by
              highly experienced Kanwariyas, often combining walking with
              vehicle support for parts of the journey.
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
              corridor as Delhi pilgrims, with several towns organizing group
              walks (Baand Kanwar).
            </p>

            {haryanaRoutes.map((route) => (
              <RouteCard key={route.name} route={route} />
            ))}

            <div className="border-l-4 border-amber-600 bg-amber-50 rounded-r-lg px-5 py-4 text-stone-700 mt-2 mb-14">
              📍 Many Haryana Kanwariyas travel in large organized Baand groups
              with music systems and decorated kanwars, often covering the
              Delhi–Haridwar corridor together.
            </div>
          </div>

          {/* Route map placeholder — Delhi/NCR to Haridwar corridor */}
          <div className="mb-14">
            <div className="w-full aspect-[16/9] rounded-2xl overflow-hidden shadow-xl border border-stone-200 bg-stone-200 flex items-center justify-center">
              
                <img
                   src="/public/KNROUTES2.png"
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
              Bihar's signature route is entirely different from the North
              Indian corridor — centered on Sultanganj, where the Ganga
              famously flows northward (Uttarvahini), considered especially
              sacred.
            </p>

            {biharRoutes.map((route) => (
              <RouteCard key={route.name} route={route} />
            ))}

            <div className="border-l-4 border-amber-600 bg-amber-50 rounded-r-lg px-5 py-4 text-stone-700 mt-2 mb-14">
              📍 This route is part of the month-long Shravani Mela and is
              walked almost entirely barefoot by pilgrims — it's considered one
              of the oldest and most spiritually significant Kanwar routes in
              India.
            </div>
          </div>

          {/* Route map placeholder — Sultanganj to Deoghar */}
          <div className="mb-14">
            <div className="w-full aspect-[16/9] rounded-2xl overflow-hidden shadow-xl border border-stone-200 bg-stone-200 flex items-center justify-center">
              
                <img
                   src="/public/KNROUTES3.png"
                  alt="Map of the Sultanganj to Baidyanath Dham Kanwar Yatra route"
                  className="w-full h-full object-cover"
                />
             
              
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

          {/* Related */}
          <div className="text-xs uppercase tracking-widest font-semibold text-amber-700 mb-2">
            Related Pages
          </div>
          <h2 className="font-serif text-3xl font-bold text-stone-900 mb-8">
            Related Pages
          </h2>

          <div className="grid grid-cols-1 gap-4 mb-14">
            <Link
              to="/kanwar-yatra-2026-dates"
              className="flex items-center justify-between border border-stone-200 rounded-2xl px-6 py-5 bg-white hover:shadow-lg hover:border-amber-300 transition"
            >
              <span className="font-semibold text-stone-900">
                📅 Kanwar Yatra 2026 Dates — full Shravan calendar &amp; Shivratri date
              </span>
              <span className="text-amber-600 font-bold text-lg">→</span>
            </Link>
            <Link
              to="/kanwar-yatra-2026/temples"
              className="flex items-center justify-between border border-stone-200 rounded-2xl px-6 py-5 bg-white hover:shadow-lg hover:border-amber-300 transition"
            >
              <span className="font-semibold text-stone-900">
                🛕 Temple Guide
              </span>
              <span className="text-amber-600 font-bold text-lg">→</span>
            </Link>
            <Link
              to="/samagri"
              className="flex items-center justify-between border border-stone-200 rounded-2xl px-6 py-5 bg-white hover:shadow-lg hover:border-amber-300 transition"
            >
              <span className="font-semibold text-stone-900">
                🪔 Samagri Guide — ritual items needed
              </span>
              <span className="text-amber-600 font-bold text-lg">→</span>
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default KanwarYatraRoutes;
