import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import faqBg from "@/assets/home-decor/faq-bg.webp";

const FAQSection = () => {
    const faqs = [
        {
            question: "What is Guided Darshan Assistance?",
            answer: "Guided Darshan Assistance is our personalized service where a knowledgeable Pandit Ji will accompany you, guide you through the temple, and share insights about the temple's history and significance, ensuring a peaceful and spiritually enriching experience."
        },
        {
            question: "Why should I choose Namandarshan for my temple visit?",
            answer: "We understand the deep spiritual bond between you and the deity. Our service provides dedicated accompaniment and guidance from local Pandit Jis, allowing you to prioritize tranquility and focus solely on the joy of your divine encounter."
        },
        {
            question: "Is Namandarshan just a booking platform?",
            answer: "No, we are more than that. We act as your \"Reliable Friend\" and trusted partner throughout your pilgrimage. From planning to darshan, we are committed to ensuring your visit is memorable, comfortable, and deeply spiritual."
        },
        {
            question: "Is the Guided Darshan Assistance service suitable for senior citizens?",
            answer: "Absolutely. Our \"Easy Temple Visits\" philosophy is perfect for the elderly. We ensure special care and supportive accompaniment from a Pandit Ji so that age or health never becomes a barrier to receiving blessings."
        },
        {
            question: "How do I request Guided Darshan Assistance?",
            answer: "Requesting assistance is simple. Just select your desired temple on our homepage, choose your preferred date, and select the \"Guided Darshan Assistance\" option. We handle the coordination and send you a confirmed schedule."
        },
        {
            question: "Can I get Prasadam if I am unable to visit the temple personally?",
            answer: "Yes! Through our \"Prasadam at Doorstep\" service, we deliver authentic, sanctified offerings from India’s most revered temples directly to your home, keeping you connected to the divine from anywhere."
        },
        {
            question: "Which temples are covered under Guided Darshan Assistance?",
            answer: "We cover major temples across India. Please check our \"Temple Trails\" section for the most up-to-date list of shrines where our Guided Darshan Assistance is available."
        }
    ];

    return (
        <section className="relative overflow-hidden py-20 bg-[#fbf3ea]">
            {/* Misty river ghat artwork */}
            <img
                src={faqBg}
                alt=""
                aria-hidden="true"
                loading="lazy"
                decoding="async"
                className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover"
            />
            <div className="container relative mx-auto px-4 max-w-4xl">
                <div className="text-center mb-16">
                    <h2 className="text-base font-bold text-orange-500 uppercase tracking-widest mb-2 md:mb-3">Common Questions</h2>
                    <h3 className="text-4xl leading-[2.75rem] md:text-5xl md:leading-none font-display font-bold text-[#1f2a44]">Frequently Asked <span className="text-[#c2410c]">Questions</span></h3>
                    {/* Mobile-only divider bar from the mobile Figma frame */}
                    <div className="md:hidden w-24 h-1.5 bg-orange-500 mx-auto mt-5 rounded-full" />
                </div>

                <div className="bg-white rounded-3xl shadow-xl shadow-slate-200/60 p-6 border border-slate-100 md:bg-transparent md:rounded-none md:shadow-none md:p-0 md:px-10 md:border-0">
                    <Accordion type="single" collapsible className="w-full">
                        {faqs.map((faq, index) => (
                            <AccordionItem key={index} value={`item-${index}`} className="border-b border-[#30231d]/10 last:border-0">
                                <AccordionTrigger className="text-left font-display text-lg leading-[26px] md:leading-7 font-semibold text-[#30231d] hover:text-orange-500 hover:no-underline py-[26px] md:py-4 [&>svg]:text-orange-500">
                                    <span>{faq.question}</span>
                                </AccordionTrigger>
                                <AccordionContent forceMount={true} className="text-[#30231d]/75 text-base leading-relaxed pb-5">
                                    {faq.answer}
                                </AccordionContent>
                            </AccordionItem>
                        ))}
                    </Accordion>
                </div>
            </div>
        </section>
    );
};

export default FAQSection;
