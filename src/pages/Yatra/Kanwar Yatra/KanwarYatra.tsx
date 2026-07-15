import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SEO from "@/components/SEO";
import { Link } from "react-router-dom";
import { useSearchParams } from "react-router-dom";
import BookingModal from "@/components/booking/BookingModal";
import { Calendar, Route, Droplets, Landmark, ArrowRight, Hotel } from "lucide-react";

const KanwarYatra = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const formId = "kanwar-yatra-booking";
  const isBookingOpen = searchParams.get("form") === formId;

  const handleBookingOpen = () => {
    setSearchParams(prev => {
      const newParams = new URLSearchParams(prev);
      newParams.set("form", formId);
      return newParams;
    }, { replace: false });
  };

  const handleBookingClose = () => {
    setSearchParams(prev => {
      const newParams = new URLSearchParams(prev);
      newParams.delete("form");
      return newParams;
    }, { replace: true });
  };

  const quickLinks = [
    {
      icon: Calendar,
      label: "Dates & Calendar",
      desc: "Shravan 2026 dates, Shivratri, muhurtas.",
      to: "/kanwar-yatra-2026/dates",
    },
    {
      icon: Route,
      label: "Route Guides",
      desc: "Maps, rest camps, road closures.",
      to: "/kanwar-yatra-2026/routes",
    },
    {
      icon: Hotel,
      label: "Stays & Dharamshalas",
      desc: "Verified hotels, ashrams & dharamshalas.",
      to: "/kanwar-yatra-2026/stays",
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
  ];

  return (
    <div className="min-h-screen flex flex-col bg-stone-50">
      <SEO
        title="Kanwar Yatra 2026: Dates, Routes, Rules & Complete Guide"
        description="Complete guide to Kanwar Yatra 2026. Discover start and end dates, major routes, essential rules, what to carry, and how to perform Jalabhishek from home."
        keywords={[
          "kanwar yatra 2026",
          "kanwar yatra date 2026",
          "kanwar yatra start date 2026",
          "sawan shivratri 2026",
          "kanwar yatra routes",
          "jalabhishek at home",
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
<section className="relative overflow-hidden bg-stone-950 pt-32 pb-20 md:pt-40 md:pb-28">
  {/* Background image layer */}
  <div className="absolute inset-0 z-0">
    <img
      src="/assets/The_Main_Kanwar.jpeg"
      alt="Kanwariyas carrying kavad on the Haridwar route during Kanwar Yatra"
      className=" hidden md:block w-full h-full object-fit"
    />
    <img
      src="/assets/BgKanwarYatraRoutesSmall.jpg"
      alt="Kanwar Yatra packing essentials"
      className="block md:hidden w-full h-full object-cover"
    />
    {/* Dark overlay so text stays readable */}
   
  </div>

  {/* Content on top of the image */}
  <div className="relative z-10 max-w-6xl mx-auto px-6">
    {/* your heading, paragraph, buttons, etc go here */}
  </div>
  

          <div className="relative max-w-6xl mx-auto px-4 sm:px-6 grid lg:grid-cols-[1.2fr_0.8fr] gap-12 items-center">
            {/* Left: headline */}
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-4 py-1.5 text-xs font-semibold text-amber-300 mb-6">
                <span className="text-amber-400">★</span>
                Trusted by lakhs of kanwariyas every Shravan
              </div>

              <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl font-bold leading-tight text-white mb-6">
                Kanwar Yatra 2026:{" "}
                <span className="bg-gradient-to-r from-amber-400 via-orange-400 to-red-400 bg-clip-text text-transparent">
                  Dates, Routes &amp; Rules
                </span>{" "}
                — Complete Guide
              </h1>

              <p className="text-lg text-orange-50   leading-relaxed mb-8 max-w-xl">
                Everything a kanwariya needs to plan the journey — dates, routes,
                rules, and how to do Jalabhishek even if you can't walk the yatra.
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
                  Verified Shravan 2026 Dates
                </span>
                <span className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                  Route Maps &amp; Rest Camps
                </span>
                <span className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                  At-Home Jalabhishek Guide
                </span>
              </div>
            </div>

            {/* Right: floating steps card */}
            <div className="relative bg-white rounded-3xl shadow-2xl p-6 sm:p-7">
              <div className="flex items-center gap-3 mb-5">
                <div className="h-11 w-11 rounded-xl bg-gradient-to-br from-amber-600 to-orange-500 flex items-center justify-center text-white text-lg">
                  🔥
                </div>
                <div>
                  <div className="font-serif font-bold text-stone-900 leading-tight">
                    Jalabhishek Ritual
                  </div>
                  <div className="text-sm text-stone-500">Lord Shiva · Shravan Maas</div>
                </div>
              </div>

              <div className="space-y-2.5 mb-5">
                {[
                  "Collect Ganga Jal at the ghat",
                  "Carry the Kavad without a halt",
                  "Reach the Shiva temple",
                  "Offer Jal & Bel Patra",
                ].map((step, i) => (
                  <div
                    key={step}
                    className="flex items-center gap-3 rounded-xl bg-amber-50 px-4 py-3 text-sm font-medium text-stone-800"
                  >
                    <span className="flex-shrink-0 h-6 w-6 rounded-full bg-white text-amber-700 text-xs font-bold flex items-center justify-center border border-amber-200">
                      {i + 1}
                    </span>
                    {step}
                  </div>
                ))}
              </div>

              <button
                onClick={handleBookingOpen}
                className="w-full flex items-center justify-between gap-2 rounded-xl bg-stone-900 text-white font-semibold px-5 py-3.5 hover:bg-stone-800 transition"
              >
                Book Your Yatra Support
                <ArrowRight size={18} />
              </button>
            </div>
          </div>
        </section>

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

            {/* What is Kanwar Yatra */}
            <div className="text-xs uppercase tracking-widest font-semibold text-amber-700 mb-2">
              What is Kanwar Yatra
            </div>
            <h2 className="font-serif text-3xl font-bold text-stone-900 mb-4">
              What is Kanwar Yatra? History &amp; Significance
            </h2>
            <p className="text-stone-700 leading-relaxed mb-4">
              Kanwar Yatra is one of Hinduism's largest annual pilgrimages, observed
              every month of Shravan (July–August) in the Hindu calendar. Devotees —
              popularly called kanwariyas — walk from their hometowns to the nearest
              Ganga ghat, collect sacred water in clay or brass pots hung from a
              decorated bamboo pole (the kanwar), and carry it back on foot to perform
              jalabhishek: the ritual anointing of a Shiva lingam. The tradition is
              rooted in the legend of Samudra Manthan, the cosmic churning of the
              ocean, when the god Shiva drank the deadly Halahala poison to protect
              all creation. Offering Ganga jal — the holiest of waters — to the Shiva
              lingam is an act of devotion, gratitude, and atonement.
            </p>
            <p className="text-stone-700 leading-relaxed mb-14">
              The yatra draws the greatest crowds during Sawan Shivratri, when the
              offering of Ganga jal is considered most auspicious. Participants wear
              saffron or white, chant "Bol Bam" throughout the journey, and often
              cover more than 100 kilometers on bare feet. Among the most revered
              forms of the yatra is the Dak Kanwar, where a devotee walks the entire
              route — from ghat to temple — without stopping, sometimes completing
              over 100 km in a single stretch of 24–36 hours. The kavad must not
              touch the ground from the moment the water is collected until it is
              offered.
            </p>

            {/* Who should undertake */}
            <div className="text-xs uppercase tracking-widest font-semibold text-amber-700 mb-2">
              Before You Begin
            </div>
            <h2 className="font-serif text-3xl font-bold text-stone-900 mb-4">
              Who Should Undertake Kanwar Yatra?
            </h2>
            <p className="text-stone-700 leading-relaxed mb-6">
              Kanwar Yatra is open to any Hindu devotee, but it is a physically
              demanding pilgrimage and not equally suited to everyone. Use this as a
              general guide — not a substitute for medical advice or guidance from
              your group leader or sampraday.
            </p>

            <div className="overflow-x-auto mb-14 rounded-xl border border-stone-200">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-stone-900 text-white">
                    <th className="px-4 py-3 font-semibold">Profile</th>
                    <th className="px-4 py-3 font-semibold">Suitability</th>
                    <th className="px-4 py-3 font-semibold">Notes</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="odd:bg-white even:bg-stone-50 border-t border-stone-200">
                    <td className="px-4 py-3 align-top">Healthy adults (18–50) wanting the full walking experience</td>
                    <td className="px-4 py-3 align-top font-semibold text-emerald-700">Well suited</td>
                    <td className="px-4 py-3 align-top text-stone-600">Build up walking stamina beforehand; attempt Dak Kanwar only with prior experience.</td>
                  </tr>
                  <tr className="odd:bg-white even:bg-stone-50 border-t border-stone-200">
                    <td className="px-4 py-3 align-top">First-time or occasional walkers</td>
                    <td className="px-4 py-3 align-top font-semibold text-emerald-700">Suited, with planning</td>
                    <td className="px-4 py-3 align-top text-stone-600">Choose a shorter route (e.g., Sultanganj–Deoghar, 105 km) and walk with an organized group.</td>
                  </tr>
                  <tr className="odd:bg-white even:bg-stone-50 border-t border-stone-200">
                    <td className="px-4 py-3 align-top">Older adults or chronic conditions</td>
                    <td className="px-4 py-3 align-top font-semibold text-amber-700">Vehicle kanwar recommended</td>
                    <td className="px-4 py-3 align-top text-stone-600">Fully valid devotionally; kavad must still not touch the ground. Consult a doctor first.</td>
                  </tr>
                  <tr className="odd:bg-white even:bg-stone-50 border-t border-stone-200">
                    <td className="px-4 py-3 align-top">Pregnant women</td>
                    <td className="px-4 py-3 align-top font-semibold text-amber-700">Consult a doctor first</td>
                    <td className="px-4 py-3 align-top text-stone-600">Participation norms vary by tradition; medical clearance advised.</td>
                  </tr>
                  <tr className="odd:bg-white even:bg-stone-50 border-t border-stone-200">
                    <td className="px-4 py-3 align-top">Children</td>
                    <td className="px-4 py-3 align-top font-semibold text-amber-700">With adult supervision only</td>
                    <td className="px-4 py-3 align-top text-stone-600">Best suited to shorter local routes or symbolic participation.</td>
                  </tr>
                  <tr className="odd:bg-white even:bg-stone-50 border-t border-stone-200">
                    <td className="px-4 py-3 align-top">Unable to travel at all</td>
                    <td className="px-4 py-3 align-top font-semibold text-emerald-700">At-home or local-temple jalabhishek</td>
                    <td className="px-4 py-3 align-top text-stone-600">Equally valid devotionally.</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Dates */}
            <div className="text-xs uppercase tracking-widest font-semibold text-amber-700 mb-2">
              2026 Dates at a Glance
            </div>
            <h2 className="font-serif text-3xl font-bold text-stone-900 mb-4">
              Kanwar Yatra 2026 Dates — Shravan Maas Calendar
            </h2>
            <p className="text-stone-700 leading-relaxed mb-6">
              Kanwar Yatra 2026 spans the full month of Shravan in Vikram Samvat
              2083. The most auspicious day for jalabhishek is Sawan Shivratri. All
              dates below are given in both the Gregorian and Vikram Samvat calendar
              systems.
            </p>

            <div className="overflow-x-auto mb-14 rounded-xl border border-stone-200">
              <table className="w-full text-left border-collapse text-sm">
                <tbody>
                  {[
                    ["Yatra Begins", "30 July 2026"],
                    ["Shravan Shivratri", "11 August 2026"],
                    ["Shravan Ends", "29 August 2026"],
                    ["Calendar followed", "Purnimanta (North)"],
                  ].map(([field, value]) => (
                    <tr key={field} className="odd:bg-white even:bg-stone-50 border-t border-stone-200">
                      <td className="px-4 py-3 font-medium text-stone-800">{field}</td>
                      <td className="px-4 py-3 text-stone-600">{value}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="border-l-4 border-amber-600 bg-amber-50 rounded-r-lg px-5 py-4 text-stone-700 mb-14">
              <strong className="text-stone-900">Important:</strong> Dates may vary
              by regional panchang and temple tradition. Always confirm the exact
              dates with your local priest or the destination temple before
              beginning your yatra.
            </div>

            {/* Routes */}
            <div className="text-xs uppercase tracking-widest font-semibold text-amber-700 mb-2">
              Major Routes Overview
            </div>
            <h2 className="font-serif text-3xl font-bold text-stone-900 mb-4">
              Major Kanwar Yatra Routes 2026 — Overview
            </h2>
            <p className="text-stone-700 leading-relaxed mb-6">
              Kanwar Yatra routes fan out from Ganga ghats across northern India. The
              table below lists the most traveled routes. Each route has a dedicated
              full guide with maps, rest camps, medical posts, and road closure
              schedules.
            </p>

            <div className="mb-14">
              <img
                src="/KANWARYATRA2.png"
                alt="Kanwariyas carrying kavad on the Haridwar route during Kanwar Yatra"
                width={700}
                className="w-full h-auto rounded-2xl shadow-xl object-cover border border-stone-200"
              />
            </div>

            <div className="overflow-x-auto mb-6 rounded-xl border border-stone-200">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-stone-900 text-white">
                    <th className="px-4 py-3 font-semibold">Route</th>
                    <th className="px-4 py-3 font-semibold">Distance</th>
                    <th className="px-4 py-3 font-semibold">Guide</th>
                  </tr>
                </thead>
                <tbody>
                  <tr className="odd:bg-white even:bg-stone-50 border-t border-stone-200">
                    <td className="px-4 py-3 font-semibold text-stone-900">Haridwar → Delhi</td>
                    <td className="px-4 py-3 text-stone-600">220 km</td>
                    <td className="px-4 py-3 text-stone-600">
                      <a href="#" className="text-orange-600 hover:underline font-medium">
                        View guide →
                      </a>
                    </td>
                  </tr>
                  <tr className="odd:bg-white even:bg-stone-50 border-t border-stone-200">
                    <td className="px-4 py-3 font-semibold text-stone-900">Haridwar → Meerut</td>
                    <td className="px-4 py-3 text-stone-600">110 km</td>
                    <td className="px-4 py-3 text-stone-600">
                      <a href="#" className="text-orange-600 hover:underline font-medium">
                        View guide →
                      </a>
                    </td>
                  </tr>
                  <tr className="odd:bg-white even:bg-stone-50 border-t border-stone-200">
                    <td className="px-4 py-3 font-semibold text-stone-900">Sultanganj → Deoghar</td>
                    <td className="px-4 py-3 text-stone-600">105 km</td>
                    <td className="px-4 py-3 text-stone-600">
                      <a href="#" className="text-orange-600 hover:underline font-medium">
                        View guide →
                      </a>
                    </td>
                  </tr>
                  <tr className="odd:bg-white even:bg-stone-50 border-t border-stone-200">
                    <td className="px-4 py-3 font-semibold text-stone-900">Haridwar → Neelkanth</td>
                    <td className="px-4 py-3 text-stone-600">15 km</td>
                    <td className="px-4 py-3 text-stone-600">
                      <a href="#" className="text-orange-600 hover:underline font-medium">
                        View guide →
                      </a>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

            <div className="text-xs uppercase tracking-widest font-semibold text-amber-700 mb-2">
              Before You Go
            </div>
            <h2 className="font-serif text-3xl font-bold text-stone-900 mb-4">
              Rules &amp; What to Carry
            </h2>

            <ul className="space-y-4 mb-6">
              {[
                "Carry a valid ID at all times during the yatra.",
                "Kanwar height restrictions apply on most official routes.",
                "Sharp objects and weapons are strictly prohibited.",
                "Loudspeakers are permitted only within set decibel limits.",
              ].map((item) => (
                <li key={item} className="flex gap-3 items-start">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mt-0.5">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3}>
                      <path d="M5 13l4 4L19 7" />
                    </svg>
                  </span>
                  <p className="text-stone-700 leading-relaxed">{item}</p>
                </li>
              ))}
            </ul>

            <div className="border-l-4 border-amber-600 bg-amber-50 rounded-r-lg px-5 py-4 text-stone-700 mb-14 italic">
              Rules above are based on prior years — always confirm locally
              before you travel, as 2026 notifications may differ.
            </div>

            <div className="border-l-4 border-amber-600 bg-amber-50 rounded-r-lg px-5 py-4 text-stone-700 mb-14">
              <strong className="text-stone-900">Confirm locally:</strong> Rules and
              specific requirements vary by regional tradition and individual
              sampraday. Verify with your group leader or the destination temple
              before departure.
              <br />
              <strong className="text-stone-900">Full samagri list, item descriptions, and where to buy:</strong>{" "}
              <Link to="/kanwar-yatra-2026/samagri" className="text-amber-700 font-semibold underline decoration-amber-300 underline-offset-2 hover:text-amber-800">
                Samagri
              </Link>
            </div>

            {/* Explore by topic */}
            <div className="text-xs uppercase tracking-widest font-semibold text-amber-700 mb-2">
              Explore by Topic
            </div>
            <h2 className="font-serif text-3xl font-bold text-stone-900 mb-4">
              Explore by Topic
            </h2>
            <p className="text-stone-700 leading-relaxed mb-6">
              Use the links below to go deeper on any aspect of Kanwar Yatra 2026.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-14">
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
            </div>

            {/* Stays & Accommodations */}
            <div className="text-xs uppercase tracking-widest font-semibold text-amber-700 mb-2 mt-8">
              Accommodations
            </div>
            <h2 className="font-serif text-3xl font-bold text-stone-900 mb-4">
              Stays & Dharamshalas for Kanwar Yatra 2026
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

            {/* FAQ */}
            <div className="text-xs uppercase tracking-widest font-semibold text-amber-700 mb-2">
              Frequently Asked Questions
            </div>
            <h2 className="font-serif text-3xl font-bold text-stone-900 mb-4">
              Kanwar Yatra 2026 — Frequently Asked Questions
            </h2>
            <p className="text-stone-700 leading-relaxed mb-2">
              These are the most-searched questions about Kanwar Yatra 2026,
              answered plainly.
            </p>

            <div className="mb-14">
              {[
                ["When does Kanwar Yatra 2026 start", "The yatra begins on 30 July 2026, with Shravan Shivratri falling on 11 August."],
                ["Can anyone join the yatra?", "Yes. Anyone can join the Kanwar Yatra, provided they are physically fit and follow the pilgrimage's rules and traditions.Is it safe to do the Kanwar Yatra alone?Yes, but traveling with a group is recommended. If you go alone, follow official routes, stay alert, and follow local safety guidelines."],
                ["Who can participate in Kanwar Yatra 2026?", "Any Hindu devotee who observes the required vrats and is physically fit for the walk can join. There is no formal registration for most routes, though some state governments run camp enrollment for support services. Women may participate; norms around menstruation vary by tradition — confirm with your group or destination temple."],
                ["What is a Dak Kanwar?", "A Dak Kanwar is a devotee who walks the entire route — from the Ganga ghat to the Shiva temple — in one continuous stretch without stopping, often covering 100+ km in 24–30 hours. Dak kanwariyas are given right of way; major roads along their routes are closed to vehicles."],
                ["How much does Kanwar Yatra 2026 cost?", "Many camps along major routes provide free food and basic shelter, run by local trusts and organisations. Personal costs include transport to the ghat, the kavad and samagri (roughly Rs. 200–2,000), and any meals purchased along the route."],
                ["Can I do Kanwar Yatra by vehicle?", "Yes. A vehicle kanwar is valid — especially for those unable to walk due to age or health. The kavad is kept in the vehicle and must still not touch the ground. Some traditions require a symbolic walk at the start and end."],
                ["What medical support is available on major routes?", "State governments deploy medical camps, ambulances, and police every few kilometres on major routes such as Haridwar–Meerut and Sultanganj–Deoghar. Carry basic first aid and hydrate consistently."],
                ["What if I cannot make the yatra this year?", "You can perform jalabhishek at your nearest Shiva temple or at home during Shravan. Procure Ganga jal, set up or visit a Shiva lingam, and offer the jal with bel patra and dhatura flowers."],
              ].map(([q, a]) => (
                <div key={q} className="border-b border-stone-200 py-6 first:pt-0">
                  <div className="font-semibold text-lg text-stone-900 mb-2">{q}</div>
                  <p className="text-stone-600 leading-relaxed">{a}</p>
                </div>
              ))}
            </div>
          </div>

          {/* ---------- SIDEBAR ---------- */}
          <aside className="hidden lg:block">
            <div className="sticky top-24 z-20 space-y-4">
              <div className="text-xs uppercase tracking-widest font-extrabold text-[#D77E1E] mb-2 px-1">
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
                } else if (label.includes("Stays")) {
                  bgLight = "bg-orange-50 text-orange-600 group-hover:bg-orange-100/80 group-hover:text-orange-700";
                  borderHover = "hover:border-orange-300";
                } else if (label.includes("Dates")) {
                  bgLight = "bg-amber-50 text-amber-600 group-hover:bg-amber-100/80 group-hover:text-amber-700";
                  borderHover = "hover:border-amber-300";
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
                    <div className="font-serif font-bold text-stone-900 text-sm mb-1.5 group-hover:text-[#D77E1E] transition-colors">
                      {label}
                    </div>
                    <p className="text-stone-500 text-xs leading-relaxed mb-3">
                      {desc}
                    </p>
                    <span className="text-[#D77E1E] text-xs font-bold inline-flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                      Explore <ArrowRight size={12} />
                    </span>
                  </Link>
                );
              })}

              <button
                onClick={handleBookingOpen}
                className="w-full rounded-2xl bg-gradient-to-br from-amber-600 to-[#D77E1E] text-white font-semibold text-sm px-4 py-4 shadow-lg shadow-orange-500/30 hover:shadow-orange-500/50 transition"
              >
                Book Yatra Support →
              </button>
            </div>
          </aside>
        </div>

        {/* CTA */}
        <div className="bg-gradient-to-br from-amber-600 to-rose-800 py-16 px-4 mt-16">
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

export default KanwarYatra;
