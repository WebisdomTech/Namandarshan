import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import accommodationBg from "@/assets/home-decor/accommodation-bg.webp";
import SectionEyebrow from "@/components/common/SectionEyebrow";

const AccommodationSection = () => {
  const categories = [
    {
      title: "Divine Hotels",
      subtitle: "Premium & Comfort",
      desc: "Enjoy handpicked premium hotels near major holy shrines with AC, free Wi-Fi, and top-tier family facilities.",
      to: "/yatra/hotels",
      bgGradient: "from-[#1E293B] to-[#0F172A]",
      borderColor: "border-slate-800",
      pillBg: "bg-amber-500/10 border-amber-500/20 text-amber-400",
      btnBg: "bg-amber-500 hover:bg-amber-600 text-slate-950",
      emoji: "🏨",
      glowBg: "bg-amber-500/10"
    },
    {
      title: "Holy Dharamshalas",
      subtitle: "Traditional & Close",
      desc: "Stay close to the divine steps. Verified family-friendly rooms, group halls, and clean facilities starting at just ₹300.",
      to: "/yatra/dharamshalas",
      bgGradient: "from-[#7C2D12] to-[#451A03]",
      borderColor: "border-orange-950",
      pillBg: "bg-[#D77E1E]/20 border-[#D77E1E]/30 text-orange-300",
      btnBg: "bg-[#D77E1E] hover:bg-[#b86a16] text-white",
      emoji: "🛕",
      glowBg: "bg-[#D77E1E]/15"
    },
    {
      title: "Spiritual Ashrams",
      subtitle: "Peace & Prasadam",
      desc: "Experience peace, simple pure vegetarian meals (Prasadam), and daily spiritual discourses near holy temples.",
      to: "/yatra/ashrams",
      bgGradient: "from-[#115E59] to-[#042F2E]",
      borderColor: "border-teal-900",
      pillBg: "bg-teal-400/10 border-teal-400/20 text-teal-300",
      btnBg: "bg-teal-500 hover:bg-teal-600 text-slate-950",
      emoji: "🧘",
      glowBg: "bg-teal-500/10"
    },
    {
      title: "Kanwar Yatra Stays",
      subtitle: "Special & Verified",
      desc: "Special pilgrimage stays, dharamshalas, and ashrams along the holy routes of Haridwar, Roorkee, UP, and Deoghar.",
      to: "/kanwar-yatra-2026/stays",
      bgGradient: "from-[#7F1D1D] to-[#450A0A]",
      borderColor: "border-red-950",
      pillBg: "bg-orange-500/10 border-orange-500/20 text-orange-400",
      btnBg: "bg-orange-600 hover:bg-orange-700 text-white",
      emoji: "🚩",
      glowBg: "bg-orange-500/10"
    }
  ];

  return (
    <section className="relative overflow-hidden py-16 md:py-24 bg-stone-50 border-t border-stone-100">
      {/* Petal / mandala artwork */}
      <img
        src={accommodationBg}
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-25"
      />
      <div className="container relative mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-16">
          <SectionEyebrow>Sacred Accommodation</SectionEyebrow>
          {/* Mobile spacing/leading from the mobile Figma frame; md+ keeps the desktop values */}
          <h2 className="text-3xl leading-[38px] md:text-4xl lg:text-5xl font-bold font-display text-stone-900 mt-2.5 md:mt-4 tracking-tight">
            Complete Your Spiritual Journey
          </h2>
          <div className="h-1 w-24 bg-gradient-to-r from-orange-400 to-red-500 mx-auto mt-3.5 md:mt-4 rounded-full mb-4" />
          <p className="text-stone-500 text-base md:text-lg max-w-xl mx-auto font-medium">
            Choose and compare verified stays located directly adjacent to temple holy steps.
          </p>
        </div>

        {/* Accommodation Categories Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 max-w-7xl mx-auto">
          {categories.map((category) => (
            <div
              key={category.title}
              className={`relative overflow-hidden rounded-3xl bg-gradient-to-br ${category.bgGradient} text-white p-8 flex flex-col justify-between min-h-[300px] shadow-md border ${category.borderColor} group hover:shadow-xl hover:scale-[1.02] transition-all duration-300`}
            >
              <div className="z-10">
                <span className={`inline-block border ${category.pillBg} text-[10px] font-extrabold px-3 py-1 rounded-md uppercase tracking-wider`}>
                  {category.subtitle}
                </span>
                <h3 className="text-2xl md:text-3xl font-black font-display mt-5 mb-3 tracking-tight">
                  {category.title}
                </h3>
                <p className="text-stone-200/90 text-sm leading-relaxed font-medium">
                  {category.desc}
                </p>
              </div>
              
              <div className="z-10 mt-8 flex justify-between items-center">
                <Link
                  to={category.to}
                  className={`px-6 py-3 ${category.btnBg} text-xs font-extrabold rounded-xl transition-all shadow-sm flex items-center gap-2 hover:scale-[1.02] cursor-pointer`}
                >
                  Explore Stays <ArrowRight className="w-3.5 h-3.5" />
                </Link>
                <span className="text-5xl opacity-20 group-hover:opacity-40 transition-opacity duration-300 select-none">
                  {category.emoji}
                </span>
              </div>

              {/* Background Glow Effect */}
              <div className={`absolute top-0 right-0 w-36 h-36 ${category.glowBg} rounded-full translate-x-12 -translate-y-12 pointer-events-none group-hover:scale-110 transition-transform duration-500`} />
            </div>
          ))}
        </div>

        {/* Trust Badges */}
        <div className="mt-16 flex flex-wrap justify-center gap-8 md:gap-12 max-w-3xl mx-auto text-sm font-semibold text-stone-600">
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-full bg-[#D77E1E]/10 flex items-center justify-center text-[#D77E1E]">✓</span>
            <span>Verified Properties</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-full bg-[#D77E1E]/10 flex items-center justify-center text-[#D77E1E]">📍</span>
            <span>Distance Verified</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-8 h-8 rounded-full bg-[#D77E1E]/10 flex items-center justify-center text-[#D77E1E]">📞</span>
            <span>24/7 Pilgrim Support</span>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AccommodationSection;
