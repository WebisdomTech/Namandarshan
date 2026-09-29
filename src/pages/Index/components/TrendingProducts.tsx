import React, { useRef, useState, useEffect } from "react";
import {
  Star,
  ShoppingBag,
  ExternalLink,
  ArrowRight,
  ShieldCheck,
  Sparkles,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate, Link } from "react-router-dom";
import { PRODUCTS_DATA, ProductData } from "@/pages/Product/data";

// Re-export type for backwards compatibility
export type ProductItem = ProductData;
export const TRENDING_PRODUCTS = PRODUCTS_DATA;

const TrendingProducts: React.FC = () => {
  const navigate = useNavigate();
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const checkScroll = () => {
    if (!scrollRef.current) return;
    const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current;
    setCanScrollLeft(scrollLeft > 10);
    setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
  };

  useEffect(() => {
    const el = scrollRef.current;
    if (el) {
      checkScroll();
      el.addEventListener("scroll", checkScroll);
      window.addEventListener("resize", checkScroll);
    }
    return () => {
      if (el) el.removeEventListener("scroll", checkScroll);
      window.removeEventListener("resize", checkScroll);
    };
  }, []);

  const handleScroll = (direction: "left" | "right") => {
    if (!scrollRef.current) return;
    const clientWidth = scrollRef.current.clientWidth;
    const scrollAmount =
      direction === "left" ? -clientWidth * 0.8 : clientWidth * 0.8;
    scrollRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
  };

  // Generate JSON-LD schema objects for SEO
  const jsonLdSchema = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: "Top Trending Temple & Puja Products",
    url: "https://www.namankart.com/product",
    numberOfItems: TRENDING_PRODUCTS.length,
    itemListElement: TRENDING_PRODUCTS.map((prod, idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      item: {
        "@context": "https://schema.org",
        "@type": "Product",
        "@id": `${prod.url}#product`,
        name: prod.name,
        url: prod.url,
        description: prod.description,
        category: prod.category,
        image: prod.image,
        brand: {
          "@type": "Brand",
          name: prod.brand,
        },
        offers: [
          {
            "@type": "Offer",
            price: prod.price,
            priceCurrency: "INR",
            availability: "https://schema.org/InStock",
            url: prod.url,
          },
        ],
        aggregateRating: {
          "@type": "AggregateRating",
          ratingValue: prod.ratingValue.toString(),
          reviewCount: prod.reviewCount.toString(),
          bestRating: "5",
          worstRating: "1",
        },
      },
    })),
  };

  return (
    <section id="trending-products" className="py-16 md:py-24 bg-gradient-to-b from-amber-50/40 via-white to-stone-50/50 border-y border-stone-200/60 relative overflow-hidden">
      {/* Dynamic SEO JSON-LD Schema */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLdSchema) }}
      />

      {/* Decorative Background Accents */}
      <div className="absolute -top-24 -left-24 w-96 h-96 bg-amber-200/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-orange-200/20 rounded-full blur-3xl pointer-events-none" />

      <div className="container mx-auto px-4 relative z-10">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 md:mb-12 gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-100/80 border border-amber-200 text-amber-800 text-xs font-semibold uppercase tracking-wider mb-3">
              <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              Festive & Devotional Essentials
            </div>
            <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-stone-900 tracking-tight">
              Light Up Your Diwali with NamanKart
            </h2>
            <p className="text-stone-600 text-sm md:text-base mt-2 max-w-2xl">
              Temple-sourced idols, authentic malas, pure puja kits, and sacred accessories delivered to illuminate your divine celebrations.
            </p>
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
            {/* Arrow Scroller Navigation Controls */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleScroll("left")}
                disabled={!canScrollLeft}
                aria-label="Previous products"
                className={`p-2.5 rounded-full border transition-all ${
                  canScrollLeft
                    ? "bg-white border-amber-300 text-stone-800 hover:bg-amber-50 hover:border-amber-400 shadow-sm cursor-pointer"
                    : "bg-stone-100 border-stone-200 text-stone-300 cursor-not-allowed"
                }`}
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={() => handleScroll("right")}
                disabled={!canScrollRight}
                aria-label="Next products"
                className={`p-2.5 rounded-full border transition-all ${
                  canScrollRight
                    ? "bg-white border-amber-300 text-stone-800 hover:bg-amber-50 hover:border-amber-400 shadow-sm cursor-pointer"
                    : "bg-stone-100 border-stone-200 text-stone-300 cursor-not-allowed"
                }`}
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            <a
              href="https://www.namankart.com/product"
              target="_blank"
              rel="noopener noreferrer"
            >
              <Button
                variant="outline"
                className="gap-2 border-amber-300 bg-white/80 hover:bg-amber-50 text-amber-900 hover:text-amber-950 font-semibold shadow-xs transition-all hover:border-amber-400"
              >
                Explore All Products
                <ExternalLink className="w-4 h-4 text-amber-600" />
              </Button>
            </a>
          </div>
        </div>

        {/* Product Cards Responsive Scroller (5 Visible on Desktop) */}
        <div
          ref={scrollRef}
          className="flex gap-4 sm:gap-5 overflow-x-auto scrollbar-none snap-x snap-mandatory scroll-smooth py-3 px-1 -mx-1"
          style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
        >
          {TRENDING_PRODUCTS.map((product) => (
            <div
              key={product.id}
              onClick={() => navigate(`/product/${product.slug}`)}
              className="snap-start shrink-0 flex-[0_0_82%] sm:flex-[0_0_calc(50%-0.625rem)] md:flex-[0_0_calc(33.333%-0.833rem)] lg:flex-[0_0_calc(25%-0.938rem)] xl:flex-[0_0_calc(20%-1rem)] group bg-white rounded-2xl border border-stone-200/80 shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col justify-between cursor-pointer"
            >
              {/* Product Image Box */}
              <div className="relative aspect-square overflow-hidden bg-stone-100/60 flex items-center justify-center p-4">
                <img
                  src={product.image}
                  alt={product.name}
                  loading="lazy"
                  className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
                />

                {/* Discount Badge */}
                <span className="absolute top-3 left-3 bg-gradient-to-r from-orange-600 to-amber-600 text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow-sm">
                  {product.discount}
                </span>

                {/* Brand Badge */}
                <span className="absolute bottom-3 right-3 bg-white/90 backdrop-blur-xs text-stone-700 text-[10px] font-semibold px-2 py-0.5 rounded-md border border-stone-200 shadow-xs">
                  {product.brand}
                </span>
              </div>

              {/* Product Details */}
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <span className="text-[11px] font-semibold uppercase text-amber-700 tracking-wider">
                    {product.category}
                  </span>
                  <h3 className="font-semibold text-stone-900 text-sm md:text-base line-clamp-1 mt-0.5 group-hover:text-orange-700 transition-colors">
                    {product.name}
                  </h3>
                  <p className="text-xs text-stone-500 line-clamp-2 mt-1 leading-relaxed">
                    {product.description}
                  </p>
                </div>

                {/* Rating & Reviews */}
                <div className="flex items-center gap-1.5 text-xs text-amber-600 font-medium">
                  <div className="flex items-center gap-1 bg-amber-50 px-2 py-0.5 rounded-md border border-amber-200/60">
                    <Star className="w-3.5 h-3.5 fill-amber-500 text-amber-500" />
                    <span>{product.ratingValue}</span>
                  </div>
                  <span className="text-stone-400 text-[11px]">
                    ({product.reviewCount} reviews)
                  </span>
                </div>

                {/* Pricing & CTA */}
                <div className="pt-2 border-t border-stone-100 flex items-center justify-between gap-2 mt-1">
                  <div>
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-extrabold text-stone-900 text-lg">
                        ₹{product.price.toLocaleString("en-IN")}
                      </span>
                      <span className="text-xs text-stone-400 line-through">
                        ₹{product.originalPrice.toLocaleString("en-IN")}
                      </span>
                    </div>
                  </div>

                  <Button
                    size="sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      navigate(`/product/${product.slug}`);
                    }}
                    className="bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded-xl text-xs gap-1 shadow-sm transition-all hover:shadow-md shrink-0"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    Order Now
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom Explore More CTA Section */}
        <div className="mt-12 text-center bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-amber-500/10 rounded-2xl p-8 border border-amber-200/60 max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xs">
          <div className="text-left">
            <h3 className="font-display font-bold text-xl text-stone-900 flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-amber-600" />
              100% Temple-Sourced & Authentic Spiritual Essentials
            </h3>
            <p className="text-xs sm:text-sm text-stone-600 mt-1">
              Browse full NamanKart catalog including malas, idols, puja items, copper-brassware & attars.
            </p>
          </div>

          <a
            href="https://www.namankart.com/product"
            target="_blank"
            rel="noopener noreferrer"
            className="shrink-0"
          >
            <Button
              size="lg"
              className="bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white font-bold rounded-xl shadow-lg shadow-orange-500/20 transition-all hover:scale-105 gap-2 text-sm sm:text-base px-6 py-3"
            >
              Explore More Products
              <ArrowRight className="w-5 h-5" />
            </Button>
          </a>
        </div>
      </div>
    </section>
  );
};

export default TrendingProducts;
