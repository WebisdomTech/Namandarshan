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
  Flame,
  Gift,
  Eye,
  Home
} from "lucide-react";
import { getApiUrl } from "@/utils/api";
import { useToast } from "@/components/ui/use-toast";
import { ShareGuide } from "@/components/common/ShareGuide";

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
  price: number;
  originalPrice?: number;
  discount?: string;
  rating?: number;
  reviewsCount?: number;
  image: string;
  category?: string;
  occasion?: string;
  type?: string;
  link?: string;
}

const OccasionDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();

  const [occasion, setOccasion] = useState<OccasionData | null>(null);
  const [prasadams, setPrasadams] = useState<OccasionProduct[]>([]);
  const [chadhavas, setChadhavas] = useState<OccasionProduct[]>([]);
  const [pujas, setPujas] = useState<OccasionProduct[]>([]);
  const [darshans, setDarshans] = useState<OccasionProduct[]>([]);
  const [stays, setStays] = useState<OccasionProduct[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [wishlist, setWishlist] = useState<Record<string, boolean>>({});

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

      // Fetch offerings & categorized products associated with this occasion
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
              price: p.price || 1100,
              originalPrice: p.price ? Math.round(p.price * 1.25) : 1500,
              discount: "Special Puja",
              rating: 4.9,
              reviewsCount: (p.reviews && p.reviews.length) || 12,
              image: p.image || "https://images.unsplash.com/photo-1601056758416-24e0f111005f?auto=format&fit=crop&w=600&q=80",
              category: "Puja Seva",
              type: "puja",
              link: `/puja/${p.slug}`
            })));
          } else {
            setPujas([]);
          }
          
          if (Array.isArray(d.prasadams)) {
            setPrasadams(d.prasadams.map((pr: any) => ({
              id: String(pr._id || pr.id),
              title: pr.title || pr.name,
              slug: pr.slug,
              price: pr.price || 501,
              originalPrice: pr.price ? Math.round(pr.price * 1.2) : 650,
              discount: "Authentic Prasad",
              rating: 4.8,
              reviewsCount: (pr.reviews && pr.reviews.length) || 8,
              image: pr.image || "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=600&q=80",
              category: "Prasadam",
              type: "prasadam",
              link: `/prasadam/${pr.slug}`
            })));
          } else {
            setPrasadams([]);
          }

          if (Array.isArray(d.chadhavas)) {
            setChadhavas(d.chadhavas.map((ch: any) => ({
              id: String(ch._id || ch.id),
              title: ch.name || ch.title,
              slug: ch.slug,
              price: 251,
              originalPrice: 350,
              discount: "Sacred Offering",
              rating: 4.9,
              reviewsCount: (ch.reviews && ch.reviews.length) || 6,
              image: ch.image || "https://images.unsplash.com/photo-1567157577867-05ccb1388e66?auto=format&fit=crop&w=600&q=80",
              category: "Chadhava Seva",
              type: "chadhava",
              link: `/chadhava/${ch.slug}`
            })));
          } else {
            setChadhavas([]);
          }

          if (Array.isArray(d.darshans)) {
            setDarshans(d.darshans.map((dr: any) => ({
              id: String(dr._id || dr.id),
              title: dr.name || dr.title,
              slug: dr.slug,
              price: 0,
              originalPrice: 0,
              discount: "VIP Darshan",
              rating: 4.9,
              reviewsCount: (dr.reviews && dr.reviews.length) || 15,
              image: dr.image || "https://images.unsplash.com/photo-1514222709107-a180c68d72b4?auto=format&fit=crop&w=600&q=80",
              category: "VIP Darshan",
              type: "darshan",
              link: `/darshan/${dr.slug}`
            })));
          } else {
            setDarshans([]);
          }

          const combinedStays = [
            ...(Array.isArray(d.kanwarStays) ? d.kanwarStays : []),
            ...(Array.isArray(d.accommodations) ? d.accommodations : [])
          ];

          if (combinedStays.length > 0) {
            setStays(combinedStays.map((st: any) => ({
              id: String(st._id || st.id),
              title: st.name || st.title,
              slug: st.slug,
              price: st.price || 999,
              originalPrice: st.price ? Math.round(st.price * 1.3) : 1300,
              discount: "Verified Stay",
              rating: 4.7,
              reviewsCount: (st.reviews && st.reviews.length) || 10,
              image: (st.images && st.images[0]) || st.image || "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=600&q=80",
              category: st.type || "Accommodation",
              type: "stay",
              link: `/accommodation/${st.slug}`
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
        title: next ? "Added to Wishlist" : "Removed from Wishlist",
        description: next ? "Item saved to your sacred favorites." : "Item removed from favorites.",
      });
      return { ...prev, [id]: next };
    });
  };

  const handleAddToCart = (product: OccasionProduct, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toast({
      title: "Added to Cart 🛒",
      description: `${product.title} has been added to your cart.`,
    });
  };

  const handleBuyNow = (product: OccasionProduct, e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.link) {
      navigate(product.link);
    } else {
      navigate("/checkout", { state: { product } });
    }
  };

  const title = occasion?.title || "Occasion";
  const heroImage =
    occasion?.image ||
    "https://images.unsplash.com/photo-1514222709107-a180c68d72b4?auto=format&fit=crop&w=1400&q=80";

  const headline =
    occasion?.heroHeadline || `${title} Puja Essentials & Sacred Festival Collection`;
  const subtitle =
    occasion?.heroSubtitle ||
    occasion?.description ||
    `Celebrate ${title} with sacred Lakshmi-Ganesh puja essentials, brass diyas, and authentic puja samagri.`;

  const totalOfferingsCount = prasadams.length + chadhavas.length + pujas.length + darshans.length + stays.length;

  // Reusable Product Card
  const renderProductCard = (item: OccasionProduct) => (
    <div
      key={item.id}
      className="group bg-white rounded-2xl border border-stone-200 shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col justify-between overflow-hidden relative"
    >
      {/* Product Image Box */}
      <div 
        onClick={(e) => handleBuyNow(item, e)}
        className="relative aspect-square w-full bg-stone-100 overflow-hidden cursor-pointer"
      >
        <img
          src={item.image}
          alt={item.title}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />

        {/* Category / Discount Badge on Top Left */}
        <div className="absolute top-2.5 left-2.5 flex flex-col gap-1 z-10">
          {item.category && (
            <Badge className="bg-stone-900/80 backdrop-blur-xs text-white text-[10px] font-bold px-2 py-0.5 shadow-xs rounded-md border-0">
              {item.category}
            </Badge>
          )}
          {item.discount && (
            <Badge className="bg-[#EA580C] hover:bg-[#C2410C] text-white text-[10px] font-extrabold uppercase px-2 py-0.5 shadow-xs rounded-md">
              {item.discount}
            </Badge>
          )}
        </div>

        {/* Wishlist Heart on Top Right */}
        <button
          onClick={(e) => toggleWishlist(item.id, e)}
          className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center text-stone-700 hover:text-red-500 hover:bg-white transition-all shadow-xs z-10"
          title="Add to Wishlist"
        >
          <Heart
            className={`w-4 h-4 ${
              wishlist[item.id] ? "fill-red-500 text-red-500" : ""
            }`}
          />
        </button>
      </div>

      {/* Card Body */}
      <div className="p-4 space-y-2 flex-grow flex flex-col justify-between">
        <div className="space-y-1">
          <h3 
            onClick={(e) => handleBuyNow(item, e)}
            className="text-sm font-bold text-stone-900 line-clamp-1 group-hover:text-[#EA580C] transition-colors cursor-pointer"
          >
            {item.title}
          </h3>

          {/* Rating Pill */}
          {item.rating && (
            <div className="flex items-center gap-1.5 text-xs text-stone-500">
              <span className="flex items-center gap-1 font-semibold text-amber-700">
                <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                {item.rating}
              </span>
              <span>•</span>
              <span>{item.reviewsCount || 0} reviews</span>
            </div>
          )}
        </div>

        {/* Price Row */}
        <div className="flex items-baseline gap-2 pt-1">
          {item.price > 0 ? (
            <>
              <span className="text-base font-extrabold text-stone-900">
                ₹{item.price?.toLocaleString("en-IN")}
              </span>
              {item.originalPrice && item.originalPrice > item.price && (
                <span className="text-xs text-stone-400 line-through">
                  ₹{item.originalPrice.toLocaleString("en-IN")}
                </span>
              )}
            </>
          ) : (
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
              Explore Details
            </span>
          )}
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2 pt-2">
          <Button
            onClick={(e) => handleAddToCart(item, e)}
            className="bg-[#EA580C] hover:bg-[#C2410C] text-white font-bold text-xs rounded-xl py-2 shadow-xs"
          >
            Add to Cart
          </Button>
          <Button
            onClick={(e) => handleBuyNow(item, e)}
            className="bg-[#1E293B] hover:bg-[#0F172A] text-white font-bold text-xs rounded-xl py-2 shadow-xs"
          >
            {item.link ? "Book / View" : "Buy Now"}
          </Button>
        </div>
      </div>
    </div>
  );

  // Reusable Category Row Section
  const renderCategoryRow = (
    sectionTitle: string,
    sectionSubtitle: string,
    icon: React.ReactNode,
    items: OccasionProduct[],
    viewAllLink?: string,
    viewAllText?: string
  ) => {
    if (!items || items.length === 0) return null;

    return (
      <section className="space-y-4 pt-2">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-stone-200/80 pb-3">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-orange-100 text-[#EA580C] flex items-center justify-center shadow-xs">
              {icon}
            </div>
            <div>
              <h2 className="text-xl md:text-2xl font-display font-bold text-stone-900 flex items-center gap-2">
                <span>{sectionTitle}</span>
                <span className="text-xs font-semibold bg-orange-50 text-orange-800 border border-orange-200 px-2 py-0.5 rounded-full">
                  {items.length}
                </span>
              </h2>
              <p className="text-xs text-stone-500">{sectionSubtitle}</p>
            </div>
          </div>

          {viewAllLink && (
            <Link 
              to={viewAllLink}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-[#EA580C] hover:text-[#C2410C] transition-colors self-start sm:self-auto bg-white px-3 py-1.5 rounded-lg border border-orange-200 shadow-2xs hover:bg-orange-50"
            >
              <span>{viewAllText || "Explore All"}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 pt-1">
          {items.map((item) => renderProductCard(item))}
        </div>
      </section>
    );
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FDFBF7]">
      <SEO
        title={occasion?.metaTitle || `${title} Puja Essentials & Sacred Samagri | NamanKart`}
        description={
          occasion?.metaDescription ||
          occasion?.description ||
          `Shop authentic ${title} puja kits, sacred samagri, brass idols, and spiritual essentials curated with Vedic rituals.`
        }
        canonical={occasion?.canonicalUrl || `https://namandarshan.com/occasions/${slug}`}
        keywords={[title, `${title} puja kit`, `${title} samagri`, "indian festivals", "namankart"]}
      />

      <Header />

      <main className="flex-grow pt-40 md:pt-48 lg:pt-52 pb-16">
        <div className="container mx-auto px-4 max-w-7xl space-y-8">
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
              <span className="text-stone-900 font-medium">
                {title}
              </span>
            </div>
            <ShareGuide
              pageTitle={`${title} - Sacred Essentials & Puja Offerings`}
              description={occasion?.metaDescription || occasion?.description?.slice(0, 160) || `Shop authentic ${title} essentials, pujas, and prasad.`}
            />
          </div>

          {/* Hero Banner */}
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

          {/* CATEGORY ROWS */}

          {/* 1. Sacred Prasadam Row */}
          {prasadams.length > 0 && renderCategoryRow(
            `Sacred Prasadam for ${title}`,
            `Authentic temple-blessed bhog and prasad directly delivered to your home.`,
            <Gift className="w-5 h-5" />,
            prasadams,
            "/prasadam",
            "View All Prasadams"
          )}

          {/* 3. Chadhava Offerings Row */}
          {chadhavas.length > 0 && renderCategoryRow(
            `Chadhava & Sacred Offerings for ${title}`,
            `Perform authentic sevas, chunri, vastra, and sacred offerings at sacred shrines.`,
            <Flame className="w-5 h-5" />,
            chadhavas,
            "/chadhava",
            "View All Chadhavas"
          )}

          {/* 4. Puja & Rituals Row */}
          {pujas.length > 0 && renderCategoryRow(
            `Pujas & Vedic Rituals for ${title}`,
            `Book certified Vedic pandits for personalized online and offline festival pujas.`,
            <Sparkles className="w-5 h-5" />,
            pujas,
            "/puja",
            "View All Pujas"
          )}

          {/* 5. VIP Darshan Row */}
          {darshans.length > 0 && renderCategoryRow(
            `VIP Darshan & Temple Visits for ${title}`,
            `Hassle-free guided and assisted darshan passes at revered shrines.`,
            <Eye className="w-5 h-5" />,
            darshans,
            "/darshan",
            "View All Darshans"
          )}

          {/* 6. Sacred Stays Row */}
          {stays.length > 0 && renderCategoryRow(
            `Sacred Stays & Accommodations`,
            `Verified ashrams, dharamshalas, and hotels for your festival pilgrimage.`,
            <Home className="w-5 h-5" />,
            stays,
            "/accommodation",
            "View All Stays"
          )}

          {/* Empty State: If no offerings are mapped yet */}
          {totalOfferingsCount === 0 && !isLoading && (
            <div className="text-center py-16 px-4 bg-white rounded-3xl border border-stone-200/90 shadow-xs space-y-3">
              <div className="w-12 h-12 rounded-full bg-orange-50 text-orange-600 flex items-center justify-center mx-auto border border-orange-100">
                <Package className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-stone-900">
                No Offerings Added For {title} Yet
              </h3>
              <p className="text-xs md:text-sm text-stone-500 max-w-md mx-auto">
                Prasadams, Chadhavas, and Pujas tagged with this occasion in the Admin Console will appear here in dedicated category rows.
              </p>
            </div>
          )}

          {/* Editorial & Spiritual Context */}
          {(occasion?.aboutContext ||
            occasion?.significanceVirtues ||
            (occasion?.faqs && occasion.faqs.length > 0)) && (
            <div className="bg-white rounded-3xl border border-stone-200 p-6 md:p-10 space-y-8 shadow-sm">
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
