import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SEO from "@/components/SEO";
import { Link } from "react-router-dom";

const KanwarYatraSamagri = () => {
  return (
    <div className="min-h-screen flex flex-col bg-stone-50">
      <SEO
        title="Kanwar Yatra 2026: Complete Packing List"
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

      <main className="flex-grow">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-16 md:pt-20">
          {/* Hero */}
          <div className="mt-40">
            <div className="text-xs uppercase tracking-widest font-semibold text-amber-700 mb-3">
              Don't Leave Without These
            </div>
            <h1 className="font-serif text-4xl md:text-5xl font-bold leading-tight text-stone-900 mb-6">
              Kanwar Yatra 2026: Complete Packing List
            </h1>
            <p className="text-lg text-stone-600 leading-relaxed mb-14">
              Everything a kanwariya needs to carry — the essential samagri,
              clothing and gear, what's banned on official routes, and a few
              tips to pack smart for the walk.
            </p>
          </div>

          {/* Essential Items */}
          <div className="text-xs uppercase tracking-widest font-semibold text-amber-700 mb-2">
            Essential Items
          </div>
          <h2 className="font-serif text-3xl font-bold text-stone-900 mb-6">
            Essential Items
          </h2>

          <div className="overflow-x-auto mb-14 rounded-xl border border-stone-200">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-stone-900 text-white">
                  <th className="px-4 py-3 font-semibold">Item</th>
                  <th className="px-4 py-3 font-semibold">Purpose</th>
                  <th className="px-4 py-3 font-semibold">Status</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["Kanwar (decorated pole)", "To carry the holy water", "MUST"],
                  ["Water containers (kalash)", "For Gangajal collection", "MUST"],
                  ["Orange cloth covering", "Traditional kanwar covering", "MUST"],
                  ["Bell & bells set", "Decoration, ritual sound", "OPTIONAL"],
                ].map(([item, purpose, status]) => (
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

          {/* Clothing & Gear */}
          <div className="text-xs uppercase tracking-widest font-semibold text-amber-700 mb-2">
            Clothing &amp; Gear
          </div>
          <h2 className="font-serif text-3xl font-bold text-stone-900 mb-6">
            Clothing &amp; Gear
          </h2>

          <ul className="space-y-4 mb-14">
            {[
              "Saffron/orange kurta-dhoti or comfortable cotton wear",
              "Sturdy, broken-in footwear (or none, for barefoot kanwariyas)",
              "Lightweight backpack for personal essentials",
              "Rain cover — Shravan often brings sudden showers",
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

          {/* What's Banned */}
          <div className="text-xs uppercase tracking-widest font-semibold text-amber-700 mb-2">
            What's Banned
          </div>
          <h2 className="font-serif text-3xl font-bold text-stone-900 mb-6">
            What's Banned
          </h2>

          <div className="border-l-4 border-rose-700 bg-rose-50 rounded-r-lg px-5 py-5 mb-14">
            <div className="font-semibold text-rose-800 mb-3">
              Prohibited on most official routes:
            </div>
            <ul className="space-y-3">
              {[
                "Sharp objects & weapons of any kind",
                "Kanwars exceeding the official height limit",
                "Loudspeakers above the permitted decibel level",
              ].map((item) => (
                <li key={item} className="flex gap-3 items-start">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-rose-100 text-rose-700 flex items-center justify-center mt-0.5">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3}>
                      <path d="M6 6l12 12M18 6L6 18" />
                    </svg>
                  </span>
                  <p className="text-stone-700 leading-relaxed">{item}</p>
                </li>
              ))}
            </ul>
          </div>

          {/* Smart Packing Tips */}
          <div className="text-xs uppercase tracking-widest font-semibold text-amber-700 mb-2">
            Smart Packing Tips
          </div>
          <h2 className="font-serif text-3xl font-bold text-stone-900 mb-6">
            Smart Packing Tips
          </h2>

          <ul className="space-y-4 mb-14">
            {[
              "Pack light — every extra kilo matters over multi-day walks.",
              "Use waterproof pouches for phone, ID, and cash.",
              "Carry electrolyte sachets for the heat and exertion.",
            ].map((item) => (
              <li key={item} className="flex gap-3 items-start">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mt-0.5">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3}>
                    <path d="M12 2v20M2 12h20" strokeLinecap="round" />
                  </svg>
                </span>
                <p className="text-stone-700 leading-relaxed">{item}</p>
              </li>
            ))}
          </ul>

          {/* Related */}
          <div className="text-xs uppercase tracking-widest font-semibold text-amber-700 mb-2">
            Related
          </div>
          <h2 className="font-serif text-3xl font-bold text-stone-900 mb-8">
            Related
          </h2>

          <div className="grid grid-cols-1 gap-4 mb-14">
            <Link
              to="/kanwar-yatra"
              className="flex items-center justify-between border border-stone-200 rounded-2xl px-6 py-5 bg-white hover:shadow-lg hover:border-amber-300 transition"
            >
              <span className="font-semibold text-stone-900">Full Yatra Guide</span>
              <span className="text-amber-600 font-bold text-lg">→</span>
            </Link>
            <Link
              to="/kanwar-yatra-2026/routes"
              className="flex items-center justify-between border border-stone-200 rounded-2xl px-6 py-5 bg-white hover:shadow-lg hover:border-amber-300 transition"
            >
              <span className="font-semibold text-stone-900">
                Routes from Delhi / UP / Haryana
              </span>
              <span className="text-amber-600 font-bold text-lg">→</span>
            </Link>
            <Link
              to="/kanwar-yatra-2026/dates"
              className="flex items-center justify-between border border-stone-200 rounded-2xl px-6 py-5 bg-white hover:shadow-lg hover:border-amber-300 transition"
            >
              <span className="font-semibold text-stone-900">2026 Dates</span>
              <span className="text-amber-600 font-bold text-lg">→</span>
            </Link>
          </div>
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