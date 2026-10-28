import React, { useState } from "react";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Sparkles, CheckCircle2, AlertTriangle, Printer, Download, 
  HelpCircle, Info, Flame, ShieldAlert, Layers
} from "lucide-react";
import { FORGOTTEN_SAMAGRI_ITEMS } from "../data/diwaliData";

interface SamagriItem {
  id: string;
  name: string;
  hindiName: string;
  category: "special" | "altar" | "shodash" | "valuables";
  isCrucialForgotten?: boolean;
  notes: string;
  packageLevel: "shubh" | "labh" | "amrit"; // Minimum package that includes this or requires it
}

const ALL_SAMAGRI_ITEMS: SamagriItem[] = [
  // Special Diwali Items (Highlighted in PDF)
  {
    id: "lotus-flower",
    name: "Fresh Pink / Red Lotus Flowers (Kamal)",
    hindiName: "ताजे कमल के पुष्प",
    category: "special",
    isCrucialForgotten: true,
    notes: "Supreme flower sacred to Goddess Lakshmi. Used during Archana. Keep in water until puja starts.",
    packageLevel: "shubh"
  },
  {
    id: "kamal-gatta",
    name: "Dry Lotus Seeds (Kamal Gatta)",
    hindiName: "कमल गट्टा (सूखे बीज)",
    category: "special",
    isCrucialForgotten: true,
    notes: "Distinct from fresh lotus! Used for Sthir Lakshmi (stable wealth) prayers. 11 or 108 seeds offered.",
    packageLevel: "shubh"
  },
  {
    id: "peeli-kodiyan",
    name: "Yellow Cowrie Shells (Peeli Kodiyan)",
    hindiName: "पीली कौड़ियां (11 या 21 नग)",
    category: "special",
    isCrucialForgotten: true,
    notes: "Symbols of marine wealth born alongside Goddess Lakshmi from Kshira Sagara. Kept in cash locker after puja.",
    packageLevel: "labh"
  },
  {
    id: "gomti-chakra",
    name: "Sacred Gomti Chakra",
    hindiName: "गोमती चक्र (11 या 21 नग)",
    category: "special",
    isCrucialForgotten: true,
    notes: "Sacred spiral shell formations from Gomti river in Dwarka, symbolizing the Sudarshana Chakra and Lakshmi grace.",
    packageLevel: "labh"
  },
  {
    id: "raw-dhan",
    name: "Raw Unpolished Dhan (Paddy with Husk)",
    hindiName: "कच्चा धान (अखंड अन्न समृद्धि)",
    category: "special",
    isCrucialForgotten: true,
    notes: "Raw paddy grain symbolizing fertility, harvest abundance, and blessings of Maa Annapurna.",
    packageLevel: "shubh"
  },
  {
    id: "kheel-batasha",
    name: "Kheel (Puffed Rice) & Batashe",
    hindiName: "खील एवं बताशे",
    category: "special",
    isCrucialForgotten: false,
    notes: "Traditional festive sweet offerings offered during Lakshmi pujan and distributed as prasad.",
    packageLevel: "shubh"
  },
  {
    id: "mitti-deepak",
    name: "Mitti Ke Deepak (Earthen Diyas - Soaked)",
    hindiName: "मिट्टी के दीपक (पानी में भिगोकर सुखाए हुए)",
    category: "special",
    isCrucialForgotten: true,
    notes: "Must be pre-soaked in water for 3-4 hours prior to puja so they do not soak up all the oil immediately.",
    packageLevel: "shubh"
  },

  // Altar & Chowki setup
  {
    id: "chowki-cloth",
    name: "Wooden Chowki + Fresh Red & Yellow Silk Cloth",
    hindiName: "लकड़ी की चौकी एवं लाल-पीला वस्त्र",
    category: "altar",
    isCrucialForgotten: false,
    notes: "Red cloth for Maa Lakshmi and yellow cloth for Lord Ganesha.",
    packageLevel: "shubh"
  },
  {
    id: "kalash-leaves",
    name: "Copper/Brass Kalash with 5 Mango or Ashoka Leaves",
    hindiName: "तांबे/पीतल का कलश एवं 5 आम/अशोक के पत्ते",
    category: "altar",
    isCrucialForgotten: true,
    notes: "People often forget to pick fresh green mango leaves ahead of time before market shops close on Diwali.",
    packageLevel: "shubh"
  },
  {
    id: "nariyal",
    name: "Shriphal (Water Coconut) with Kalava Wrap",
    hindiName: "श्रीफल (पानी वाला नारियल) कलावा लपेटकर",
    category: "altar",
    isCrucialForgotten: false,
    notes: "Placed atop the Kalash facing east, invoking Varun Devta and universal abundance.",
    packageLevel: "shubh"
  },
  {
    id: "idols",
    name: "Maa Lakshmi & Shri Ganesh Murti / Frame",
    hindiName: "महालक्ष्मी एवं श्री गणेश जी की प्रतिमा/चित्र",
    category: "altar",
    isCrucialForgotten: false,
    notes: "Sitting posture (Baidhi Lakshmi) is recommended for residences and offices to anchor permanent prosperity.",
    packageLevel: "shubh"
  },

  // Shodashopachara & Ritual Items
  {
    id: "gangajal-attar",
    name: "Gangajal & Kasturi / Rose Attar",
    hindiName: "गंगाजल एवं इत्र",
    category: "shodash",
    isCrucialForgotten: false,
    notes: "Used for divine bath (Snan) and offering heavenly fragrances (Gandham).",
    packageLevel: "shubh"
  },
  {
    id: "roli-akshat",
    name: "Kumkum/Roli, Haldi Knots & Akshat (Unbroken Rice)",
    hindiName: "रोली, अक्षत (अखंड चावल) एवं हल्दी की गांठें",
    category: "shodash",
    isCrucialForgotten: false,
    notes: "Unbroken white rice dyed in turmeric is required for Kalash Sthapana and Navagraha invocation.",
    packageLevel: "shubh"
  },
  {
    id: "panchamrit",
    name: "Panchamrit (Milk, Curd, Ghee, Honey, Sugar/Mishri)",
    hindiName: "पंचामृत (दूध, दही, घी, शहद, मिश्री)",
    category: "shodash",
    isCrucialForgotten: false,
    notes: "Prepared fresh for abhishek or symbolic snan of small metal vigrahas.",
    packageLevel: "shubh"
  },
  {
    id: "janeu-supari",
    name: "Janeu (Sacred Thread) & Betel Nuts (Supari)",
    hindiName: "यज्ञोपवीत (जनेऊ) एवं पूजा की गोल सुपारी",
    category: "shodash",
    isCrucialForgotten: false,
    notes: "Janeu offered to Shri Ganesha; supari placed as Gauri-Ganesh and Navagraha representations.",
    packageLevel: "shubh"
  },
  {
    id: "pure-ghee-wicks",
    name: "Desi Cow Ghee & Long/Round Cotton Wicks (Rui Batti)",
    hindiName: "शुद्ध देसी घी एवं रुई की बत्तियां",
    category: "shodash",
    isCrucialForgotten: false,
    notes: "For Akhand Jyoti and Aarti lamps.",
    packageLevel: "shubh"
  },
  {
    id: "samidha-havan",
    name: "Havan Samagri, Samidha Wood & Guggul Loban",
    hindiName: "हवन सामग्री, समिधा (आम की लकड़ी) व लोबान",
    category: "shodash",
    isCrucialForgotten: false,
    notes: "Specifically for the Raj-Rajeshwari Maha Havan (₹51,000) or homa rituals.",
    packageLevel: "amrit"
  },

  // Devotee Personal Valuables (Devotee's own items)
  {
    id: "cash-notes",
    name: "Cash Currency Notes & Coins (Placed by Devotee)",
    hindiName: "नगद राशि एवं सिक्के (यजमान द्वारा स्थापित)",
    category: "valuables",
    isCrucialForgotten: false,
    notes: "Placed in a brass thali before the deities as a token of gratitude and prayer for responsible use.",
    packageLevel: "shubh"
  },
  {
    id: "gold-silver",
    name: "Gold & Silver Coins / Ornaments (Devotee Custody)",
    hindiName: "स्वर्ण एवं चांदी के सिक्के/आभूषण",
    category: "valuables",
    isCrucialForgotten: false,
    notes: "Silver Lakshmi-Ganesh coin or family jewelry placed on raw dhan. Stays 100% with devotee.",
    packageLevel: "shubh"
  },
  {
    id: "bahi-khata",
    name: "Business Account Books, Ledger, Laptop & Red Ink Pen",
    hindiName: "बही-खाता, वित्तीय डायरी, लैपटॉप एवं लाल कलम",
    category: "valuables",
    isCrucialForgotten: true,
    notes: "Commercial establishments and freelancers should place their active billing laptop or ledger for Swastik marking.",
    packageLevel: "shubh"
  }
];

