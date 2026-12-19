
import React, { useState, useEffect } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { toast } from "sonner";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { MapPin, Loader2, ArrowRight, Trash2, Sparkles, ShieldCheck, Upload, FileText, X, ExternalLink, Plus, ShoppingBag, Info, Receipt } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { getApiUrl, getApiBaseUrl } from "@/utils/api";
import { indianStates } from "@/utils/indianStates";
import { useCart, CartItem } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { LoginModal } from "@/components/auth/LoginModal";
import { isValidEmail, isValidMobileNumber, normalizeDevoteeEmail, normalizePrefilledMobile, sanitizeMobileNumber } from "@/utils/validation";
import { loadRazorpay } from "@/utils/razorpay";
import { getBookingAttributionPayload } from "@/utils/utm";
import { prepareAadhaarDataUrl } from "@/utils/aadhaarUpload";
import { PRODUCTS_DATA } from "@/pages/Product/data";

const Checkout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { cartItems, clearCart, addToCart } = useCart();
  const { user } = useAuth();
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  const buyNowItemState = location.state?.buyNowItem || (location.state?.product ? {
    id: location.state.product.id,
    title: location.state.product.title,
    templeName: location.state.product.location || location.state.product.category || "Sacred Offering",
    image: location.state.product.image,
    price: location.state.product.price || 501,
    quantity: 1,
    isProduct: PRODUCTS_DATA.some((p) => p.id === location.state.product.id) || !String(location.state.product.title).toLowerCase().includes("prasad"),
  } : null);

  const isBuyNowRef = !!buyNowItemState;

  const [checkoutItems, setCheckoutItems] = useState<CartItem[]>(
    buyNowItemState ? [buyNowItemState] : cartItems
  );

  // Sync with cartItems if NOT in buyNow mode and cart changes (e.g., loaded from storage)
  useEffect(() => {
    if (!buyNowItemState) {
      setCheckoutItems(cartItems);
    }
  }, [cartItems, buyNowItemState]);

  // Restore pending checkout if redirected back from login
  useEffect(() => {
    const pending = sessionStorage.getItem("namandarshan_pending_checkout");
    if (pending && user) {
      try {
        const parsed = JSON.parse(pending);
        if (parsed.checkoutItems) setCheckoutItems(parsed.checkoutItems);
        if (parsed.formData) setFormData(prev => ({ ...prev, ...parsed.formData }));
        sessionStorage.removeItem("namandarshan_pending_checkout");
      } catch (e) {
        console.error("Failed to parse pending checkout", e);
      }
    }
  }, [user]);

  const [isAadhaarAddon, setIsAadhaarAddon] = useState(false);
  const [aadhaarFile, setAadhaarFile] = useState<File | null>(null);
  const [aadhaarFileName, setAadhaarFileName] = useState("");
  const [aadhaarBase64, setAadhaarBase64] = useState("");
  const [isProcessingAadhaar, setIsProcessingAadhaar] = useState(false);
  const [isOtherChargesOpen, setIsOtherChargesOpen] = useState(false);

  const totalQuantity = checkoutItems.reduce((acc, item) => acc + (item.quantity || 1), 0);
  const subtotal = checkoutItems.reduce((acc, item) => acc + (item.price * (item.quantity || 1)), 0);

  // Other charges: ₹198 per quantity (contains service fee, packaging fee, delivery fee, and other charges)
  const otherCharges = checkoutItems.length > 0 ? totalQuantity * 198 : 0;
  const packagingFee = otherCharges;
  const deliveryFee = 0;
  const aadhaarAddonFee = isAadhaarAddon ? 299 : 0;
  const totalAmount = subtotal + otherCharges + aadhaarAddonFee;

  const handleAadhaarFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessingAadhaar(true);
    try {
      const compactDataUrl = await prepareAadhaarDataUrl(file);
      setAadhaarFile(file);
      setAadhaarFileName(file.name);
      setAadhaarBase64(compactDataUrl);
    } catch (err: any) {
      setAadhaarFile(null);
      setAadhaarFileName("");
      setAadhaarBase64("");
      e.target.value = "";
      toast.error(err?.message || "Failed to process Aadhaar card file.");
    } finally {
      setIsProcessingAadhaar(false);
    }
  };

  const incomingAddress = location.state?.formData || location.state?.shippingAddress || {};
  const isAddressPreFilled = Boolean(
    incomingAddress.name?.trim() &&
    incomingAddress.mobile?.trim() &&
    incomingAddress.pincode?.trim() &&
    incomingAddress.address?.trim() &&
    incomingAddress.city?.trim() &&
    incomingAddress.state?.trim()
  );

  const [checkoutStep, setCheckoutStep] = useState(isAddressPreFilled ? 2 : 1);
  const [isLoading, setIsLoading] = useState(false);
  const [agreed, setAgreed] = useState(true);
  const [savedAddresses, setSavedAddresses] = useState<any[]>([]);
  const [suggestedPrasadams, setSuggestedPrasadams] = useState<any[]>([]);
  const [suggestedAddons, setSuggestedAddons] = useState<any[]>([]);

  const [formData, setFormData] = useState({
    name: incomingAddress.name || "",
    mobile: normalizePrefilledMobile(incomingAddress.mobile),
    email: incomingAddress.email || "",
    whatsapp: normalizePrefilledMobile(incomingAddress.whatsapp || incomingAddress.mobile),
    pincode: incomingAddress.pincode || "",
    state: incomingAddress.state || "",
    city: incomingAddress.city || "",
    address: incomingAddress.address || "",
  });

  const [sameAsMobile, setSameAsMobile] = useState(false);
  const [saveAddress, setSaveAddress] = useState(false);
  const [isFetchingLocation, setIsFetchingLocation] = useState(false);
  const [pincodeError, setPincodeError] = useState("");
  const [citySuggestions, setCitySuggestions] = useState<string[]>([]);
  const [isCityDropdownOpen, setIsCityDropdownOpen] = useState(false);
  const [stateSearchQuery, setStateSearchQuery] = useState("");
  const [isStateDropdownOpen, setIsStateDropdownOpen] = useState(false);

  useEffect(() => {
    const fetchSuggestions = async () => {
      try {
        const cartIds = checkoutItems.map((item: any) => item.id);

        // 1. NamanKart Popular Add-Ons (3 Products)
        const namankartAddons = PRODUCTS_DATA.map((p) => ({
          id: p.id,
          title: p.name,
          templeName: p.brand,
          image: p.image,
          price: p.price,
          quantity: 1,
        })).filter((p) => !cartIds.includes(p.id));

        setSuggestedAddons(namankartAddons.slice(0, 3));

        // 2. People Also Ordered (Prasadams)
        try {
          const res = await fetch(getApiUrl("/api/prasadams"));
          if (res.ok) {
            const data = await res.json();
            const availablePrasadams = data
              .map((p: any) => ({
                id: p.id || p._id,
                title: p.title,
                templeName: p.templeName,
                image: p.image,
                price: (p.slug?.toLowerCase().includes("yadadri") || p.id?.toLowerCase().includes("yadadri") || p.title?.toLowerCase().includes("yadadri")) ? 3999 : 501,
                quantity: 1,
              }))
              .filter((p: any) => !cartIds.includes(p.id));

            setSuggestedPrasadams(availablePrasadams.slice(0, 2));
          }
        } catch (e) {
          console.error("Failed to fetch prasadams for people also ordered", e);
        }
      } catch (err) {
        console.error("Failed to fetch suggestions", err);
      }
    };
    fetchSuggestions();
  }, [checkoutItems.length]);

  useEffect(() => {
    // If no items to checkout, send back to cart or home
    if (checkoutItems.length === 0) {
      navigate("/cart", { replace: true });
    }
  }, [checkoutItems.length, navigate]);

  useEffect(() => {
    const saved = localStorage.getItem("namandarshan_saved_addresses");
    if (saved) {
      try {
        const parsedAddresses = JSON.parse(saved);
        setSavedAddresses(parsedAddresses);

        // Auto-fill form data if available and no state data was passed
        if (parsedAddresses && parsedAddresses.length > 0 && !incomingAddress.mobile) {
          setFormData(prev => ({
            ...prev,
            ...parsedAddresses[0],
            mobile: normalizePrefilledMobile(parsedAddresses[0].mobile),
            whatsapp: normalizePrefilledMobile(parsedAddresses[0].whatsapp || parsedAddresses[0].mobile),
          }));
          setSaveAddress(true);
        }
      } catch (e) {
        console.error("Failed to parse saved addresses", e);
      }
    }
  }, [incomingAddress.mobile]);

  useEffect(() => {
    if (sameAsMobile) {
      setFormData((prev) => ({ ...prev, whatsapp: prev.mobile }));
    }
  }, [formData.mobile, sameAsMobile]);

  useEffect(() => {
    const fetchPincodeDetails = async () => {
      if (formData.pincode.length === 6) {
        setIsFetchingLocation(true);
        setPincodeError("");
        try {
          const res = await fetch(getApiUrl(`/api/pincode/${formData.pincode}`));

          if (!res.ok) {
            const errorData = await res.json();
            throw new Error(errorData.error || "Failed to fetch pincode details");
          }
          const data = await res.json();
          if (data && data.length > 0 && data[0].Status === "Success") {
            const postOffices = data[0].PostOffice;
            const firstPostOffice = postOffices[0];
            setFormData((prev) => ({
              ...prev,
              state: firstPostOffice.State,
              city: firstPostOffice.District,
            }));
            const uniqueCities = Array.from(new Set(postOffices.map((po: any) => po.District))) as string[];
            setCitySuggestions(uniqueCities);
          } else {
            setPincodeError("Invalid Pincode");
            setFormData(prev => ({ ...prev, state: "", city: "" }));
            setCitySuggestions([]);
          }
        } catch (error: any) {
          console.error("Error fetching pincode:", error);
          setPincodeError(error.message || "Failed to fetch location details");
          setFormData(prev => ({ ...prev, state: "", city: "" }));
          setCitySuggestions([]);
        } finally {
          setIsFetchingLocation(false);
        }
      } else {
        setFormData(prev => ({ ...prev, state: "", city: "" }));
        setPincodeError("");
        setCitySuggestions([]);
      }
    };
    fetchPincodeDetails();
  }, [formData.pincode]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { id, value } = e.target;
    setFormData({
      ...formData,
      [id]: id === "mobile" ? sanitizeMobileNumber(value) : value,
    });
  };

  const selectAddress = (addr: any) => {
    setFormData({
      name: addr.name || "",
      mobile: normalizePrefilledMobile(addr.mobile),
      email: addr.email || "",
      whatsapp: normalizePrefilledMobile(addr.whatsapp || addr.mobile),
      pincode: addr.pincode || "",
      state: addr.state || "",
      city: addr.city || "",
      address: addr.address || "",
    });
    setCheckoutStep(2);
  };

  // Returns true only when the Razorpay modal was actually opened.
  const handlePayment = async (orderId: string, finalAmount: number, dbOrderId: string, gatewayKey?: string, orderAmountInPaise?: number): Promise<boolean> => {
    // Never open an order-less payment: Razorpay cannot auto-capture payments without an Order ID.
    if (!orderId || typeof orderId !== "string" || !orderId.startsWith("order_")) {
      console.error("Razorpay order id missing from create-payment response.");
      toast.error("Failed to initialize payment gateway. Please try again.");
      return false;
    }

    try {
      const RAZORPAY_KEY = gatewayKey || import.meta.env.VITE_RAZORPAY_KEY_ID || import.meta.env.VITE_RZP_KEY_ID || "";

      const options = {
        key: RAZORPAY_KEY,
        amount: orderAmountInPaise || Math.round(finalAmount * 100),
        currency: "INR",
        order_id: orderId,
        description: isBuyNowRef
          ? `${(checkoutItems[0] as any)?.isProduct ? "Product Order" : "Sacred Offering"} - ${checkoutItems[0]?.title}`
          : `Cart Order (${checkoutItems.length} items)`,
        handler: async function (response: any) {
          try {
            const verifyRes = await fetch(getApiUrl("/api/package/verify-payment"), {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                razorpay_order_id: response.razorpay_order_id,
                razorpay_payment_id: response.razorpay_payment_id,
                razorpay_signature: response.razorpay_signature,
              }),
            });

            if (verifyRes.ok) {
              await fetch(getApiUrl(`/api/bookings/${dbOrderId}/status`), {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  status: "confirmed",
                  paymentStatus: "paid",
                  paymentId: response.razorpay_payment_id,
                  razorpayOrderId: response.razorpay_order_id,
                }),
              }).catch(() => null);

              // Save Address for next time
              const updatedAddresses = [formData, ...savedAddresses.filter(a => a.mobile !== formData.mobile)].slice(0, 3);
              localStorage.setItem("namandarshan_saved_addresses", JSON.stringify(updatedAddresses));

              // If it was a cart checkout, clear cart
              if (!isBuyNowRef) {
                clearCart();
              }

              toast.success("Payment successful!");
              navigate("/order-confirmation", {
                state: {
                  order: { _id: dbOrderId, quantity: totalQuantity },
                  address: formData,
                  prasadam: checkoutItems[0] // passing the first one just for display in confirmation
                }
              });
            } else {
              toast.error("Payment verification failed.");
              setIsLoading(false);
            }
          } catch (error) {
            console.error("Payment verification error:", error);
            toast.error("Something went wrong verifying payment.");
            setIsLoading(false);
          }
        },
        modal: {
          ondismiss: function () {
            // Re-enable the pay button only once the Razorpay modal is closed.
            setIsLoading(false);
            toast.error("Payment cancelled.");
            // Report cancellation to backend so lead status / amount updates to unsuccessful (red)
            if (dbOrderId) {
              fetch(getApiUrl(`/api/bookings/${dbOrderId}/status`), {
                method: "PUT",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  status: "failed",
                  paymentStatus: "failed",
                  error: "Payment cancelled by devotee",
                }),
              }).catch((err) => console.error("Error reporting payment cancellation:", err));
            }
            if (formData.mobile) {
              fetch(getApiUrl("/api/package/payment-failed"), {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                  orderId: formData.mobile,
                  error: "Payment cancelled by devotee",
                }),
              }).catch(() => null);
            }
          },
        },
        prefill: {
          name: formData.name,
          email: formData.email,
          contact: formData.mobile,
        },
        theme: { color: "#ea580c" },
        method: {
          upi: true,
          cards: true,
          netbanking: true,
          wallet: true,
          paylater: true
        },
      };

      await loadRazorpay();
      const rzp = new (window as any).Razorpay(options);

      rzp.on('payment.failed', function (response: any) {
        toast.error(`Payment failed: ${response.error?.description || "Payment failed"}`);
        // Report failure to backend so lead status / amount updates to unsuccessful (red)
        if (dbOrderId) {
          fetch(getApiUrl(`/api/bookings/${dbOrderId}/status`), {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              status: "failed",
              paymentStatus: "failed",
              error: response.error?.description || "Payment failed",
              razorpayOrderId: response.error?.metadata?.order_id,
              paymentId: response.error?.metadata?.payment_id,
            }),
          }).catch((err) => console.error("Error reporting payment failure:", err));
        }
        if (formData.mobile) {
          fetch(getApiUrl("/api/package/payment-failed"), {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              orderId: formData.mobile,
              error: response.error?.description || "Payment failed",
            }),
          }).catch(() => null);
        }
      });

      rzp.open();
      return true;
    } catch (error) {
      console.error("Razorpay integration error:", error);
      toast.error("Could not load payment gateway.");
      return false;
    }
  };

  const processOrder = async () => {
    if (!formData.name.trim()) {
      toast.error("Please enter your full name.");
      setCheckoutStep(1);
      return;
    }
    if (!isValidEmail(formData.email, false)) {
      toast.error("Please enter a valid email address.");
      setCheckoutStep(1);
      return;
    }
    if (!isValidMobileNumber(formData.mobile, true)) {
      toast.error("Please enter a valid 10-digit mobile number.");
      setCheckoutStep(1);
      return;
    }
    if (!formData.pincode.trim() || formData.pincode.length !== 6) {
      toast.error("Please enter a valid 6-digit pincode.");
      setCheckoutStep(1);
      return;
    }
    if (!formData.city.trim() || !formData.state.trim() || !formData.address.trim()) {
      toast.error("Please complete your delivery address.");
      setCheckoutStep(1);
      return;
    }

    if (isAadhaarAddon && isProcessingAadhaar) {
      toast.error("Please wait while your Aadhaar card file is being prepared.");
      return;
    }

    if (isAadhaarAddon && (!aadhaarFile || !aadhaarBase64)) {
      toast.error("Please upload your Aadhaar card to verify your name for the personalized Prasad card, or uncheck the option.");
      return;
    }

    setIsLoading(true);
    // While the Razorpay modal is open, keep the button disabled; modal callbacks reset it.
    let paymentModalOpened = false;

    const isProductItem = (item: CartItem) => PRODUCTS_DATA.some((p) => p.id === item.id) || !!(item as any).isProduct;
    const hasPrasadam = checkoutItems.some((item) => !isProductItem(item));
    const hasProduct = checkoutItems.some(isProductItem);
    const prasadamItem = checkoutItems.find((item) => !isProductItem(item));
    const productAddons = checkoutItems.filter(isProductItem);

    // Derive neutral/accurate order-level type without forcing pure prasadam when products exist
    const orderType = (hasPrasadam && hasProduct) ? "package" : (hasPrasadam ? "prasadam" : "product");

    const orderData = {
      type: orderType,
      serviceId: checkoutItems[0].id,
      serviceName: isBuyNowRef
        ? checkoutItems[0].title
        : checkoutItems.map(item => item.title).join(" + "),
      pricing: {
        subtotal,
        otherCharges,
        packagingFee,
        deliveryFee,
        aadhaarAddonFee,
        totalAmount,
      },
      userDetails: {
        name: formData.name,
        mobile: formData.mobile,
        email: normalizeDevoteeEmail(formData.email, formData.mobile),
        whatsapp: formData.whatsapp,
        address: formData.address,
        city: formData.city,
        pincode: formData.pincode,
        state: formData.state,
      },
      bookingDetails: {
        prasadamId: prasadamItem ? prasadamItem.id : checkoutItems[0].id,
        items: checkoutItems.map((item) => {
          const isProd = isProductItem(item);
          return {
            id: item.id,
            title: item.title,
            templeName: item.templeName,
            price: item.price,
            quantity: item.quantity || 1,
            image: item.image,
            isProduct: isProd,
            serviceType: isProd ? "product" : "prasadam",
            type: isProd ? "product" : "prasadam",
          };
        }),
        addons: productAddons.map((item) => ({
          id: item.id,
          title: item.title,
          templeName: item.templeName,
          price: item.price,
          quantity: item.quantity || 1,
          image: item.image,
        })),
        quantity: totalQuantity,
        isAadhaarAddon,
        aadhaarAddonFee: isAadhaarAddon ? 299 : 0,
        aadhaarCardName: aadhaarFileName || undefined,
        aadhaarCardBase64: aadhaarBase64 || undefined,
      },
      ...getBookingAttributionPayload(),
    };
    localStorage.setItem("phoneNumber", formData.mobile);

    try {
      const res = await fetch(getApiUrl("/api/bookings"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(orderData),
      });

      if (res.ok) {
        const prasadamRes = await res.json();

        const packageItems = checkoutItems.map((item, idx) => {
          const isProd = isProductItem(item);
          return {
            id: item.id,
            slug: item.id,
            productId: item.id,
            serviceId: prasadamRes._id,
            serviceType: isProd ? "product" : "prasadam",
            type: "order",
            isProduct: isProd,
            isAadhaarAddon: Boolean(isAadhaarAddon && idx === 0),
            title: item.title,
            serviceName: item.title,
            name: item.title,
            price: item.price,
            quantity: item.quantity || 1,
            image: item.image,
          };
        });

        const packageData = {
          name: prasadamRes?.userDetails?.name || formData.name,
          phoneNumber: prasadamRes?.userDetails?.mobile || formData.mobile,
          email: prasadamRes?.userDetails?.email || normalizeDevoteeEmail(formData.email, formData.mobile),
          item: packageItems[0],
          items: packageItems,
          totalAmount,
        };

        let packageRes = await fetch(getApiUrl("/api/package"), {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify(packageData),
        });

        if (packageRes.ok) {
          toast.success("Order confirmed! Initializing payment...");

          const paymentRes = await fetch(getApiUrl(`/api/package/${formData.mobile}/create-payment`), {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ amount: totalAmount }),
          });

          if (paymentRes.ok) {
            const paymentData = await paymentRes.json();
            paymentModalOpened = await handlePayment(paymentData.razorpayOrderId, totalAmount, prasadamRes._id, paymentData.key_id || paymentData.key, paymentData.amount);
          } else {
            const payErr = await paymentRes.json().catch(() => null);
            console.error("Payment initialization failed:", paymentRes.status, payErr);
            toast.error(payErr?.error || payErr?.message || "Failed to initialize payment gateway.");
          }
        } else {
          const pkgErr = await packageRes.json().catch(() => null);
          console.error("Package creation failed:", packageRes.status, pkgErr);
          toast.error(pkgErr?.message || pkgErr?.error || "Failed to process package order.");
        }
      } else {
        const errPayload = await res.json().catch(() => null);
        console.error("Booking creation failed:", res.status, errPayload);
        toast.error(errPayload?.error || errPayload?.message || "Failed to create booking.");
      }
    } catch (error) {
      console.error("Order submission error:", error);
      toast.error(
        error instanceof TypeError
          ? "Network error while submitting checkout. If you attached a large file, please try a smaller image."
          : "An error occurred during checkout."
      );
    } finally {
      if (!paymentModalOpened) {
        setIsLoading(false);
      }
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      setIsLoginModalOpen(true);
      return;
    }

    processOrder();
  };

  return (
    <div className="min-h-screen flex flex-col bg-stone-50">
      <Header />
      <main className="flex-grow pt-56 md:pt-64 pb-24 relative overflow-hidden">
        {/* Decorative Background Gradients */}
        <div className="absolute top-0 left-0 w-full h-96 bg-gradient-to-b from-orange-50/50 to-transparent -z-10" />
        <div className="absolute top-20 right-0 w-96 h-96 bg-orange-100/40 rounded-full blur-3xl -z-10" />
        <div className="absolute top-40 left-10 w-72 h-72 bg-red-50/40 rounded-full blur-3xl -z-10" />

        <div className="container mx-auto px-4 max-w-6xl relative z-10">
          <div className="text-center md:text-left mb-10">
            <h1 className="font-display text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-red-600 mb-3">
              Checkout
            </h1>
            <p className="text-stone-500 text-lg">Complete your order securely</p>
          </div>

          <div className="grid lg:grid-cols-12 gap-8 lg:gap-12">

            {/* Left Side: Suggestions / Info */}
            <div className="lg:col-span-4 order-2 lg:order-1 hidden md:block">
              <div className="sticky top-48 space-y-6">

                {/* People Also Ordered Box (Prasadams) */}
                {suggestedPrasadams.length > 0 && (
                  <div className="bg-white/80 backdrop-blur-xl rounded-[2rem] shadow-xl p-6 sm:p-8 border border-white/50">
                    <h3 className="font-display text-2xl font-bold text-stone-900 mb-6 border-b border-stone-100 pb-4">
                      People Also Ordered
                    </h3>
                    <div className="space-y-4">
                      {suggestedPrasadams.map((sp: any, idx: number) => (
                        <div
                          key={idx}
                          className="flex gap-4 items-center bg-stone-50/50 border border-stone-100 rounded-2xl p-4 hover:border-orange-200 transition-colors"
                        >
                          <img
                            src={sp.image}
                            alt={sp.title}
                            className="w-16 h-16 rounded-xl object-cover shadow-sm shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="font-bold text-stone-900 text-sm leading-tight line-clamp-3">
                              {sp.title}
                            </p>
                            <p className="text-orange-600 font-bold text-sm mt-1">
                              ₹{sp.price.toLocaleString("en-IN")}
                            </p>
                          </div>
                          <Button
                            size="sm"
                            onClick={() => {
                              const newItem = {
                                id: sp.id,
                                title: sp.title,
                                templeName: sp.templeName,
                                image: sp.image,
                                price: sp.price,
                                quantity: 1,
                              };
                              addToCart(newItem);
                              setCheckoutItems((prev) => [...prev, newItem]);
                              toast.success(`✓ Added ${sp.title} to your order`);
                            }}
                            className="rounded-xl bg-orange-100 text-orange-700 hover:bg-orange-200 shrink-0 gap-1 font-bold text-xs cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            Add
                          </Button>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Popular Add-On Products Box (NamanKart) */}
                {suggestedAddons.length > 0 && (
                  <div className="bg-white/80 backdrop-blur-xl rounded-[2rem] shadow-xl p-6 sm:p-8 border border-white/50">
                    <div className="border-b border-stone-100 pb-4 mb-6">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800 bg-amber-100/80 px-2.5 py-0.5 rounded-md border border-amber-200/80 inline-block mb-1">
                        Devotional Essentials
                      </span>
                      <h3 className="font-display text-2xl font-bold text-stone-900">
                        Popular Add-Ons
                      </h3>
                    </div>

                    <div className="space-y-4">
                      {suggestedAddons.slice(0, 3).map((sp: any, idx: number) => (
                        <div
                          key={idx}
                          className="flex gap-3.5 items-center bg-stone-50/70 border border-stone-200/80 rounded-2xl p-3.5 hover:border-amber-300 hover:bg-amber-50/30 transition-all group"
                        >
                          <img
                            src={sp.image}
                            alt={sp.title}
                            className="w-16 h-16 rounded-xl object-contain bg-white p-1 shadow-xs shrink-0 group-hover:scale-105 transition-transform"
                          />
                          <div className="flex-1 min-w-0">
                            <span className="text-[10px] font-semibold text-stone-500 uppercase block truncate">
                              {sp.templeName}
                            </span>
                            <p className="font-bold text-stone-900 text-xs sm:text-sm leading-snug line-clamp-2">
                              {sp.title}
                            </p>
                            <p className="text-amber-700 font-extrabold text-sm mt-0.5">
                              ₹{sp.price.toLocaleString("en-IN")}
                            </p>
                          </div>
                          <Button
                            size="sm"
                            onClick={() => {
                              const newItem = {
                                id: sp.id,
                                title: sp.title,
                                templeName: sp.templeName,
                                image: sp.image,
                                price: sp.price,
                                quantity: 1,
                              };
                              addToCart(newItem);
                              setCheckoutItems((prev) => [...prev, newItem]);
                              toast.success(`✓ Added ${sp.title} to your order`);
                            }}
                            className="rounded-xl bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs px-3 py-1.5 shrink-0 gap-1 shadow-xs transition-all cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            Add
                          </Button>
                        </div>
                      ))}
                    </div>

                    {/* Explore More Products CTA Button */}
                    <div className="mt-6 pt-4 border-t border-stone-100 text-center">
                      <a
                        href="https://www.namankart.com/product"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-block w-full"
                      >
                        <Button
                          variant="outline"
                          className="w-full rounded-xl border-amber-300 bg-white hover:bg-amber-50 text-amber-900 hover:text-amber-950 font-bold text-xs sm:text-sm py-2.5 gap-2 shadow-xs transition-all hover:border-amber-400"
                        >
                          Explore More Products
                          <ExternalLink className="w-4 h-4 text-amber-600" />
                        </Button>
                      </a>
                    </div>
                  </div>
                )}

                <div className="bg-white/80 backdrop-blur-xl rounded-[2rem] shadow-xl p-8 border border-white/50">
                  <h3 className="font-display text-2xl font-bold text-stone-900 mb-8 border-b border-stone-100 pb-4">
                    Why Naman Darshan?
                  </h3>

                  <div className="space-y-6">
                    <div className="flex gap-4 items-start">
                      <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center shrink-0">
                        <span className="text-2xl">🕉️</span>
                      </div>
                      <div>
                        <h4 className="font-bold text-stone-900 text-lg">Authentic Prasadam</h4>
                        <p className="text-stone-500 text-sm mt-1 leading-relaxed">Directly from the temple premises, blessed by the deities.</p>
                      </div>
                    </div>

                    <div className="flex gap-4 items-start">
                      <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center shrink-0">
                        <span className="text-2xl">⚡</span>
                      </div>
                      <div>
                        <h4 className="font-bold text-stone-900 text-lg">Fast Delivery</h4>
                        <p className="text-stone-500 text-sm mt-1 leading-relaxed">Carefully packaged and delivered to your doorstep swiftly.</p>
                      </div>
                    </div>

                    <div className="flex gap-4 items-start">
                      <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center shrink-0">
                        <span className="text-2xl">🔒</span>
                      </div>
                      <div>
                        <h4 className="font-bold text-stone-900 text-lg">Secure Payments</h4>
                        <p className="text-stone-500 text-sm mt-1 leading-relaxed">100% secure payment processing with all major options.</p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 bg-orange-50 p-4 rounded-xl border border-orange-100">
                    <p className="text-sm text-orange-800 text-center font-medium">
                      Need help? <a href="mailto:support@namandarshan.com" className="font-bold hover:underline">Contact Support</a>
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Side: Checkout Form & Current Order Items */}
            <div className="lg:col-span-8 order-1 lg:order-2 space-y-6">

              {/* Items in Your Order Summary Card */}
              {checkoutItems.length > 0 && (
                <div className="bg-white/90 backdrop-blur-xl rounded-[2rem] shadow-xl p-6 border border-stone-200/80 ring-1 ring-stone-900/5">
                  <div className="flex items-center justify-between border-b border-stone-100 pb-4 mb-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center text-amber-700">
                        <ShoppingBag className="w-4 h-4" />
                      </div>
                      <div>
                        <h3 className="font-display font-bold text-stone-900 text-lg sm:text-xl">
                          Items in Your Order ({totalQuantity})
                        </h3>
                        <p className="text-xs text-stone-500">
                          Review products currently being ordered
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-extrabold text-amber-900 bg-amber-100/90 px-3 py-1 rounded-full border border-amber-200">
                      Subtotal: ₹{subtotal.toLocaleString("en-IN")}
                    </span>
                  </div>

                  <div className="space-y-3">
                    {checkoutItems.map((item, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between gap-4 bg-stone-50/70 p-3.5 rounded-2xl border border-stone-200/80 shadow-2xs"
                      >
                        <div className="flex items-center gap-3.5 min-w-0">
                          <img
                            src={item.image}
                            alt={item.title}
                            className="w-14 h-14 rounded-xl object-contain bg-white p-1 shadow-2xs shrink-0"
                          />
                          <div className="min-w-0">
                            {item.templeName && (
                              <span className="text-[10px] font-semibold uppercase text-amber-700 block truncate">
                                {item.templeName}
                              </span>
                            )}
                            <p className="font-bold text-stone-900 text-xs sm:text-sm leading-snug line-clamp-1">
                              {item.title}
                            </p>
                            <div className="flex items-center gap-2 text-xs text-stone-500 mt-0.5">
                              <span>Qty: {item.quantity}</span>
                              <span>•</span>
                              <span className="font-semibold text-stone-700">
                                ₹{item.price.toLocaleString("en-IN")} each
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="text-right shrink-0 flex items-center gap-3">
                          <span className="font-extrabold text-stone-900 text-sm sm:text-base">
                            ₹{(item.price * item.quantity).toLocaleString("en-IN")}
                          </span>
                          {checkoutItems.length > 1 && (
                            <button
                              type="button"
                              onClick={() => {
                                const updated = checkoutItems.filter((_, i) => i !== idx);
                                setCheckoutItems(updated);
                                toast.info(`Removed ${item.title}`);
                              }}
                              className="p-1.5 text-stone-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors cursor-pointer"
                              title="Remove item"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="bg-white/90 backdrop-blur-xl rounded-[2rem] shadow-2xl border border-white/50 overflow-hidden ring-1 ring-stone-900/5">
                <Accordion type="single" value={`item-${checkoutStep}`} onValueChange={(v) => setCheckoutStep(Number(v.split("-")[1]))} className="w-full">

                  {/* Step 1: Address */}
                  <AccordionItem value="item-1" className="border-b border-stone-100/80">
                    <AccordionTrigger className="px-6 md:px-10 py-8 hover:bg-orange-50/30 transition-all [&[data-state=open]]:bg-orange-50/50 [&[data-state=open]]:border-b [&[data-state=open]]:border-orange-100 group">
                      <div className="flex items-center gap-4">
                        <span className="w-8 h-8 rounded-full bg-gradient-to-r from-orange-500 to-orange-600 text-white flex items-center justify-center font-bold shadow-md group-hover:scale-110 transition-transform">1</span>
                        <h2 className="text-xl font-bold text-stone-900 group-hover:text-orange-700 transition-colors">Verify your details</h2>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      <div className="p-6 md:p-10 bg-white">

                        {savedAddresses.length > 0 && (
                          <div className="mb-10">
                            <h3 className="text-sm font-bold text-stone-500 uppercase tracking-widest mb-4 flex items-center gap-2">
                              <MapPin className="w-4 h-4 text-orange-400" />
                              Saved Addresses
                            </h3>
                            <div className="grid md:grid-cols-2 gap-4">
                              {savedAddresses.map((addr, idx) => (
                                <div key={idx} className="relative group p-5 border-2 border-stone-100 bg-stone-50/50 rounded-2xl hover:border-orange-400 hover:bg-orange-50/30 hover:shadow-lg transition-all transform hover:-translate-y-1">
                                  <div onClick={() => selectAddress(addr)} className="cursor-pointer flex items-start gap-4 pr-6">
                                    <div className="p-2 bg-white rounded-full shadow-sm group-hover:text-orange-500 text-stone-400 transition-colors">
                                      <MapPin className="w-5 h-5" />
                                    </div>
                                    <div>
                                      <p className="font-bold text-stone-900">{addr.name}</p>
                                      <p className="text-stone-600 text-sm mt-1">{addr.address}</p>
                                      <p className="text-stone-600 text-sm">{addr.city}, {addr.state} - {addr.pincode}</p>
                                      <p className="text-stone-500 text-sm mt-2 font-medium flex items-center gap-2">
                                        <span className="w-2 h-2 rounded-full bg-green-500"></span> {addr.mobile}
                                      </p>
                                    </div>
                                  </div>
                                  <button
                                    type="button"
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      const updated = savedAddresses.filter((_, i) => i !== idx);
                                      setSavedAddresses(updated);
                                      localStorage.setItem("namandarshan_saved_addresses", JSON.stringify(updated));
                                    }}
                                    className="absolute top-4 right-4 p-2 text-stone-300 hover:text-red-500 hover:bg-red-50 rounded-full transition-all z-10 opacity-0 group-hover:opacity-100 focus:opacity-100"
                                    title="Delete Address"
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </button>
                                </div>
                              ))}
                            </div>
                            <div className="relative my-8">
                              <div className="absolute inset-0 flex items-center"><div className="w-full border-t border-stone-200"></div></div>
                              <div className="relative flex justify-center text-sm"><span className="px-4 bg-white text-stone-400 font-medium">OR ADD NEW ADDRESS</span></div>
                            </div>
                          </div>
                        )}

                        <form className="space-y-6">
                          <div className="grid md:grid-cols-2 gap-6">
                            <div className="space-y-2 group">
                              <Label htmlFor="name" className="text-stone-700 font-semibold group-focus-within:text-orange-600 transition-colors">Full Name *</Label>
                              <Input id="name" value={formData.name} onChange={handleInputChange} required className="h-14 rounded-2xl bg-stone-50/50 border-stone-200 focus-visible:ring-orange-500 focus-visible:border-orange-500 transition-all shadow-sm" placeholder="John Doe" />
                            </div>
                            <div className="space-y-2 group">
                              <Label htmlFor="email" className="text-stone-700 font-semibold group-focus-within:text-orange-600 transition-colors">Email (Optional)</Label>
                              <Input id="email" type="email" value={formData.email} onChange={handleInputChange} className="h-14 rounded-2xl bg-stone-50/50 border-stone-200 focus-visible:ring-orange-500 focus-visible:border-orange-500 transition-all shadow-sm" placeholder="john@example.com" />
                            </div>
                          </div>

                          <div className="grid md:grid-cols-2 gap-6">
                            <div className="space-y-2 group">
                              <Label htmlFor="mobile" className="text-stone-700 font-semibold group-focus-within:text-orange-600 transition-colors">Mobile Number *</Label>
                              <Input id="mobile" type="tel" inputMode="numeric" maxLength={10} value={formData.mobile} onChange={handleInputChange} required className="h-14 rounded-2xl bg-stone-50/50 border-stone-200 focus-visible:ring-orange-500 focus-visible:border-orange-500 transition-all shadow-sm" placeholder="10-digit mobile number" />
                            </div>
                            <div className="space-y-2 group relative">
                              <Label htmlFor="pincode" className="text-stone-700 font-semibold group-focus-within:text-orange-600 transition-colors">Pincode *</Label>
                              <div className="relative">
                                <Input id="pincode" value={formData.pincode} onChange={handleInputChange} required className="h-14 rounded-2xl bg-stone-50/50 border-stone-200 focus-visible:ring-orange-500 focus-visible:border-orange-500 transition-all shadow-sm" placeholder="110001" maxLength={6} />
                                {isFetchingLocation && <Loader2 className="w-5 h-5 animate-spin absolute right-4 top-4 text-orange-500" />}
                              </div>
                              {pincodeError && <p className="text-red-500 text-xs mt-1 absolute -bottom-5">{pincodeError}</p>}
                            </div>
                          </div>

                          <div className="grid md:grid-cols-2 gap-6">
                            <div className="space-y-2 group">
                              <Label htmlFor="city" className="text-stone-700 font-semibold group-focus-within:text-orange-600 transition-colors">City *</Label>
                              <div className="relative">
                                <Input id="city" value={formData.city} onChange={handleInputChange} onFocus={() => setIsCityDropdownOpen(true)} onBlur={() => setTimeout(() => setIsCityDropdownOpen(false), 200)} required className="h-14 rounded-2xl bg-stone-50/50 border-stone-200 focus-visible:ring-orange-500 focus-visible:border-orange-500 transition-all shadow-sm" placeholder="Enter City" />
                                {isCityDropdownOpen && citySuggestions.length > 0 && (
                                  <ul className="absolute z-10 w-full mt-2 bg-white/90 backdrop-blur-md border border-stone-100 rounded-2xl shadow-xl max-h-40 overflow-y-auto">
                                    {citySuggestions.map((city, index) => (
                                      <li key={index} className="px-4 py-3 hover:bg-orange-50 cursor-pointer transition-colors" onMouseDown={() => { setFormData(prev => ({ ...prev, city })); setIsCityDropdownOpen(false); }}>{city}</li>
                                    ))}
                                  </ul>
                                )}
                              </div>
                            </div>

                            <div className="space-y-2 group relative">
                              <Label htmlFor="state" className="text-stone-700 font-semibold group-focus-within:text-orange-600 transition-colors">State *</Label>
                              <div className="relative">
                                <Input id="state" value={formData.state} onChange={(e) => { handleInputChange(e); setStateSearchQuery(e.target.value); setIsStateDropdownOpen(true); }} onFocus={() => { setIsStateDropdownOpen(true); setStateSearchQuery(""); }} onBlur={() => setTimeout(() => setIsStateDropdownOpen(false), 200)} required className="h-14 rounded-2xl bg-stone-50/50 border-stone-200 focus-visible:ring-orange-500 focus-visible:border-orange-500 transition-all shadow-sm" placeholder="Select State ▼" />
                                {isStateDropdownOpen && (
                                  <ul className="absolute z-10 w-full mt-2 bg-white/90 backdrop-blur-md border border-stone-100 rounded-2xl shadow-xl max-h-48 overflow-y-auto">
                                    {indianStates.filter(state => state.toLowerCase().includes(stateSearchQuery.toLowerCase())).map((state, index) => (
                                      <li key={index} className="px-4 py-3 hover:bg-orange-50 cursor-pointer transition-colors" onMouseDown={() => { setFormData(prev => ({ ...prev, state })); setIsStateDropdownOpen(false); }}>{state}</li>
                                    ))}
                                    {indianStates.filter(state => state.toLowerCase().includes(stateSearchQuery.toLowerCase())).length === 0 && (
                                      <li className="px-4 py-3 text-stone-500 text-center">No states found</li>
                                    )}
                                  </ul>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="space-y-2 group">
                            <Label htmlFor="address" className="text-stone-700 font-semibold group-focus-within:text-orange-600 transition-colors">Detailed Address *</Label>
                            <Textarea
                              id="address"
                              value={formData.address}
                              onChange={(e) => {
                                handleInputChange(e);
                                e.target.style.height = "auto";
                                e.target.style.height = e.target.scrollHeight + "px";
                              }}
                              required
                              className="min-h-[56px] py-4 rounded-2xl bg-stone-50/50 border-stone-200 focus-visible:ring-orange-500 focus-visible:border-orange-500 transition-all shadow-sm resize-none overflow-hidden"
                              placeholder="House No, Street, Landmark"
                            />
                            <div className="pt-1 flex items-center gap-2">
                              <input
                                type="checkbox"
                                id="saveAddress"
                                checked={saveAddress}
                                onChange={(e) => setSaveAddress(e.target.checked)}
                                className="w-4 h-4 text-orange-600 rounded border-stone-300 focus:ring-orange-500 cursor-pointer"
                              />
                              <label htmlFor="saveAddress" className="text-sm font-medium text-stone-700 cursor-pointer select-none">
                                Save this address for future orders
                              </label>
                            </div>
                          </div>

                          <div className="pt-6">
                            <Button
                              type="button"
                              onClick={() => {
                                if (!formData.name.trim()) {
                                  toast.error("Please enter your full name.");
                                  return;
                                }
                                if (!isValidEmail(formData.email, false)) {
                                  toast.error("Please enter a valid email address.");
                                  return;
                                }
                                if (!isValidMobileNumber(formData.mobile, true)) {
                                  toast.error("Please enter a valid 10-digit mobile number.");
                                  return;
                                }
                                if (!formData.pincode.trim() || formData.pincode.length !== 6) {
                                  toast.error("Please enter a valid 6-digit pincode.");
                                  return;
                                }
                                if (!formData.city.trim()) {
                                  toast.error("Please enter your city.");
                                  return;
                                }
                                if (!formData.state.trim()) {
                                  toast.error("Please select your state.");
                                  return;
                                }
                                if (!formData.address.trim()) {
                                  toast.error("Please enter your detailed address.");
                                  return;
                                }
                                if (saveAddress) {
                                  const newAddresses = [formData, ...savedAddresses.filter(a => a.address !== formData.address || a.pincode !== formData.pincode)];
                                  setSavedAddresses(newAddresses);
                                  localStorage.setItem("namandarshan_saved_addresses", JSON.stringify(newAddresses));
                                }
                                setCheckoutStep(2);
                              }}
                              disabled={!formData.name.trim() || !formData.mobile.trim() || !formData.pincode.trim() || !formData.address.trim() || !formData.city.trim() || !formData.state.trim()}
                              className="w-full h-14 rounded-2xl bg-orange-600 text-white text-lg font-bold hover:bg-orange-700 hover:shadow-lg hover:shadow-orange-500/30 transition-all disabled:bg-stone-300 disabled:shadow-none hover:-translate-y-1"
                            >
                              Continue to Summary
                            </Button>
                          </div>
                        </form>
                      </div>
                    </AccordionContent>
                  </AccordionItem>

                  {/* Step 2: Order Summary & Payment */}
                  <AccordionItem value="item-2" className="border-b-0">
                    <AccordionTrigger className="px-6 md:px-10 py-8 hover:bg-orange-50/30 transition-all [&[data-state=open]]:bg-orange-50/50 group">
                      <div className="flex items-center gap-4">
                        <span className="w-8 h-8 rounded-full bg-gradient-to-r from-orange-500 to-orange-600 text-white flex items-center justify-center font-bold shadow-md group-hover:scale-110 transition-transform">2</span>
                        <h2 className="text-xl font-bold text-stone-900 group-hover:text-orange-700 transition-colors">Order Summary & Payment</h2>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      <div className="p-6 md:p-10 bg-white">
                        <form onSubmit={handleSubmit} className="space-y-8">

                          <div className="bg-stone-50/50 rounded-[1.5rem] p-6 border-2 border-stone-100 space-y-6">
                            <div className="space-y-4">
                              {checkoutItems.map((item, idx) => (
                                <div key={idx} className="flex justify-between items-start border-b border-stone-200/60 pb-4">
                                  <div className="flex gap-4">
                                    <img src={item.image} alt={item.title} className="w-16 h-16 rounded-xl object-contain bg-white p-1 shadow-sm shrink-0" />
                                    <div>
                                      <p className="font-bold text-stone-900 text-base sm:text-lg leading-tight">{item.title}</p>
                                      <p className="text-xs sm:text-sm text-stone-500 mt-1 font-medium bg-white px-2 py-0.5 rounded-full inline-block border border-stone-200">Qty: {item.quantity}</p>
                                    </div>
                                  </div>
                                  <p className="font-bold text-stone-900 text-base sm:text-lg">₹{(item.price * item.quantity).toLocaleString("en-IN")}</p>
                                </div>
                              ))}
                            </div>

                            {/* Mobile-Only Suggested Prasadams (People Also Ordered) */}
                            {suggestedPrasadams.length > 0 && (
                              <div className="md:hidden bg-orange-50/60 border border-orange-200/80 rounded-2xl p-4 my-4 space-y-3">
                                <h4 className="font-display font-bold text-stone-900 text-sm border-b border-orange-200/60 pb-2">
                                  People Also Ordered
                                </h4>
                                <div className="space-y-2.5">
                                  {suggestedPrasadams.map((sp: any, idx: number) => (
                                    <div key={idx} className="flex gap-3 items-center bg-white p-2.5 rounded-xl border border-stone-200 shadow-xs">
                                      <img src={sp.image} alt={sp.title} className="w-12 h-12 rounded-lg object-cover shrink-0" />
                                      <div className="flex-1 min-w-0">
                                        <p className="font-semibold text-stone-900 text-xs line-clamp-1">{sp.title}</p>
                                        <p className="text-orange-600 font-extrabold text-xs mt-0.5">₹{sp.price.toLocaleString("en-IN")}</p>
                                      </div>
                                      <Button
                                        size="sm"
                                        type="button"
                                        onClick={() => {
                                          const newItem = {
                                            id: sp.id,
                                            title: sp.title,
                                            templeName: sp.templeName,
                                            image: sp.image,
                                            price: sp.price,
                                            quantity: 1,
                                          };
                                          addToCart(newItem);
                                          setCheckoutItems((prev) => [...prev, newItem]);
                                          toast.success(`✓ Added ${sp.title} to your order`);
                                        }}
                                        className="h-8 rounded-lg bg-orange-100 text-orange-700 hover:bg-orange-200 font-bold text-[11px] px-2.5 gap-1 shrink-0 cursor-pointer"
                                      >
                                        <Plus className="w-3 h-3" />
                                        Add
                                      </Button>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            {/* Mobile-Only Suggested Add-Ons (NamanKart) */}
                            {suggestedAddons.length > 0 && (
                              <div className="md:hidden bg-amber-50/60 border border-amber-200/80 rounded-2xl p-4 my-4 space-y-3">
                                <div className="flex items-center justify-between border-b border-amber-200/60 pb-2">
                                  <h4 className="font-display font-bold text-stone-900 text-sm flex items-center gap-1.5">
                                    <Sparkles className="w-4 h-4 text-amber-600" />
                                    Popular Add-Ons (Select up to 3)
                                  </h4>
                                </div>

                                <div className="space-y-3">
                                  {suggestedAddons.slice(0, 3).map((sp: any, idx: number) => (
                                    <div key={idx} className="flex gap-3 items-center bg-white p-2.5 rounded-xl border border-stone-200 shadow-xs">
                                      <img src={sp.image} alt={sp.title} className="w-12 h-12 rounded-lg object-contain shrink-0" />
                                      <div className="flex-1 min-w-0">
                                        <p className="font-semibold text-stone-900 text-xs line-clamp-1">{sp.title}</p>
                                        <p className="text-amber-700 font-extrabold text-xs mt-0.5">₹{sp.price.toLocaleString("en-IN")}</p>
                                      </div>
                                      <Button
                                        size="sm"
                                        type="button"
                                        onClick={() => {
                                          const newItem = {
                                            id: sp.id,
                                            title: sp.title,
                                            templeName: sp.templeName,
                                            image: sp.image,
                                            price: sp.price,
                                            quantity: 1,
                                          };
                                          addToCart(newItem);
                                          setCheckoutItems((prev) => [...prev, newItem]);
                                          toast.success(`✓ Added ${sp.title} to your order`);
                                        }}
                                        className="h-8 rounded-lg bg-amber-600 hover:bg-amber-700 text-white font-bold text-[11px] px-2.5 gap-1 shrink-0 cursor-pointer"
                                      >
                                        <Plus className="w-3 h-3" />
                                        Add
                                      </Button>
                                    </div>
                                  ))}
                                </div>

                                <div className="pt-2 text-center">
                                  <a href="https://www.namankart.com/product" target="_blank" rel="noopener noreferrer" className="inline-block w-full">
                                    <Button type="button" variant="outline" className="w-full h-8 text-xs font-bold rounded-lg border-amber-300 text-amber-900 bg-white gap-1">
                                      Explore More Products
                                      <ExternalLink className="w-3.5 h-3.5 text-amber-600" />
                                    </Button>
                                  </a>
                                </div>
                              </div>
                            )}

                            <div className="space-y-3 pt-2 px-2">
                              <div className="flex justify-between text-stone-600 font-medium">
                                <span>Items Subtotal ({totalQuantity} {totalQuantity === 1 ? 'item' : 'items'})</span>
                                <span className="text-stone-800 font-semibold">₹{subtotal.toLocaleString("en-IN")}</span>
                              </div>
                              <div className="flex justify-between items-center text-stone-600 font-medium">
                                <div className="flex items-center gap-1.5">
                                  <span>Other Charges</span>
                                  <button
                                    type="button"
                                    onClick={() => setIsOtherChargesOpen(true)}
                                    className="inline-flex items-center gap-1 text-xs text-orange-600 hover:text-orange-700 hover:underline font-semibold cursor-pointer bg-orange-50 px-2.5 py-0.5 rounded-full border border-orange-200 transition-colors shadow-2xs"
                                    title="Click to view breakdown"
                                  >
                                    <Info className="w-3.5 h-3.5" />
                                    <span>Details</span>
                                  </button>
                                </div>
                                <span className="text-stone-800 font-semibold">₹{otherCharges.toLocaleString("en-IN")}</span>
                              </div>
                              {isAadhaarAddon && (
                                <div className="flex justify-between text-amber-700 font-medium animate-in fade-in duration-200">
                                  <span>Personalized Laminated Prasad Card</span>
                                  <span className="text-amber-800 font-semibold">+₹299</span>
                                </div>
                              )}
                            </div>

                            <div className="border-t-2 border-stone-200/60 pt-6 px-2 flex justify-between items-center">
                              <span className="font-bold text-stone-900 text-xl">Total Payable</span>
                              <span className="font-extrabold text-3xl text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-red-600">₹{totalAmount.toLocaleString("en-IN")}</span>
                            </div>

                            <div className="bg-amber-50/80 border border-amber-200/80 rounded-2xl p-4 flex items-start gap-3 text-amber-900 text-xs sm:text-sm">
                              <Sparkles className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                              <p className="leading-relaxed font-medium">
                                Every Prasad is specially offered at the temple in your name and gotra with a sacred Sankalp before dispatch.
                              </p>
                            </div>

                            <div className="bg-orange-50/50 border border-orange-200/60 rounded-2xl p-5 flex gap-4 text-orange-900 text-sm items-start">
                              <input type="checkbox" id="terms-confirm" checked={agreed} onChange={(e) => setAgreed(e.target.checked)} className="mt-1 w-5 h-5 rounded text-orange-600 focus:ring-orange-500 transition-transform hover:scale-110 cursor-pointer" />
                              <label htmlFor="terms-confirm" className="leading-relaxed cursor-pointer font-medium">
                                By ticking, you are confirming that you have read, understood, and agree to our <Link to="/termsandconditionprasadam" target="_blank" className="underline font-bold text-orange-700 hover:text-orange-900 transition-colors">Terms and Conditions</Link>.
                              </label>
                            </div>

                            {/* Optional Add-on: Personalized Name & Identity Verification Prasad Card */}
                            <div className={`border rounded-2xl p-4 transition-all duration-300 ${isAadhaarAddon ? 'bg-amber-50/70 border-amber-300 shadow-sm' : 'bg-stone-50/80 border-stone-200/80 hover:border-amber-200'}`}>
                              <div className="flex items-start gap-3.5">
                                <input
                                  type="checkbox"
                                  id="aadhaar-addon"
                                  checked={isAadhaarAddon}
                                  onChange={(e) => {
                                    setIsAadhaarAddon(e.target.checked);
                                    if (!e.target.checked) {
                                      setAadhaarFile(null);
                                      setAadhaarFileName("");
                                      setAadhaarBase64("");
                                    }
                                  }}
                                  className="mt-1 w-5 h-5 rounded text-amber-600 focus:ring-amber-500 transition-transform hover:scale-110 cursor-pointer"
                                />
                                <label htmlFor="aadhaar-addon" className="cursor-pointer select-none flex-1">
                                  <div className="flex items-center justify-between gap-2 flex-wrap">
                                    <span className="font-semibold text-stone-900 text-sm flex items-center gap-1.5">
                                      <ShieldCheck className="w-4 h-4 text-amber-600 shrink-0" />
                                      Personalized Sacred Prasad Card (Name & Aadhaar Verified)
                                    </span>
                                    <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200">
                                      +₹299
                                    </span>
                                  </div>
                                  <p className="text-xs text-stone-600 mt-1 leading-relaxed">
                                    Your Prasad is offered at the temple specifically in your name. We request your Aadhaar card for authentic identity verification to issue your personalized, laminated Sankalp blessing card alongside your Prasad.
                                  </p>
                                </label>
                              </div>

                              {/* File Upload Section when checked */}
                              {isAadhaarAddon && (
                                <div className="mt-3.5 pt-3.5 border-t border-amber-200/80">
                                  <div className="flex justify-between items-center mb-1.5">
                                    <label className="text-xs font-semibold text-stone-700 flex items-center gap-1">
                                      Upload Aadhaar Card (For Name Verification) <span className="text-red-500">*</span>
                                    </label>
                                    <span className="text-[11px] text-stone-500">JPG/PNG/WebP up to 5MB, PDF up to 600KB</span>
                                  </div>

                                  {!aadhaarFile ? (
                                    <div className="relative border-2 border-dashed border-amber-300 rounded-xl p-4 text-center bg-white/80 hover:bg-white transition-all cursor-pointer group hover:border-amber-400">
                                      <input
                                        type="file"
                                        id="aadhaar-file-input"
                                        accept="image/jpeg,image/png,image/webp,application/pdf"
                                        onChange={handleAadhaarFileChange}
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                      />
                                      <div className="flex flex-col items-center justify-center gap-1.5 pointer-events-none">
                                        <div className="w-8 h-8 rounded-full bg-amber-100 flex items-center justify-center text-amber-600 group-hover:scale-110 transition-transform">
                                          <Upload className="w-4 h-4" />
                                        </div>
                                        <span className="text-xs font-medium text-stone-800">
                                          Click to choose Aadhaar card file
                                        </span>
                                        <span className="text-[11px] text-stone-400">
                                          Supports Front/Back Photo or PDF
                                        </span>
                                      </div>
                                    </div>
                                  ) : (
                                    <div className="flex items-center justify-between bg-white border border-amber-200 rounded-xl p-2.5 text-xs shadow-sm">
                                      <div className="flex items-center gap-2.5 truncate min-w-0">
                                        <div className="w-7 h-7 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600 shrink-0">
                                          <FileText className="w-4 h-4" />
                                        </div>
                                        <div className="truncate min-w-0">
                                          <p className="font-semibold text-stone-800 truncate">{aadhaarFileName}</p>
                                          <p className="text-[10px] text-emerald-600 font-medium">
                                            {isProcessingAadhaar ? "Optimizing document..." : "Ready to attach with order"}
                                          </p>
                                        </div>
                                      </div>
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setAadhaarFile(null);
                                          setAadhaarFileName("");
                                          setAadhaarBase64("");
                                        }}
                                        className="text-stone-400 hover:text-red-500 hover:bg-red-50 p-1.5 rounded-lg transition-colors shrink-0 ml-2"
                                        title="Remove file"
                                      >
                                        <X className="w-4 h-4" />
                                      </button>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          </div>

                          <Button type="submit" disabled={isLoading || !agreed} className="w-full h-16 rounded-2xl text-xl font-bold bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white shadow-xl shadow-orange-500/30 transition-all hover:-translate-y-1 hover:shadow-2xl hover:shadow-orange-500/40 disabled:opacity-50 disabled:shadow-none disabled:transform-none">
                            {isLoading ? <><Loader2 className="mr-3 h-6 w-6 animate-spin" /> Processing...</> : "Proceed to buy"}
                          </Button>
                        </form>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                </Accordion>
              </div>
            </div> {/* End Right Side Col */}
          </div> {/* End Grid */}
        </div>
      </main>
      <Footer />
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        onSuccess={() => processOrder()}
      />

      {/* Other Charges Breakdown Modal */}
      <Dialog open={isOtherChargesOpen} onOpenChange={setIsOtherChargesOpen}>
        <DialogContent className="max-w-md rounded-3xl p-6 bg-white border border-stone-200 shadow-2xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold text-stone-900 flex items-center gap-2">
              <span className="p-2 rounded-xl bg-orange-100 text-orange-600">
                <Receipt className="w-5 h-5" />
              </span>
              Other Charges Breakdown
            </DialogTitle>
            <DialogDescription className="text-xs text-stone-500 pt-1">
              Mandatory service, packaging, delivery, and handling charges applicable on this order.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-3 py-3">
            <div className="bg-stone-50/80 rounded-2xl p-4 border border-stone-200/60 space-y-3">
              <div className="flex items-start justify-between gap-3 text-sm">
                <div className="flex gap-2.5 items-start">
                  <div className="w-2 h-2 rounded-full bg-orange-500 mt-1.5 shrink-0" />
                  <div>
                    <p className="font-semibold text-stone-900">Service Fee</p>
                    <p className="text-xs text-stone-500">Platform maintenance, order tracking & devotee assistance</p>
                  </div>
                </div>
                <span className="text-xs font-semibold text-stone-700 shrink-0">Included</span>
              </div>

              <div className="flex items-start justify-between gap-3 text-sm">
                <div className="flex gap-2.5 items-start">
                  <div className="w-2 h-2 rounded-full bg-orange-500 mt-1.5 shrink-0" />
                  <div>
                    <p className="font-semibold text-stone-900">Packaging Fee</p>
                    <p className="text-xs text-stone-500">Special moisture-sealed sacred packaging ensuring fresh prasadam</p>
                  </div>
                </div>
                <span className="text-xs font-semibold text-stone-700 shrink-0">Included</span>
              </div>

              <div className="flex items-start justify-between gap-3 text-sm">
                <div className="flex gap-2.5 items-start">
                  <div className="w-2 h-2 rounded-full bg-orange-500 mt-1.5 shrink-0" />
                  <div>
                    <p className="font-semibold text-stone-900">Delivery Fee</p>
                    <p className="text-xs text-stone-500">Secure sacred dispatch & doorstep delivery from the temple</p>
                  </div>
                </div>
                <span className="text-xs font-semibold text-stone-700 shrink-0">Included</span>
              </div>

              <div className="flex items-start justify-between gap-3 text-sm">
                <div className="flex gap-2.5 items-start">
                  <div className="w-2 h-2 rounded-full bg-orange-500 mt-1.5 shrink-0" />
                  <div>
                    <p className="font-semibold text-stone-900">Other Charges</p>
                    <p className="text-xs text-stone-500">Handling, temple coordination & operational charges</p>
                  </div>
                </div>
                <span className="text-xs font-semibold text-stone-700 shrink-0">Included</span>
              </div>
            </div>

            <div className="border-t border-stone-200/80 pt-3 px-1 flex justify-between items-center">
              <span className="font-bold text-stone-900">Total Other Charges:</span>
              <span className="font-extrabold text-xl text-orange-600">₹{otherCharges.toLocaleString("en-IN")}</span>
            </div>
          </div>

          <Button
            type="button"
            onClick={() => setIsOtherChargesOpen(false)}
            className="w-full rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold h-11"
          >
            Close
          </Button>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default Checkout;
