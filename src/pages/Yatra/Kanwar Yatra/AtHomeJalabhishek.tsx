import { useState } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SEO from "@/components/SEO";
import { Link } from "react-router-dom";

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

const faqs = [
  {
    q: "Can women perform Jalabhishek?",
    a: "Yes — Jalabhishek can be performed by anyone, regardless of gender, with sincere devotion.",
  },
  {
    q: "Can it be done at night?",
    a: "",
  },
  {
    q: "Is it safe to do the yatra alone?",
    a: "",
  },
];

const AtHomeJalabhishek = () => {
  const [openFaq, setOpenFaq] = useState(0);

  return (
    <div className="min-h-screen flex flex-col bg-orange-50">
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

      <main className="flex-grow">
        {/* Hero */}
        <div className="grid grid-cols-1 md:grid-cols-2 bg-gradient-to-br from-red-950 via-red-900 to-red-800 mt-32">
          <div className="px-6 sm:px-10 py-16 md:py-24 flex flex-col justify-center">
            <div className="text-xs uppercase tracking-widest font-semibold text-orange-200 mb-4">
              For Devotees Who Can't Travel
            </div>
            <h1 className="font-serif text-4xl md:text-5xl font-bold leading-tight text-white mb-6">
              How to Do Jalabhishek at Home
            </h1>
            <p className="text-orange-100 leading-relaxed max-w-md">
              Can't walk the Kanwar Yatra this year? You can still offer
              Jalabhishek to Lord Shiva — with full devotion, right from home.
            </p>
          </div>


        </div>

        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-14">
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

          {/* Promo Card A — Gangajal */}
   
        
          

          {/* FAQs */}
          <h2 className="font-serif text-2xl font-bold text-red-900 mb-2 pt-12">
            FAQs
          </h2><div className="mb-14">
            {[    
              ["Can it be done at night?", "Yes. Many devotees walk at night to avoid the daytime heat, but always use well-lit, official Kanwar routes and follow local advisories.Is it safe to do the Kanwar Yatra alone?Yes, but traveling with a group is generally safer. If traveling alone, stay on official routes, remain alert, and follow local safety guidelines."],
              ["Can women perform Jalabhishek?", "Yes — Jalabhishek can be performed by anyone, regardless of gender, with sincere devotion."]
            ].map(([q, a]) => (
              <div key={q} className="border-b border-stone-200 py-6 first:pt-0">
                <div className="font-semibold text-lg text-stone-900 mb-2">{q}</div>
                <p className="text-stone-600 leading-relaxed">{a}</p>
              </div>
            ))}
          </div>
          {/* <div>
            {faqs.map((faq, i) => {
              const isOpen = openFaq === i;
              return (
                <div key={faq.q} className="border-b border-stone-200 py-5">
                  <button
                    onClick={() => setOpenFaq(isOpen ? -1 : i)}
                    className="w-full flex items-center justify-between text-left"
                  >
                    <span className="font-semibold text-stone-900">{faq.q}</span>
                    <span className="text-orange-500 text-xl font-light flex-shrink-0 ml-4">
                      {isOpen ? "−" : "+"}
                    </span>
                  </button>
                  {isOpen && (
                    <p className="text-stone-600 leading-relaxed mt-3">
                      {faq.a || "Answer coming soon."}
                    </p>
                  )}
                </div>
              );
            })}
          </div> */}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default AtHomeJalabhishek;