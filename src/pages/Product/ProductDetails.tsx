import React, { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SEO from "@/components/SEO";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Star,
  ShoppingBag,
  ShoppingCart,
  MapPin,
  CheckCircle2,
  ChevronRight,
  Plus,
  Minus,
  ShieldCheck,
  ArrowRight,
  Sparkles,
} from "lucide-react";
import { PRODUCTS_DATA, ProductData } from "./data";
import { useCart } from "@/context/CartContext";
import { toast } from "sonner";
import { getApiUrl, getApiBaseUrl } from "@/utils/api";
import { isValidPhoneNumber, isValidEmail } from "@/utils/validation";
import { ShareGuide } from "@/components/common/ShareGuide";

const ProductDetails: React.FC = () => {
  const { slug: rawSlug } = useParams();
  const slug = rawSlug ? rawSlug.replace(/\/+$/, "") : "";
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [product, setProduct] = useState<ProductData | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    mobile: "",
    email: "",
    pincode: "",
    city: "",
    state: "",
    address: "",
  });
  const [pincodeError, setPincodeError] = useState("");
  const [isFetchingLocation, setIsFetchingLocation] = useState(false);

  useEffect(() => {
    // Find matching product by slug or id
    const found = PRODUCTS_DATA.find(
      (p) => p.slug === slug || p.id === slug
    );
    if (found) {
      setProduct(found);
    } else {
      // Fallback to first product if slug not found
      setProduct(PRODUCTS_DATA[0]);
    }
    setQuantity(1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [slug]);

  // Auto-fetch city & state on pincode change
  useEffect(() => {
    const fetchPincodeDetails = async () => {
      if (formData.pincode.length === 6) {
        setIsFetchingLocation(true);
        setPincodeError("");
        try {
          const res = await fetch(getApiUrl(`/api/pincode/${formData.pincode}`));
          const data = await res.json();
          if (data && data[0] && data[0].Status === "Success") {
            const postOffices = data[0].PostOffice;
            const state = postOffices[0].State;
            const cities = Array.from(
              new Set(
                postOffices.map((po: any) => po.Block || po.District || po.Name)
              )
            );
            setFormData((prev) => ({
              ...prev,
              state: state,
              city: (cities[0] as string) || prev.city,
            }));
          } else {
            setPincodeError("Pincode not found. Enter city & state manually.");
          }
        } catch (error) {
          setPincodeError("Unable to fetch location details.");
        } finally {
          setIsFetchingLocation(false);
        }
      }
    };

    const timer = setTimeout(fetchPincodeDetails, 500);
    return () => clearTimeout(timer);
  }, [formData.pincode]);

  if (!product) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50">
        <SEO title="Product Not Found - Naman Darshan" />
        <div className="text-center">
          <h2 className="text-2xl font-bold text-stone-900 mb-4">
            Product Not Found
          </h2>
          <Button onClick={() => navigate("/")}>Back to Home</Button>
        </div>
      </div>
    );
  }

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const handleAddToCart = () => {
    if (!formData.name.trim()) {
      toast.error("Please enter your full name.");
      return;
    }
    if (!isValidPhoneNumber(formData.mobile, true)) {
      toast.error("Please enter a valid mobile number (7-15 digits).");
      return;
    }
    if (!isValidEmail(formData.email, false)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    addToCart({
      id: product.id,
      title: product.name,
      templeName: product.brand,
      image: product.image,
      price: product.price,
      quantity,
    });

    toast.success(`✓ ${product.name} added to cart`, {
      icon: <ShoppingCart className="w-4 h-4 text-amber-600" />,
    });
  };

  const handleOrderNow = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.error("Please enter your full name.");
      return;
    }
    if (!isValidPhoneNumber(formData.mobile, true)) {
      toast.error("Please enter a valid mobile number (7-15 digits).");
      return;
    }
    if (!isValidEmail(formData.email, false)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    setIsSubmitting(true);

    try {
      fetch(getApiUrl("/api/crm/leads/public"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leadInformation: {
            name: formData.name.trim(),
            email: formData.email.trim(),
            source: "namankart_product_page",
          },
          contactDetails: {
            mobile: formData.mobile.trim(),
          },
          templeAndDate: {
            temple: product.brand,
            serviceType: "prasadam",
          },
          intent: "buy_now",
        }),
      }).catch((err) => console.error("Lead submission error", err));
    } catch (err) {
      console.error(err);
    }

    setIsSubmitting(false);

    // Navigate to checkout
    const checkoutAddress = {
      name: formData.name,
      mobile: formData.mobile,
      email: formData.email,
      whatsapp: formData.mobile,
      address: formData.address,
      city: formData.city,
      state: formData.state,
      pincode: formData.pincode,
    };

    navigate("/checkout", {
      state: {
        buyNowItem: {
          id: product.id,
          title: product.name,
          templeName: product.brand,
          image: product.image,
          price: product.price,
          quantity,
          isProduct: true,
        },
        formData: checkoutAddress,
        shippingAddress: checkoutAddress,
      },
    });
  };

  const otherProducts = PRODUCTS_DATA.filter((p) => p.id !== product.id);

  return (
    <div className="min-h-screen flex flex-col bg-stone-50">
      <SEO
        title={`${product.name} - ${product.brand} | Naman Darshan`}
        description={product.description}
        keywords={[
          product.name,
          product.brand,
          product.category,
          "NamanKart Products",
          "Puja Essentials",
        ]}
        image={product.image}
      />
      <Header />

      <main className="flex-grow pt-40 md:pt-48 lg:pt-52 pb-16">
        <div className="container mx-auto px-4 max-w-6xl">
          {/* Breadcrumb & Share */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
            <div className="flex items-center gap-2 text-sm text-stone-500">
              <Link to="/" className="hover:text-amber-600 transition-colors">
                Home
              </Link>
              <ChevronRight className="w-4 h-4" />
              <Link
                to="/#trending-products"
                className="hover:text-amber-600 transition-colors"
              >
                Products
              </Link>
              <ChevronRight className="w-4 h-4" />
              <span className="text-stone-900 font-medium">
                {product.name}
              </span>
            </div>
            <ShareGuide
              pageTitle={product.name}
              description={product.description.slice(0, 160)}
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Left Column: Product Image & Detailed Specs */}
            <div className="space-y-8">
              {/* Image Box */}
              <div className="rounded-3xl overflow-hidden shadow-xl bg-white relative aspect-square border border-stone-200/80 p-6 flex items-center justify-center">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-contain hover:scale-105 transition-transform duration-500"
                />

                <span className="absolute top-6 left-6 bg-gradient-to-r from-orange-600 to-amber-600 text-white font-bold px-3.5 py-1.5 rounded-full text-xs shadow-md">
                  {product.discount}
                </span>

                <div className="absolute top-6 right-6">
                  <Badge className="bg-white/90 text-stone-800 hover:bg-white backdrop-blur-md px-3 py-1 text-xs shadow-xs border border-stone-200 font-semibold">
                    {product.brand}
                  </Badge>
                </div>
              </div>

              {/* Title, Pricing & Description */}
              <div className="bg-white rounded-3xl p-8 shadow-sm border border-stone-100 space-y-4">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-700 bg-amber-50 px-2.5 py-1 rounded-md border border-amber-200/60 inline-block mb-2">
                    {product.category}
                  </span>
                  <h1 className="font-display text-3xl md:text-4xl font-bold text-stone-900 leading-tight">
                    {product.title}
                  </h1>
                </div>

                <div className="flex items-center gap-4 py-2 border-y border-stone-100">
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-extrabold text-stone-900">
                      ₹{product.price.toLocaleString("en-IN")}
                    </span>
                    <span className="text-base text-stone-400 line-through">
                      ₹{product.originalPrice.toLocaleString("en-IN")}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 text-sm text-amber-600 font-semibold bg-amber-50 px-3 py-1 rounded-lg border border-amber-200/60 ml-auto">
                    <Star className="w-4 h-4 fill-amber-500 text-amber-500" />
                    <span>{product.ratingValue}</span>
                    <span className="text-stone-400 text-xs">
                      ({product.reviewCount} reviews)
                    </span>
                  </div>
                </div>

                <p className="text-stone-700 text-base leading-relaxed pt-1">
                  {product.description}
                </p>
              </div>

              {/* Inclusions / What's Inside */}
              {product.inclusions && (
                <div className="bg-white rounded-3xl p-8 shadow-sm border border-stone-100">
                  <h2 className="font-display text-2xl font-bold text-stone-900 mb-6 flex items-center gap-3">
                    <ShoppingBag className="w-6 h-6 text-amber-600" />
                    What's Inside {product.name} Package?
                  </h2>
                  <div className="space-y-4">
                    {product.inclusions.map((inc, idx) => (
                      <div key={idx} className="flex items-start gap-3">
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                        <span className="text-stone-700 text-base leading-relaxed">
                          {inc}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Spiritual Significance */}
              {product.significance && (
                <div className="bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-amber-500/10 rounded-3xl p-8 border border-amber-200/60 shadow-xs">
                  <h2 className="font-display text-xl font-bold text-stone-900 mb-6 flex items-center gap-2">
                    <span className="text-2xl">🕉️</span>
                    Spiritual Significance & Benefits
                  </h2>
                  <div className="space-y-5">
                    {product.significance.map((sig, idx) => (
                      <div key={idx}>
                        <h3 className="font-bold text-stone-900 text-base mb-1">
                          {sig.item}
                        </h3>
                        <p className="text-stone-600 text-sm leading-relaxed">
                          {sig.description}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Right Column: Order Form Box */}
            <div className="lg:sticky lg:top-36 h-fit">
              <div className="bg-white rounded-3xl border border-stone-200 shadow-xl overflow-hidden">
                {/* Header */}
                <div className="bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-amber-500/10 p-6 md:p-8 border-b border-stone-200/80">
                  <h3 className="font-display text-2xl font-bold text-stone-900 mb-1">
                    Order {product.name} 🛍️
                  </h3>
                  <p className="text-stone-600 text-sm">
                    100% Temple-Sourced & Genuine Quality Delivery.
                  </p>
                </div>

                <form onSubmit={handleOrderNow} className="p-6 md:p-8 space-y-6">
                  {/* Quantity Counter */}
                  <div>
                    <Label className="text-stone-700 font-bold text-xs uppercase tracking-wider mb-3 block">
                      Number of Items
                    </Label>
                    <div className="flex items-center gap-4">
                      <button
                        type="button"
                        onClick={() => setQuantity(Math.max(1, quantity - 1))}
                        className="w-12 h-12 flex items-center justify-center rounded-xl border border-stone-200 text-stone-600 hover:bg-stone-50 transition-colors"
                      >
                        <Minus className="w-4 h-4" />
                      </button>
                      <div className="flex-1 h-12 flex items-center justify-center rounded-xl border border-stone-200 bg-stone-50/50 font-bold text-stone-900 text-base">
                        {quantity}
                      </div>
                      <button
                        type="button"
                        onClick={() => setQuantity(quantity + 1)}
                        className="w-12 h-12 flex items-center justify-center rounded-xl border border-stone-200 text-stone-600 hover:bg-stone-50 transition-colors"
                      >
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Customer Details Form */}
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label
                        htmlFor="name"
                        className="text-stone-700 font-bold text-xs uppercase tracking-wider"
                      >
                        Full Name *
                      </Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        className="h-12 rounded-xl bg-stone-50/50 border-stone-200 focus-visible:ring-amber-500"
                        placeholder="Enter your full name"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label
                        htmlFor="mobile"
                        className="text-stone-700 font-bold text-xs uppercase tracking-wider"
                      >
                        Mobile Number *
                      </Label>
                      <Input
                        id="mobile"
                        value={formData.mobile}
                        onChange={handleInputChange}
                        className="h-12 rounded-xl bg-stone-50/50 border-stone-200 focus-visible:ring-amber-500"
                        placeholder="+91 98765 43210"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label
                        htmlFor="email"
                        className="text-stone-700 font-bold text-xs uppercase tracking-wider"
                      >
                        Email Address (Optional)
                      </Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        className="h-12 rounded-xl bg-stone-50/50 border-stone-200 focus-visible:ring-amber-500"
                        placeholder="Enter your email address"
                      />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label
                          htmlFor="pincode"
                          className="text-stone-700 font-bold text-xs uppercase tracking-wider"
                        >
                          Pincode
                        </Label>
                        <Input
                          id="pincode"
                          value={formData.pincode}
                          onChange={handleInputChange}
                          maxLength={6}
                          className="h-12 rounded-xl bg-stone-50/50 border-stone-200 focus-visible:ring-amber-500"
                          placeholder="6-digit pincode"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label
                          htmlFor="city"
                          className="text-stone-700 font-bold text-xs uppercase tracking-wider"
                        >
                          City / District
                        </Label>
                        <Input
                          id="city"
                          value={formData.city}
                          onChange={handleInputChange}
                          className="h-12 rounded-xl bg-stone-50/50 border-stone-200 focus-visible:ring-amber-500"
                          placeholder="City"
                        />
                      </div>
                    </div>

                    {pincodeError && (
                      <p className="text-xs text-red-500 font-medium">
                        {pincodeError}
                      </p>
                    )}

                    <div className="space-y-2">
                      <Label
                        htmlFor="address"
                        className="text-stone-700 font-bold text-xs uppercase tracking-wider"
                      >
                        Delivery Address
                      </Label>
                      <Textarea
                        id="address"
                        value={formData.address}
                        onChange={handleInputChange}
                        rows={3}
                        className="rounded-xl bg-stone-50/50 border-stone-200 focus-visible:ring-amber-500"
                        placeholder="Flat/House No., Colony, Street, Landmark"
                      />
                    </div>
                  </div>

                  {/* Pricing Summary */}
                  <div className="pt-4 border-t border-stone-100 flex items-center justify-between">
                    <span className="text-sm font-semibold text-stone-600">
                      Total Payable ({quantity} item):
                    </span>
                    <span className="text-2xl font-extrabold text-stone-900">
                      ₹{(product.price * quantity).toLocaleString("en-IN")}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="grid grid-cols-2 gap-4">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleAddToCart}
                      className="h-14 rounded-xl font-bold bg-white text-amber-900 border-2 border-amber-300 hover:bg-amber-50 transition-colors w-full gap-2 text-sm"
                    >
                      <ShoppingCart className="w-4 h-4 text-amber-600" />
                      Add to Cart
                    </Button>

                    <Button
                      type="submit"
                      disabled={isSubmitting}
                      className="h-14 rounded-xl font-bold bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white shadow-lg shadow-orange-500/20 transition-all w-full text-sm gap-2"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      Order Now
                    </Button>
                  </div>
                </form>
              </div>
            </div>
          </div>

          {/* Bottom Section: Other Devotional Products */}
          <div className="mt-20 pt-12 border-t border-stone-200">
            <div className="flex items-center justify-between mb-8">
              <div>
                <h3 className="font-display text-2xl font-bold text-stone-900">
                  Other Devotional Products
                </h3>
                <p className="text-stone-600 text-sm mt-1">
                  Explore top festive idols, malas, and sacred puja items.
                </p>
              </div>
              <a
                href="https://www.namankart.com/product"
                target="_blank"
                rel="noopener noreferrer"
              >
                <Button variant="outline" className="gap-2 font-semibold">
                  View All
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </a>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {otherProducts.slice(0, 4).map((item) => (
                <div
                  key={item.id}
                  onClick={() => navigate(`/product/${item.slug}`)}
                  className="group bg-white rounded-2xl border border-stone-200/80 shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden flex flex-col justify-between cursor-pointer"
                >
                  <div className="relative aspect-square overflow-hidden bg-stone-100/60 p-4 flex items-center justify-center">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
                    />
                    <span className="absolute top-3 left-3 bg-gradient-to-r from-orange-600 to-amber-600 text-white text-[11px] font-bold px-2.5 py-1 rounded-full shadow-sm">
                      {item.discount}
                    </span>
                  </div>

                  <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                    <div>
                      <span className="text-[11px] font-semibold uppercase text-amber-700 tracking-wider">
                        {item.category}
                      </span>
                      <h4 className="font-semibold text-stone-900 text-sm line-clamp-1 mt-0.5 group-hover:text-orange-700 transition-colors">
                        {item.name}
                      </h4>
                    </div>

                    <div className="pt-2 border-t border-stone-100 flex items-center justify-between gap-2">
                      <div className="flex items-baseline gap-1">
                        <span className="font-extrabold text-stone-900 text-base">
                          ₹{item.price.toLocaleString("en-IN")}
                        </span>
                        <span className="text-xs text-stone-400 line-through">
                          ₹{item.originalPrice.toLocaleString("en-IN")}
                        </span>
                      </div>

                      <Button
                        size="sm"
                        className="bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded-xl text-xs gap-1 shadow-sm shrink-0"
                      >
                        Order
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default ProductDetails;
