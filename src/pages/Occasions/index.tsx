import React, { useState, useEffect, lazy, Suspense } from "react";
import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SEO from "@/components/SEO";
import { Badge } from "@/components/ui/badge";
import { Sparkles, ArrowRight, Package, RefreshCw, Home, ChevronRight } from "lucide-react";
import { getApiUrl, readJsonResponse } from "@/utils/api";

const ShareGuide = lazy(() =>
  import("@/components/common/ShareGuide").then((m) => ({ default: m.ShareGuide }))
);

interface OccasionItem {
  _id?: string;
  title: string;
  slug: string;
  description: string;
  icon?: string;
  image?: string;
  isFeatured?: boolean;
  hasBanner?: boolean;
  status?: string;
  targetLink?: string;
  order?: number;
}

// Built-in initial fallback matching the exact 8 occasions in reference design
const FALLBACK_OCCASIONS: OccasionItem[] = [
  {
    title: "Diwali",
    slug: "diwali",
    description: "Celebrate the Festival of Lights with sacred Lakshmi-Ganesh puja samagri, brass diyas, and authentic puja kits.",
    icon: "🪔",
    image: "/occasions/diwali.webp",
    isFeatured: true,
    hasBanner: true,
    targetLink: "/product?occasion=diwali",
  },
  {
    title: "Navratri",
    slug: "navratri",
    description: "Honor Maa Durga across the nine divine days with authentic Navratri puja kits, chunri, akhand jyot, and havan samagri.",
    icon: "🔱",
    image: "/occasions/navratri img.webp",
    isFeatured: true,
    targetLink: "/product?occasion=navratri",
  },
  {
    title: "Ganesh Chaturthi",
    slug: "ganesh-chaturthi",
    description: "Welcome Lord Ganesha into your home with sacred brass Ganesha idols, puja thalis, modak bhog sets, and durva samagri.",
    icon: "🐘",
    image: "/occasions/Ganesh Chaturthi.webp",
    isFeatured: true,
    targetLink: "/product?occasion=ganesh-chaturthi",
  },
  {
    title: "Janmashtami",
    slug: "janmashtami",
    description: "Celebrate the divine appearance of Bhagavan Shri Krishna with brass Laddu Gopal idols, jhula sets, and makhan handi decor.",
    icon: "🦚",
    image: "/occasions/Janmashtami.webp",
    isFeatured: true,
    targetLink: "/product?occasion=janmashtami",
  },
  {
    title: "Gita Jayanti",
    slug: "gita-jayanti",
    description: "Commemorate the advent of Srimad Bhagavad Gita on Mokshada Ekadashi with sacred scripture stands, japa malas, and study sets.",
    icon: "📖",
    image: "/occasions/Gita Jayanti.webp",
    isFeatured: false,
    targetLink: "/product?occasion=gita-jayanti",
  },
  {
    title: "Guru Purnima",
    slug: "guru-purnima",
    description: "Venerate the sacred lineage of Gurus with pure wooden charan padukas, japa bags, yellow vastra, and offering thalis.",
    icon: "🙏",
    image: "/occasions/Guru Purnima.webp",
    isFeatured: false,
    targetLink: "/product?occasion=guru-purnima",
  },
  {
    title: "Griha Pravesh",
    slug: "griha-pravesh",
    description: "Begin your new home journey with sacred Vedic housewarming puja thalis, Vastu shanti yantras, and mangal kalash sets.",
    icon: "🏡",
    image: "/occasions/Griha Pravesh.webp",
    isFeatured: false,
    targetLink: "/product?occasion=griha-pravesh",
  },
  {
    title: "Vivah",
    slug: "vivah",
    description: "Sacred Hindu wedding sanskara and auspicious devotional gift sets for bride, groom, and divine blessings.",
    icon: "💍",
    image: "/occasions/Vivah.webp",
    isFeatured: false,
    targetLink: "/product?occasion=vivah",
  },
];

