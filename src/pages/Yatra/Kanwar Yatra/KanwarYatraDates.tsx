import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SEO from "@/components/SEO";
import { Link, useSearchParams } from "react-router-dom";
import BookingModal from "@/components/booking/BookingModal";
import { Calendar, Route, Droplets, Landmark, ArrowRight, Hotel } from "lucide-react";

const keyDates = [
  { icon: "🗓️", label: "Yatra Starts", value: "30 Jul 2026" },
  { icon: "🔱", label: "Sawan Shivratri", value: "11 Aug 2026" },
  { icon: "🏁", label: "Yatra Ends", value: "28 Aug 2026" },
];

const calendarComparison = [
  {
    system: "Purnimanta (North India)",
    regions: "Delhi, UP, Haryana, Uttarakhand, Bihar, Jharkhand, Rajasthan, MP, Punjab, HP, Chhattisgarh",
    starts: "30 July 2026",
    ends: "28 August 2026",
  },
  {
    system: "Amanta (West & South India)",
    regions: "Maharashtra, Gujarat, Goa, Karnataka, Andhra Pradesh, Telangana, Tamil Nadu",
    starts: "13 August 2026",
    ends: "11 September 2026",
  },
  {
    system: "Solar Reckoning",
    regions: "Nepal, parts of Uttarakhand & Himachal Pradesh",
    starts: "16 July 2026",
    ends: "mid-August 2026",
  },
];

const timeline = [
  {
    date: "30 Jul",
    weekday: "Thursday",
    title: "Sawan Begins — Yatra Starts",
    text: "Kanwariyas begin departing for Haridwar, Gaumukh, Gangotri, and Sultanganj.",
  },
  { date: "3 Aug", weekday: "Monday", title: "1st Sawan Somwar" },
  { date: "10 Aug", weekday: "Monday", title: "2nd Sawan Somwar" },
  {
    date: "11 Aug",
    weekday: "Tuesday",
    title: "Sawan Shivratri",
    text: "The primary day for Jalabhishek — the busiest and most significant day of the yatra.",
    highlight: true,
  },
  { date: "12 Aug", weekday: "Wednesday", title: "Hariyali Amavasya" },
  { date: "17 Aug", weekday: "Monday", title: "3rd Sawan Somwar", text: "Also Nag Panchami." },
  { date: "24 Aug", weekday: "Monday", title: "4th & Final Sawan Somwar" },
  {
    date: "28 Aug",
    weekday: "Friday",
    title: "Shravan Purnima — Sawan Ends",
    text: "Also Raksha Bandhan.",
  },
];

const muhurats = [
  ["Nishita Kaal Puja", "11 Aug, 04:54 AM – 12 Aug, 01:52 AM"],
  ["Ratri First Prahar", "11 Aug, 07:04 PM – 09:45 PM"],
  ["Ratri Second Prahar", "09:45 PM – 12:26 AM (12 Aug)"],
  ["Ratri Third Prahar", "12:26 AM – 03:07 AM (12 Aug)"],
  ["Ratri Fourth Prahar", "03:07 AM – 05:49 AM (12 Aug)"],
];

const quickLinks = [
  {
    icon: Route,
    label: "Route Guides",
    desc: "Maps, rest camps, road closures.",
    to: "/kanwar-yatra-2026/routes",
  },
  {
    icon: Droplets,
    label: "Samagri Checklist",
    desc: "Full puja item list & where to buy.",
    to: "/kanwar-yatra-2026/samagri",
  },
  {
    icon: Droplets,
    label: "At-Home Jalabhishek",
    desc: "Can't travel? Do it from home.",
    to: "/kanwar-yatra-2026/at-home-jalabhishek",
  },
  {
    icon: Landmark,
    label: "Temple Guide",
    desc: "Darshan timings & dress code.",
    to: "/temples",
  },
  {
    icon: Calendar,
    label: "Full Yatra Guide",
    desc: "Dates, routes, rules — everything.",
    to: "/kanwar-yatra",
  },
];

const relatedLinks = [
  { to: "/kanwar-yatra", label: "← Back to Kanwar Yatra 2026 — Full Guide" },
  { to: "/kanwar-yatra-2026/routes", label: "Kanwar Yatra Routes from Delhi / UP / Haryana" },
  { to: "/kanwar-yatra-2026/at-home-jalabhishek", label: "Can't travel this year? Do Jalabhishek at Home" },
];

