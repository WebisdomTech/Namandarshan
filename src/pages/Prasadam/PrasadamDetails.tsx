import { useParams, useNavigate, useLocation } from "react-router-dom";
import { toast } from "sonner";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SEO from "@/components/SEO";
import { Badge } from "@/components/ui/badge";
import { MapPin, CheckCircle2, ShoppingBag, Loader2, ChevronRight, ShoppingCart, Plus, Minus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useState, useEffect } from "react";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Link } from "react-router-dom";
import PrasadamCard from "./components/PrasadamCard";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

import { getApiUrl } from "@/utils/api";
import { ShareGuide } from "@/components/common/ShareGuide";
import { useAuth } from "@/context/AuthContext";
import { getLoginUrl } from "@/utils/authRouting";
import { useCart } from "@/context/CartContext";
import { usePageSchema } from "@/seo/schema/PageSchemaContext";
import { isValidMobileNumber, isValidEmail, normalizePrefilledMobile, sanitizeMobileNumber } from "@/utils/validation";
import RichTextRenderer from "@/components/common/RichTextRenderer";
import { stripHtmlToText } from "@/utils/stripHtml";



const cleanTempleName = (name: string) => {
  if (!name) return "";
  const cleaned = stripHtmlToText(name);

  const overrides: Record<string, string> = {
    "Shri Nathji": "Chhapan Bhog Shri Nathji",
    "Divine Mahaprasadam": "Divine Mahaprasadam Shri Krishna",
    "Ganga Maiya": "Ganga Maiya Haridwar",
    "Jagannath Puri": "Jagannath Puri",
    "Kashi Vishwanath": "Kashi Vishwanath",
    "Iskcon Vrindavan": "Iskcon Vrindavan",
    "Maa Kalka Ji": "Maa Kalka Ji",
    Mahakaleshwar: "Mahakaleshwar",
    "Mata Jhandewali": "Mata Jhandewali",
    "Mata Vaishno Devi": "Mata Vaishno Devi",
    Nageshwar: "Nageshwar Jyotirlinga",
    "Prem Mandir": "Prem Mandir Vrindavan",
    "Shri Krishna Janmabhoomi": "Shri Krishna Janmabhoomi",
    Brihadeeswarar: "Brihadeeswarar Temple",
    Brihadeswara: "Brihadeeswarar Temple",
    "Ram Lalla": "Ram Lalla Ayodhya",
    "Kanaji Laddu": "Kanaji Laddu Shaktipeeth",
    "Golden Cave": "Golden Cave Temple",
    "Sacred Laddu": "Sacred Laddu & Pedha",
    Somnath: "Somnath",
    "Sri Podalamma": "Sri Podalamma Temple",
    "Sri Padmavathi": "Tiruchanur Sri Padmavathi",
    Bhairava: "Swarna Akarshana Bhairava",
    "Tirumala Tirupati": "Tirumala Tirupati Balaji",
    Neelkanth: "Shree Neelkanth Mahadev Temple",
    Dharmasthala: "Shri Kshetra Dharmasthala Manjunatha Swamy Temple",
    "Ram Janmabhoomi": "Shri Ram Janmabhoomi",
    Suchindram: "Suchindram Temple",
    Meenakshi: "Meenakshi Temple",
    Rameshwaram: "Rameshwaram Temple",
    Kedarnath: "Kedarnath Temple",
    Badrinath: "Badrinath Temple",
    Srisailam: "Srisailam Temple",
    Kukke: "Kukke Subramanya",
    Mangalagiri: "Mangalagiri Lakshmi Narasimha",
    Shirdi: "Shirdi Sai Baba",
    Trimbakeshwar: "Trimbakeshwar",
    Yadadri: "Yadadri Lakshmi Narasimha",
    Malyadri: "Sri Malyadri Lakshmi Narasimha Swamy Temple",
    Ekambaranathar: "Arulmigu Ekambaranathar Temple",
    "Tirupati Balaji": "Tirupati Balaji",
  };

  for (const [key, value] of Object.entries(overrides)) {
    if (cleaned.includes(key)) return value;
  }

  let base = cleaned.split("(")[0].trim();
  return base.replace(/[.]$/, "");
};

