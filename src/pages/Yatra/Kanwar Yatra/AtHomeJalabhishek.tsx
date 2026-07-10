import { useState } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SEO from "@/components/SEO";
import { Link, useSearchParams } from "react-router-dom";
import BookingModal from "@/components/booking/BookingModal";
import { Calendar, Route, Droplets, Landmark, ArrowRight } from "lucide-react";

const checklistItems = [
  "Gangajal (holy water)",
  "Bilva patra (3 leaves minimum)",
  "Raw milk & honey",
  "A Shiva idol or Shivling",
];

const steps = [
  {
    title: "Purify your space",
    text: "Clean the puja area and light a diya before you begin.",
  },
  {
    title: "Offer Gangajal",
    text: 'Pour slowly over the Shivling while chanting "Om Namah Shivaya."',
  },
  {
    title: "Offer milk, then honey",
    text: "Pour each separately, pausing between offerings.",
  },
  {
    title: "Place bilva leaves",
    text: "Offer with the smooth side facing the deity.",
  },
];

const timings = [
  { day: "Shravan Monday", time: "Brahma Muhurat, 4:30–6 AM" },
  { day: "Shivratri", time: "Nishita Kaal, 12–1 AM" },
];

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
    icon: Droplets,
    label: "Samagri Checklist",
    desc: "Full puja item list & where to buy.",
    to: "/kanwar-yatra-2026/samagri",
  },
  {
    icon: Landmark,
    label: "Temple Guide",
    desc: "Darshan timings & dress code.",
    to: "/temples",
  },
];