const KanwarYatraDates = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const formId = "kanwar-yatra-dates-booking";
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
    <div className="min-h-screen flex flex-col bg-orange-50">
      <SEO
        title="Kanwar Yatra 2026 Dates"
        description="Kanwar Yatra 2026 starts 30 July, with Sawan Shivratri on 11 August and the yatra ending 28 August. Full date calendar, Somwar dates & muhurat timings."
        keywords={[
          "kanwar yatra 2026 dates",
          "sawan shivratri 2026 date",
          "when does kanwar yatra start 2026",
          "shravan 2026 calendar",
          "kanwar yatra somwar dates",
        ]}
      />
      <Header />
      <BookingModal
        isOpen={isBookingOpen}
        onClose={handleBookingClose}
        title="Kanwar Yatra 2026"
        type="yatra"
        serviceName="Kanwar Yatra 2026"
        serviceId="kanwar-yatra-2026"
      />

      <main className="flex-grow">
        {/* ================= HERO ================= */}
        <div className="relative mt-48 overflow-hidden bg-red-950">
          {/* Image layer — swap the placeholder <div> below for a real photo.
              Suggested: kanwariyas walking at dusk, a saffron kanwar close-up,
              or the Ganga ghats. Landscape, min 1600x900px.

              <img
                src="/images/kanwar-yatra-hero.jpg"
                alt="Kanwariyas carrying holy Ganga water during Kanwar Yatra"
                className="absolute inset-0 w-full h-full object-cover"
              />
          */}
          <div className="absolute inset-0 flex items-center justify-center bg-[radial-gradient(circle_at_30%_20%,#7f1d1d_0%,#450a0a_60%,#2a0505_100%)]">
            <div className="flex flex-col items-center gap-2 text-red-300/40">
              <span className="text-4xl">🕉️</span>
              <span className="text-[11px] uppercase tracking-[0.2em] font-semibold">
                Hero image placeholder — replace with a photo
              </span>
            </div>
          </div>

          {/* Darkening + saffron wash so text stays legible over any photo */}
          <div className="absolute inset-0 bg-gradient-to-r from-red-950/95 via-red-950/70 to-red-950/30" />
          <div className="absolute inset-0 bg-gradient-to-t from-red-950 via-transparent to-transparent" />

          {/* Faint dashed "yatra route" line, a nod to the pilgrimage on foot */}
          <svg
            className="absolute inset-0 w-full h-full opacity-25 pointer-events-none"
            preserveAspectRatio="none"
            viewBox="0 0 1000 400"
          >
            <path
              d="M -20 320 Q 250 200 480 260 T 1020 120"
              fill="none"
              stroke="#fdba74"
              strokeWidth="2"
              strokeDasharray="2 14"
              strokeLinecap="round"
            />
          </svg>

          {/* Content */}
          <div className="relative max-w-5xl mx-auto px-6 sm:px-10 pt-16 pb-28 md:pt-24 md:pb-32">
            <div className="inline-flex items-center gap-2 text-[11px] uppercase tracking-[0.2em] font-semibold text-orange-300 mb-5">
              <span className="w-6 h-px bg-orange-400" />
              Sawan 2026
            </div>
            <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-bold leading-[1.05] text-white max-w-2xl">
              When does the Kanwar Yatra begin in 2026?
            </h1>
            <p className="text-orange-100/90 leading-relaxed max-w-lg mt-5 text-base sm:text-lg">
              Full date calendar, the four Sawan Somwar, and the exact
              Shivratri muhurat — everything you need before you plan your
              journey.
            </p>

            <div className="flex flex-wrap items-center gap-4 mt-8">
              <button
                onClick={handleBookingOpen}
                className="relative inline-flex items-center justify-center gap-2 text-white font-semibold px-7 py-3.5 rounded-full whitespace-nowrap bg-gradient-to-r from-amber-600 via-orange-500 to-red-600 shadow-lg shadow-orange-500/40 hover:shadow-orange-500/60 transition"
              >
                Book Your Yatra
                <ArrowRight size={18} />
              </button>
              <Link
                to="/kanwar-yatra-2026/routes"
                className="inline-flex items-center justify-center gap-2 text-white font-semibold px-7 py-3.5 rounded-full border border-white/30 bg-white/10 backdrop-blur-sm hover:bg-white/20 transition whitespace-nowrap"
              >
                <Route size={18} />
                Route Guides
              </Link>
            </div>
          </div>

          {/* Angled edge cutting into the page background below */}
          <svg
            className="absolute bottom-0 left-0 w-full h-10 md:h-16"
            preserveAspectRatio="none"
            viewBox="0 0 1000 60"
          >
            <polygon points="0,60 1000,60 1000,0" fill="#fff7ed" />
          </svg>
        </div>

        {/* Floating key-dates strip, bridging hero into content */}
        <div className="relative -mt-14 md:-mt-16 z-10 max-w-3xl mx-auto px-4 sm:px-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-stone-200 rounded-xl border border-stone-200 bg-white shadow-lg overflow-hidden">
            {keyDates.map(({ icon, label, value }) => (
              <div key={label} className="px-5 py-5 text-center">
                <div className="text-xl mb-1">{icon}</div>
                <div className="text-xs uppercase tracking-wide text-stone-500 font-medium mb-1">
                  {label}
                </div>
                <div className="font-bold text-red-900">{value}</div>
              </div>
            ))}
          </div>
        </div>
        {/* ================= /HERO ================= */}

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
            <p className="text-sm text-stone-500 mb-12">
              Dates shown follow the Purnimanta calendar used across North India
              (Delhi, UP, Haryana, Uttarakhand, Bihar, Punjab, Rajasthan, MP, HP).
            </p>

            {/* Calendar Comparison */}
            <h2 className="font-serif text-2xl font-bold text-red-900 mb-4">
              Calendar Comparison
            </h2>
            <p className="text-stone-700 leading-relaxed mb-6">
              Kanwar Yatra dates shift depending on which lunar calendar your
              region follows. Use the table below to find your dates.
            </p>

            <div className="overflow-x-auto mb-3 rounded-xl border border-stone-200">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-red-900 text-white">
                    <th className="px-4 py-3 font-semibold">Calendar System</th>
                    <th className="px-4 py-3 font-semibold">Region(s)</th>
                    <th className="px-4 py-3 font-semibold">Starts</th>
                    <th className="px-4 py-3 font-semibold">Ends</th>
                  </tr>
                </thead>
                <tbody>
                  {calendarComparison.map(({ system, regions, starts, ends }) => (
                    <tr key={system} className="odd:bg-white even:bg-stone-50 border-t border-stone-200">
                      <td className="px-4 py-3 font-semibold text-stone-900">{system}</td>
                      <td className="px-4 py-3 text-stone-600">{regions}</td>
                      <td className="px-4 py-3 text-stone-600">{starts}</td>
                      <td className="px-4 py-3 text-stone-600">{ends}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <p className="text-sm text-stone-500 italic mb-12">
              Not sure which one applies to you? The Kanwar Yatra pilgrimage
              itself is concentrated in North Indian states — if you're planning
              to walk the yatra, use the Purnimanta dates above.
            </p>

            {/* Why Shravan Matters */}
            <h2 className="font-serif text-2xl font-bold text-red-900 mb-4">
              Why Shravan Matters
            </h2>
            <p className="text-stone-700 leading-relaxed mb-12">
              Shravan, popularly called Sawan, is the holiest month of the year
              for devotees of Lord Shiva. According to Hindu belief, this is when
              Shiva consumed the Halahala poison during the Samudra Manthan to
              protect creation — and devotees honour that sacrifice by offering
              Gangajal at his shrines throughout the month. Every Monday (Sawan
              Somwar) carries special significance, but the Kanwar Yatra elevates
              this devotion into a physical act of pilgrimage: carrying holy
              water on foot, without letting it touch the ground, and offering
              it as Jalabhishek — most powerfully on Sawan Shivratri.
            </p>

            {/* Important Days Timeline */}
            <h2 className="font-serif text-2xl font-bold text-red-900 mb-6">
              Important Days This Shravan
            </h2>
            <div className="space-y-6 mb-10">
              {timeline.map((step) => (
                <div key={step.title} className="flex gap-4">
                  <span
                    className={`flex-shrink-0 w-12 h-12 rounded-full text-white font-bold text-[11px] flex items-center justify-center text-center leading-tight ${
                      step.highlight ? "bg-orange-500" : "bg-red-900"
                    }`}
                  >
                    {step.date}
                  </span>
                  <div>
                    <div className="text-xs uppercase tracking-wide text-orange-700 font-medium mb-1">
                      {step.date} 2026 ({step.weekday})
                    </div>
                    <div className="font-semibold text-stone-900">{step.title}</div>
                    {step.text && (
                      <p className="text-stone-600 leading-relaxed mt-1">{step.text}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>

            {/* Shivratri Muhurat */}
            <h3 className="font-serif text-xl font-bold text-red-900 mb-4">
              Sawan Shivratri Muhurat (Auspicious Puja Window)
            </h3>
            <div className="overflow-x-auto mb-12 rounded-xl border border-stone-200">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-orange-100">
                    <th className="px-4 py-3 font-semibold text-stone-900">Muhurat</th>
                    <th className="px-4 py-3 font-semibold text-stone-900">Timing</th>
                  </tr>
                </thead>
                <tbody>
                  {muhurats.map(([label, value]) => (
                    <tr key={label} className="odd:bg-white even:bg-stone-50 border-t border-stone-200">
                      <td className="px-4 py-3 font-medium text-stone-800">{label}</td>
                      <td className="px-4 py-3 text-stone-600">{value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Regional Variation Callout */}
            <div className="flex gap-3 border border-orange-200 rounded-xl bg-gradient-to-r from-orange-100 to-orange-50 px-5 py-5 mb-12">
              <span className="text-xl">⚠️</span>
              <p className="text-stone-700 leading-relaxed">
                <strong className="text-red-900">Dates may shift by a day</strong>{" "}
                depending on your local Panchang and how tithi timings fall in
                your city. Some temples observe Jalabhishek across the full
                Shivratri night rather than a single fixed hour. Always confirm
                exact timing with your local temple or a regional Panchang
                before finalising travel plans.
              </p>
            </div>

            {/* Related Links */}
            <h2 className="font-serif text-2xl font-bold text-red-900 mb-4">
              Related
            </h2>
            <div className="space-y-3 mb-36">
              {relatedLinks.map(({ to, label }) => (
                <Link
                  key={to}
                  to={to}
                  className="flex items-center justify-between border border-stone-200 rounded-xl bg-white px-5 py-4 font-semibold text-stone-900 hover:shadow-md hover:border-orange-300 transition"
                >
                  <span>{label}</span>
                  <span className="text-orange-500 font-bold">→</span>
                </Link>
              ))}
            </div>
          </div>

          {/* ---------- SIDEBAR ---------- */}
          <aside className="hidden lg:block mb-36">
            <div className="sticky top-24 z-20 space-y-4">
              <div className="text-xs uppercase tracking-widest font-extrabold text-red-900 mb-2 px-1">
                Quick Links
              </div>
              {quickLinks.map(({ icon: Icon, label, desc, to }) => {
                let bgLight = "bg-orange-50 text-orange-600 group-hover:bg-orange-100";
                let borderHover = "hover:border-orange-300";
                if (label.includes("Route")) {
                  bgLight = "bg-emerald-50 text-emerald-600 group-hover:bg-emerald-100/80 group-hover:text-emerald-700";
                  borderHover = "hover:border-emerald-300";
                } else if (label.includes("Samagri")) {
                  bgLight = "bg-sky-50 text-sky-600 group-hover:bg-sky-100/80 group-hover:text-sky-700";
                  borderHover = "hover:border-sky-300";
                } else if (label.includes("Jalabhishek")) {
                  bgLight = "bg-amber-50 text-amber-600 group-hover:bg-amber-100/80 group-hover:text-amber-700";
                  borderHover = "hover:border-amber-300";
                } else if (label.includes("Temple")) {
                  bgLight = "bg-purple-50 text-purple-600 group-hover:bg-purple-100/80 group-hover:text-purple-700";
                  borderHover = "hover:border-purple-300";
                } else if (label.includes("Guide")) {
                  bgLight = "bg-red-50 text-red-600 group-hover:bg-red-100/80 group-hover:text-red-700";
                  borderHover = "hover:border-red-300";
                }
                return (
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
                );
              })}

              <button
                onClick={handleBookingOpen}
                className="w-full rounded-2xl bg-gradient-to-br from-amber-600 to-red-700 text-white font-semibold text-sm px-4 py-4 shadow-lg shadow-red-500/30 hover:shadow-red-500/50 transition"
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

export default KanwarYatraDates;
