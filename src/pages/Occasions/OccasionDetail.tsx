import React, { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SEO from "@/components/SEO";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Sparkles, 
  Heart, 
  Star, 
  Package, 
  HelpCircle, 
  BookOpen, 
  CheckCircle2, 
  ArrowRight, 
  ChevronRight, 
  ChevronLeft,
  Flame, 
  Gift, 
  Eye, 
  Home,
  Landmark,
  Compass,
  MapPin,
  ShoppingBag
} from "lucide-react";
import { getApiUrl } from "@/utils/api";
import { useToast } from "@/components/ui/use-toast";
import { ShareGuide } from "@/components/common/ShareGuide";
import { useCart } from "@/context/CartContext";

interface FAQItem {
  question: string;
  answer: string;
}

interface OccasionData {
  _id?: string;
  title: string;
  slug: string;
  description: string;
  icon?: string;
  image?: string;
  isFeatured?: boolean;
  hasBanner?: boolean;
  status?: string;
  heroHeadline?: string;
  heroSubtitle?: string;
  heroCtaText?: string;
  aboutContext?: string;
  significanceVirtues?: string;
  faqs?: FAQItem[];
  metaTitle?: string;
  metaDescription?: string;
  focusKeyword?: string;
  canonicalUrl?: string;
  ogTitle?: string;
  robotsDirective?: string;
}

export interface OccasionProduct {
  id: string;
  title: string;
  slug: string;
  price?: number;
  originalPrice?: number;
  discount?: string;
  rating?: number;
  reviewsCount?: number;
  image: string;
  category?: string;
  occasion?: string;
  type?: string;
  link?: string;
  location?: string;
  badge?: string;
  description?: string;
  details?: string;
  serviceTag?: string;
}

const OccasionDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { addToCart } = useCart();

  const [occasion, setOccasion] = useState<OccasionData | null>(null);
  const [prasadams, setPrasadams] = useState<OccasionProduct[]>([]);
  const [chadhavas, setChadhavas] = useState<OccasionProduct[]>([]);
  const [pujas, setPujas] = useState<OccasionProduct[]>([]);
  const [temples, setTemples] = useState<OccasionProduct[]>([]);
  const [darshans, setDarshans] = useState<OccasionProduct[]>([]);
  const [yatras, setYatras] = useState<OccasionProduct[]>([]);
  const [stays, setStays] = useState<OccasionProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [wishlist, setWishlist] = useState<Record<string, boolean>>({});

  // Active Category Filter: "all" by default, or specific category
  const [activeCategory, setActiveCategory] = useState<string>("all");

  useEffect(() => {
    if (!slug) return;

    const fetchOccasionData = async () => {
      setIsLoading(true);
      try {
        const res = await fetch(getApiUrl(`/api/occasions/${slug}`));
        const json = await res.json();
        if (json.success && json.data) {
          setOccasion(json.data);
        } else {
          const title = slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
          setOccasion({
            title,
            slug,
            description: `Celebrate sacred ${title} with authentic temple-sourced puja samagri, brass essentials, and divine gifts.`,
            heroHeadline: `${title} Puja Essentials & Sacred Festival Collection`,
            heroSubtitle: `Celebrate ${title} with authentic puja essentials, brass diyas, and authentic puja samagri.`,
            image: "https://images.unsplash.com/photo-1514222709107-a180c68d72b4?auto=format&fit=crop&w=1400&q=80",
          });
        }
      } catch (err) {
        console.warn("Occasion fetch error:", err);
        const title = slug.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase());
        setOccasion({
          title,
          slug,
          description: `Celebrate sacred ${title} with authentic temple-sourced puja samagri, brass essentials, and divine gifts.`,
          heroHeadline: `${title} Puja Essentials & Sacred Festival Collection`,
          heroSubtitle: `Celebrate ${title} with authentic puja essentials, brass diyas, and authentic puja samagri.`,
          image: "https://images.unsplash.com/photo-1514222709107-a180c68d72b4?auto=format&fit=crop&w=1400&q=80",
        });
      } finally {
        setIsLoading(false);
      }

      // Fetch offerings strictly tagged with this occasion from the database
      try {
        const offeringRes = await fetch(getApiUrl(`/api/occasions/${slug}/offerings`));
        const offeringJson = await offeringRes.json();
        
        if (offeringJson.success && offeringJson.data) {
          const d = offeringJson.data;
          
          if (Array.isArray(d.pujas)) {
            setPujas(d.pujas.map((p: any) => ({
              id: String(p._id || p.id),
              title: p.title || p.name,
              slug: p.slug,
              rating: 4.9,
              reviewsCount: (p.reviews && p.reviews.length) || 12,
              image: p.image || "https://images.unsplash.com/photo-1601056758416-24e0f111005f?auto=format&fit=crop&w=600&q=80",
              category: "Puja Seva",
              type: "puja",
              link: `/puja/${p.slug}`,
              location: p.templeName || p.location || "Sacred Shrine",
              badge: "Vedic Ritual",
              description: p.description || p.about || "Authentic Vedic puja conducted with consecrated samagri by certified pandits.",
              details: p.duration ? `${p.duration} • Certified Vedic Pandits` : "Vedic Pandits • Authentic Rituals",
              serviceTag: p.isOnline ? "Online & In-Person Seva" : "Temple Sanctified Puja"
            })));
          } else {
            setPujas([]);
          }
          
          if (Array.isArray(d.prasadams)) {
            setPrasadams(d.prasadams.map((pr: any) => ({
              id: String(pr._id || pr.id),
              title: pr.title || pr.name,
              slug: pr.slug,
              rating: 4.8,
              reviewsCount: (pr.reviews && pr.reviews.length) || 8,
              image: pr.image || "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=600&q=80",
              category: "Prasadam",
              type: "prasadam",
              link: `/prasadam/${pr.slug}`,
              location: pr.templeName || pr.location || "Temple Blessed",
              badge: "Authentic Prasad",
              description: pr.description || "Sacred temple bhog offered directly to deities, hygienically packaged and home delivered.",
              details: (pr.inclusions && pr.inclusions.length)
                ? `Includes: ${pr.inclusions.map((i: any) => i.item || i).slice(0, 2).join(", ")}`
                : "Pure Temple Bhog • Sacred Raksha Sutra",
              serviceTag: "Sanctified & Pure Delivery"
            })));
          } else {
            setPrasadams([]);
          }

          if (Array.isArray(d.chadhavas)) {
            setChadhavas(d.chadhavas.map((ch: any) => ({
              id: String(ch._id || ch.id),
              title: ch.name || ch.title,
              slug: ch.slug,
              rating: 4.9,
              reviewsCount: (ch.reviews && ch.reviews.length) || 6,
              image: ch.image || "https://images.unsplash.com/photo-1567157577867-05ccb1388e66?auto=format&fit=crop&w=600&q=80",
              category: "Chadhava Seva",
              type: "chadhava",
              link: `/chadhava/${ch.slug}`,
              location: ch.templeName || "Sacred Shrine",
              badge: "Sacred Offering",
              description: ch.description || ch.longDescription || "Divine chadhava offered directly at the sanctum sanctorum in your name.",
              details: (ch.features && ch.features.length)
                ? ch.features.slice(0, 2).join(" • ")
                : "Sankalp in Your Name • Video Recording Included",
              serviceTag: "Personalized Sankalp Included"
            })));
          } else {
            setChadhavas([]);
          }

          if (Array.isArray(d.darshans)) {
            setDarshans(d.darshans.map((dr: any) => ({
              id: String(dr._id || dr.id),
              title: dr.name || dr.title,
              slug: dr.slug,
              rating: 4.9,
              reviewsCount: (dr.reviews && dr.reviews.length) || 15,
              image: dr.image || "https://images.unsplash.com/photo-1514222709107-a180c68d72b4?auto=format&fit=crop&w=600&q=80",
              category: "VIP Darshan",
              type: "darshan",
              link: `/darshan/${dr.slug}`,
              location: dr.templeName || dr.location || "Sacred Shrine",
              badge: "VIP Assistance",
              description: dr.description || "Assisted VIP temple entry with certified temple guides for a peaceful spiritual experience.",
              details: dr.timing ? `Timings: ${dr.timing} • Pandit Assistance` : "Priority Line Entry • Dedicated Temple Guide",
              serviceTag: "Assisted Temple Darshan"
            })));
          } else {
            setDarshans([]);
          }

          if (Array.isArray(d.temples)) {
            setTemples(d.temples.map((t: any) => ({
              id: String(t._id || t.id),
              title: t.name || t.title,
              slug: t.slug,
              rating: 4.9,
              reviewsCount: (t.reviews && t.reviews.length) || 28,
              image: t.image || "https://images.unsplash.com/photo-1567157577867-05ccb1388e66?auto=format&fit=crop&w=600&q=80",
              category: t.location || "Pilgrimage Shrine",
              type: "temple",
              link: `/temples/${t.slug || t.id}`,
              location: t.location,
              badge: "Holy Shrine",
              description: t.description || t.history || "Revered ancient temple of profound spiritual power, architecture, and Vedic heritage.",
              details: t.deity ? `Primary Deity: ${t.deity}` : (t.location ? `Located in ${t.location}` : "Historic Vedic Pilgrimage"),
              serviceTag: "Historic Vedic Shrine"
            })));
          } else {
            setTemples([]);
          }

          if (Array.isArray(d.kanwarStays)) {
            setYatras(d.kanwarStays.map((y: any) => ({
              id: String(y._id || y.id),
              title: y.name || y.title,
              slug: y.slug,
              rating: 4.8,
              reviewsCount: (y.reviews && y.reviews.length) || 10,
              image: (y.images && y.images[0]) || y.image || "https://images.unsplash.com/photo-1544735716-392fe2489ffa?q=80&w=2070&auto=format&fit=crop",
              category: y.location || "Yatra Route",
              type: "yatra",
              link: y.slug?.startsWith("/") ? y.slug : `/kanwar-yatra/${y.slug}`,
              location: y.location,
              badge: "Pilgrimage Yatra",
              description: y.description || "Organized devotional yatra package with verified amenities, safety, and sacred route guidance.",
              details: y.duration ? `Duration: ${y.duration} • Verified Route` : "Guided Route • Devotee Care & Assistance",
              serviceTag: "Guided Spiritual Yatra"
            })));
          } else {
            setYatras([]);
          }

          if (Array.isArray(d.accommodations)) {
            setStays(d.accommodations.map((st: any) => ({
              id: String(st._id || st.id),
              title: st.name || st.title,
              slug: st.slug,
              rating: 4.7,
              reviewsCount: (st.reviews && st.reviews.length) || 10,
              image: (st.images && st.images[0]) || st.image || "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=600&q=80",
              category: st.type || "Accommodation",
              type: "stay",
              link: `/accommodation/${st.slug}`,
              location: st.location || "Pilgrimage Stay",
              badge: "Verified Stay",
              description: st.description || "Peaceful, verified devotee accommodation located close to holy temple premises.",
              details: st.type ? `${st.type} • Close to Sanctum` : "Verified Cleanliness • Near Temple Shrines",
              serviceTag: "Verified Devotee Stay"
            })));
          } else {
            setStays([]);
          }
        }
      } catch (err) {
        console.warn("Occasion offerings fetch error:", err);
      }
    };

    fetchOccasionData();
  }, [slug]);

  const toggleWishlist = (id: string, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setWishlist((prev) => {
      const next = !prev[id];
      toast({
        title: next ? "Added to Wishlist ❤️" : "Removed from Wishlist",
        description: next ? "Item saved to your sacred favorites." : "Item removed from favorites.",
      });
      return { ...prev, [id]: next };
    });
  };

  const handleAddToCart = (product: OccasionProduct, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    addToCart({
      id: product.id || product.slug,
      title: product.title,
      templeName: product.location || product.category || title,
      image: product.image,
      price: product.price || 501,
      quantity: 1,
    });
    toast({
      title: "Added to Sacred Cart 🛒",
      description: `${product.title} has been added to your order.`,
    });
  };

  const handleBuyNow = (product: OccasionProduct, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.link) {
      navigate(product.link);
    } else {
      const isProduct =
        product.type === "product" ||
        product.category?.toLowerCase().includes("product") ||
        product.category?.toLowerCase().includes("kit") ||
        product.category?.toLowerCase().includes("idol") ||
        product.category?.toLowerCase().includes("mala") ||
        product.category?.toLowerCase().includes("book") ||
        !product.title.toLowerCase().includes("prasad");

      const buyNowItem = {
        id: product.id,
        title: product.title,
        templeName: product.location || product.category || title,
        image: product.image,
        price: product.price || 501,
        quantity: 1,
        isProduct,
      };

      navigate("/checkout", { state: { buyNowItem, product } });
    }
  };

  const handleCategoryFilterClick = (categoryId: string) => {
    setActiveCategory(categoryId);
    const container = document.getElementById("occasion-offerings-container");
    if (container) {
      container.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const title = occasion?.title || "Diwali";
  const heroImage =
    occasion?.image ||
    "https://images.unsplash.com/photo-1514222709107-a180c68d72b4?auto=format&fit=crop&w=1400&q=80";

  const headline =
    occasion?.heroHeadline || `${title} Puja Essentials & Sacred Festival Collection`;
  const subtitle =
    occasion?.heroSubtitle ||
    occasion?.description ||
    `Celebrate ${title} with authentic puja samagri, temple bhog, and blessed devotional sevas.`;

  const totalOfferingsCount = prasadams.length + chadhavas.length + pujas.length + temples.length + darshans.length + yatras.length + stays.length;

  // Exact button categories requested by user with dynamic occasion title
  const categoryFilters = [
    {
      id: "all",
      label: "All Sacred Products",
      icon: <Sparkles className="w-4 h-4" />,
      count: totalOfferingsCount
    },
    {
      id: "prasadam",
      label: `Prasadam for ${title}`,
      icon: <Gift className="w-4 h-4" />,
      count: prasadams.length
    },
    {
      id: "puja",
      label: `Puja for ${title}`,
      icon: <Flame className="w-4 h-4" />,
      count: pujas.length
    },
    {
      id: "temple",
      label: `Temple for ${title}`,
      icon: <Landmark className="w-4 h-4" />,
      count: temples.length
    },
    {
      id: "darshan",
      label: `Darshan for ${title}`,
      icon: <Eye className="w-4 h-4" />,
      count: darshans.length
    },
    {
      id: "yatra",
      label: `Yatras for ${title}`,
      icon: <Compass className="w-4 h-4" />,
      count: yatras.length
    },
    {
      id: "chadhava",
      label: `Chadhava for ${title}`,
      icon: <Package className="w-4 h-4" />,
      count: chadhavas.length
    }
  ];

  // Return items strictly according to the active category
  const getFilteredItems = (): OccasionProduct[] => {
    switch (activeCategory) {
      case "prasadam":
        return prasadams;
      case "puja":
        return pujas;
      case "temple":
        return temples;
      case "darshan":
        return darshans;
      case "yatra":
        return yatras;
      case "chadhava":
        return chadhavas;
      case "all":
      default:
        return [
          ...prasadams,
          ...pujas,
          ...chadhavas,
          ...temples,
          ...darshans,
          ...yatras,
          ...stays
        ];
    }
  };

  const filteredItems = getFilteredItems();

  const getActiveCategoryInfo = () => {
    switch (activeCategory) {
      case "prasadam":
        return {
          eyebrow: "SACRED BHOG & PRASAD",
          title: `Prasadam for ${title}`,
          subtitle: `Authentic temple-blessed bhog and prasad directly delivered to your home.`,
          icon: <Gift className="w-5 h-5" />,
          viewAllLink: "/prasadam",
          viewAllText: "Explore All Prasadams"
        };
      case "puja":
        return {
          eyebrow: "VEDIC PUJA SEVA",
          title: `Puja for ${title}`,
          subtitle: `Book certified Vedic pandits for auspicious festival rituals and pujas.`,
          icon: <Flame className="w-5 h-5" />,
          viewAllLink: "/puja",
          viewAllText: "Explore All Pujas"
        };
      case "temple":
        return {
          eyebrow: "SACRED SHRINES",
          title: `Temple for ${title}`,
          subtitle: `Holy pilgrimage shrines celebrating divine ${title} traditions.`,
          icon: <Landmark className="w-5 h-5" />,
          viewAllLink: "/temples",
          viewAllText: "Explore All Temples"
        };
      case "darshan":
        return {
          eyebrow: "PRIORITY DARSHAN",
          title: `Darshan for ${title}`,
          subtitle: `Guided and assisted darshan passes at revered shrines across India.`,
          icon: <Eye className="w-5 h-5" />,
          viewAllLink: "/darshan",
          viewAllText: "Explore All Darshans"
        };
      case "yatra":
        return {
          eyebrow: "PILGRIMAGE YATRAS",
          title: `Yatras for ${title}`,
          subtitle: `Guided pilgrimage yatras and festival tour packages.`,
          icon: <Compass className="w-5 h-5" />,
          viewAllLink: "/yatra",
          viewAllText: "Explore All Yatras"
        };
      case "chadhava":
        return {
          eyebrow: "DEVOTIONAL OFFERINGS",
          title: `Chadhava for ${title}`,
          subtitle: `Sacred chunri, vastra, and offerings presented at holy temples.`,
          icon: <Package className="w-5 h-5" />,
          viewAllLink: "/chadhava",
          viewAllText: "Explore All Chadhavas"
        };
      case "all":
      default:
        return {
          eyebrow: "SACRED FESTIVAL COLLECTION",
          title: `All Sacred Products for ${title}`,
          subtitle: `Explore authentic pujas, prasad, and sacred offerings tagged for ${title}.`,
          icon: <Sparkles className="w-5 h-5" />,
          viewAllLink: undefined,
          viewAllText: undefined
        };
    }
  };

  const activeCategoryInfo = getActiveCategoryInfo();

  // Reusable Single-Row Product Card
  const renderProductCard = (item: OccasionProduct) => {
    const getActionText = () => {
      switch (item.type) {
        case "puja":
          return "View Puja Details";
        case "prasadam":
          return "View Prasad Details";
        case "chadhava":
          return "View Offering Details";
        case "darshan":
          return "View Darshan Details";
        case "temple":
          return "Explore Temple";
        case "yatra":
          return "View Yatra Details";
        case "stay":
          return "View Stay Details";
        default:
          return "View Details";
      }
    };

    return (
      <div
        key={item.id}
        className="group bg-white rounded-2xl border border-stone-200/90 shadow-2xs hover:shadow-xl hover:border-orange-200 transition-all duration-300 flex flex-col justify-between overflow-hidden relative w-full"
      >
        {/* Product Image Box */}
        <div 
          onClick={(e) => handleBuyNow(item, e)}
          className="relative aspect-[4/3] w-full bg-stone-100 overflow-hidden cursor-pointer"
        >
          <img
            src={item.image}
            alt={item.title}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover group-hover:scale-108 transition-transform duration-600 ease-out"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20" />

          {/* Badges on Top Left */}
          <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 z-10">
            {item.category && (
              <Badge className="bg-stone-900/85 backdrop-blur-md text-white text-[10px] font-bold px-2 py-0.5 shadow-xs rounded-full border-0 tracking-wide">
                {item.category}
              </Badge>
            )}
            {item.badge && (
              <Badge className="bg-gradient-to-r from-[#EA580C] to-amber-600 text-white text-[10px] font-extrabold uppercase px-2 py-0.5 shadow-xs rounded-full border-0">
                {item.badge}
              </Badge>
            )}
          </div>

          {/* Wishlist Heart on Top Right */}
          <button
            onClick={(e) => toggleWishlist(item.id, e)}
            className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/90 backdrop-blur-md flex items-center justify-center text-stone-700 hover:text-red-500 hover:bg-white transition-all shadow-xs z-10 group-hover:scale-105"
            title="Add to Wishlist"
            aria-label="Add to Wishlist"
          >
            <Heart
              className={`w-4 h-4 transition-colors ${
                wishlist[item.id] ? "fill-red-500 text-red-500" : ""
              }`}
            />
          </button>

          {/* Location badge on bottom left of image */}
          {item.location && (
            <div className="absolute bottom-2.5 left-2.5 z-10 flex items-center gap-1 text-[11px] font-medium text-white/95 drop-shadow-md">
              <MapPin className="w-3.5 h-3.5 text-amber-300 shrink-0" />
              <span className="truncate max-w-[220px]">{item.location}</span>
            </div>
          )}
        </div>

        {/* Card Body */}
        <div className="p-4 space-y-3 flex-grow flex flex-col justify-between">
          <div className="space-y-2">
            {/* Rating pill */}
            <div className="flex items-center justify-between text-xs text-stone-500">
              <div className="flex items-center gap-1 font-semibold text-amber-700">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                <span>{item.rating || 4.9}</span>
                <span className="text-stone-400 font-normal">({item.reviewsCount || 12})</span>
              </div>
              <span className="text-[10px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                Verified Seva
              </span>
            </div>

            {/* Title */}
            <h3 
              onClick={(e) => handleBuyNow(item, e)}
              className="text-sm font-bold text-stone-900 line-clamp-2 leading-snug group-hover:text-[#EA580C] transition-colors cursor-pointer"
              title={item.title}
            >
              {item.title}
            </h3>

            {/* Little Details: Service Description */}
            {item.description && (
              <p className="text-xs text-stone-600 line-clamp-2 leading-relaxed">
                {item.description}
              </p>
            )}

            {/* Little Details: Service Features / Specifics */}
            {item.details && (
              <div className="flex items-center gap-1.5 text-[11px] font-medium text-amber-800 bg-amber-50/80 px-2.5 py-1 rounded-lg border border-amber-200/60">
                <Sparkles className="w-3 h-3 text-amber-600 shrink-0" />
                <span className="truncate">{item.details}</span>
              </div>
            )}
          </div>

          {/* Service Guarantee & Action Section (No Price Display) */}
          <div className="space-y-2.5 pt-2 border-t border-stone-100">
            {/* Service Guarantee badge instead of price */}
            <div className="flex items-center justify-between text-xs">
              <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                <span className="truncate">{item.serviceTag || "Authentic Temple Offering"}</span>
              </span>
              <span className="text-[10px] font-semibold text-stone-400 uppercase tracking-wider shrink-0">
                {item.category || "Sacred Seva"}
              </span>
            </div>

            {/* Action Button */}
            <Button
              onClick={(e) => handleBuyNow(item, e)}
              className="w-full bg-[#1E293B] hover:bg-[#EA580C] text-white font-bold text-xs rounded-xl py-2 h-9 shadow-xs flex items-center justify-center gap-1.5 transition-all group-hover:bg-[#EA580C]"
            >
              <span>{getActionText()}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FDFBF7]">
      <SEO
        title={occasion?.metaTitle || `${title} Puja Essentials, Prasad & Sacred Offerings | NamanDarshan`}
        description={
          occasion?.metaDescription ||
          occasion?.description ||
          `Shop authentic ${title} puja kits, sacred samagri, temples, and spiritual essentials curated with Vedic rituals.`
        }
        canonical={occasion?.canonicalUrl || `https://namandarshan.com/occasions/${slug}`}
        keywords={[title, `${title} puja kit`, `${title} samagri`, `${title} temple`, `${title} yatra`, "indian festivals", "namandarshan"]}
      />

      <Header />

      <main className="flex-grow pt-40 md:pt-48 lg:pt-52 pb-16">
        <div className="container mx-auto px-4 max-w-7xl space-y-6 md:space-y-8">
          {/* Breadcrumb & Share */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div className="flex items-center gap-2 text-sm text-stone-500 flex-wrap">
              <Link to="/" className="hover:text-orange-600 transition-colors">
                Home
              </Link>
              <ChevronRight className="w-4 h-4 text-stone-400 shrink-0" />
              <Link
                to="/occasions"
                className="hover:text-orange-600 transition-colors"
              >
                Occasions
              </Link>
              <ChevronRight className="w-4 h-4 text-stone-400 shrink-0" />
              <span className="text-stone-900 font-semibold">
                {title}
              </span>
            </div>
            <ShareGuide
              pageTitle={`${title} - Sacred Essentials & Puja Offerings`}
              description={occasion?.metaDescription || occasion?.description?.slice(0, 160) || `Shop authentic ${title} essentials, pujas, and prasad.`}
            />
          </div>

          {/* Hero Banner (The Image) */}
          <div className="relative overflow-hidden rounded-3xl min-h-[280px] md:min-h-[360px] flex items-center p-8 md:p-14 shadow-xl border border-stone-200">
            <div
              className="absolute inset-0 bg-cover bg-center transition-transform duration-700"
              style={{ backgroundImage: `url(${heroImage})` }}
            />
            <div className="absolute inset-0 bg-gradient-to-r from-black/85 via-black/60 to-black/30" />

            <div className="relative z-10 max-w-3xl space-y-4 text-white">
              <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-white/20 backdrop-blur-md text-amber-300 text-[11px] md:text-xs font-bold tracking-wider uppercase border border-amber-300/30">
                <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                <span>SACRED CELEBRATION</span>
              </div>

              <h1 className="text-3xl md:text-5xl font-display font-extrabold tracking-tight text-white leading-tight drop-shadow-sm">
                {headline}
              </h1>

              <p className="text-stone-200 text-sm md:text-base leading-relaxed max-w-2xl font-normal drop-shadow-xs">
                {subtitle}
              </p>
            </div>
          </div>

          {/* 1. OPTION FILTER BUTTONS BELOW IMAGE AND ABOVE SACRED ROW */}
          <div className="bg-white/95 backdrop-blur-md rounded-2xl p-2.5 sm:p-3 border border-stone-200/90 shadow-sm sticky top-20 md:top-24 z-20 transition-all">
            <div className="flex items-center gap-2 overflow-x-auto scrollbar-none py-0.5 px-0.5">
              {categoryFilters.map((cat) => {
                const isActive = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => handleCategoryFilterClick(cat.id)}
                    className={`shrink-0 inline-flex items-center gap-2 px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-xl text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer ${
                      isActive
                        ? "bg-gradient-to-r from-[#EA580C] to-amber-600 text-white font-bold shadow-md shadow-orange-500/25 border border-orange-500 ring-2 ring-orange-400/30"
                        : "bg-white text-stone-700 hover:text-[#EA580C] hover:bg-orange-50/70 border border-stone-200/90 hover:border-orange-300"
                    }`}
                  >
                    <span className={isActive ? "text-amber-100" : "text-orange-500"}>
                      {cat.icon}
                    </span>
                    <span className="whitespace-nowrap">{cat.label}</span>
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-full ${
                        isActive
                          ? "bg-white/20 text-white"
                          : "bg-stone-100 text-stone-600 group-hover:bg-orange-100 group-hover:text-orange-700"
                      }`}
                    >
                      {cat.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. SINGLE ROW FOR SACRED OFFERINGS */}
          <section 
            id="occasion-offerings-container"
            className="bg-white/95 rounded-3xl p-5 sm:p-7 md:p-8 border border-stone-200/90 shadow-xs hover:shadow-md transition-all duration-300 relative overflow-hidden space-y-5 scroll-mt-36"
          >
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-orange-500 via-amber-400 to-orange-400" />

            {/* Single Row Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-stone-200/80 pb-4">
              <div className="flex items-start sm:items-center gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-[#EA580C] to-amber-500 text-white flex items-center justify-center shadow-sm shadow-orange-500/20 shrink-0">
                  {activeCategoryInfo.icon}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-extrabold uppercase tracking-wider text-orange-600 bg-orange-50 border border-orange-200 px-2 py-0.5 rounded-full">
                      {activeCategoryInfo.eyebrow}
                    </span>
                    <span className="text-xs font-semibold bg-stone-100 text-stone-700 border border-stone-200 px-2 py-0.5 rounded-full flex items-center gap-1">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                      {filteredItems.length} {filteredItems.length === 1 ? "Option" : "Options"}
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-display font-extrabold text-stone-900 tracking-tight mt-0.5">
                    {activeCategoryInfo.title}
                  </h2>
                  <p className="text-xs sm:text-sm text-stone-500 mt-0.5 max-w-2xl">{activeCategoryInfo.subtitle}</p>
                </div>
              </div>

              {/* View All Button */}
              {activeCategoryInfo.viewAllLink && (
                <div className="self-start sm:self-auto shrink-0 pt-1 sm:pt-0">
                  <Link 
                    to={activeCategoryInfo.viewAllLink}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-orange-600 hover:text-white hover:bg-[#EA580C] transition-all bg-orange-50 px-3.5 py-1.5 rounded-full border border-orange-200 shadow-2xs group"
                  >
                    <span>{activeCategoryInfo.viewAllText || "Explore All"}</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
                  </Link>
                </div>
              )}
            </div>

            {/* Offerings Grid: Sits in one row, wraps to second row if multiple */}
            {filteredItems.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 pt-1">
                {filteredItems.map((item) => renderProductCard(item))}
              </div>
            ) : (
              <div className="text-center py-12 px-6 bg-stone-50/70 rounded-2xl border border-stone-200/80 space-y-3">
                <div className="w-12 h-12 rounded-xl bg-orange-50 text-orange-600 flex items-center justify-center mx-auto border border-orange-100">
                  <Package className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-stone-900">
                  No {activeCategoryInfo.title} Added For {title} Yet
                </h3>
                <p className="text-xs sm:text-sm text-stone-500 max-w-md mx-auto">
                  Items tagged with this occasion in the Admin Console will appear here automatically.
                </p>
                {activeCategory !== "all" && (
                  <div className="pt-1">
                    <Button
                      onClick={() => handleCategoryFilterClick("all")}
                      variant="outline"
                      className="border-orange-300 text-orange-600 hover:bg-orange-50 text-xs font-semibold rounded-xl"
                    >
                      View All Sacred Products
                    </Button>
                  </div>
                )}
              </div>
            )}
          </section>

          {/* Editorial & Spiritual Context */}
          {(occasion?.aboutContext ||
            occasion?.significanceVirtues ||
            (occasion?.faqs && occasion.faqs.length > 0)) && (
            <div className="bg-white rounded-3xl border border-stone-200 p-6 md:p-10 space-y-8 shadow-xs">
              {/* About Context */}
              {occasion?.aboutContext && (
                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-[#EA580C]">
                    <BookOpen className="w-5 h-5" />
                    <h3 className="text-lg md:text-xl font-display font-bold text-stone-900">
                      About {title} & Vedic Tradition
                    </h3>
                  </div>
                  <p className="text-xs md:text-sm text-stone-600 leading-relaxed whitespace-pre-line">
                    {occasion.aboutContext}
                  </p>
                </div>
              )}

              {/* Spiritual Significance */}
              {occasion?.significanceVirtues && (
                <div className="space-y-3 pt-4 border-t border-stone-100">
                  <div className="flex items-center gap-2 text-amber-600">
                    <CheckCircle2 className="w-5 h-5" />
                    <h3 className="text-lg md:text-xl font-display font-bold text-stone-900">
                      Spiritual Significance & Virtues
                    </h3>
                  </div>
                  <p className="text-xs md:text-sm text-stone-600 leading-relaxed whitespace-pre-line">
                    {occasion.significanceVirtues}
                  </p>
                </div>
              )}

              {/* Festival FAQs */}
              {occasion?.faqs && occasion.faqs.length > 0 && (
                <div className="space-y-4 pt-4 border-t border-stone-100">
                  <div className="flex items-center gap-2 text-stone-800">
                    <HelpCircle className="w-5 h-5 text-[#EA580C]" />
                    <h3 className="text-lg md:text-xl font-display font-bold text-stone-900">
                      Frequently Asked Questions
                    </h3>
                  </div>
                  <div className="space-y-3">
                    {occasion.faqs.map((faq, idx) => (
                      <div
                        key={idx}
                        className="bg-stone-50 rounded-2xl p-4 border border-stone-200/80 space-y-1.5"
                      >
                        <h4 className="text-xs md:text-sm font-bold text-stone-900">
                          {faq.question}
                        </h4>
                        <p className="text-xs text-stone-600 leading-relaxed">{faq.answer}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default OccasionDetailPage;
