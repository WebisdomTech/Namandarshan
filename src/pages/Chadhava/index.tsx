import { useState, useEffect } from "react";
import { Helmet } from "react-helmet-async";
import { useNavigate } from "react-router-dom";
import { Video, CheckCircle2, HandHeart, Loader2 } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SEO from "@/components/SEO";
import { Offering } from "./data";
import ChadhavaCard from "./components/ChadhavaCard";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/components/ui/use-toast";
import { getApiUrl, extractDataArray } from "@/utils/api";
import FilterBar from "@/components/common/FilterBar";
import PageHero from "@/components/common/PageHero";
import SectionEyebrow from "@/components/common/SectionEyebrow";
import { isValidMobileNumber, sanitizeMobileNumber } from "@/utils/validation";
import { resolveLocationState } from "@/utils/indianStates";

interface TempleSummary {
    _id?: string;
    name?: string;
    slug?: string;
    location?: string;
}

const Chadhava = () => {
    const navigate = useNavigate();
    const [offerings, setOfferings] = useState<Offering[]>([]);
    const [temples, setTemples] = useState<TempleSummary[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedOffering, setSelectedOffering] = useState<Offering | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({
        name: "",
        gotra: "",
        phone: "",
        temple: "Kashi Vishwanath (Default)"
    });
    const [searchQuery, setSearchQuery] = useState("");
    const [selectedState, setSelectedState] = useState("all");

    useEffect(() => {
        const fetchOfferings = async () => {
            try {
                const [offeringsRes, templesRes] = await Promise.all([
                    fetch(getApiUrl("/api/chadhava")),
                    fetch(getApiUrl("/api/temples"))
                ]);
                if (offeringsRes.ok) {
                    const data = await offeringsRes.json();
                    setOfferings(extractDataArray(data));
                }
                if (templesRes.ok) {
                    const tData = await templesRes.json();
                    setTemples(extractDataArray(tData));
                }
            } catch (error) {
                console.error("Failed to fetch chadhava offerings:", error);
                setOfferings([]);
            } finally {
                setIsLoading(false);
            }
        };

        fetchOfferings();
    }, []);

    const safeOfferings = Array.isArray(offerings) ? offerings : [];

    // Extract unique canonical Indian states for filtering
    const states = Array.from(
        new Set(
            safeOfferings
                .map((o) => resolveLocationState(o, temples))
                .filter((state): state is string => Boolean(state))
        )
    ).sort();

    const query = searchQuery.toLowerCase();
    const filteredOfferings = safeOfferings.filter((offering) => {
        const matchesSearch =
            (offering.name || "").toLowerCase().includes(query) ||
            (offering.description || "").toLowerCase().includes(query) ||
            (offering.templeName || "").toLowerCase().includes(query) ||
            (offering.location || "").toLowerCase().includes(query);
        const offeringState = resolveLocationState(offering, temples);
        const matchesState =
            selectedState === "all" ||
            selectedState === "all_states" ||
            offeringState === selectedState;
        return matchesSearch && matchesState;
    });

    const handleBook = (offering: Offering) => {
        navigate(`/chadhava/${offering.slug || offering.id}`);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        const trimmedName = formData.name.trim();
        if (!trimmedName) {
            toast({
                title: "Validation Error",
                description: "Please enter your full name.",
                variant: "destructive"
            });
            return;
        }

        if (!isValidMobileNumber(formData.phone, true)) {
            toast({
                title: "Validation Error",
                description: "Please enter a valid 10-digit mobile number.",
                variant: "destructive"
            });
            return;
        }

        // Simulate booking
        setTimeout(() => {
            setIsModalOpen(false);
            toast({
                title: "Offering Confirmed! 🙏",
                description: `Your chadhava request for ${selectedOffering?.name} has been received.`,
            });
            setFormData({ name: "", gotra: "", phone: "", temple: "Kashi Vishwanath (Default)" });
        }, 1000);
    };

    return (
        <div className="min-h-screen flex flex-col bg-background">
            <SEO
                title="Temple Chadhava Online | Naman Darshan"
                keywords={["Chadhava", "Temple Offerings", "Online Pooja", "Hindu Rituals", "Vedic Chadhava", "Temple Donation"]}
                description="Offer sacred chadhava online through trusted temple rituals."
            />
            <Helmet>
                <link
                    rel="preload"
                    as="image"
                    href="https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/chadhawa-banner_ufgxt2.png"
                    {...({ fetchpriority: "high" } as Record<string, string>)}
                />
            </Helmet>
            <Header />
            <main className="flex-grow pt-40 md:pt-48 lg:pt-52 pb-16">

                {/* Page Hero */}
                <PageHero eyebrow="Sacred Offerings" className="mb-12">
                    <h1 className="font-display text-4xl md:text-5xl font-bold text-[#30231d] mb-4 text-center">
                        Vedic Temple <span className="text-gradient-sacred">Offerings</span>
                    </h1>
                    <p className="max-w-3xl mx-auto font-['Tangerine'] font-bold text-4xl md:text-6xl leading-tight text-[#e0763f]">
                        Offer sacred chadhava as per Vedic rituals at holy shrines across India from anywhere in the world.
                    </p>
                </PageHero>

                {/* Hero Feature Banner */}
                <div className="container mx-auto px-4 md:px-8 lg:px-16 mb-16">
                    <div className="bg-[#fff9f2] rounded-3xl p-8 md:p-12 border border-[#f3d9b8] shadow-md flex flex-col md:flex-row items-center gap-10">
                        {/* Left Content */}
                        <div className="flex-1 text-left space-y-6">
                            <SectionEyebrow>Devotional Seva</SectionEyebrow>
                            <h2 className="font-display text-2xl md:text-4xl text-[#30231d] font-bold leading-tight">
                                Offer Chadhava as per Vedic rituals at sacred Hindu Pilgrimages and Temples across India.
                            </h2>
                            <p className="text-[#30231d]/75 text-base md:text-lg leading-relaxed">
                                Connect with your faith through authentic rituals performed on your behalf by verified temple priests, with video proof and prasad delivered to your home.
                            </p>
                            <Button
                                size="lg"
                                className="bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white font-bold rounded-full px-8 py-6 text-sm tracking-wide uppercase shadow-lg shadow-orange-500/20 hover:shadow-xl transition-all transform hover:-translate-y-0.5"
                                onClick={() => {
                                    const element = document.getElementById('offerings-section');
                                    element?.scrollIntoView({ behavior: 'smooth' });
                                }}
                            >
                                Explore Offerings
                            </Button>
                        </div>

                        {/* Right Image */}
                        <div className="flex-1 w-full max-w-lg">
                            <div className="relative rounded-2xl overflow-hidden shadow-xl border-4 border-white">
                                <img
                                    src="https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/chadhawa-banner_ufgxt2.png"
                                    alt="Vedic Chadhava Offerings"
                                    loading="eager"
                                    decoding="async"
                                    width={600}
                                    height={400}
                                    {...({ fetchpriority: "high" } as Record<string, string>)}
                                    className="w-full h-auto object-cover transform transition-transform duration-700 hover:scale-105"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                {/* How It Works Section */}
                <div className="container mx-auto px-4 md:px-8 lg:px-16 py-8 mb-12">
                    <div className="bg-white rounded-3xl shadow-lg p-8 md:p-14 border border-stone-100">
                        <div className="flex flex-col md:flex-row items-center gap-12 md:gap-16">

                            {/* Left Steps */}
                            <div className="flex-1 space-y-10">
                                <div className="space-y-2">
                                    <SectionEyebrow>Simple 3 Steps</SectionEyebrow>
                                    <h2 className="font-display text-3xl md:text-4xl font-bold text-[#30231d]">
                                        How does NamanDarshan Chadhava Work?
                                    </h2>
                                </div>

                                <div className="space-y-8">
                                    {/* Step 1 */}
                                    <div className="flex items-start">
                                        <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-amber-600 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-md flex-shrink-0 mt-1">
                                            1
                                        </div>
                                        <div className="ml-6">
                                            <h3 className="font-bold text-xl text-gray-900">Choose the Event</h3>
                                            <p className="text-muted-foreground mt-2 leading-relaxed">
                                                Select your Chadhava seva at your favourite temple from the list below.
                                            </p>
                                        </div>
                                    </div>

                                    {/* Step 2 */}
                                    <div className="flex items-start">
                                        <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-amber-600 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-md flex-shrink-0 mt-1">
                                            2
                                        </div>
                                        <div className="ml-6">
                                            <h3 className="font-bold text-xl text-gray-900">Enter Your Name</h3>
                                            <p className="text-muted-foreground mt-2 leading-relaxed">
                                                After clicking "Book Seva", fill in your name and Gotra in the simple popup form.
                                            </p>
                                        </div>
                                    </div>

                                    {/* Step 3 */}
                                    <div className="flex items-start">
                                        <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-amber-600 rounded-xl flex items-center justify-center text-white font-bold text-lg shadow-md flex-shrink-0 mt-1">
                                            3
                                        </div>
                                        <div className="ml-6">
                                            <h3 className="font-bold text-xl text-gray-900">Receive Video</h3>
                                            <p className="text-muted-foreground mt-2 leading-relaxed">
                                                The video of the Chadhava completed in your name will be shared with you on WhatsApp.
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Right Image */}
                            <div className="flex-1 w-full">
                                <div className="relative rounded-2xl overflow-hidden shadow-lg border-2 border-stone-100">
                                    <img
                                        src="https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/Ayodhya_Ram_Mandir_Inauguration_fhfbun.jpg"
                                        alt="Temple Chadhava Ceremony"
                                        loading="lazy"
                                        decoding="async"
                                        width={600}
                                        height={400}
                                        className="w-full h-auto object-cover hover:scale-105 transition-transform duration-700"
                                    />
                                </div>
                            </div>

                        </div>
                    </div>
                </div>

                <section id="offerings-section" className="container mx-auto px-4 md:px-8 lg:px-16 py-12 scroll-mt-40">
                    <div className="text-center mb-12">
                        <SectionEyebrow className="mb-3">Temple Offerings</SectionEyebrow>
                        <h2 className="font-display text-3xl md:text-4xl font-bold text-[#30231d]">
                            Choose Your <span className="text-gradient-sacred">Offering</span>
                        </h2>
                    </div>

                    <FilterBar
                        onSearch={setSearchQuery}
                        onStateChange={setSelectedState}
                        states={states}
                        placeholder="Search offerings..."
                        selectedState={selectedState}
                        className="mb-10 max-w-4xl mx-auto"
                    />

                    {isLoading ? (
                        <div className="flex justify-center items-center py-20">
                            <Loader2 className="w-10 h-10 animate-spin text-orange-500" />
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                            {filteredOfferings.length > 0 ? (
                                filteredOfferings.map((offering, index) => (
                                    <div key={offering.slug || offering.id || index} className="animate-fade-up">
                                        <ChadhavaCard offering={offering} onBook={handleBook} />
                                    </div>
                                ))
                            ) : (
                                <div className="col-span-full text-center py-12 text-muted-foreground">
                                    No offerings found matching your criteria.
                                </div>
                            )}
                        </div>
                    )}
                </section>

                {/* Why Choose Us Section */}
                <div className="container mx-auto px-4 md:px-8 lg:px-16 pb-12">
                    <div className="bg-white rounded-[2rem] border-2 border-dashed border-orange-300 p-8 md:p-12 text-center relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-orange-200 via-orange-400 to-orange-200 opacity-30"></div>
                        <h2 className="font-display text-2xl md:text-4xl font-bold text-orange-500 mb-4">
                            Why Choose NamanDarshan Chadhava?
                        </h2>
                        <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-8 font-medium">
                            We ensure authentic Vedic rituals performed by experienced purohits at India's most sacred temples.
                        </p>

                        <div className="flex flex-wrap justify-center gap-6 md:gap-16">
                            <div className="flex items-center gap-3 bg-orange-50 px-4 py-2 rounded-full border border-orange-100">
                                <Video className="w-5 h-5 text-orange-500 fill-orange-100" />
                                <span className="font-bold text-gray-800 text-sm md:text-base">Video Proof</span>
                            </div>
                            <div className="flex items-center gap-3 bg-orange-50 px-4 py-2 rounded-full border border-orange-100">
                                <CheckCircle2 className="w-5 h-5 text-orange-500 fill-orange-100" />
                                <span className="font-bold text-gray-800 text-sm md:text-base">Trusted by Thousands</span>
                            </div>
                            <div className="flex items-center gap-3 bg-orange-50 px-4 py-2 rounded-full border border-orange-100">
                                <HandHeart className="w-5 h-5 text-orange-500 fill-orange-100" />
                                <span className="font-bold text-gray-800 text-sm md:text-base">Direct Blessings</span>
                            </div>
                        </div>

                    </div>
                </div>
            </main>

            {/* Booking Modal */}
            {isModalOpen && (
                <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                    <DialogContent className="sm:max-w-[425px]">
                    <DialogHeader>
                        <DialogTitle>Complete Your Offering</DialogTitle>
                        <DialogDescription>
                            Enter your details for the Sankalp of {selectedOffering?.name}.
                        </DialogDescription>
                    </DialogHeader>

                    <form onSubmit={handleSubmit} className="space-y-4 mt-4">
                        <div className="space-y-2">
                            <Label htmlFor="name">Devotee Name</Label>
                            <Input
                                id="name"
                                required
                                value={formData.name}
                                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                placeholder="Enter your full name"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="gotra">Gotra (Optional)</Label>
                            <Input
                                id="gotra"
                                value={formData.gotra}
                                onChange={(e) => setFormData({ ...formData, gotra: e.target.value })}
                                placeholder="For Sankalp"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="temple">Select Temple</Label>
                            <select
                                id="temple"
                                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                value={formData.temple}
                                onChange={(e) => setFormData({ ...formData, temple: e.target.value })}
                            >
                                <option value="Kashi Vishwanath">Kashi Vishwanath</option>
                                <option value="Kedarnath">Kedarnath</option>
                                <option value="Tirupati Balaji">Tirupati Balaji</option>
                                <option value="Vaishno Devi">Vaishno Devi</option>
                            </select>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="phone">Phone Number</Label>
                            <Input
                                id="phone"
                                required
                                type="tel"
                                inputMode="numeric"
                                maxLength={10}
                                value={formData.phone}
                                onChange={(e) => setFormData({ ...formData, phone: sanitizeMobileNumber(e.target.value) })}
                                placeholder="10-digit mobile number"
                            />
                        </div>

                        <div className="pt-4">
                            <Button type="submit" className="w-full bg-orange-600 hover:bg-orange-700">
                                Confirm Offering
                            </Button>
                        </div>
                    </form>
                </DialogContent>
            </Dialog>
            )}

            <Footer />
        </div>
    );
};

export default Chadhava;
