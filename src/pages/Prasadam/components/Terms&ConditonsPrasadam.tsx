import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { INTERMEDIARY_TERMS_HEADING, INTERMEDIARY_TERMS_PARAGRAPHS } from "@/utils/intermediaryTerms";

const PrasadamDisclaimer = () => {
    return (
        <div className="min-h-screen flex flex-col bg-stone-50">
            <Header />
            <main className="flex-grow pt-32 lg:pt-60 pb-16">
                <div className="container mx-auto px-4 max-w-4xl">
                    <div className="text-center mb-12">
                        <h1 className="font-display text-4xl font-bold text-primary mb-4">Terms and Conditions</h1>
                        <p className="text-xl text-stone-600">Please read our terms and conditions carefully.</p>
                        <div className="h-1 w-24 bg-orange-500 mx-auto rounded-full" />
                    </div>

                    <div className="bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-stone-100 prose prose-lg max-w-none text-stone-700">

                        <h3 className="text-orange-900 p-4">1. Independent Service & No Official Affiliation</h3>
                        <p>
                            Namandarshan operates as an independent, private platform dedicated to providing information and assisting devotees in their spiritual journey. We are not affiliated with, endorsed by, or in any official association with any temple trust, board, or administrative body.
                        </p>

                        <h3 className="text-orange-900 p-4">2. Facilitation of Service, Not Direct Sale</h3>
                        <p>
                            Our platform acts solely as a facilitator to help you obtain sacred Prasadam. Namandarshan does not manufacture, package, or directly sell the Prasadam. The fees collected on our platform strictly cover the costs of procurement, handling, and delivery logistics performed on your behalf.
                        </p>

                        <h3 className="text-orange-900 p-4">3. Sourcing and Origin of Prasadam</h3>
                        <p>
                            We help in procuring the Prasadam either directly from the official temple counters or from vendors who approach us. While we strive for authenticity, Namandarshan does not guarantee that the Prasadam delivered is sourced exclusively from the inner temple administration.
                        </p>

                        <h3 className="text-orange-900 p-4">4. Perishability and Quality</h3>
                        <p>
                            Prasadam consists of consumable and often perishable items. While we take the utmost care in packaging and expediting delivery, Namandarshan cannot guarantee the shelf-life, exact physical condition upon arrival, or taste of the items. Consumption is at the devotee's own discretion, and we are not liable for any health issues or allergic reactions that may occur.
                        </p>

                        <h3 className="text-orange-900 p-4">5. Delivery Timelines</h3>
                        <p>
                            Delivery schedules are estimates based on standard courier logistics, temple timings, and external factors. Namandarshan is not responsible for delays caused by weather, logistical disruptions, or sudden closures at the temple premises.
                        </p>

                        <h3 className="text-orange-900 p-4">6. {INTERMEDIARY_TERMS_HEADING}</h3>
                        {INTERMEDIARY_TERMS_PARAGRAPHS.map((text) => (
                            <p key={text}>{text}</p>
                        ))}

                    </div>
                </div>
            </main>
            <Footer />
        </div>
    );
};

export default PrasadamDisclaimer;