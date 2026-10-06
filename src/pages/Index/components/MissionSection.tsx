import { Button } from "@/components/ui/button";
import { useEffect, useRef } from "react";
import missionBg from "@/assets/home-decor/mission-bg.webp";
import lotusOutline from "@/assets/home-decor/lotus-outline.webp";
import clayDiya from "@/assets/home-decor/clay-diya.webp";

const MissionSection = () => {
    const videoRef = useRef<HTMLVideoElement>(null);

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (videoRef.current) {
                    if (entry.isIntersecting) {
                        videoRef.current.play().catch((e) => console.log("Autoplay prevented:", e));
                    } else {
                        videoRef.current.pause();
                    }
                }
            },
            { threshold: 0.3 }
        );

        if (videoRef.current) {
            observer.observe(videoRef.current);
        }

        return () => {
            observer.disconnect();
        };
    }, []);

    return (
        <section className="relative overflow-hidden py-16 md:py-24 bg-[rgba(250,244,235,0.3)]">
            {/* Decorative mandala / diya backdrop */}
            <img
                src={missionBg}
                alt=""
                aria-hidden="true"
                loading="lazy"
                decoding="async"
                className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-90"
            />
            <div className="container relative mx-auto px-4">
                {/* Section Heading */}
                <div className="text-center mb-12">
                    <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-primary mb-4 section-title-center">
                        Bridging the Gap Between You and the Divine
                    </h2>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
                    {/* Video Column */}
                    <div className="relative rounded-2xl overflow-hidden shadow-2xl border-4 border-white/50">
                        {/* preload="none" is load-bearing: this clip is ~9.7 MB and sits
                            below the fold. Without it the browser pulls the whole file on
                            every homepage visit, which alone is ~79% of the page weight.
                            The observer below starts the download only once it scrolls in. */}
                        <video
                            ref={videoRef}
                            className="w-full h-full object-cover aspect-video"
                            muted
                            loop
                            playsInline
                            preload="none"
                            poster="/assets/hd-poster.webp"
                        >
                            <source src="/assets/hd.webm" type="video/webm" />
                            <source src="/assets/hd.mp4" type="video/mp4" />
                            Your browser does not support the video tag.
                        </video>
                    </div>

                    {/* Content Column */}
                    <div className="space-y-6">
                        <p className="text-lg text-foreground/80 leading-relaxed text-left">
                            At Namandarshan, we bridge the gap between devotion and destination. We are dedicated to simplifying India’s spiritual journeys by offering Guided Darshan Assistance, authentic Prasadam delivery, and detailed temple insights. We handle the logistics so you can focus entirely on your faith. Whether it is overcoming the barriers of distance or ensuring comfort for the elderly, we make sure the divine is always within your reach. Join our growing family of devotees and experience a pilgrimage that is as peaceful as the destination itself.
                        </p>

                        <div className="pt-4">
                            <a
                                href="https://chat.whatsapp.com/D0jvm94aVqU9rnj0EgVSVI"
                                target="_blank"
                                rel="noopener noreferrer"
                            >
                                <Button size="lg" className="relative h-12 bg-[#ea580c] hover:bg-[#c2410c] text-white text-lg font-medium pl-9 pr-14 rounded-full shadow-md btn-glow">
                                    <img src={lotusOutline} alt="" aria-hidden="true" width={22} height={24} className="pointer-events-none absolute left-2 top-1/2 -translate-y-1/2 w-[22px] h-6 object-cover" />
                                    Join Naman Parivar
                                    <img src={clayDiya} alt="" aria-hidden="true" width={40} height={40} className="pointer-events-none absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 object-contain -scale-x-100" />
                                </Button>
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default MissionSection;
