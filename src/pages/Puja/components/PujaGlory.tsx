import { ScrollText } from "lucide-react";
import RichTextRenderer from "@/components/common/RichTextRenderer";
import { getCorePujaName } from "@/utils/pujaUtils";

export default function PujaGlory({ puja }: { puja: any }) {
    if (!puja.importance) return null;

    const corePujaName = getCorePujaName(puja.title);

    return (
        <div className="bg-white p-6 md:p-8 rounded-2xl border border-stone-200 shadow-sm">
            <div className="flex items-center gap-3 mb-6 border-b border-stone-100 pb-4">
                <ScrollText className="w-6 h-6 text-stone-700" />
                <h2 className="font-display text-2xl font-bold text-stone-900">
                    Spiritual Significance of {corePujaName}
                </h2>
            </div>
            
            <RichTextRenderer 
                content={puja.importance}
                className="text-stone-600 leading-relaxed text-lg prose prose-stone max-w-none"
            />
        </div>
    );
}