export const DiwaliSamagriChecklist: React.FC = () => {
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({});
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [showOnlyForgotten, setShowOnlyForgotten] = useState<boolean>(false);

  const toggleItem = (id: string) => {
    setCheckedItems(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const filteredItems = ALL_SAMAGRI_ITEMS.filter(item => {
    if (showOnlyForgotten && !item.isCrucialForgotten) return false;
    if (activeCategory === "all") return true;
    return item.category === activeCategory;
  });

  const checkedCount = Object.values(checkedItems).filter(Boolean).length;
  const progressPercent = Math.round((checkedCount / ALL_SAMAGRI_ITEMS.length) * 100);

  return (
    <div className="bg-stone-900 border border-amber-500/30 rounded-3xl p-6 md:p-8 shadow-xl text-stone-100 space-y-6">
      {/* Header & Progress */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-stone-800 pb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 text-xs font-bold uppercase tracking-wider mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            Vedic Ritual Checklist
          </div>
          <h3 className="text-2xl md:text-3xl font-serif font-bold text-amber-200">
            Interactive Diwali Puja Samagri Checklist
          </h3>
          <p className="text-stone-400 text-sm mt-1 max-w-2xl">
            Never miss an essential ritual item on the auspicious evening. Check items off as you prepare your altar, and pay special attention to the commonly forgotten essentials!
          </p>
        </div>

        {/* Progress Tracker */}
        <div className="bg-stone-950/80 border border-amber-500/20 rounded-2xl p-4 min-w-[220px] text-right">
          <div className="flex items-center justify-between text-xs text-stone-400 mb-1">
            <span>Preparation Progress</span>
            <span className="font-bold text-amber-400">{progressPercent}% Ready</span>
          </div>
          <div className="w-full bg-stone-800 h-2.5 rounded-full overflow-hidden">
            <div 
              className="bg-gradient-to-r from-amber-500 to-orange-500 h-full rounded-full transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
          <div className="text-[11px] text-stone-400 mt-2 text-center">
            {checkedCount} of {ALL_SAMAGRI_ITEMS.length} items checked
          </div>
        </div>
      </div>

      {/* Crucial Alert Banner: "Items People Usually Forget" */}
      <div className="p-4 md:p-5 rounded-2xl bg-gradient-to-r from-amber-950/60 via-red-950/40 to-stone-900 border-2 border-amber-500/40 space-y-3">
        <div className="flex items-start gap-3">
          <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 shrink-0 mt-0.5">
            <AlertTriangle className="w-5 h-5 text-amber-400" />
          </div>
          <div>
            <h4 className="text-base font-bold text-amber-300 flex items-center gap-2">
              <span>Items Devotees Commonly Forget on Diwali</span>
              <Badge className="bg-red-500/20 text-red-300 border-red-500/40 text-[10px] uppercase">
                Must Notice
              </Badge>
            </h4>
            <p className="text-xs text-stone-300 mt-1 leading-relaxed">
              Every year, thousands of devotees scramble at the last moment because fresh lotus flowers are confused with dry lotus seeds (Kamal Gatta), earthen diyas are lit without pre-soaking, or cowrie shells and raw paddy are left out. Here is what you should arrange today:
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 pt-1">
          {FORGOTTEN_SAMAGRI_ITEMS.slice(0, 6).map((item, idx) => (
            <div key={idx} className="p-2.5 rounded-lg bg-stone-900/80 border border-amber-500/20 text-xs space-y-1">
              <div className="font-semibold text-amber-200 flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                <span>{item.name}</span>
              </div>
              <p className="text-[11px] text-stone-400 line-clamp-2">{item.whyForgotten}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
        <div className="flex flex-wrap items-center gap-2">
          {[
            { id: "all", label: "All Items" },
            { id: "special", label: "Special Diwali Elements" },
            { id: "altar", label: "Altar & Chowki" },
            { id: "shodash", label: "Shodashopachara Samagri" },
            { id: "valuables", label: "Devotee Valuables" }
          ].map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeCategory === cat.id
                  ? "bg-amber-600 text-stone-950 font-bold shadow-md shadow-amber-600/20"
                  : "bg-stone-800 text-stone-300 hover:bg-stone-700 border border-stone-700"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowOnlyForgotten(!showOnlyForgotten)}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${
              showOnlyForgotten
                ? "bg-red-500/20 text-red-300 border-red-500/50"
                : "bg-stone-800/80 text-stone-400 border-stone-700 hover:text-stone-200"
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>Show Commonly Forgotten Only</span>
          </button>

          <Button
            size="sm"
            variant="outline"
            onClick={() => window.print()}
            className="border-stone-700 text-stone-300 hover:text-white hover:bg-stone-800 text-xs flex items-center gap-1.5"
          >
            <Printer className="w-3.5 h-3.5" />
            Print Checklist
          </Button>
        </div>
      </div>

      {/* Checklist Items Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
        {filteredItems.map((item) => {
          const isChecked = !!checkedItems[item.id];
          return (
            <div
              key={item.id}
              onClick={() => toggleItem(item.id)}
              className={`cursor-pointer p-4 rounded-xl border transition-all flex items-start gap-3 select-none ${
                isChecked
                  ? "bg-amber-950/20 border-amber-500/50 text-stone-300"
                  : "bg-stone-950/50 border-stone-800 hover:border-amber-500/30"
              }`}
            >
              <Checkbox
                checked={isChecked}
                onCheckedChange={() => toggleItem(item.id)}
                className="mt-1 border-amber-500 data-[state=checked]:bg-amber-500 data-[state=checked]:text-black"
              />
              <div className="flex-1 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className={`font-semibold text-sm ${isChecked ? "line-through text-stone-400" : "text-stone-100"}`}>
                    {item.name}
                  </span>
                  {item.isCrucialForgotten && (
                    <Badge className="bg-amber-500/10 text-amber-400 border-amber-500/30 text-[10px] shrink-0">
                      Often Missed
                    </Badge>
                  )}
                </div>
                <div className="text-xs text-amber-400/80 font-serif">{item.hindiName}</div>
                <p className="text-[11px] text-stone-400 leading-normal">{item.notes}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Footnote on personal items */}
      <div className="p-4 rounded-xl bg-stone-950 border border-stone-800 text-xs text-stone-400 flex items-start gap-3">
        <Info className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <p>
          <strong className="text-stone-200">Reverent Custody Note:</strong> Devotees place cash, gold/silver coins, and business books before the deities solely for divine blessing and gratitude. These personal valuables remain 100% in your custody and are never handed over to the priest or service provider.
        </p>
      </div>
    </div>
  );
};
