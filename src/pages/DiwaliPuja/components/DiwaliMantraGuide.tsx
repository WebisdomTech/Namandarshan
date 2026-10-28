import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { 
  Sparkles, Play, Pause, Volume2, Copy, Check, BookOpen, Flame, Heart 
} from "lucide-react";
import { toast } from "sonner";
import { SACRED_MANTRAS } from "../data/diwaliData";

export const DiwaliMantraGuide: React.FC = () => {
  const [activeMantraIndex, setActiveMantraIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const activeMantra = SACRED_MANTRAS[activeMantraIndex];

  const handleCopy = (text: string, index: number) => {
    navigator.clipboard.writeText(text);
    setCopiedIndex(index);
    toast.success("Mantra copied to clipboard!");
    setTimeout(() => setCopiedIndex(null), 2000);
  };

  const togglePlayChant = () => {
    setIsPlaying(!isPlaying);
    if (!isPlaying) {
      toast.info(`Chanting ${activeMantra.title}... Meditate on divine vibrations.`);
    }
  };

  return (
    <div className="bg-stone-900 border border-amber-500/30 rounded-3xl p-6 md:p-8 shadow-xl text-stone-100 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-800 pb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold uppercase tracking-wider mb-2">
            <Flame className="w-3.5 h-3.5" />
            Vedic Chants & Stotras
          </div>
          <h3 className="text-2xl md:text-3xl font-serif font-bold text-amber-200">
            Sacred Diwali Mantras & Chanting Guide
          </h3>
          <p className="text-stone-400 text-sm mt-1 max-w-2xl">
            Vedic mantras carry primordial acoustic energy. Recite these during your Lakshmi-Ganesh worship to invite peace, auspicious beginnings, and perennial prosperity into your home and business.
          </p>
        </div>

        {/* Audio Guide simulator button */}
        <div className="flex items-center gap-2">
          <Button
            onClick={togglePlayChant}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl font-bold transition-all shadow-lg ${
              isPlaying 
                ? "bg-amber-500 text-stone-950 animate-pulse" 
                : "bg-stone-800 hover:bg-stone-700 text-amber-300 border border-amber-500/30"
            }`}
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            <span>{isPlaying ? "Pause Sacred Audio" : "Listen to Mantra Chanting"}</span>
          </Button>
        </div>
      </div>

      {/* Mantra Selector Tabs */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
        {SACRED_MANTRAS.map((m, idx) => {
          const isSelected = activeMantraIndex === idx;
          return (
            <button
              key={idx}
              onClick={() => {
                setActiveMantraIndex(idx);
                setIsPlaying(false);
              }}
              className={`p-3 rounded-xl border text-left transition-all text-xs font-semibold ${
                isSelected
                  ? "bg-amber-950/40 border-amber-500 text-amber-300 ring-1 ring-amber-500/50"
                  : "bg-stone-800/50 border-stone-800 text-stone-400 hover:text-stone-200 hover:border-stone-700"
              }`}
            >
              <div className="text-[10px] uppercase tracking-wider text-stone-400 mb-0.5">Mantra {idx + 1}</div>
              <div className="line-clamp-1">{m.title}</div>
            </button>
          );
        })}
      </div>

      {/* Active Mantra Presentation Card */}
      <div className="relative p-6 md:p-8 rounded-2xl bg-gradient-to-br from-stone-950 to-stone-900 border-2 border-amber-500/40 shadow-2xl space-y-6 overflow-hidden">
        <div className="absolute top-0 right-0 transform translate-x-8 -translate-y-8 w-48 h-48 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="flex items-center justify-between border-b border-amber-500/20 pb-4">
          <div>
            <span className="text-xs uppercase tracking-widest text-amber-400 font-bold">Vedic Recitation</span>
            <h4 className="text-xl md:text-2xl font-serif font-bold text-amber-200">{activeMantra.title}</h4>
          </div>

          <Button
            size="sm"
            variant="ghost"
            onClick={() => handleCopy(activeMantra.sanskrit, activeMantraIndex)}
            className="text-stone-400 hover:text-amber-300 hover:bg-stone-800 flex items-center gap-1.5 text-xs"
          >
            {copiedIndex === activeMantraIndex ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            <span>{copiedIndex === activeMantraIndex ? "Copied" : "Copy Mantra"}</span>
          </Button>
        </div>

        {/* Sanskrit Devanagari */}
        <div className="p-6 rounded-xl bg-stone-900/90 border border-amber-500/30 text-center space-y-2">
          <p className="font-serif text-xl md:text-3xl text-amber-300 leading-relaxed tracking-wide whitespace-pre-line font-bold">
            {activeMantra.sanskrit}
          </p>
        </div>

        {/* Transliteration */}
        <div className="space-y-1">
          <div className="text-xs font-semibold uppercase tracking-wider text-stone-400">Roman Transliteration:</div>
          <p className="font-mono text-sm md:text-base text-stone-300 leading-relaxed italic whitespace-pre-line bg-stone-950/60 p-3.5 rounded-lg border border-stone-800">
            {activeMantra.transliteration}
          </p>
        </div>

        {/* Sacred Meaning */}
        <div className="space-y-1">
          <div className="text-xs font-semibold uppercase tracking-wider text-amber-400">Spiritual Meaning & Significance:</div>
          <p className="text-sm md:text-base text-stone-300 leading-relaxed bg-amber-950/20 p-4 rounded-xl border border-amber-500/20">
            {activeMantra.meaning}
          </p>
        </div>

        {/* Audio Player bar */}
        {isPlaying && (
          <div className="p-4 rounded-xl bg-stone-900/90 border border-amber-500/40 flex items-center gap-4 animate-fade-in">
            <div className="w-10 h-10 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0">
              <Volume2 className="w-5 h-5 animate-pulse" />
            </div>
            <div className="flex-1 space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-amber-300 font-semibold">Chanting in Progress...</span>
                <span className="text-stone-400">108 Recitations</span>
              </div>
              <div className="w-full bg-stone-800 h-1.5 rounded-full overflow-hidden">
                <div className="bg-amber-400 h-full w-2/3 animate-pulse" />
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
