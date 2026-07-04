import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SEO from "@/components/SEO";
import { Link } from "react-router-dom";

const keyDates = [
  { icon: "🗓️", label: "Yatra Starts", value: "Thursday, 30 July 2026" },
  { icon: "🔱", label: "Sawan Shivratri (Jalabhishek Day)", value: "Tuesday, 11 August 2026" },
  { icon: "🏁", label: "Yatra / Sawan Ends", value: "Friday, 28 August 2026" },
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

const relatedLinks = [
  { to: "/kanwar-yatra", label: "← Back to Kanwar Yatra 2026 — Full Guide" },
  { to: "/kanwar-yatra-2026/routes", label: "Kanwar Yatra Routes from Delhi / UP / Haryana" },
  { to: "/kanwar-yatra-2026/at-home-jalabhishek", label: "Can't travel this year? Do Jalabhishek at Home" },
];

const KanwarYatraDates = () => {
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

      <main className="flex-grow">
        {/* Hero */}
        <div className="grid grid-cols-1 md:grid-cols-2 bg-gradient-to-br from-red-950 via-red-900 to-red-800 mt-48">
          <div className="px-6 sm:px-10 py-16 md:py-24 flex flex-col justify-center">
            <div className="text-xs uppercase tracking-widest font-semibold text-orange-200 mb-4">
              Quick Answer
            </div>
            <h1 className="font-serif text-4xl md:text-5xl font-bold leading-tight text-white mb-6">
              Kanwar Yatra 2026 Dates
            </h1>
            <p className="text-orange-100 leading-relaxed max-w-md">
              Everything you need to know about when Kanwar Yatra starts, the
              key Sawan Somwar dates, and Shivratri — at a glance.
            </p>
          </div>

          {/* Image placeholder */}
        </div>

        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14">
          {/* Key Date Highlight Box */}
          <div className="mb-2 rounded-xl border border-stone-200 bg-white divide-y divide-stone-200 overflow-hidden">
            {keyDates.map(({ icon, label, value }) => (
              <div key={label} className="flex items-center justify-between px-5 py-4">
                <span className="text-stone-700 font-medium">
                  {icon} {label}
                </span>
                <span className="font-bold text-red-900">{value}</span>
              </div>
            ))}
          </div>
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
          <div className="space-y-3">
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
      </main>

      <Footer />
    </div>
  );
};

export default KanwarYatraDates;