const AtHomeJalabhishek = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const formId = "at-home-jalabhishek-booking";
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
        title="How to Do Jalabhishek at Home | Kanwar Yatra 2026"
        description="Can't walk the Kanwar Yatra this year? Step-by-step guide to performing Jalabhishek at home — what you'll need, ritual steps, and the most auspicious times."
        keywords={[
          "jalabhishek at home",
          "shivling puja at home",
          "kanwar yatra 2026",
          "gangajal puja vidhi",
        ]}
      />
      <Header />
      <BookingModal
        isOpen={isBookingOpen}
        onClose={handleBookingClose}
        title="At-Home Jalabhishek"
        type="yatra"
        serviceName="At-Home Jalabhishek"
        serviceId="at-home-jalabhishek"
      />

      <main className="flex-grow">
        {/* ================= HERO ================= */}
        <section className="relative overflow-hidden bg-stone-950 pt-36 pb-20 md:pt-44 md:pb-28">
          {/* Background image layer */}
          <div className="absolute inset-0 z-0">
            <img
              src="/KanwarYatraDates_Images.png"
              alt="Devotee performing Jalabhishek ritual at home on a Shivling"
              className="hidden md:block w-full h-full "
            />
           
    <img
      src="/public/assets/BgKanwarYatraRoutesSmall.jpg"  
      alt="Kanwar Yatra packing essentials"
      className="block md:hidden w-full h-full object-cover"
    />
            {/* Dark overlay so text stays readable */}
            <div className="absolute inset-0 bg-stone-950/70" />
          </div>

          <div className="relative max-w-6xl mx-auto px-4 sm:px-6 grid lg:grid-cols-[1.2fr_0.8fr] gap-12 items-center">
            {/* Left: headline */}
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-amber-500/30 bg-amber-500/10 px-4 py-1.5 text-xs font-semibold text-amber-300 mb-6">
                <span className="text-amber-400">★</span>
                For devotees who can't travel this Shravan
              </div>

              <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl font-bold leading-tight text-white mb-6">
                How to Do{" "}
                <span className="bg-gradient-to-r from-amber-400 via-orange-400 to-red-400 bg-clip-text text-transparent">
                  Jalabhishek at Home
                </span>
              </h1>

              <p className="text-lg text-stone-300 leading-relaxed mb-8 max-w-xl">
                Can't walk the Kanwar Yatra this year? You can still offer
                Jalabhishek to Lord Shiva — with full devotion, right from
                home.
              </p>

              <div className="flex flex-wrap items-center gap-4 mb-8">
                <button
                  onClick={handleBookingOpen}
                  className="relative inline-flex items-center justify-center gap-2 text-white font-semibold px-7 py-3.5 rounded-full whitespace-nowrap bg-gradient-to-r from-amber-600 via-orange-500 to-red-600 shadow-lg shadow-orange-500/40 animate-pulse hover:animate-none transition"
                >
                  Book Jalabhishek Support
                  <ArrowRight size={18} />
                </button>
                <Link
                  to="/kanwar-yatra-2026/routes"
                  className="inline-flex items-center justify-center text-amber-700 bg-white font-semibold px-7 py-3.5 rounded-full border border-stone-600 hover:bg-stone-800 transition whitespace-nowrap"
                >
                  Your Kanwar Yatra Routes
                </Link>
              </div>

              <div className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-amber-100">
                <span className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                  Equally Valid Devotionally
                </span>
                <span className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                  Step-by-Step Ritual Guide
                </span>
                <span className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                  Auspicious Timings Included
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
                {steps.map((step, i) => (
                  <div
                    key={step.title}
                    className="flex items-center gap-3 rounded-xl bg-amber-50 px-4 py-3 text-sm font-medium text-stone-800"
                  >
                    <span className="flex-shrink-0 h-6 w-6 rounded-full bg-white text-amber-700 text-xs font-bold flex items-center justify-center border border-amber-200">
                      {i + 1}
                    </span>
                    {step.title}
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

        {/* ================= BODY: 80 / 20 ================= */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 grid lg:grid-cols-[80%_20%] gap-10 items-start">
          {/* ---------- MAIN CONTENT (80%) ---------- */}
          <div className="min-w-0">
            {/* Why At-Home Jalabhishek is Valid */}
            <h2 className="font-serif text-2xl font-bold text-red-900 mb-4">
              Why At-Home Jalabhishek is Valid
            </h2>
            <p className="text-stone-700 leading-relaxed mb-12">
              Shastras are clear: it is the bhakti behind the offering that
              Shiva receives, not the distance traveled to make it. If illness,
              age, distance, or circumstance keeps you from the physical yatra,
              a sincere at-home Jalabhishek carries the same spiritual weight.
            </p>

            {/* What You'll Need */}
            <h2 className="font-serif text-2xl font-bold text-red-900 mb-4">
              What You'll Need
            </h2>
            <div className="space-y-3 mb-12">
              {checklistItems.map((item) => (
                <div
                  key={item}
                  className="flex items-center gap-3 border border-stone-200 rounded-xl bg-white px-4 py-4"
                >
                  <span className="flex-shrink-0 w-6 h-6 rounded-md border-2 border-orange-500 bg-orange-50 text-orange-600 flex items-center justify-center">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3}>
                      <path d="M5 13l4 4L19 7" />
                    </svg>
                  </span>
                  <span className="font-semibold text-stone-900">{item}</span>
                </div>
              ))}
            </div>

            {/* Step-by-Step Ritual */}
            <h2 className="font-serif text-2xl font-bold text-red-900 mb-6">
              Step-by-Step Ritual
            </h2>
            <div className="space-y-6 mb-12">
              {steps.map((step, i) => (
                <div key={step.title} className="flex gap-4">
                  <span className="flex-shrink-0 w-8 h-8 rounded-full bg-red-900 text-white font-bold text-sm flex items-center justify-center">
                    {i + 1}
                  </span>
                  <div>
                    <div className="font-semibold text-stone-900">{step.title}</div>
                    <p className="text-stone-600 leading-relaxed">{step.text}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Best Time to Perform */}
            <h2 className="font-serif text-2xl font-bold text-red-900 mb-4">
              Best Time to Perform
            </h2>
            <div className="overflow-x-auto mb-8 rounded-xl border border-stone-200">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-red-900 text-white">
                    <th className="px-4 py-3 font-semibold">Day</th>
                    <th className="px-4 py-3 font-semibold">Auspicious Time</th>
                  </tr>
                </thead>
                <tbody>
                  {timings.map(({ day, time }) => (
                    <tr key={day} className="odd:bg-white even:bg-stone-50 border-t border-stone-200">
                      <td className="px-4 py-3 text-stone-800">{day}</td>
                      <td className="px-4 py-3 text-stone-600">{time}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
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


            {/* FAQs */}
            <h2 className="font-serif text-2xl font-bold text-red-900 mb-2 pt-12">
              FAQs
            </h2>
            <div className="mb-14">
              {[
                [
                  "Can it be done at night?",
                  "Yes. Many devotees walk at night to avoid the daytime heat, but always use well-lit, official Kanwar routes and follow local advisories. Is it safe to do the Kanwar Yatra alone? Yes, but traveling with a group is generally safer. If traveling alone, stay on official routes, remain alert, and follow local safety guidelines.",
                ],
                [
                  "Can women perform Jalabhishek?",
                  "Yes — Jalabhishek can be performed by anyone, regardless of gender, with sincere devotion.",
                ],
              ].map(([q, a]) => (
                <div key={q} className="border-b border-stone-200 py-6 first:pt-0">
                  <div className="font-semibold text-lg text-stone-900 mb-2">{q}</div>
                  <p className="text-stone-600 leading-relaxed">{a}</p>
                </div>
              ))}
            </div>
          </div>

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
      </main>

      <Footer />
    </div>
  );
};

export default AtHomeJalabhishek;