const OccasionsPage: React.FC = () => {
  const [occasions, setOccasions] = useState<OccasionItem[]>(FALLBACK_OCCASIONS);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchOccasions = async () => {
      try {
        const res = await fetch(getApiUrl("/api/occasions?status=Published"));
        const json = await res.json();
        if (json.success && Array.isArray(json.data) && json.data.length > 0) {
          setOccasions(json.data);
        } else if (Array.isArray(json) && json.length > 0) {
          setOccasions(json);
        }
      } catch (err) {
        console.warn("Using fallback occasions data:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchOccasions();
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#FDFBF7]">
      <SEO
        title="Occasions & Festivals — Devotional Samagri & Puja Kits | Naman Darshan"
        description="Celebrate Indian festivals and sacred rituals with authentic temple-sourced puja kits, divine idols, and devotional essentials curated for each occasion."
        canonical="https://namandarshan.com/occasions"
        keywords={["occasions", "festivals", "diwali puja kit", "navratri samagri", "ganesh chaturthi", "janmashtami", "griha pravesh"]}
      />
      <Helmet>
        <link
          rel="preload"
          as="image"
          href="/occasions/diwali.webp"
          {...({ fetchpriority: "high" } as Record<string, string>)}
        />
      </Helmet>

      <Header />

      <main className="flex-grow pt-40 md:pt-48 lg:pt-52 pb-16">
        <div className="container mx-auto px-4 max-w-7xl space-y-8">
          {/* Breadcr umb & Share */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex items-center gap-2 text-sm text-stone-500 flex-wrap">
              <Link to="/" className="hover:text-orange-600 transition-colors">
                Home
              </Link>
              <ChevronRight className="w-4 h-4 text-stone-400 shrink-0" />
              <span className="text-stone-900 font-medium">
                Occasions
              </span>
            </div>
            <Suspense fallback={null}>
              <ShareGuide
                pageTitle="Occasions & Sacred Festivals | Naman Darshan"
                description="Celebrate Indian festivals and sacred rituals with authentic temple-sourced puja kits, divine idols, and devotional essentials."
              />
            </Suspense>
          </div>

          {/* Hero Banner (Orange gradient from reference) */}
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#FF5722] via-[#F97316] to-[#EA580C] text-white p-8 md:p-12 shadow-lg">
            {/* Soft decorative glow */}
            <div className="absolute top-0 right-0 w-96 h-96 bg-white/10 rounded-full blur-3xl pointer-events-none -translate-y-1/2 translate-x-1/3" />

            <div className="relative z-10 max-w-3xl space-y-4">
              {/* Badge Tag */}
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/20 backdrop-blur-md text-white text-[11px] md:text-xs font-bold tracking-wider uppercase">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Festivals & Sacred Celebrations</span>
              </div>

              {/* Title */}
              <h1 className="text-3xl md:text-5xl font-display font-extrabold tracking-tight text-white">
                Occasions & Festivals
              </h1>

              {/* Subtitle */}
              <p className="text-white/90 text-sm md:text-base leading-relaxed max-w-2xl font-normal">
                Celebrate every sacred moment with authentic, temple-sourced puja kits, divine idols, sacred samagri, and devotional essentials curated specifically for each festival and spiritual milestone.
              </p>
            </div>
          </div>

          {/* Section Heading & Count Badge */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
            <div>
              <h2 className="text-2xl md:text-3xl font-display font-bold text-stone-900">
                Explore by Festival & Ritual
              </h2>
              <p className="text-xs md:text-sm text-stone-500 mt-0.5">
                Handpicked devotional samagri and essentials aligned with Vedic traditions.
              </p>
            </div>

            {/* Dynamic Count Pill */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-orange-300 bg-orange-50 text-orange-800 text-xs font-bold self-start sm:self-auto shrink-0 shadow-xs">
              <Package className="w-3.5 h-3.5 text-primary" />
              <span>{occasions.length} Occasions</span>
            </div>
          </div>

          {/* 4-Column Occasions Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {occasions.map((item, index) => (
              <div
                key={item._id || item.slug}
                className="group bg-white rounded-2xl border border-stone-200/90 shadow-sm hover:shadow-xl hover:border-orange-300 transition-all duration-300 flex flex-col justify-between overflow-hidden"
              >
                <div>
                  {/* Top Image or Icon Visual Box */}
                  <div className="relative h-44 w-full bg-[#FFF9F2] flex items-center justify-center overflow-hidden border-b border-stone-100">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.title}
                        loading={index < 4 ? "eager" : "lazy"}
                        decoding="async"
                        width={320}
                        height={176}
                        {...(index === 0 ? { fetchpriority: "high" } : {})}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="text-6xl group-hover:scale-110 transition-transform duration-300 drop-shadow-sm select-none">
                        {item.icon || "🪔"}
                      </div>
                    )}

                    {/* FEATURED Gold Badge */}
                    {item.isFeatured && (
                      <div className="absolute top-3 right-3">
                        <Badge className="bg-[#F59E0B] hover:bg-[#D97706] text-white text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 shadow-md">
                          Featured
                        </Badge>
                      </div>
                    )}
                  </div>

                  {/* Card Body */}
                  <div className="p-5 space-y-2">
                    <h3 className="text-lg font-display font-bold text-stone-900 group-hover:text-primary transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-xs text-stone-600 line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </div>

                {/* Card Footer: Explore Collection -> */}
                <div className="p-5 pt-0">
                  <Link
                    to={`/occasions/${item.slug}`}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:text-orange-700 transition-colors group/link"
                  >
                    <span>Explore Collection</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover/link:translate-x-1" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default OccasionsPage;
