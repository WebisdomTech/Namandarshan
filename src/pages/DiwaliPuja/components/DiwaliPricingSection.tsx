import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Check, Sparkles, Flame, Clock, Users, ShieldCheck, 
  CreditCard, ArrowRight, Home, Building2, Video, Globe 
} from "lucide-react";
import { DiwaliPackage, DIWALI_PACKAGES, CountryConfig } from "../data/diwaliData";

interface DiwaliPricingSectionProps {
  onSelectPackage: (pkg: DiwaliPackage, pujaType: "home" | "business", pujaMode: "offline" | "online") => void;
  isNRI?: boolean;
  selectedCountry?: CountryConfig | null;
}

export const DiwaliPricingSection: React.FC<DiwaliPricingSectionProps> = ({
  onSelectPackage,
  isNRI = false,
  selectedCountry
}) => {
  const [pujaType, setPujaType] = useState<"home" | "business">("home");
  const [pujaMode, setPujaMode] = useState<"offline" | "online">(isNRI ? "online" : "offline");

  const getPriceDisplay = (pkg: DiwaliPackage) => {
    if (isNRI && selectedCountry) {
      const equiv = pkg.currencyEquivalents[selectedCountry.currency] || pkg.priceINR;
      return {
        primary: `${selectedCountry.currencySymbol}${equiv.toLocaleString()}`,
        secondary: `INR ₹${pkg.priceINR.toLocaleString('en-IN')}`
      };
    }
    return {
      primary: `₹${pkg.priceINR.toLocaleString('en-IN')}`,
      secondary: "All Inclusive Vedic Dakshina"
    };
  };

  return (
    <div className="space-y-8">
      {/* Top Controls: Home vs Shop & Offline vs Online */}
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-stone-900/90 border border-amber-500/30">
        {/* Home vs Shop/Business */}
        <div className="flex items-center gap-2">
          <span className="text-xs uppercase tracking-wider text-stone-400 font-bold">Puja Category:</span>
          <div className="inline-flex p-1 rounded-xl bg-stone-950 border border-stone-800">
            <button
              onClick={() => setPujaType("home")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                pujaType === "home" 
                  ? "bg-amber-600 text-stone-950 font-bold shadow-md shadow-amber-600/30" 
                  : "text-stone-300 hover:text-white"
              }`}
            >
              <Home className="w-3.5 h-3.5" />
              Puja at Home (Residential)
            </button>
            <button
              onClick={() => setPujaType("business")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                pujaType === "business" 
                  ? "bg-amber-600 text-stone-950 font-bold shadow-md shadow-amber-600/30" 
                  : "text-stone-300 hover:text-white"
              }`}
            >
              <Building2 className="w-3.5 h-3.5" />
              Puja at Shop / Business / Office
            </button>
          </div>
        </div>

        {/* Offline vs Online */}
        <div className="flex items-center gap-2">
          <span className="text-xs uppercase tracking-wider text-stone-400 font-bold">Puja Format:</span>
          <div className="inline-flex p-1 rounded-xl bg-stone-950 border border-stone-800">
            <button
              onClick={() => setPujaMode("offline")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                pujaMode === "offline" 
                  ? "bg-amber-600 text-stone-950 font-bold shadow-md shadow-amber-600/30" 
                  : "text-stone-300 hover:text-white"
              }`}
            >
              <Flame className="w-3.5 h-3.5" />
              In-Person Pandit Ji
            </button>
            <button
              onClick={() => setPujaMode("online")}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                pujaMode === "online" 
                  ? "bg-amber-600 text-stone-950 font-bold shadow-md shadow-amber-600/30" 
                  : "text-stone-300 hover:text-white"
              }`}
            >
              <Video className="w-3.5 h-3.5" />
              Interactive Live HD
            </button>
          </div>
        </div>
      </div>

      {/* 3 Pricing Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
        {DIWALI_PACKAGES.map((pkg) => {
          const priceObj = getPriceDisplay(pkg);
          const isPopular = pkg.isPopular;

          return (
            <div
              key={pkg.id}
              className={`relative rounded-3xl p-6 md:p-8 flex flex-col justify-between transition-all duration-300 ${
                isPopular
                  ? "bg-gradient-to-b from-stone-900 via-stone-900 to-amber-950/40 border-2 border-amber-500 shadow-2xl shadow-amber-500/20 ring-1 ring-amber-500/60 lg:-translate-y-2"
                  : "bg-stone-900/90 border border-stone-800 hover:border-amber-500/40 shadow-xl"
              }`}
            >
              {isPopular && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-amber-500 via-orange-500 to-amber-500 text-stone-950 text-xs font-black uppercase tracking-wider px-4 py-1 rounded-full shadow-lg">
                  Most Booked for Diwali
                </div>
              )}

              {/* Package Header */}
              <div className="space-y-4">
                <div>
                  <div className="text-xs font-semibold text-amber-400 uppercase tracking-widest font-mono">
                    Package {pkg.id.startsWith("shubh") ? "1" : pkg.id.startsWith("labh") ? "2" : "3"}
                  </div>
                  <h3 className="text-2xl font-serif font-bold text-white mt-1">{pkg.name}</h3>
                  <div className="text-sm text-amber-300/90 font-serif">{pkg.hindiName}</div>
                  <p className="text-xs text-stone-400 mt-2 leading-relaxed">{pkg.tagline}</p>
                </div>

                {/* Price Display */}
                <div className="p-4 rounded-2xl bg-stone-950/80 border border-stone-800/80 space-y-1">
                  <div className="text-3xl font-extrabold text-amber-300 flex items-baseline gap-2">
                    {priceObj.primary}
                  </div>
                  <div className="text-xs text-stone-400">{priceObj.secondary}</div>
                  <div className="pt-2 border-t border-stone-800/60 flex items-center justify-between text-xs text-stone-300">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-amber-400" />
                      {pkg.duration}
                    </span>
                    <span className="flex items-center gap-1">
                      <Users className="w-3.5 h-3.5 text-amber-400" />
                      {pkg.priestCount}
                    </span>
                  </div>
                </div>

                {/* Home / Business dynamic callout */}
                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-200">
                  <strong>{pujaType === 'business' ? 'Business Focus:' : 'Home Focus:'}</strong>{' '}
                  {pujaType === 'business' ? (pkg.businessSpecialAddon || "Includes Bahi-Khata & Vyapar Vriddhi rituals.") : pkg.bestFor}
                </div>

                {/* Rituals & Inclusions */}
                <div className="space-y-2 pt-2">
                  <div className="text-xs font-bold uppercase tracking-wider text-stone-400">Key Rituals Included:</div>
                  <ul className="space-y-2 text-xs text-stone-300">
                    {pkg.keyHighlights.map((highlight, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{highlight}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Samagri Highlight */}
                <div className="space-y-2 pt-2 border-t border-stone-800">
                  <div className="text-xs font-bold uppercase tracking-wider text-amber-400">Samagri Supplied by Naman:</div>
                  <ul className="space-y-1.5 text-xs text-stone-400">
                    {pkg.samagriSupplied.slice(0, 4).map((s, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Booking CTA Button */}
              <div className="pt-6 mt-6 border-t border-stone-800 space-y-2">
                <Button
                  onClick={() => onSelectPackage(pkg, pujaType, pujaMode)}
                  className={`w-full py-3.5 text-sm font-bold rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 ${
                    isPopular
                      ? "bg-gradient-to-r from-amber-500 via-amber-600 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-stone-950 font-black shadow-amber-600/30"
                      : "bg-stone-800 hover:bg-stone-700 text-white border border-stone-700"
                  }`}
                >
                  <CreditCard className="w-4 h-4" />
                  <span>Book Now & Pay with Gateway</span>
                  <ArrowRight className="w-4 h-4" />
                </Button>

                <div className="text-[11px] text-center text-stone-400">
                  Instant Confirmation • Time-Zone Muhurat Match
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
