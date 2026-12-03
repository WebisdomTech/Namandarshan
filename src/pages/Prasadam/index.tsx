import { useState, useEffect } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SEO from "@/components/SEO";
import PrasadamCard from "./components/PrasadamCard";
import { getApiUrl, extractDataArray } from "@/utils/api";
import { Loader2 } from "lucide-react";
import FilterBar from "@/components/common/FilterBar";
import PageHero from "@/components/common/PageHero";
import { resolvePrasadamState } from "@/utils/indianStates";
import { PrasadamData } from "./data";

type PrasadamItem = PrasadamData & { _id?: string };

interface TempleSummary {
    _id?: string;
    name?: string;
    slug?: string;
    location?: string;
}

const Prasadam = () => {
    const [prasadams, setPrasadams] = useState<PrasadamItem[]>([]);
    const [temples, setTemples] = useState<TempleSummary[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedState, setSelectedState] = useState("all");

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [prasadamsRes, templesRes] = await Promise.all([
                    fetch(getApiUrl("/api/prasadams")),
                    fetch(getApiUrl("/api/temples"))
                ]);

                if (prasadamsRes.ok) {
                    const data = await prasadamsRes.json();
                    setPrasadams(extractDataArray(data));
                }

                if (templesRes.ok) {
                    const tData = await templesRes.json();
                    setTemples(extractDataArray(tData));
                }
            } catch (error) {
                console.error("Failed to fetch data:", error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchData();
    }, []);

    const safePrasadams = Array.isArray(prasadams) ? prasadams : [];

    // Extract unique canonical Indian states
    const states = Array.from(
        new Set(
            safePrasadams
                .map((p: PrasadamItem) => resolvePrasadamState(p, temples))
                .filter((state): state is string => Boolean(state))
        )
    ).sort();

    const query = searchQuery.toLowerCase();
    const filteredPrasadams = safePrasadams.filter((item: PrasadamItem) => {
        const matchesSearch =
            (item.title || "").toLowerCase().includes(query) ||
            (item.templeName || "").toLowerCase().includes(query) ||
            (item.location || "").toLowerCase().includes(query);
        const itemState = resolvePrasadamState(item, temples);
        const matchesState =
            selectedState === "all" ||
            selectedState === "all_states" ||
            itemState === selectedState;
        return matchesSearch && matchesState;
    });

    return (
        <div className="min-h-screen flex flex-col bg-stone-50">
            <SEO
                title="Temple Prasadam Online | Naman Darshan"
                keywords={["Prasadam Online", "Temple Prasad", "Home Delivery Prasad", "Sacred Offerings", "Tirupati Laddu"]}
                description="Receive authentic temple prasadam from sacred temples."
            />
            <Header />
            <main className="flex-grow pt-44 md:pt-48 lg:pt-52 pb-16">
                {/* Hero Section */}
                <PageHero eyebrow="Temple Prasadam" className="mb-16" contentClassName="md:py-16">
                    <h1 className="font-display text-4xl md:text-5xl font-bold text-[#30231d] mb-6 text-center">
                        Divine Prasadam <span className="text-gradient-sacred">Home Delivery</span>
                    </h1>
                    <p className="text-xl text-[#30231d]/75 max-w-2xl mx-auto leading-relaxed">
                        Sacred offerings from India’s holiest temples delivered to your doorstep. Experience the blessing of divine purity in every package.
                    </p>
                </PageHero>

                {/* Prasadam Grid */}
                <div className="container mx-auto px-4 mb-24">
                    <FilterBar
                        onSearch={setSearchQuery}
                        onStateChange={setSelectedState}
                        states={states}
                        placeholder="Search prasadam..."
                        selectedState={selectedState}
                        className="mb-10 max-w-4xl mx-auto"
                    />

                    {isLoading ? (
                        <div className="flex justify-center items-center py-20">
                            <Loader2 className="w-10 h-10 animate-spin text-orange-500" />
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {filteredPrasadams.length > 0 ? (
                                filteredPrasadams.map((item: PrasadamItem, index: number) => (
                                    <PrasadamCard
                                        key={item.slug || item.id || item._id || index}
                                        {...item}
                                        temples={temples}
                                        priority={index === 0}
                                        isAboveFold={index < 3}
                                    />
                                ))
                            ) : (
                                <div className="col-span-full text-center py-12 text-stone-500">
                                    No prasadam found matching your criteria.
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* Why Choose Section (Optional but good for completeness) */}
                <div className="bg-white py-24 border-t border-stone-100">
                    <div className="container mx-auto px-4 text-center">
                        <h2 className="font-display text-3xl font-bold text-stone-900 mb-12">Why Choose Naman Prasadam?</h2>
                        <div className="grid md:grid-cols-3 gap-12">
                            <div className="space-y-4">
                                <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto text-orange-600 text-3xl">🌿</div>
                                <h3 className="font-bold text-xl text-stone-900">100% Authentic</h3>
                                <p className="text-stone-600">Sourced directly from the temple premises after offering.</p>
                            </div>
                            <div className="space-y-4">
                                <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto text-orange-600 text-3xl">📦</div>
                                <h3 className="font-bold text-xl text-stone-900">Hygienic Packaging</h3>
                                <p className="text-stone-600">Packed with care to maintain freshness and sanctity during transit.</p>
                            </div>
                            <div className="space-y-4">
                                <div className="w-16 h-16 bg-orange-100 rounded-full flex items-center justify-center mx-auto text-orange-600 text-3xl">🚚</div>
                                <h3 className="font-bold text-xl text-stone-900">Pan-India Delivery</h3>
                                <p className="text-stone-600">Reaching every corner of the country with divine blessings.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
};

export default Prasadam;
