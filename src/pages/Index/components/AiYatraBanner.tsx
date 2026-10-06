import { Link } from "react-router-dom";
import { Sparkles, ArrowRight } from "lucide-react";
import aiYatraBg from "@/assets/home-decor/aiyatra-bg.webp";

export const AiYatraBanner = () => {
    return (
        <section className="py-4 lg:pt-[31.4px] lg:pb-[0.6px] bg-[#f8fafc] dark:bg-[#0a0710]">
            <div className="container mx-auto px-4 max-w-6xl">
                <Link
                    to="/ai-yatra-planner"
                    className="group relative block w-full overflow-hidden rounded-2xl shadow-sm hover:shadow-md transition-all duration-300"
                    style={{ background: "linear-gradient(135deg, #7c3aed, #a855f7)" }}
                >
                    {/* Festive diya / mandala artwork. On desktop the Figma layer is 1188x397 at
                        (-34,-112) inside the 1120x192.6 banner, expressed here as percentages. */}
                    <img
                        src={aiYatraBg}
                        alt=""
                        aria-hidden="true"
                        loading="lazy"
                        decoding="async"
                        className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover lg:inset-auto lg:left-[-3.04%] lg:top-[-58.15%] lg:w-[106.07%] lg:h-[206.13%] lg:max-w-none"
                    />

                    {/* Content Container */}
                    <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between p-6 md:px-10 md:py-8 gap-6">

                        {/* Left Side: Text Details */}
                        <div className="flex-1">
                            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/20 border border-white/30 text-white text-[10px] font-bold tracking-wider uppercase mb-3 backdrop-blur-sm shadow-sm">
                                <Sparkles className="w-3 h-3" />
                                New Feature
                            </div>

                            <h3 className="font-display text-2xl md:text-3xl font-black text-white mb-2 leading-tight drop-shadow-sm">
                                Plan Your Custom Yatra with AI
                            </h3>

                            <p className="text-white/80 text-sm md:text-base leading-relaxed max-w-2xl">
                                Chat with our intelligent assistant to design a personalized spiritual itinerary tailored to your schedule and preferences.
                            </p>
                        </div>

                        {/* Right Side: CTA Button */}
                        <div className="flex-shrink-0 w-full md:w-auto mt-2 md:mt-0">
                            <div className="flex items-center justify-center gap-2 w-full md:w-auto bg-white text-violet-600 px-6 py-3 rounded-xl font-bold text-sm shadow-[0_4px_15px_rgba(0,0,0,0.1)] group-hover:shadow-[0_8px_25px_rgba(0,0,0,0.15)] transform transition-transform duration-300 group-hover:-translate-y-1">
                                Try AI Planner
                                <ArrowRight className="w-4 h-4" />
                            </div>
                        </div>

                    </div>
                </Link>
            </div>
        </section>
    );
};

export default AiYatraBanner;
