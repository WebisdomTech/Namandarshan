import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SEO from "@/components/SEO";
import { Link } from "react-router-dom";

const KanwarYatra = () => {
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

      <main className="flex-grow">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-16 md:pt-20">
          {/* Hero */}
          <div className="mt-40">
            <h1 className="font-serif text-4xl md:text-5xl font-bold leading-tight text-stone-900 mb-6">
              Kanwar Yatra 2026: Dates, Routes, Rules &amp; Complete Guide
            </h1>
            <p className="text-lg text-stone-600 leading-relaxed mb-6">
              Your complete guide to Kanwar Yatra 2026 — covering start dates, Sawan
              Shivratri, major pilgrimage routes, samagri checklist, and how to
              perform jalabhishek at home during Shravan Maas.
            </p>
          </div>

          <div className="mb-14">
            <img
              src="/KawarYatra1.png"
              alt="Kanwariyas carrying kavad on the Haridwar route during Kanwar Yatra"
              width={700}
              className="w-full h-auto rounded-2xl shadow-xl object-cover border border-stone-200"
            />
          </div>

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
            over 100 km in a single stretch of 24–30 hours. The kavad must not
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

          {/* Quick Answer */}
          <div className="text-xs uppercase tracking-widest font-semibold text-amber-700 mb-2">
            Quick Answer
          </div>
          <p className="text-stone-700 leading-relaxed mb-6">
            Kanwar Yatra 2026 runs from{" "}
            <strong className="text-orange-700">11 July to 9 August 2026</strong>{" "}
            (Shravan Maas, Vikram Samvat 2083), with Sawan Shivratri — the most
            auspicious day for jalabhishek — falling on{" "}
            <strong className="text-orange-700">25 July 2026</strong>. Devotees
            collect Ganga jal from a sacred ghat and carry it on foot to a Shiva
            temple to perform jalabhishek, an offering that honors Shiva for
            drinking the Halahala poison during Samudra Manthan.
          </p>

          <div className="overflow-x-auto mb-6 rounded-xl border border-stone-200">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-amber-50">
                  <th className="px-4 py-3 font-semibold text-stone-900">Quick fact</th>
                  <th className="px-4 py-3 font-semibold text-stone-900">Details</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["Festival", "Kanwar Yatra"],
                  ["Dedicated to", "Lord Shiva"],
                  ["Month", "Shravan Maas"],
                  ["Starts from", "Haridwar / Sultanganj / Gangotri"],
                  ["Main ritual", "Jalabhishek"],
                  ["Most important day", "Sawan Shivratri (25 July 2026)"],
                  ["Main chant", "Bol Bam"],
                  ["Main offering", "Gangajal"],
                  ["Yatra window 2026", "11 July – 9 August 2026"],
                ].map(([label, value]) => (
                  <tr key={label} className="odd:bg-white even:bg-stone-50 border-t border-stone-200">
                    <td className="px-4 py-3 font-medium text-stone-800">{label}</td>
                    <td className="px-4 py-3 text-stone-600">{value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <p className="text-stone-700 leading-relaxed mb-14">
            Can't travel this year? You can perform jalabhishek at your nearest
            Shiva temple or at home — see the{" "}
            <a
             href="/kanwar-yatra"
              className="text-amber-700 font-semibold underline decoration-amber-300 underline-offset-2 hover:text-amber-800"
            >
              step-by-step guide
            </a>
            .
          </p>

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

          <div className="overflow-x-auto mb-6 rounded-xl border border-stone-200">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-stone-900 text-white">
                  <th className="px-4 py-3 font-semibold">Yatra begins</th>
                  <th className="px-4 py-3 font-semibold">Sawan Shivratri (most auspicious)</th>
                  <th className="px-4 py-3 font-semibold">Yatra ends</th>
                </tr>
              </thead>
              <tbody>
                <tr className="bg-white border-t border-stone-200">
                  <td className="px-4 py-3 font-bold text-orange-700">11 July 2026</td>
                  <td className="px-4 py-3 font-bold text-orange-700">25 July 2026</td>
                  <td className="px-4 py-3 font-bold text-orange-700">9 August 2026</td>
                </tr>
                <tr className="bg-stone-50 border-t border-stone-200 text-stone-600">
                  <td className="px-4 py-3">Shravan Shukla Pratipada</td>
                  <td className="px-4 py-3">Shravan Krishna Chaturdashi</td>
                  <td className="px-4 py-3">Shravan Purnima / Raksha Bandhan</td>
                </tr>
                <tr className="bg-white border-t border-stone-200 text-stone-600">
                  <td className="px-4 py-3">Samvat 2083, Shravan Maas</td>
                  <td className="px-4 py-3">Samvat 2083, Shravan Maas</td>
                  <td className="px-4 py-3">Samvat 2083, Shravan Maas</td>
                </tr>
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
                  <th className="px-4 py-3 font-semibold">Start point</th>
                  <th className="px-4 py-3 font-semibold">End point (Shiva temple)</th>
                  <th className="px-4 py-3 font-semibold">Distance</th>
                </tr>
              </thead>
              <tbody>
                <tr className="odd:bg-white even:bg-stone-50 border-t border-stone-200">
                  <td className="px-4 py-3 font-semibold text-stone-900">Haridwar – Meerut</td>
                  <td className="px-4 py-3 text-stone-600">Har Ki Pauri, Haridwar</td>
                  <td className="px-4 py-3 text-stone-600">Augarnath Mandir, Meerut</td>
                  <td className="px-4 py-3 text-stone-600">232 km</td>
                </tr>
                <tr className="odd:bg-white even:bg-stone-50 border-t border-stone-200">
                  <td className="px-4 py-3 font-semibold text-stone-900">Sultanganj – Deoghar</td>
                  <td className="px-4 py-3 text-stone-600">Sultanganj Ghat, Bihar</td>
                  <td className="px-4 py-3 text-stone-600">Baidyanath Dham, Deoghar</td>
                  <td className="px-4 py-3 text-stone-600">105 km</td>
                </tr>
                <tr className="odd:bg-white even:bg-stone-50 border-t border-stone-200">
                  <td className="px-4 py-3 font-semibold text-stone-900">Haridwar – Delhi NCR</td>
                  <td className="px-4 py-3 text-stone-600">Har Ki Pauri, Haridwar</td>
                  <td className="px-4 py-3 text-stone-600">Various Shiva mandirs, NCR</td>
                  <td className="px-4 py-3 text-stone-600">210–250 km</td>
                </tr>
                <tr className="odd:bg-white even:bg-stone-50 border-t border-stone-200">
                  <td className="px-4 py-3 font-semibold text-stone-900">Gangotri – Kedarnath</td>
                  <td className="px-4 py-3 text-stone-600">Gangotri Mandir</td>
                  <td className="px-4 py-3 text-stone-600">Kedarnath Temple</td>
                  <td className="px-4 py-3 text-stone-600">~28 km trek</td>
                </tr>
                <tr className="odd:bg-white even:bg-stone-50 border-t border-stone-200">
                  <td className="px-4 py-3 font-semibold text-stone-900">Gaumukh Kanwar</td>
                  <td className="px-4 py-3 text-stone-600">Gaumukh Glacier</td>
                  <td className="px-4 py-3 text-stone-600">Local Shiva mandir (varies)</td>
                  <td className="px-4 py-3 text-stone-600">Varies</td>
                </tr>
              </tbody>
            </table>
          </div>

          <h3 className="font-serif text-2xl font-bold text-stone-900 mb-4">
            Which Route Should I Choose?
          </h3>
          <div className="overflow-x-auto mb-14 rounded-xl border border-stone-200">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-amber-50">
                  <th className="px-4 py-3 font-semibold text-stone-900">If you...</th>
                  <th className="px-4 py-3 font-semibold text-stone-900">Consider</th>
                  <th className="px-4 py-3 font-semibold text-stone-900">Why</th>
                </tr>
              </thead>
              <tbody>
                <tr className="odd:bg-white even:bg-stone-50 border-t border-stone-200">
                  <td className="px-4 py-3 align-top">Live near Delhi NCR / western UP</td>
                  <td className="px-4 py-3 align-top font-medium text-stone-800">Haridwar – Meerut or Delhi NCR</td>
                  <td className="px-4 py-3 align-top text-stone-600">Shortest travel to the ghat; best camp and medical infrastructure.</td>
                </tr>
                <tr className="odd:bg-white even:bg-stone-50 border-t border-stone-200">
                  <td className="px-4 py-3 align-top">Live in Bihar, Jharkhand, or West Bengal</td>
                  <td className="px-4 py-3 align-top font-medium text-stone-800">Sultanganj – Deoghar</td>
                  <td className="px-4 py-3 align-top text-stone-600">Shortest major route (105 km); accessible for first-timers.</td>
                </tr>
                <tr className="odd:bg-white even:bg-stone-50 border-t border-stone-200">
                  <td className="px-4 py-3 align-top">Want a scenic, high-altitude pilgrimage</td>
                  <td className="px-4 py-3 align-top font-medium text-stone-800">Gangotri – Kedarnath</td>
                  <td className="px-4 py-3 align-top text-stone-600">Shorter distance but a real mountain trek; needs cold-weather prep.</td>
                </tr>
                <tr className="odd:bg-white even:bg-stone-50 border-t border-stone-200">
                  <td className="px-4 py-3 align-top">Are an advanced devotee seeking austerity</td>
                  <td className="px-4 py-3 align-top font-medium text-stone-800">Gaumukh Kanwar</td>
                  <td className="px-4 py-3 align-top text-stone-600">Starts at the glacier — most demanding, least supported route.</td>
                </tr>
                <tr className="odd:bg-white even:bg-stone-50 border-t border-stone-200">
                  <td className="px-4 py-3 align-top">Have limited time or health constraints</td>
                  <td className="px-4 py-3 align-top font-medium text-stone-800">Vehicle kanwar or at-home jalabhishek</td>
                  <td className="px-4 py-3 align-top text-stone-600">Equally valid devotionally; removes the physical demand.</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Journey timeline */}
          <div className="text-xs uppercase tracking-widest font-semibold text-amber-700 mb-2" id="scroll_of_yatra">
            The Path of the Yatra
          </div>
          <h2 className="font-serif text-3xl font-bold text-stone-900 mb-8">
            The Journey, Step by Step
          </h2>

          <ol className="mb-14">
            {[
              { title: "Begin", date: "11 July", text: "Set intention, begin the sattvic diet, and depart for your chosen Ganga ghat." },
              { title: "Collect Ganga Jal", date: "At the ghat", text: "Fill the kalash with sacred water; the kavad must not touch the ground from this point on." },
              { title: "Walk the route", date: "On foot", text: 'Chant "Bol Bam," rest only at designated camps with kavad stands, and hydrate consistently.' },
              { title: "Reach the Shiva mandir", date: "At the temple", text: "Queue for darshan and observe the temple's dress code and offering rules." },
              { title: "Sawan Shivratri", date: "25 July — peak day", text: "The most auspicious jalabhishek window of the entire yatra — expect peak crowds." },
              { title: "Perform jalabhishek", date: "The offering", text: "Offer Ganga jal, bel patra, and dhatura flowers at the Shiva lingam." },
              { title: "Yatra concludes", date: "9 August", text: "Shravan Purnima / Raksha Bandhan marks the close of the 2026 yatra window." },
            ].map((step, i, arr) => (
              <li key={step.title} className="flex gap-5">
                <div className="flex flex-col items-center">
                  <span className="flex-shrink-0 w-9 h-9 rounded-full bg-amber-600 text-white font-bold text-sm flex items-center justify-center">
                    {i + 1}
                  </span>
                  {i < arr.length - 1 && (
                    <span className="w-px flex-1 bg-amber-200 my-1" />
                  )}
                </div>
                <div className="pb-8">
                  <div className="font-semibold text-stone-900">{step.title}</div>
                  <div className="text-xs uppercase tracking-wide text-amber-700 font-medium mb-1">
                    {step.date}
                  </div>
                  <p className="text-stone-600 leading-relaxed">{step.text}</p>
                </div>
              </li>
            ))}
          </ol>

          {/* Rules & checklist */}
          <div className="text-xs uppercase tracking-widest font-semibold text-amber-700 mb-2">
            Rules &amp; What to Carry
          </div>
          <h2 className="font-serif text-3xl font-bold text-stone-900 mb-4">
            Kanwar Yatra Rules &amp; What to Carry (Samagri Checklist)
          </h2>
          <p className="text-stone-700 leading-relaxed mb-6">
            Following these rules is central to the sanctity of the yatra. Below
            is a summary — see the full Kanwar Yatra Samagri page (
            <Link to="/kanwar-yatra" className="text-amber-700 font-semibold underline decoration-amber-300 underline-offset-2 hover:text-amber-800">
              samagri
            </Link>
            ) for a complete packing list, sourcing tips, and ritual guidance.
          </p>

          <ul className="space-y-4 mb-6">
            {[
              ["Wear saffron or white", "the color signals devotion and helps police and support teams identify kanwariyas at camps and checkpoints."],
              ["Keep the kavad off the ground", "once the Ganga jal is collected, the kanwar must not touch the earth at any point until the jalabhishek is complete. Resting frames are set up at camps along all major routes."],
              ["Observe a sattvic diet", "no meat, alcohol, onion, or garlic from the day you begin until the ritual offering is made."],
              ["Carry government-issued ID", "Aadhaar card or equivalent for camp registration, medical access, and police checkpoints along major routes."],
              ["Essential samagri", "kavad pole, dak pots (kalash) for the jal, bel patra leaves, dhatura flowers, chandan (sandalwood paste), incense sticks, and a small puja thali for the jalabhishek ritual."],
              ["Medical essentials", "ORS sachets, blister pads, personal medication, and a basic first-aid kit. Heat exhaustion is the most common risk — walk during cooler morning or night hours and hydrate consistently."],
            ].map(([title, text]) => (
              <li key={title} className="flex gap-3 items-start">
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center mt-0.5">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3}>
                    <path d="M5 13l4 4L19 7" />
                  </svg>
                </span>
                <p className="text-stone-700 leading-relaxed">
                  <strong className="text-stone-900">{title}:</strong> {text}
                </p>
              </li>
            ))}
          </ul>

          <div className="border-l-4 border-amber-600 bg-amber-50 rounded-r-lg px-5 py-4 text-stone-700 mb-14">
            <strong className="text-stone-900">Confirm locally:</strong> Rules and
            specific requirements vary by regional tradition and individual
            sampraday. Verify with your group leader or the destination temple
            before departure.
            <br />
            <strong className="text-stone-900">Full samagri list, item descriptions, and where to buy:</strong>{" "}
            <Link to="/kanwar-yatra" className="text-amber-700 font-semibold underline decoration-amber-300 underline-offset-2 hover:text-amber-800">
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
                {/* /kanwar-yatra-2026/dates → */}
              </Link>
            </div>
            <div className="border border-stone-200 rounded-2xl p-6 bg-white hover:shadow-lg hover:border-amber-300 transition">
              <h4 className="font-serif text-lg font-bold text-stone-900 mb-2">Route Guides</h4>
              <p className="text-stone-600 text-sm mb-3">Detailed route maps, rest camp locations, road closure schedules, and safety contacts.</p>
              <Link to="/kanwar-yatra-2026/routes" className="text-amber-700 font-semibold text-sm hover:text-amber-800">
                {/* /kanwar-yatra-2026/routes → */}
              </Link>
            </div>
            <div className="border border-stone-200 rounded-2xl p-6 bg-white hover:shadow-lg hover:border-amber-300 transition">
              <h4 className="font-serif text-lg font-bold text-stone-900 mb-2">Samagri Checklist</h4>
              <p className="text-stone-600 text-sm mb-3">Complete puja item list — what to carry, quantities needed, and where to buy.</p>
              <Link to="/samagri" className="text-amber-700 font-semibold text-sm hover:text-amber-800">
                {/* /samagri → */}
              </Link>
            </div>
            <div className="border border-stone-200 rounded-2xl p-6 bg-white hover:shadow-lg hover:border-amber-300 transition">
              <h4 className="font-serif text-lg font-bold text-stone-900 mb-2">Temple Guide</h4>
              <p className="text-stone-600 text-sm mb-3">Darshan timings, queue management, dress code, and offerings accepted at key temples.</p>
              <Link to="/kanwar-yatra-2026/temples" className="text-amber-700 font-semibold text-sm hover:text-amber-800">
                {/* /kanwar-yatra-2026/temples → */}
              </Link>
            </div>
            <div className="md:col-span-2 border border-stone-200 rounded-2xl p-6 bg-white hover:shadow-lg hover:border-amber-300 transition">
              <h4 className="font-serif text-lg font-bold text-stone-900 mb-2">At-Home Jalabhishek</h4>
              <p className="text-stone-600 text-sm mb-3">Can't travel? Step-by-step guide to performing jalabhishek at your nearest mandir or home.</p>
              <Link to="/at-home-jalabhishek" className="text-amber-700 font-semibold text-sm hover:text-amber-800">
                {/* /at-home-jalabhishek → */}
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
              to="/kanwar-yatra"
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
