import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SEO from "@/components/SEO";
import { Link } from "react-router-dom";

const KanwarYatraDates = () => {
  return (
    <div className="min-h-screen flex flex-col bg-stone-50">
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
        <div className="bg-gradient-to-br from-amber-700 to-rose-900 mt-32">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 pt-16 md:pt-20 pb-24 md:pb-32 grid md:grid-cols-2 gap-10 items-center">
            <div>
              <div className="text-xs uppercase tracking-widest font-semibold text-amber-200 mb-3">
                Quick Answer
              </div>
              <h1 className="font-serif text-4xl md:text-5xl font-bold leading-tight text-white mb-6">
                Kanwar Yatra 2026 Dates: Start, End &amp; Shivratri
              </h1>
              <p className="text-lg text-amber-50 leading-relaxed">
                Everything you need to know about when Kanwar Yatra starts, the
                key Sawan Somwar dates, and Shivratri — at a glance.
              </p>
            </div>

            {/* IMAGE SLOT: replace src with the kanwariyas-on-route photo used in the screenshot */}
            <div className="w-full aspect-[4/3] rounded-2xl overflow-hidden shadow-xl border border-amber-200/30 bg-stone-200 flex items-center justify-center">
              
                <img
                  src="/public/KanwarYatraDates_Images.png"
                  alt="Kanwariyas carrying kavad on the route during Kanwar Yatra"
                  className="w-full h-full object-cover"
                />
             
            </div>
          </div>
        </div>

        <div className="max-w-3xl mx-auto px-4 sm:px-6">
          {/* Key Date Highlight Box */}
          <div className="-mt-16 md:-mt-20 mb-14 bg-white rounded-2xl shadow-xl border border-stone-200 divide-y divide-stone-200 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-5">
              <span className="text-stone-600 font-medium">🗓️ Yatra Starts</span>
              <span className="font-bold text-orange-700">Thursday, 30 July 2026</span>
            </div>
            <div className="flex items-center justify-between px-6 py-5">
              <span className="text-stone-600 font-medium">🔱 Sawan Shivratri (Jalabhishek Day)</span>
              <span className="font-bold text-orange-700">Tuesday, 11 August 2026</span>
            </div>
            <div className="flex items-center justify-between px-6 py-5">
              <span className="text-stone-600 font-medium">🏁 Yatra / Sawan Ends</span>
              <span className="font-bold text-orange-700">Friday, 28 August 2026</span>
            </div>
          </div>
          <p className="text-sm text-stone-500 -mt-10 mb-14">
            Dates shown follow the Purnimanta calendar used across North India
            (Delhi, UP, Haryana, Uttarakhand, Bihar, Punjab, Rajasthan, MP, HP).
          </p>

          {/* Calendar Comparison */}
          <div className="text-xs uppercase tracking-widest font-semibold text-amber-700 mb-2">
            Calendar Comparison
          </div>
          <h2 className="font-serif text-3xl font-bold text-stone-900 mb-4">
            Calendar Comparison
          </h2>
          <p className="text-stone-700 leading-relaxed mb-6">
            Kanwar Yatra dates shift depending on which lunar calendar your
            region follows. Use the table below to find your dates.
          </p>

          <div className="overflow-x-auto mb-4 rounded-xl border border-stone-200">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-stone-900 text-white">
                  <th className="px-4 py-3 font-semibold">Calendar System</th>
                  <th className="px-4 py-3 font-semibold">Region(s)</th>
                  <th className="px-4 py-3 font-semibold">Sawan / Yatra Starts</th>
                  <th className="px-4 py-3 font-semibold">Sawan Ends</th>
                </tr>
              </thead>
              <tbody>
                <tr className="odd:bg-white even:bg-stone-50 border-t border-stone-200">
                  <td className="px-4 py-3 font-semibold text-stone-900">Purnimanta (North India)</td>
                  <td className="px-4 py-3 text-stone-600">Delhi, UP, Haryana, Uttarakhand, Bihar, Jharkhand, Rajasthan, MP, Punjab, HP, Chhattisgarh</td>
                  <td className="px-4 py-3 text-stone-600">30 July 2026</td>
                  <td className="px-4 py-3 text-stone-600">28 August 2026</td>
                </tr>
                <tr className="odd:bg-white even:bg-stone-50 border-t border-stone-200">
                  <td className="px-4 py-3 font-semibold text-stone-900">Amanta (West &amp; South India)</td>
                  <td className="px-4 py-3 text-stone-600">Maharashtra, Gujarat, Goa, Karnataka, Andhra Pradesh, Telangana, Tamil Nadu</td>
                  <td className="px-4 py-3 text-stone-600">13 August 2026</td>
                  <td className="px-4 py-3 text-stone-600">11 September 2026</td>
                </tr>
                <tr className="odd:bg-white even:bg-stone-50 border-t border-stone-200">
                  <td className="px-4 py-3 font-semibold text-stone-900">Solar Reckoning</td>
                  <td className="px-4 py-3 text-stone-600">Nepal, parts of Uttarakhand &amp; Himachal Pradesh</td>
                  <td className="px-4 py-3 text-stone-600">16 July 2026</td>
                  <td className="px-4 py-3 text-stone-600">mid-August 2026</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-sm text-stone-500 italic mb-14">
            Not sure which one applies to you? The Kanwar Yatra pilgrimage itself
            is concentrated in North Indian states — if you're planning to walk
            the yatra, use the Purnimanta dates above.
          </p>

          {/* Why Shravan Matters */}
          <div className="text-xs uppercase tracking-widest font-semibold text-amber-700 mb-2">
            Why Shravan Matters
          </div>
          <h2 className="font-serif text-3xl font-bold text-stone-900 mb-4">
            Why Shravan Matters
          </h2>
          <p className="text-stone-700 leading-relaxed mb-14">
            Shravan, popularly called Sawan, is the holiest month of the year
            for devotees of Lord Shiva. According to Hindu belief, this is when
            Shiva consumed the Halahala poison during the Samudra Manthan to
            protect creation — and devotees honour that sacrifice by offering
            Gangajal at his shrines throughout the month. Every Monday (Sawan
            Somwar) carries special significance, but the Kanwar Yatra elevates
            this devotion into a physical act of pilgrimage: carrying holy water
            on foot, without letting it touch the ground, and offering it as
            Jalabhishek — most powerfully on Sawan Shivratri.
          </p>

          {/* Important Days Timeline */}
          <div className="text-xs uppercase tracking-widest font-semibold text-amber-700 mb-2">
            Important Days This Shravan
          </div>
          <h2 className="font-serif text-3xl font-bold text-stone-900 mb-8">
            Important Days This Shravan
          </h2>

          <ol className="mb-10">
            {[
              {
                date: "30 Jul",
                weekday: "Thursday",
                title: "Sawan Begins — Yatra Starts",
                text: "Kanwariyas begin departing for Haridwar, Gaumukh, Gangotri, and Sultanganj.",
              },
              {
                date: "3 Aug",
                weekday: "Monday",
                title: "1st Sawan Somwar",
              },
              {
                date: "10 Aug",
                weekday: "Monday",
                title: "2nd Sawan Somwar",
              },
              {
                date: "11 Aug",
                weekday: "Tuesday",
                title: "Sawan Shivratri",
                text: "The primary day for Jalabhishek; the busiest and most significant day of the yatra.",
                highlight: true,
              },
              {
                date: "12 Aug",
                weekday: "Wednesday",
                title: "Hariyali Amavasya",
              },
              {
                date: "17 Aug",
                weekday: "Monday",
                title: "3rd Sawan Somwar",
                text: "Also Nag Panchami.",
              },
              {
                date: "24 Aug",
                weekday: "Monday",
                title: "4th & Final Sawan Somwar",
              },
              {
                date: "28 Aug",
                weekday: "Friday",
                title: "Shravan Purnima — Sawan Ends",
                text: "Also Raksha Bandhan.",
              },
            ].map((step, i, arr) => (
              <li key={step.title} className="flex gap-5">
                <div className="flex flex-col items-center">
                  <span
                    className={`flex-shrink-0 w-9 h-9 rounded-full text-white font-bold text-xs flex items-center justify-center text-center leading-tight ${
                      step.highlight ? "bg-rose-800" : "bg-amber-600"
                    }`}
                  >
                    {step.date}
                  </span>
                  {i < arr.length - 1 && (
                    <span className="w-px flex-1 bg-amber-200 my-1" />
                  )}
                </div>
                <div className="pb-8">
                  <div className="text-xs uppercase tracking-wide text-amber-700 font-medium mb-1">
                    {step.date} 2026 ({step.weekday})
                  </div>
                  <div className="font-semibold text-stone-900">{step.title}</div>
                  {step.text && (
                    <p className="text-stone-600 leading-relaxed mt-1">{step.text}</p>
                  )}
                </div>
              </li>
            ))}
          </ol>

          {/* Shivratri Muhurat */}
          <h3 className="font-serif text-2xl font-bold text-stone-900 mb-4">
            Shravan Shivratri Muhurat (Auspicious Puja Window)
          </h3>
          <div className="overflow-x-auto mb-14 rounded-xl border border-stone-200">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-amber-50">
                  <th className="px-4 py-3 font-semibold text-stone-900">Muhurat</th>
                  <th className="px-4 py-3 font-semibold text-stone-900">Timing</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["Nishita Kaal Puja", "11 Aug, 04:54 AM – 12 Aug, 01:52 AM"],
                  ["Ratri First Prahar", "11 Aug, 07:04 PM – 09:45 PM"],
                  ["Ratri Second Prahar", "09:45 PM – 12:26 AM (12 Aug)"],
                  ["Ratri Third Prahar", "12:26 AM – 03:07 AM (12 Aug)"],
                  ["Ratri Fourth Prahar", "03:07 AM – 05:49 AM (12 Aug)"],
                ].map(([label, value]) => (
                  <tr key={label} className="odd:bg-white even:bg-stone-50 border-t border-stone-200">
                    <td className="px-4 py-3 font-medium text-stone-800">{label}</td>
                    <td className="px-4 py-3 text-stone-600">{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Regional Variation Callout */}
          <div className="border-l-4 border-amber-600 bg-amber-50 rounded-r-lg px-5 py-4 text-stone-700 mb-14">
            <strong className="text-stone-900">⚠️ Note:</strong> Dates may shift
            by a day depending on your local Panchang and how tithi timings fall
            in your city. Some temples observe Jalabhishek across the full
            Shivratri night rather than a single fixed hour — always confirm
            exact timing with your local temple or a regional Panchang before
            finalising travel plans.
          </div>

          {/* Related */}
          <div className="text-xs uppercase tracking-widest font-semibold text-amber-700 mb-2">
            Related
          </div>
          <h2 className="font-serif text-3xl font-bold text-stone-900 mb-8">
            Related
          </h2>

          <div className="grid grid-cols-1 gap-4 mb-14">
            <Link
              to="/kanwar-yatra-2026"
              className="flex items-center justify-between border border-stone-200 rounded-2xl px-6 py-5 bg-white hover:shadow-lg hover:border-amber-300 transition"
            >
              <span className="font-semibold text-stone-900">
                ← Back to Kanwar Yatra 2026 — Full Guide
              </span>
            </Link>
            <Link
              to="/kanwar-yatra-routes"
              className="flex items-center justify-between border border-stone-200 rounded-2xl px-6 py-5 bg-white hover:shadow-lg hover:border-amber-300 transition"
            >
              <span className="font-semibold text-stone-900">
                Routes from Delhi / UP / Haryana
              </span>
              <span className="text-amber-600 font-bold text-lg">→</span>
            </Link>
            <Link
              to="/jalabhishek-at-home"
              className="flex items-center justify-between border border-stone-200 rounded-2xl px-6 py-5 bg-white hover:shadow-lg hover:border-amber-300 transition"
            >
              <span className="font-semibold text-stone-900">
                Jalabhishek at Home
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

export default KanwarYatraDates;
