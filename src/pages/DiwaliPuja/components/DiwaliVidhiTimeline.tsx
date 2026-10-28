import React, { useState } from "react";
import { 
  Sparkles, CheckCircle2, ChevronDown, ChevronUp, Clock, 
  Flame, ShieldCheck, Coins, BookOpen 
} from "lucide-react";
import { PUJA_VIDHI_STEPS } from "../data/diwaliData";

export const DiwaliVidhiTimeline: React.FC = () => {
  const [expandedStep, setExpandedStep] = useState<number | null>(1);

  const toggleStep = (stepNumber: number) => {
    setExpandedStep(expandedStep === stepNumber ? null : stepNumber);
  };

  return (
    <div className="bg-stone-900 border border-amber-500/30 rounded-3xl p-6 md:p-8 shadow-xl text-stone-100 space-y-6">
      <div className="border-b border-stone-800 pb-6">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold uppercase tracking-wider mb-2">
          <BookOpen className="w-3.5 h-3.5" />
          Vedic Ritual Sequence
        </div>
        <h3 className="text-2xl md:text-3xl font-serif font-bold text-amber-200">
          Diwali Lakshmi-Ganesh Puja Vidhi (Step-by-Step Sequence)
        </h3>
        <p className="text-stone-400 text-sm mt-1 max-w-2xl">
          The sacred ceremony follows an unbroken Vedic order adapted to regional traditions. Devotees participate in every step guided by our Acharya.
        </p>
      </div>

      <div className="relative border-l-2 border-amber-500/30 ml-4 md:ml-6 pl-6 md:pl-8 space-y-6">
        {PUJA_VIDHI_STEPS.map((stepItem) => {
          const isExpanded = expandedStep === stepItem.step;
          return (
            <div key={stepItem.step} className="relative group">
              {/* Step indicator dot */}
              <div 
                onClick={() => toggleStep(stepItem.step)}
                className={`cursor-pointer absolute -left-[35px] md:-left-[43px] top-1 w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs border-2 transition-all shadow-md ${
                  isExpanded
                    ? "bg-amber-500 text-stone-950 border-amber-300 ring-4 ring-amber-500/20"
                    : "bg-stone-900 text-amber-400 border-amber-500/40 hover:border-amber-400"
                }`}
              >
                {stepItem.step}
              </div>

              {/* Step Card */}
              <div 
                className={`p-5 rounded-2xl border transition-all ${
                  isExpanded
                    ? "bg-stone-950/90 border-amber-500/60 shadow-lg shadow-amber-500/10"
                    : "bg-stone-950/40 border-stone-800 hover:border-stone-700"
                }`}
              >
                <div 
                  onClick={() => toggleStep(stepItem.step)}
                  className="cursor-pointer flex items-start justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <h4 className="text-base md:text-lg font-bold text-white group-hover:text-amber-300 transition-colors">
                        Step {stepItem.step}: {stepItem.title}
                      </h4>
                      <span className="text-xs text-amber-400/90 font-serif">
                        ({stepItem.hindiTitle})
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-stone-400">
                      <Clock className="w-3.5 h-3.5 text-amber-400" />
                      <span>Estimated duration: {stepItem.duration}</span>
                    </div>
                  </div>

                  <div className="p-1 rounded-lg bg-stone-800/80 text-stone-400">
                    {isExpanded ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
                  </div>
                </div>

                {/* Expanded Details */}
                {isExpanded && (
                  <div className="mt-4 pt-4 border-t border-stone-800/80 space-y-3 text-sm text-stone-300 animate-fade-in">
                    <p className="leading-relaxed">{stepItem.desc}</p>
                    <div className="p-3.5 rounded-xl bg-amber-950/20 border border-amber-500/20 text-xs text-amber-200/90 flex items-start gap-2.5">
                      <Sparkles className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                      <div>
                        <strong>Acharya Note:</strong> {stepItem.details}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
