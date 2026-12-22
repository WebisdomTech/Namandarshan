import { lazy, Suspense } from "react";
import Header from "@/components/layout/Header";
import SEO from "@/components/SEO";
import Footer from "@/components/layout/Footer";
import HeroSection from "./components/HeroSection";
import RevealOnScroll from "@/components/ui/RevealOnScroll";
import AiYatraBanner from "./components/AiYatraBanner";
import AajKiTithiWidget from "./components/AajKiTithiWidget";
import MissionSection from "./components/MissionSection";
import PremiumTemples from "./components/PremiumTemples";
import TrendingProducts from "./components/TrendingProducts";

const PopularYatras = lazy(() => import("./components/PopularYatras"));
const DailyAartiSection = lazy(() => import("./components/DailyAartiSection"));
const LiveDarshan = lazy(() => import("./components/LiveDarshan"));
const PujaServices = lazy(() => import("./components/PujaServices"));
const WhyChooseUs = lazy(() => import("./components/WhyChooseUs"));
const Testimonials = lazy(() => import("./components/Testimonials"));
const CTASection = lazy(() => import("./components/CTASection"));
const SpiritualReads = lazy(() => import("./components/SpiritualReads"));
const FAQSection = lazy(() => import("./components/FAQSection"));
const AiKundaliSection = lazy(() => import("./components/AiKundaliSection"));
const AccommodationSection = lazy(() => import("./components/AccommodationSection"));

// The homepage graph comes from the shared RoutePageSchema in App, like every
// other route. It declares no SearchAction: the site has no /search?q= page.

const Index = () => {
  return (
    <div className="min-h-screen">

      <SEO
        title="Temple Darshan Assistance & Online Puja | Naman Darshan"
        description="Book VIP temple darshan, online puja booking, prasad delivery and priority entry passes for major temples in India."
        canonical="https://namandarshan.com"
        keywords={[
          "darshan",
          "Guided Darshan Assistance",
          "Pandit Ji guidance",
          "temple booking",
          "online puja",
          "Guided Darshan",
          "temple entry pass"
        ]}
      />

      <Header />

      <main style={{ paddingTop: "var(--header-height, 174px)" }}>
        {/* User Requested Sequence:
           Panchang Widget -> Hero -> Bridging Gap (Mission) -> AI Yatra Banner -> Premium Darshan ->
           AI Kundli + Game -> Popular Packages (Yatras) -> Live Darshan -> Puja Services -> Rest 
        */}
        <AajKiTithiWidget />

        <HeroSection />

        <MissionSection />

        <AiYatraBanner />

        <PremiumTemples />

        <TrendingProducts />

        <Suspense fallback={<div className="min-h-[400px]" />}>
          <RevealOnScroll>
            <AiKundaliSection />
          </RevealOnScroll>
        </Suspense>

        <Suspense fallback={<div className="min-h-[400px]" />}>
          <RevealOnScroll>
            <PopularYatras />
          </RevealOnScroll>
        </Suspense>

        <Suspense fallback={<div className="min-h-[400px]" />}>
          <RevealOnScroll>
            <AccommodationSection />
          </RevealOnScroll>
        </Suspense>

        <Suspense fallback={<div className="min-h-[400px]" />}>
          <RevealOnScroll>
            <LiveDarshan />
          </RevealOnScroll>
        </Suspense>

        <Suspense fallback={<div className="min-h-[400px]" />}>
          <RevealOnScroll>
            <PujaServices />
          </RevealOnScroll>
        </Suspense>

        <Suspense fallback={<div className="min-h-[400px]" />}>
          <RevealOnScroll>
            <WhyChooseUs />
          </RevealOnScroll>
        </Suspense>

        <Suspense fallback={<div className="min-h-[400px]" />}>
          <RevealOnScroll>
            <Testimonials />
          </RevealOnScroll>
        </Suspense>

        <Suspense fallback={<div className="min-h-[400px]" />}>
          <RevealOnScroll>
            <SpiritualReads />
          </RevealOnScroll>
        </Suspense>

        <Suspense fallback={<div className="min-h-[200px]" />}>
          <RevealOnScroll>
            <CTASection />
          </RevealOnScroll>
        </Suspense>

        <Suspense fallback={<div className="min-h-[200px]" />}>
          <RevealOnScroll>
            <FAQSection />
          </RevealOnScroll>
        </Suspense>
      </main>

      <Footer />
    </div>
  );
};

export default Index;