const cleanPrasadamName = (name: string, templeName: string) => {
  if (!name) return "";
  const cleanedName = stripHtmlToText(name);
  const cleanedTemple = stripHtmlToText(templeName);

  const mapping: Record<string, string> = {
    nathji: "Chhappan Bhog",
    "divine mahaprasadam": "Mathura Peda",
    "ganga maiya": "Mishri Prasad",
    jagannath: "Jagannath Khaja",
    "kashi vishwanath": "Rabri Peda",
    vrindavan: "Makhan Mishri",
    kalka: "Boondi Ladoo",
    mahakaleshwar: "Dry Fruit Laddu",
    jhandewali: "Besan Ladoo",
    "vaishno devi": "Mishri Prasad",
    nageshwar: "Churma Ladoo",
    "krishna janmabhoomi": "Makhan Mishri",
    "ram janmabhoomi": "Besan Ladoo",
    "prem mandir": "Mathura Peda",
    brihadeeswarar: "Puliyodarai (Tamarind Rice)",
    brihadeswara: "Puliyodarai (Tamarind Rice)",
    "ram lalla": "Besan Ladoo",
    kanaji: "Kanaji Laddu",
    "golden cave": "Coconut Laddu",
    "sacred laddu": "Temple Laddu",
    neelkanth: "Bhang Prasad",
    dharmasthala: "Anna Prasada (Free Meal / Bhojan)",
    ekambaranathar: "Puliyodarai (Tamarind Rice)",
    malyadri: "Sacred Laddu and Pulihora (Tamarind Rice)",
    somnath: "Magas Laddu",
    podalamma: "Pulihora",
    padmavathi: "Laddu",
    bhairava: "Laddu",
    tirumala: "Tirupati Laddu",
    suchindram: "Panchamrit",
    meenakshi: "Laddu",
    rameshwaram: "Panchamrit",
    kedarnath: "Dry Fruits Prasad",
    badrinath: "Mishri",
    srisailam: "Laddu",
    kukke: "Laddu",
    mangalagiri: "Panakam",
    shirdi: "Peda",
    trimbakeshwar: "Panchamrit",
    yadadri: "Laddu",
    "tirupati balaji": "Tirupati Laddu",
  };

  const templeKey = Object.keys(mapping).find((key) =>
    cleanedTemple.toLowerCase().includes(key),
  );
  if (templeKey) return mapping[templeKey];

  const sentenceSplitters =
    /\b(is|are)\s+(?:the|primarily\s+known\s+as|primarily\s+offered\s+as|typically\s+featuring|featuring|typically\s+offering)\s*(?:the)?\s*/i;
  if (cleanedName.length > 45 && sentenceSplitters.test(cleanedName)) {
    const parts = cleanedName.split(sentenceSplitters);
    let clean = parts[parts.length - 1].trim();
    clean = clean.split(/[.!(]/)[0].trim();
    return clean;
  }
  return cleanedName.trim();
};

const PrasadamDetails = () => {
  const { slug: rawSlug } = useParams();
  const slug = rawSlug ? rawSlug.replace(/\/+$/, "") : "";
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const [agreed, setAgreed] = useState(false);
  const [prasadam, setPrasadam] = useState<any>(null);

  // Feeds the shared route graph. Product/Offer stay disabled: this page renders
  // no price, currency or availability, so there is nothing to support the claim.
  const shortPrasadamTitle = prasadam?.title ? cleanPrasadamName(prasadam.title, prasadam.templeName || '') : '';

  // Enable Product and Offer only after every required property is present and visible;
  // otherwise, product stays strictly disabled: { enabled: false }
  const hasEveryProductProperty = Boolean(
    prasadam &&
    (shortPrasadamTitle || prasadam.name || prasadam.title) &&
    (prasadam.description || prasadam.seoDescription) &&
    (prasadam.images?.length || prasadam.image) &&
    prasadam.sku &&
    prasadam.showOffer === true &&
    prasadam.price !== undefined &&
    Number(prasadam.price) > 0 &&
    prasadam.priceCurrency &&
    prasadam.availability
  );

  usePageSchema(
    prasadam
      ? {
        pageType: "prasadamDetail" as const,
        canonical: `https://namandarshan.com/prasadam/${slug}`,
        title: `${prasadam.title} Assistance`,
        description:
          prasadam.seoDescription ||
          stripHtmlToText(prasadam.description) ||
          `Current information about requesting ${prasadam.title} assistance, including availability and fulfilment conditions.`,
        breadcrumbs: [
          { name: "Home", url: "https://namandarshan.com/" },
          { name: "Prasadam", url: "https://namandarshan.com/prasadam" },
          { name: shortPrasadamTitle || prasadam.title, url: `https://namandarshan.com/prasadam/${slug}` },
        ],
        product: hasEveryProductProperty
          ? {
            enabled: true,
            name: shortPrasadamTitle || prasadam.name || prasadam.title,
            description: prasadam.seoDescription || stripHtmlToText(prasadam.description),
            images: prasadam.images || [prasadam.image],
            sku: prasadam.sku,
            showOffer: true,
            price: Number(prasadam.price),
            priceCurrency: prasadam.priceCurrency,
            availability: prasadam.availability,
          }
          : { enabled: false },
        faqsVisible: Boolean(prasadam.faqs?.length),
        faqs: prasadam.faqs || [],
      }
      : null
  );
  const [quantity, setQuantity] = useState(1);
  const [pageLoading, setPageLoading] = useState(true);
  const [loginPopUp, setLoginPopUp] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    mobile: "",
    email: "",
    whatsapp: "",
  });

  useEffect(() => {
    if (user) {
      setFormData((prev) => ({
        ...prev,
        name: user.name || prev.name,
        email: user.email || prev.email,
        mobile: normalizePrefilledMobile(user.mobile || (user as any).phone) || prev.mobile,
      }));
    }
  }, [user]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { id, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [id]: id === "mobile" ? sanitizeMobileNumber(value) : value,
    }));
  };

  useEffect(() => {
    if (slug === "the-most-traditional-and-sacred-offering-is-the-neelkanth-maha-prasad-dry-fruit-mishri--panchamrit-and-bael-patra-wood-apple-leaves-prasadam") {
      navigate("/prasadam/shree-neelkanth-mahadev-temple-bhang-prasad", { replace: true });
    } else if (slug === "73") {
      navigate("/prasadam/shree-ji-mahaprabhu-prasad-from-dwarkadhish-temple", { replace: true });
    }
  }, [slug, navigate]);

  // Fetch Prasadam Details
  useEffect(() => {
    const fetchPrasadam = async () => {
      if (!slug) return;

      try {
        const response = await fetch(getApiUrl(`/api/prasadams/${slug}`));
        if (response.ok) {
          const data = await response.json();
          setPrasadam(data);
        } else {
          setPrasadam(null);
        }
      } catch (error) {
        console.error("Failed to fetch prasadam details:", error);
      } finally {
        setPageLoading(false);
      }
    };

    fetchPrasadam();
  }, [slug, navigate]);

  // Fetch related prasadams for "Other Divine Offerings" section
  const [otherPrasadams, setOtherPrasadams] = useState([]);
  useEffect(() => {
    const fetchOthers = async () => {
      try {
        const response = await fetch(getApiUrl("/api/prasadams"));
        if (response.ok) {
          const data = await response.json();
          setOtherPrasadams(data);
        }
      } catch (error) {
        console.error("Failed to fetch other prasadams:", error);
      }
    };
    fetchOthers();
  }, []);

  if (pageLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50">
        <Loader2 className="w-10 h-10 animate-spin text-orange-500" />
      </div>
    );
  }

  if (!prasadam) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50">
        <SEO title="Prasadam Not Found - Naman Darshan" />
        <div className="text-center">
          <h2 className="text-2xl font-bold text-stone-900 mb-4">
            Prasadam Not Found
          </h2>
          <Button onClick={() => navigate("/prasadam")}>
            Back to Prasadam
          </Button>
        </div>
      </div>
    );
  }

  const displayTempleName = cleanTempleName(prasadam.templeName);
  const displayPrasadamName = cleanPrasadamName(
    prasadam.title,
    prasadam.templeName,
  );
  const isYadadri = Boolean(
    prasadam?.slug?.toLowerCase().includes("yadadri") ||
    prasadam?.id?.toLowerCase().includes("yadadri") ||
    prasadam?.title?.toLowerCase().includes("yadadri") ||
    prasadam?.templeName?.toLowerCase().includes("yadadri")
  );
  const basePrice = isYadadri ? 3999 : 501;

  const handleAddToCart = () => {
    if (!formData.name.trim()) {
      toast.error("Please enter your full name.");
      return;
    }
    if (!isValidMobileNumber(formData.mobile, true)) {
      toast.error("Please enter a valid 10-digit mobile number.");
      return;
    }
    if (!isValidEmail(formData.email, false)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    if (formData.name || formData.email || formData.mobile) {
      const itemTotal = basePrice * quantity;
      fetch(getApiUrl("/api/crm/leads/public"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leadInformation: {
            name: formData.name.trim() || "Unknown",
            email: formData.email.trim(),
            source: "website",
          },
          contactDetails: {
            mobile: formData.mobile.trim() || "Unknown",
          },
          templeAndDate: {
            temple: prasadam?.templeName || "Unknown",
            serviceType: "prasadam",
          },
          intent: "add_to_cart",
          bookingDetails: {
            amount: itemTotal,
            quantity: quantity,
            prasadamId: prasadam?.id || prasadam?._id,
            items: [
              {
                id: prasadam?.id || prasadam?._id,
                title: prasadam?.title,
                price: basePrice,
                quantity: quantity,
              }
            ]
          },
          revenue: itemTotal,
          pricing: {
            subtotal: itemTotal,
            totalAmount: itemTotal,
          },
          paymentTracking: {
            totalAmount: itemTotal,
            paidAmount: 0,
            remainingAmount: itemTotal,
            panditPayoutStatus: "pending",
          },
        }),
      }).catch((err) => console.error("Lead submission failed", err));
    }

    addToCart({
      id: prasadam.id || prasadam._id,
      title: prasadam.title,
      templeName: prasadam.templeName,
      image: prasadam.image,
      price: basePrice,
      quantity,
    });

    toast.success("✓ Prasadam added to cart", {
      icon: <ShoppingCart className="w-4 h-4 text-orange-600" />
    });
  };

  const handleOrderNow = () => {
    if (!formData.name.trim()) {
      toast.error("Please enter your full name.");
      return;
    }
    if (!isValidMobileNumber(formData.mobile, true)) {
      toast.error("Please enter a valid 10-digit mobile number.");
      return;
    }
    if (!isValidEmail(formData.email, false)) {
      toast.error("Please enter a valid email address.");
      return;
    }

    if (formData.name || formData.email || formData.mobile) {
      const itemTotal = basePrice * quantity;
      fetch(getApiUrl("/api/crm/leads/public"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          leadInformation: {
            name: formData.name.trim() || "Unknown",
            email: formData.email.trim(),
            source: "website",
          },
          contactDetails: {
            mobile: formData.mobile.trim() || "Unknown",
          },
          templeAndDate: {
            temple: prasadam?.templeName || "Unknown",
            serviceType: "prasadam",
          },
          intent: "buy_now",
          bookingDetails: {
            amount: itemTotal,
            quantity: quantity,
            prasadamId: prasadam?.id || prasadam?._id,
            items: [
              {
                id: prasadam?.id || prasadam?._id,
                title: prasadam?.title,
                price: basePrice,
                quantity: quantity,
              }
            ]
          },
          revenue: itemTotal,
          pricing: {
            subtotal: itemTotal,
            totalAmount: itemTotal,
          },
          paymentTracking: {
            totalAmount: itemTotal,
            paidAmount: 0,
            remainingAmount: itemTotal,
            panditPayoutStatus: "pending",
          },
        }),
      }).catch((err) => console.error("Lead submission failed", err));
    }

    navigate("/checkout", {
      state: {
        buyNowItem: {
          id: prasadam.id || prasadam._id,
          title: prasadam.title,
          templeName: prasadam.templeName,
          image: prasadam.image,
          price: basePrice,
          quantity,
        },
        formData: {
          ...formData,
          name: formData.name.trim(),
          mobile: formData.mobile.trim(),
          email: formData.email.trim(),
          whatsapp: formData.whatsapp || formData.mobile.trim(),
        },
      },
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-stone-50">
      <SEO
        title={
          prasadam.seoTitle || `${prasadam.title} - ${prasadam.templeName}`
        }
        description={
          prasadam.seoDescription ||
          `Order ${prasadam.title} from ${prasadam.templeName}. ${stripHtmlToText(prasadam.description)}`
        }
        keywords={
          prasadam.seoKeywords || [
            "Prasadam",
            prasadam.title,
            prasadam.templeName,
            "Online Prasadam",
            "Home Delivery",
          ]
        }
        image={prasadam.image}
      />
      <Header />
      <main className="flex-grow pt-40 md:pt-48 lg:pt-52 pb-16">
        <div className="container mx-auto px-4 max-w-6xl">
          {/* Breadcrumb and Share */}
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-12">
            <div className="flex items-center gap-2 text-sm text-stone-500">
              <Link to="/" className="hover:text-orange-600 transition-colors">
                Home
              </Link>
              <ChevronRight className="w-4 h-4" />
              <Link
                to="/prasadam"
                className="hover:text-orange-600 transition-colors"
              >
                Prasadam
              </Link>
              <ChevronRight className="w-4 h-4" />
              <span className="text-stone-900 font-medium">
                {displayPrasadamName || stripHtmlToText(prasadam.title)}
              </span>
            </div>
            <ShareGuide
              pageTitle={displayPrasadamName || stripHtmlToText(prasadam.title)}
              description={
                stripHtmlToText(prasadam.seoDescription) || stripHtmlToText(prasadam.description)?.slice(0, 160)
              }
            />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Left Column: Image and Details */}
            <div className="space-y-8">
              {/* Product Image */}
              <div className="rounded-3xl overflow-hidden shadow-xl bg-white relative aspect-square md:aspect-auto md:h-[500px] border border-stone-100">
                <img
                  src={prasadam.image}
                  alt={displayPrasadamName || stripHtmlToText(prasadam.title)}
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-6 left-6">
                  <Badge className="bg-white/90 text-stone-900 hover:bg-white backdrop-blur-md px-4 py-2 text-base shadow-sm">
                    <MapPin className="w-4 h-4 mr-2 text-orange-600" />
                    {stripHtmlToText(prasadam.location)}
                  </Badge>
                </div>
              </div>

              {/* Description */}
              <div className="bg-white rounded-3xl p-8 shadow-sm border border-stone-100">
                <div>
                  <h1 className="font-display text-3xl md:text-4xl font-bold text-stone-900 mb-2">
                    {displayPrasadamName}
                  </h1>
                </div>
                <p className="text-lg text-orange-600 font-medium mb-6">
                  {displayTempleName || stripHtmlToText(prasadam.templeName)}
                </p>
                <RichTextRenderer
                  content={prasadam.description}
                  className="text-stone-700 text-lg leading-relaxed mb-6"
                />
              </div>

              {/* Inclusions / What's Inside */}
              {prasadam.inclusions && (
                <div className="bg-white rounded-3xl p-8 shadow-sm border border-stone-100">
                  <h2 className="font-display text-2xl font-bold text-stone-900 mb-6 flex items-center gap-3">
                    <ShoppingBag className="w-6 h-6 text-orange-600" />
                    What's Inside {displayPrasadamName || stripHtmlToText(prasadam.title)} Package?
                  </h2>
                  <div className="space-y-6">
                    {prasadam.inclusions.map((inc: any, idx: number) => {
                      const itemText = typeof inc === "string" ? inc : (inc?.item || "");
                      const cleanText = stripHtmlToText(itemText);
                      const hasColon = cleanText.includes(":");
                      return (
                        <div key={idx} className="flex gap-4">
                          <div className="flex-shrink-0 mt-1">
                            <CheckCircle2 className="w-6 h-6 text-green-600" />
                          </div>
                          <div>
                            {hasColon ? (
                              <div className="text-lg leading-relaxed">
                                <h3 className="font-bold text-stone-900 inline">
                                  {cleanText.split(":")[0]}:
                                </h3>
                                <span className="text-stone-700 ml-1">
                                  {cleanText.split(":").slice(1).join(":")}
                                </span>
                              </div>
                            ) : (
                              <h3 className="font-bold text-stone-900 text-lg">
                                {cleanText}
                              </h3>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              <p className="text-sm leading-relaxed text-stone-600">
                <strong>Disclaimer:</strong> Prasadam is subject to availability. Shelf life and storage requirements vary by item. We recommend consuming it promptly after delivery. Please confirm availability and product details with our team before ordering.
              </p>

              {/* Significance of Offering */}
              {prasadam.significance && (
                <div className="bg-orange-50/50 rounded-xl p-8 border-l-4 border-orange-500 shadow-sm">
                  <h2 className="font-display text-xl font-bold text-orange-700 mb-6 flex items-center gap-3 uppercase tracking-wide">
                    <span className="text-2xl">🕉️</span>
                    Significance of {displayPrasadamName || stripHtmlToText(prasadam.title)}
                  </h2>
                  <div className="space-y-4">
                    {prasadam.significance.map((sig: any, idx: number) => (
                      <div key={idx}>
                        <div className="text-stone-700 text-lg leading-relaxed">
                          {sig.item && (
                            <h3 className="font-bold text-stone-900 inline mr-1.5">
                              {stripHtmlToText(sig.item)}:
                            </h3>
                          )}
                          <RichTextRenderer
                            content={sig.description}
                            className="inline text-stone-700 text-lg leading-relaxed [&>p]:inline [&>p]:mb-0 [&>p+p]:block [&>p+p]:mt-2"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>

            {/* Right Column: Form & Add to Cart / Buy Now */}
            <div className="lg:sticky lg:top-32 h-fit">
              <div className="bg-orange-50/30 rounded-3xl border border-orange-100 overflow-hidden shadow-xl">
                {/* Header */}
                <div className="bg-orange-50/60 p-6 md:p-8 border-b border-orange-100">
                  <h3 className="font-display text-2xl font-bold text-stone-900 mb-1">
                    Order {displayPrasadamName} 🛍️
                  </h3>
                  <p className="text-stone-600">Get divine blessings delivered home.</p>
                </div>

                <div className="p-6 md:p-8 space-y-6 bg-white">
                  {/* Number of Boxes */}
                  <div>
                    <Label className="text-stone-700 font-bold text-xs uppercase tracking-wider mb-3 block">Number of Boxes</Label>
                    <div className="flex items-center gap-4">
                      <button type="button" onClick={() => setQuantity(Math.max(1, quantity - 1))} className="w-12 h-12 flex items-center justify-center rounded-xl border border-stone-200 text-stone-600 hover:bg-stone-50 transition-colors">
                        <Minus className="w-4 h-4" />
                      </button>
                      <div className="flex-1 h-12 flex items-center justify-center rounded-xl border border-stone-200 bg-stone-50/50 font-bold text-stone-900">
                        {quantity}
                      </div>
                      <button type="button" onClick={() => setQuantity(quantity + 1)} className="w-12 h-12 flex items-center justify-center rounded-xl border border-stone-200 text-stone-600 hover:bg-stone-50 transition-colors">
                        <Plus className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Full Name */}
                  <div className="space-y-2">
                    <Label htmlFor="name" className="text-stone-700 font-bold text-xs uppercase tracking-wider">
                      Full Name *
                    </Label>
                    <Input
                      id="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      className="h-12 rounded-xl bg-stone-50/50 border-stone-200 focus-visible:ring-orange-500 focus-visible:border-orange-500"
                      placeholder="Enter your full name"
                    />
                  </div>

                  {/* Email Address */}
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-stone-700 font-bold text-xs uppercase tracking-wider">
                      Email Address (Optional)
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className="h-12 rounded-xl bg-stone-50/50 border-stone-200 focus-visible:ring-orange-500 focus-visible:border-orange-500"
                      placeholder="Enter your email address"
                    />
                  </div>

                  {/* Mobile Number */}
                  <div className="space-y-2">
                    <Label htmlFor="mobile" className="text-stone-700 font-bold text-xs uppercase tracking-wider">
                      Mobile Number *
                    </Label>
                    <Input
                      id="mobile"
                      type="tel"
                      inputMode="numeric"
                      maxLength={10}
                      value={formData.mobile}
                      onChange={handleInputChange}
                      className="h-12 rounded-xl bg-stone-50/50 border-stone-200 focus-visible:ring-orange-500 focus-visible:border-orange-500"
                      placeholder="10-digit mobile number"
                    />
                  </div>

                  <div className="pt-2 grid grid-cols-2 gap-4">
                    <Button
                      type="button"
                      onClick={handleAddToCart}
                      className="h-14 rounded-xl font-bold bg-white text-orange-600 border-2 border-orange-200 hover:bg-orange-50 transition-colors w-full gap-2 text-sm"
                    >
                      <ShoppingCart className="w-4 h-4 text-orange-600" />
                      Add to Cart
                    </Button>
                    <Button
                      type="button"
                      onClick={handleOrderNow}
                      className="h-14 rounded-xl font-bold bg-orange-600 text-white hover:bg-orange-700 transition-colors shadow-lg shadow-orange-200 w-full flex justify-center items-center gap-2 text-sm"
                    >
                      <ShoppingBag className="w-4 h-4" />
                      Buy Now
                    </Button>
                  </div>

                  {/* Trust Highlights */}
                  <div className="pt-4 border-t border-stone-100 space-y-2.5 text-xs text-stone-600">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>100% Authentic temple-blessed offering</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                      <span>Hygienic sealed packaging for freshness</span>
                    </div>
                  </div>

                  <div className="mt-6 bg-orange-50 p-4 rounded-xl border border-orange-100">
                    <p className="text-sm text-orange-800 text-center font-medium">
                      Need help? <a href="mailto:support@namandarshan.com" className="font-bold hover:underline">Contact Support</a>
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
            <section aria-labelledby="how-to-order-prasadam" className="mt-8 space-y-6">
              <h2
                id="how-to-order-prasadam"
                className="font-display text-2xl md:text-3xl font-bold text-stone-900"
              >
                How to Order Prasadam Online
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {[
                  "Select Your Prasadam",
                  "Submit Your Request",
                  "Confirm Your Order",
                ].map((title, index) => (
                  <div
                    key={title}
                    className="rounded-2xl border border-orange-100 bg-white p-6 shadow-sm"
                  >
                    <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-orange-100 font-bold text-orange-700">
                      {index + 1}
                    </div>
                    <h3 className="font-display text-lg font-bold text-stone-900">
                      Step {index + 1}: {title}
                    </h3>
                  </div>
                ))}
              </div>
              <p className="text-sm leading-relaxed text-stone-600">
                <strong>Note:</strong> Once we receive your order, we will dispatch the prasadam and share the tracking details with you.
              </p>
            </section>
        </div>

        {/* Devotee Experiences */}
        {prasadam.reviews && (
          <div className="container mx-auto px-4 max-w-6xl mt-24">
            <h2 className="font-display text-3xl font-bold text-stone-900 mb-8">
              Devotee Experiences
            </h2>
            <div className="grid md:grid-cols-2 gap-6">
              {prasadam.reviews.map((review: any, idx: number) => (
                <div
                  key={idx}
                  className="bg-stone-50 p-6 rounded-3xl border border-stone-100"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h4 className="font-bold text-stone-900 inline-block mr-2">
                        {stripHtmlToText(review.name)},
                      </h4>
                      <span className="text-stone-500 text-sm">
                        {stripHtmlToText(review.location)}
                      </span>
                    </div>
                    <div className="flex text-yellow-400">
                      {[...Array(review.rating || 5)].map((_, i) => (
                        <svg
                          key={i}
                          xmlns="http://www.w3.org/2000/svg"
                          viewBox="0 0 24 24"
                          fill="currentColor"
                          className="w-4 h-4"
                        >
                          <path
                            fillRule="evenodd"
                            d="M10.788 3.21c.448-1.077 1.976-1.077 2.424 0l2.082 5.007 5.404.433c1.164.093 1.636 1.545.749 2.305l-4.117 3.527 1.257 5.273c.271 1.136-.964 2.033-1.96 1.425L12 18.354 7.373 21.18c-.996.608-2.231-.29-1.96-1.425l1.257-5.273-4.117-3.527c-.887-.76-.415-2.212.749-2.305l5.404-.433 2.082-5.006z"
                            clipRule="evenodd"
                          />
                        </svg>
                      ))}
                    </div>
                  </div>
                  <div className="text-stone-700 text-lg italic leading-relaxed">
                    “<RichTextRenderer content={review.comment} className="inline italic [&>p]:inline [&>p]:mb-0 [&>p+p]:block [&>p+p]:mt-2" />”
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Frequently Asked Questions */}
        {prasadam.faqs && (
          <div className="container mx-auto px-4 max-w-3xl mt-24">
            <h2 className="font-display text-3xl font-bold text-stone-900 mb-8 text-center">
              Common Questions About {displayPrasadamName || stripHtmlToText(prasadam.title)}
            </h2>
            <Accordion type="single" collapsible className="w-full">
              {prasadam.faqs.map((faq: any, idx: number) => (
                <AccordionItem
                  key={idx}
                  value={`item-${idx}`}
                  className="border-b border-stone-200"
                >
                  <AccordionTrigger className="text-left font-medium text-stone-900 hover:text-orange-600 text-lg py-4">
                    <span>{stripHtmlToText(faq.question)}</span>
                  </AccordionTrigger>
                  <AccordionContent
                    forceMount={true}
                    className="text-stone-600 leading-relaxed pb-6 text-base"
                  >
                    <RichTextRenderer content={faq.answer} />
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>

          </div>

        )}

        {/* Other Divine Offerings */}
        <div className="container mx-auto px-4 max-w-6xl mt-24">
          <p className="text-center text-xs text-stone-500 mt-4 flex items-center justify-center gap-2 pb-12">
            Our service assists you in procuring Prasadam from the temple or vendors. As an independent platform, we simply manage the logistics of your request."
          </p>
          <div className="flex items-center justify-between mb-12">
            <div className="h-1 flex-grow mr-6 bg-gradient-to-l from-orange-200 to-transparent rounded-full" />
            <h2 className="font-display text-3xl md:text-4xl font-bold text-stone-900 text-center">
              Other Divine Offerings
            </h2>
            <div className="h-1 flex-grow mx-6 bg-gradient-to-r from-orange-200 to-transparent rounded-full" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {otherPrasadams
              .filter((p: any) => p.slug !== slug && p.id !== prasadam.id)
              .map((item: any) => (
                <PrasadamCard key={item.id} {...item} />
              ))}
          </div>

          <Dialog open={loginPopUp} onOpenChange={setLoginPopUp}>
            <DialogContent className="sm:max-w-md">
              <DialogHeader>
                <DialogTitle>Login Required</DialogTitle>
                <DialogDescription>
                  Please login to continue with your booking and order
                  placement.
                </DialogDescription>
              </DialogHeader>

              <div className="flex justify-end gap-2 mt-4">
                <Button variant="outline" onClick={() => setLoginPopUp(false)}>
                  Cancel
                </Button>

                <Button
                  onClick={() => {
                    setLoginPopUp(false);
                    navigate(getLoginUrl(location), { replace: true });
                  }}
                >
                  Login
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default PrasadamDetails;