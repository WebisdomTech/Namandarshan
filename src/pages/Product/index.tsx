import React, { useState } from "react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SEO from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Star, ShoppingBag, Search, Sparkles, ShieldCheck, Truck, PackageCheck } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { PRODUCTS_DATA, ProductData } from "./data";

const ProductListingPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");

  // Extract unique categories
  const categories = [
    "all",
    ...Array.from(new Set(PRODUCTS_DATA.map((p) => p.category))),
  ];

  // Filter products based on search & category selection
  const filteredProducts = PRODUCTS_DATA.filter((product) => {
    const matchesSearch =
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory =
      selectedCategory === "all" || product.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen flex flex-col bg-stone-50">
      <SEO
        title="NamanKart Spiritual & Devotional Products | Naman Darshan"
        description="Explore 100% temple-sourced idols, authentic malas, pure puja samagri kits, brass thalis & sacred essentials delivered to your doorstep."
        keywords={[
          "NamanKart Products",
          "Spiritual Essentials",
          "Temple Idols",
          "Puja Kits",
          "Rudraksha Mala",
          "Brass Puja Thali",
          "Bhagavad Gita",
        ]}
      />
      <Header />

      <main className="flex-grow pt-40 md:pt-48 lg:pt-52 pb-20">
        {/* Hero Banner Section */}
        <section className="bg-gradient-to-b from-amber-500/10 via-orange-500/10 to-transparent py-12 md:py-16 mb-12 border-b border-amber-200/60">
          <div className="container mx-auto px-4 text-center max-w-4xl">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-100/90 border border-amber-200 text-amber-800 text-xs font-semibold uppercase tracking-wider mb-4">
              <Sparkles className="w-4 h-4 text-amber-600" />
              100% Temple-Sourced & Authentic Essentials
            </div>
            <h1 className="font-display text-3xl sm:text-4xl md:text-5xl font-extrabold text-stone-900 mb-4 tracking-tight leading-tight">
              Light Up Your Divine Home with NamanKart
            </h1>
            <p className="text-stone-600 text-base md:text-lg max-w-2xl mx-auto leading-relaxed">
              Temple-crafted idols, authentic Nepal malas, pure puja kits, and sacred brassware delivered with utmost sanctity to your doorstep.
            </p>
          </div>
        </section>

        {/* Filter & Search Bar */}
        <div className="container mx-auto px-4 max-w-6xl mb-10">
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-stone-200/80 flex flex-col md:flex-row items-center justify-between gap-4">
            {/* Search Input */}
            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-stone-400" />
              <Input
                type="text"
                placeholder="Search products, idols, malas..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 h-11 text-sm rounded-xl border-stone-200 focus-visible:ring-amber-500"
              />
            </div>

            {/* Category Buttons */}
            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto overflow-x-auto pb-1 md:pb-0 scrollbar-none">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all capitalize shrink-0 ${
                    selectedCategory === cat
                      ? "bg-amber-600 text-white shadow-sm"
                      : "bg-stone-100 text-stone-700 hover:bg-amber-50 hover:text-amber-900 border border-stone-200/60"
                  }`}
                >
                  {cat === "all" ? "All Products" : cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Products Listing Grid */}
        <div className="container mx-auto px-4 max-w-6xl mb-20">
          {filteredProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {filteredProducts.map((product: ProductData) => (
                <div
                  key={product.id}
                  onClick={() => navigate(`/product/${product.slug}`)}
                  className="group bg-white rounded-2xl border border-stone-200/80 shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col justify-between cursor-pointer"
                >
                  {/* Image Box */}
                  <div className="relative aspect-square overflow-hidden bg-stone-100/60 p-4 flex items-center justify-center">
                    <img
                      src={product.image}
                      alt={product.name}
                      loading="lazy"
                      className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
                    />

                    <span className="absolute top-3 left-3 bg-gradient-to-r from-orange-600 to-amber-600 text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow-sm">
                      {product.discount}
                    </span>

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

                    {/* Rating */}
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
          ) : (
            <div className="bg-white rounded-3xl p-12 text-center border border-stone-200 max-w-md mx-auto">
              <p className="text-stone-500 font-medium mb-4">
                No products found matching your criteria.
              </p>
              <Button
                variant="outline"
                onClick={() => {
                  setSearchQuery("");
                  setSelectedCategory("all");
                }}
              >
                Reset Filters
              </Button>
            </div>
          )}
        </div>

        {/* Why Choose NamanKart Section */}
        <section className="bg-white py-16 border-t border-stone-200">
          <div className="container mx-auto px-4 max-w-5xl text-center">
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-stone-900 mb-12">
              Why Devotees Trust NamanKart Products
            </h2>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="p-6 rounded-2xl bg-amber-50/50 border border-amber-200/60 space-y-3">
                <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center mx-auto text-amber-700">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-lg text-stone-900">100% Authentic</h3>
                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                  Crafted by revered artisans and temple suppliers using authentic unadulterated brass, pure oils & lab-certified rudrakshas.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-orange-50/50 border border-orange-200/60 space-y-3">
                <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center mx-auto text-orange-700">
                  <PackageCheck className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-lg text-stone-900">Sanctified Packaging</h3>
                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                  Carefully packed under strict clean conditions to ensure divine purity and safety during transit.
                </p>
              </div>

              <div className="p-6 rounded-2xl bg-amber-50/50 border border-amber-200/60 space-y-3">
                <div className="w-12 h-12 bg-amber-100 rounded-full flex items-center justify-center mx-auto text-amber-700">
                  <Truck className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-lg text-stone-900">Pan-India Express Delivery</h3>
                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                  Fast and safe delivery across all states in India with real-time package tracking.
                </p>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default ProductListingPage;
