import React, { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { 
  Sparkles, ShieldCheck, Flame, CreditCard, CheckCircle2, 
  MapPin, Calendar, Clock, Phone, Mail, Home, Building2, Video, Globe,
  AlertCircle, Lock, Download, Printer, User, MessageCircle
} from "lucide-react";
import { DiwaliPackage, DIWALI_PACKAGES, COUNTRIES_CONFIG, CountryConfig } from "../data/diwaliData";
import { loadRazorpay } from "@/utils/razorpay";
import { getApiUrl } from "@/utils/api";
import { isValidEmail, isValidMobileNumber, isValidPhoneNumber, normalizeDevoteeEmail, sanitizeMobileNumber } from "@/utils/validation";
import { getBookingAttributionPayload } from "@/utils/utm";

interface DiwaliBookingModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedPackage?: DiwaliPackage | null;
  defaultPujaType?: "home" | "business";
  defaultPujaMode?: "offline" | "online";
  isNRI?: boolean;
  selectedCountry?: CountryConfig | null;
}

export const DiwaliBookingModal: React.FC<DiwaliBookingModalProps> = ({
  isOpen,
  onClose,
  selectedPackage: initialPackage,
  defaultPujaType = "home",
  defaultPujaMode = "offline",
  isNRI = false,
  selectedCountry: initialCountry
}) => {
  const [activePackage, setActivePackage] = useState<DiwaliPackage>(
    initialPackage || DIWALI_PACKAGES[1] // Default to Labh ₹21,000
  );
  const [pujaType, setPujaType] = useState<"home" | "business">(defaultPujaType);
  const [pujaMode, setPujaMode] = useState<"offline" | "online">(isNRI ? "online" : defaultPujaMode);
  const [country, setCountry] = useState<CountryConfig>(
    initialCountry || COUNTRIES_CONFIG[0]
  );

  // Form details
  const [formData, setFormData] = useState({
    fullName: "",
    whatsapp: "",
    email: "",
    city: "",
    stateOrPostal: "",
    address: "",
    gotra: "",
    familyMembers: "",
    preferredDate: "2026-11-08", // Diwali date
    preferredSlot: "pradosh", // pradosh (evening), nishita (midnight), morning
    specialNotes: "",
    termsAccepted: true
  });

  const [isProcessing, setIsProcessing] = useState(false);
  const [bookingSuccess, setBookingSuccess] = useState<any | null>(null);

  useEffect(() => {
    if (initialPackage) {
      setActivePackage(initialPackage);
    }
  }, [initialPackage]);

  useEffect(() => {
    if (initialCountry) {
      setCountry(initialCountry);
    }
  }, [initialCountry]);

  useEffect(() => {
    if (isNRI) {
      // For NRI default to online unless they pick offline
      if (defaultPujaMode) setPujaMode(defaultPujaMode);
    } else {
      setPujaMode(defaultPujaMode);
    }
  }, [isNRI, defaultPujaMode]);

  const handlePackageChange = (packageId: string) => {
    const pkg = DIWALI_PACKAGES.find(p => p.id === packageId);
    if (pkg) setActivePackage(pkg);
  };

  const calculateDisplayPrice = () => {
    if (isNRI && country) {
      const equiv = activePackage.currencyEquivalents[country.currency] || activePackage.priceINR;
      return `${country.currencySymbol}${equiv.toLocaleString()} (~₹${activePackage.priceINR.toLocaleString('en-IN')})`;
    }
    return `₹${activePackage.priceINR.toLocaleString('en-IN')}`;
  };

  const triggerRazorpayPayment = async (dbOrderId: string, payload: any, packageToPay: DiwaliPackage) => {
    setIsProcessing(true);
    const amountInPaise = packageToPay.priceINR * 100;

    let razorpayOrderId: string | null = null;
    let backendKeyId: string | null = null;

    if (dbOrderId && !dbOrderId.startsWith("ND-DWL-")) {
      try {
        const payRes = await fetch(getApiUrl(`/api/bookings/${dbOrderId}/create-payment`), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ amount: packageToPay.priceINR })
        });
        if (payRes.ok) {
          const payData = await payRes.json();
          razorpayOrderId = payData.razorpayOrderId;
          backendKeyId = payData.key_id;
        }
      } catch (err) {
        console.warn("Backend create-payment warning:", err);
      }
    }

    const RAZORPAY_KEY = 
      backendKeyId || 
      import.meta.env.VITE_RAZORPAY_KEY_ID || 
      import.meta.env.VITE_RZP_KEY_ID || 
      "rzp_live_SdL0jISVd4EE68";

    let paymentInitiated = false;

    try {
      // Never open an order-less payment: Razorpay cannot auto-capture payments without an Order ID.
      // Throwing here falls through to the existing "payment pending" fallback below.
      if (!razorpayOrderId || typeof razorpayOrderId !== "string" || !razorpayOrderId.startsWith("order_")) {
        throw new Error("Razorpay order id missing from create-payment response.");
      }

      await loadRazorpay();

      if (typeof (window as any).Razorpay === "function") {
        const options: any = {
          key: RAZORPAY_KEY,
          amount: amountInPaise,
          currency: "INR",
          order_id: razorpayOrderId,
          name: "Naman Darshan",
          description: `${packageToPay.name} - Diwali Lakshmi-Ganesh Puja`,
          image: "https://namandarshan.com/assets/icons/icon-192.webp",
          prefill: {
            name: payload.userDetails?.name || formData.fullName,
            email: payload.userDetails?.email || formData.email,
            contact: payload.userDetails?.mobile || formData.whatsapp,
          },
          notes: {
            bookingRefId: payload.bookingDetails?.referenceId,
            dbBookingId: dbOrderId,
            pujaType,
            pujaMode,
            isNRI: isNRI ? "yes" : "no",
            country: isNRI ? country.name : "India"
          },
          theme: { color: "#d97706" }, // Warm Amber / Deepawali Gold
          handler: async function (response: any) {
            setIsProcessing(true);
            try {
              if (dbOrderId && !dbOrderId.startsWith("ND-DWL-")) {
                await fetch(getApiUrl(`/api/bookings/${dbOrderId}/verify-payment`), {
                  method: "POST",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    razorpay_order_id: response.razorpay_order_id,
                    razorpay_payment_id: response.razorpay_payment_id,
                    razorpay_signature: response.razorpay_signature,
                  })
                }).catch(() => null);
              }
            } catch (vErr) {
              console.warn("Verification request warning:", vErr);
            }

            toast.success("Payment Received Successfully! Divine Blessings on Diwali.");
            setBookingSuccess({
              ...payload,
              paymentId: response.razorpay_payment_id || `PAY-${Date.now().toString().slice(-6)}`,
              dbOrderId,
              amountPaid: packageToPay.priceINR,
              isPaid: true,
              isPendingPayment: false
            });
            setIsProcessing(false);
          },
          modal: {
            ondismiss: function () {
              setIsProcessing(false);
              toast.error("Payment cancelled.");
              if (dbOrderId && !dbOrderId.startsWith("ND-DWL-")) {
                fetch(getApiUrl(`/api/bookings/${dbOrderId}/status`), {
                  method: "PUT",
                  headers: { "Content-Type": "application/json" },
                  body: JSON.stringify({
                    status: "failed",
                    paymentStatus: "failed",
                    error: "Payment cancelled by devotee",
                  })
                }).catch(() => null);
              }
              // Lead is already created in CRM, record pending payment pass state
              setBookingSuccess({
                ...payload,
                paymentId: null,
                dbOrderId,
                amountPaid: 0,
                isPaid: false,
                isPendingPayment: true
              });
              toast.info("Puja request registered! Our Acharya team will connect with you on WhatsApp.");
            }
          }
        };

        const rzp = new (window as any).Razorpay(options);
        rzp.on("payment.failed", function (response: any) {
          console.error("Razorpay failure:", response.error);
          toast.error(response?.error?.description || "Payment failed. Your request is registered and our team will assist you.");
          if (dbOrderId && !dbOrderId.startsWith("ND-DWL-")) {
            fetch(getApiUrl(`/api/bookings/${dbOrderId}/status`), {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                status: "failed",
                paymentStatus: "failed",
                error: response?.error?.description || "Payment failed",
                razorpayOrderId: response?.error?.metadata?.order_id,
                paymentId: response?.error?.metadata?.payment_id,
              })
            }).catch(() => null);
          }
          setIsProcessing(false);
          setBookingSuccess({
            ...payload,
            paymentId: null,
            dbOrderId,
            amountPaid: 0,
            isPaid: false,
            isPendingPayment: true
          });
        });

        rzp.open();
        paymentInitiated = true;
      }
    } catch (rzpErr) {
      console.warn("Direct Razorpay failed or script blocked:", rzpErr);
    }

    if (!paymentInitiated) {
      // Fallback: Lead is registered in CRM, allow user to complete later or connect via WhatsApp
      setIsProcessing(false);
      setBookingSuccess({
        ...payload,
        paymentId: `PENDING-OFFLINE-${Date.now().toString().slice(-6)}`,
        dbOrderId,
        amountPaid: 0,
        isPaid: false,
        isPendingPayment: true
      });
      toast.success("Diwali Puja Lead Registered! Dedicated Acharya will connect with you.");
    }
  };

  const handleBookingAndPayment = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.fullName.trim()) {
      toast.error("Please enter your Full Name.");
      return;
    }
    if (isNRI) {
      if (!formData.whatsapp.trim() || !isValidPhoneNumber(formData.whatsapp, true)) {
        toast.error("Please enter a valid WhatsApp phone number with country code.");
        return;
      }
    } else if (!isValidMobileNumber(formData.whatsapp, true)) {
      toast.error("Please enter a valid 10-digit WhatsApp number.");
      return;
    }
    if (!formData.email.trim() || !isValidEmail(formData.email, false)) {
      toast.error("Please enter a valid email address.");
      return;
    }
    if (!formData.city.trim()) {
      toast.error("Please enter your City.");
      return;
    }
    if (!formData.termsAccepted) {
      toast.error("Please accept the terms and conditions to proceed.");
      return;
    }

    setIsProcessing(true);

    const bookingRefId = `ND-DWL-${Date.now().toString().slice(-6)}`;
    const fullServiceTitle = `Diwali Lakshmi-Ganesh Puja - ${activePackage.name} (${pujaType === 'business' ? 'Business/Shop' : 'Home'} | ${pujaMode === 'offline' ? 'In-Person Pandit Ji' : 'Online HD Live'})`;
    const userEmail = normalizeDevoteeEmail(formData.email, formData.whatsapp);

    const bookingPayload = {
      type: "puja", // Conforms to standard Booking schema enum
      serviceName: fullServiceTitle,
      serviceId: `diwali-puja-${activePackage.id}`,
      packageId: activePackage.id,
      amount: activePackage.priceINR,
      price: activePackage.priceINR,
      revenue: activePackage.priceINR,
      pricing: {
        subtotal: activePackage.priceINR,
        totalAmount: activePackage.priceINR,
      },
      isNRI,
      country: isNRI ? country.name : "India",
      userDetails: {
        name: formData.fullName.trim(),
        mobile: formData.whatsapp.trim(),
        whatsapp: formData.whatsapp.trim(),
        email: userEmail,
        city: formData.city.trim(),
        address: formData.address.trim() || `${formData.city}, ${formData.stateOrPostal}`,
      },
      bookingDetails: {
        date: formData.preferredDate,
        slot: formData.preferredSlot,
        gotra: formData.gotra || "Kashyap / Not specified",
        familyMembers: formData.familyMembers,
        pujaType,
        pujaMode,
        isNRI,
        country: isNRI ? country.name : "India",
        amount: activePackage.priceINR,
        message: formData.specialNotes,
        referenceId: bookingRefId
      },
      source: localStorage.getItem("naman_referral_code") ? "referral" : "website",
      referredBy: localStorage.getItem("naman_referral_code") || undefined,
      status: "new lead",
      payment: {
        status: "pending"
      },
      ...getBookingAttributionPayload(),
    };

    let dbOrderId = bookingRefId;

    try {
      // 1. Immediately submit booking lead to backend bookings API
      // This creates the lead in MongoDB right now, ensuring it appears in CRM All Leads even if payment is not completed
      try {
        const res = await fetch(getApiUrl("/api/bookings"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(bookingPayload)
        });
        if (res.ok) {
          const resData = await res.json();
          if (resData?._id || resData?.booking?._id) {
            dbOrderId = resData?._id || resData?.booking?._id;
          }
        } else {
          const errRes = await res.json().catch(() => null);
          console.error("Booking API returned error status:", res.status, errRes);
        }
      } catch (saveErr) {
        console.error("Could not reach bookings API immediately:", saveErr);
      }

      // 2. Trigger Razorpay Payment Gateway
      await triggerRazorpayPayment(dbOrderId, bookingPayload, activePackage);

    } catch (error) {
      console.error("Booking error:", error);
      setIsProcessing(false);
      toast.error("Something went wrong while processing booking. Please connect on WhatsApp directly.");
    }
  };

  const getWhatsAppConfirmationLink = () => {
    if (!bookingSuccess) return "";
    const refId = bookingSuccess.bookingDetails?.referenceId || bookingSuccess.referenceId || "Pending";
    const statusNote = bookingSuccess.isPendingPayment ? "Puja Request Registered (Payment Pending)" : "Payment Confirmed";
    const msg = `Namaste Naman Darshan Team 🙏\n\nI have registered for Diwali Lakshmi-Ganesh Puja (${statusNote}).\n\n*Reference ID:* ${refId}\n*Package:* ${activePackage.name} (₹${activePackage.priceINR.toLocaleString('en-IN')})\n*Name:* ${formData.fullName}\n*Puja Type:* ${pujaType === 'business' ? 'Shop / Office' : 'Home'}\n*Mode:* ${pujaMode === 'offline' ? 'In-Person Pandit Ji' : 'Online HD Live'}\n*Date:* ${formData.preferredDate}\n*Gotra:* ${formData.gotra || 'Not specified'}\n*WhatsApp:* ${formData.whatsapp}\n*City/Country:* ${formData.city}, ${isNRI ? country.name : 'India'}\n\nPlease share the preparation checklist and Acharya contact details.`;
    return `https://api.whatsapp.com/send/?phone=919311973199&text=${encodeURIComponent(msg)}`;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[92vh] overflow-y-auto p-0 bg-stone-900 text-stone-100 border border-amber-500/30 rounded-2xl shadow-2xl">
        {bookingSuccess ? (
          /* SUCCESS SANKALP PASS VIEW */
          <div className="p-6 md:p-8 space-y-6">
            <div className="text-center space-y-2">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-amber-500/20 text-amber-400 border border-amber-500/40 mx-auto">
                <Flame className="w-8 h-8 animate-pulse text-amber-400" />
              </div>
              <h2 className="text-2xl md:text-3xl font-serif font-bold text-amber-300">
                {bookingSuccess.isPendingPayment ? "शुभ दीपावली पूजन संकल्प - पंजीकरण सफल!" : "शुभ दीपावली पूजन संकल्प - सफल पुष्टि!"}
              </h2>
              <p className="text-stone-300 text-sm md:text-base">
                {bookingSuccess.isPendingPayment
                  ? "Your Diwali Lakshmi-Ganesh Puja request has been registered in our system. Our Acharya coordination team has received your lead and will connect with you."
                  : "Your Diwali Lakshmi-Ganesh Puja booking has been successfully confirmed with Naman Darshan."}
              </p>
            </div>

            {/* Sacred Certificate Card */}
            <div className="p-6 rounded-xl bg-gradient-to-br from-stone-950 to-stone-900 border-2 border-amber-500/40 relative overflow-hidden shadow-inner space-y-4">
              <div className="absolute top-0 right-0 transform translate-x-4 -translate-y-4 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />

              <div className="flex flex-wrap items-center justify-between border-b border-amber-500/20 pb-3 gap-2">
                <div>
                  <span className="text-xs uppercase tracking-wider text-amber-400 font-semibold">Booking Reference</span>
                  <div className="text-lg font-mono font-bold text-white">
                    {bookingSuccess.bookingDetails?.referenceId || bookingSuccess.referenceId}
                  </div>
                </div>
                <div className="text-right">
                  <span className={`text-xs uppercase tracking-wider font-semibold ${bookingSuccess.isPendingPayment ? 'text-amber-400' : 'text-emerald-400'}`}>
                    Status
                  </span>
                  <div className={`flex items-center gap-1 text-sm font-bold ${bookingSuccess.isPendingPayment ? 'text-amber-400' : 'text-emerald-400'}`}>
                    {bookingSuccess.isPendingPayment ? (
                      <><Clock className="w-4 h-4 text-amber-400" /> Lead Registered (Payment Pending)</>
                    ) : (
                      <><CheckCircle2 className="w-4 h-4 text-emerald-400" /> Confirmed (Paid)</>
                    )}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-stone-400 text-xs">Devotee Name:</span>
                  <div className="font-semibold text-stone-200">{formData.fullName}</div>
                </div>
                <div>
                  <span className="text-stone-400 text-xs">Gotra (for Sankalp):</span>
                  <div className="font-semibold text-stone-200">{formData.gotra || "Kashyap / Devotee Gotra"}</div>
                </div>
                <div>
                  <span className="text-stone-400 text-xs">Selected Package:</span>
                  <div className="font-semibold text-amber-300">{activePackage.name} ({activePackage.hindiName})</div>
                </div>
                <div>
                  <span className="text-stone-400 text-xs">Amount:</span>
                  <div className="font-bold text-amber-400 text-base">₹{activePackage.priceINR.toLocaleString('en-IN')}</div>
                </div>
                <div>
                  <span className="text-stone-400 text-xs">Puja Type & Mode:</span>
                  <div className="font-semibold text-stone-200 capitalize">
                    {pujaType === 'business' ? 'Shop / Office' : 'Residential Home'} ({pujaMode === 'offline' ? 'In-Person Acharya' : 'Online 2-Way HD Live'})
                  </div>
                </div>
                <div>
                  <span className="text-stone-400 text-xs">Muhurat & Date:</span>
                  <div className="font-semibold text-stone-200">{formData.preferredDate} ({formData.preferredSlot.toUpperCase()})</div>
                </div>
                <div className="md:col-span-2">
                  <span className="text-stone-400 text-xs">Location / Destination:</span>
                  <div className="font-semibold text-stone-200">{formData.city}, {isNRI ? country.name : 'India'}</div>
                </div>
              </div>

              <div className="pt-3 border-t border-amber-500/20 text-xs text-stone-400 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0" />
                <span>
                  {bookingSuccess.isPendingPayment
                    ? "Your inquiry has been received by our head Acharya coordination team in the CRM. You will receive a call on WhatsApp/Phone to confirm your Muhurat and payment."
                    : "Our head Acharya coordination team is assigning your designated Vedic Brahmin. You will receive a preparatory call on WhatsApp."}
                </span>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              {bookingSuccess.isPendingPayment && (
                <Button
                  onClick={() => triggerRazorpayPayment(bookingSuccess.dbOrderId, bookingSuccess, activePackage)}
                  disabled={isProcessing}
                  className="py-3 px-4 rounded-xl bg-amber-600 hover:bg-amber-700 text-stone-950 font-bold flex items-center justify-center gap-2 shadow-lg"
                >
                  <CreditCard className="w-4 h-4" />
                  Complete Online Payment Now
                </Button>
              )}
              <a 
                href={getWhatsAppConfirmationLink()} 
                target="_blank" 
                rel="noopener noreferrer"
                className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold transition-all shadow-lg"
              >
                <MessageCircle className="w-5 h-5" />
                Connect on WhatsApp Concierge
              </a>
              <Button 
                onClick={() => window.print()}
                variant="outline"
                className="border-amber-500/40 text-amber-300 hover:bg-amber-500/10 flex items-center justify-center gap-2"
              >
                <Printer className="w-4 h-4" />
                Print Confirmation Pass
              </Button>
              <Button 
                onClick={onClose}
                variant="secondary"
                className="bg-stone-800 hover:bg-stone-700 text-stone-200"
              >
                Done
              </Button>
            </div>
          </div>
        ) : (
          /* BOOKING FORM VIEW */
          <div className="p-6 md:p-8 space-y-6">
            <DialogHeader className="space-y-2 border-b border-amber-500/20 pb-4 text-left">
              <div className="flex items-center gap-2 text-amber-400 text-xs uppercase font-bold tracking-wider">
                <Flame className="w-4 h-4" />
                <span>{isNRI ? `Worldwide NRI Diwali Puja (${country.name})` : "Diwali Lakshmi-Ganesh Puja (India)"}</span>
              </div>
              <DialogTitle className="text-2xl md:text-3xl font-serif font-bold text-amber-300">
                Book Your Sacred Diwali Puja
              </DialogTitle>
              <DialogDescription className="text-stone-400 text-sm">
                Reserve verified Vedic Acharyas with authentic Samagri, personalized family Sankalp, and auspicious Muhurat timing.
              </DialogDescription>
            </DialogHeader>

            <form onSubmit={handleBookingAndPayment} className="space-y-6">
              {/* 1. Package Selection Tabs */}
              <div className="space-y-2">
                <Label className="text-amber-300 font-semibold text-sm flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-amber-400" />
                  Select Diwali Puja Package
                </Label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {DIWALI_PACKAGES.map((pkg) => {
                    const isSelected = activePackage.id === pkg.id;
                    return (
                      <div
                        key={pkg.id}
                        onClick={() => handlePackageChange(pkg.id)}
                        className={`cursor-pointer p-4 rounded-xl border transition-all text-left relative flex flex-col justify-between ${
                          isSelected 
                            ? "bg-amber-950/40 border-amber-500 shadow-md shadow-amber-500/10 ring-1 ring-amber-500" 
                            : "bg-stone-800/60 border-stone-700 hover:border-stone-500"
                        }`}
                      >
                        {pkg.isPopular && (
                          <span className="absolute -top-2.5 right-3 bg-gradient-to-r from-amber-500 to-orange-500 text-black text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full shadow">
                            Most Popular
                          </span>
                        )}
                        <div>
                          <div className="font-bold text-white text-base">{pkg.name}</div>
                          <div className="text-xs text-amber-400 font-serif">{pkg.hindiName}</div>
                          <div className="text-xs text-stone-400 mt-1 line-clamp-2">{pkg.tagline}</div>
                        </div>
                        <div className="mt-3 pt-2 border-t border-stone-700/60 flex items-baseline justify-between">
                          <span className="text-xs text-stone-400">{pkg.duration}</span>
                          <span className="text-lg font-bold text-amber-300">₹{pkg.priceINR.toLocaleString('en-IN')}</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 2. Puja Type & Mode Selection */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Puja Type */}
                <div className="p-4 rounded-xl bg-stone-800/40 border border-stone-700/80 space-y-2">
                  <Label className="text-stone-200 font-medium text-xs uppercase tracking-wide">
                    Where will the Puja be performed?
                  </Label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setPujaType("home")}
                      className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-sm font-semibold border transition-all ${
                        pujaType === "home" 
                          ? "bg-amber-600 text-white border-amber-500" 
                          : "bg-stone-800 text-stone-300 border-stone-700 hover:bg-stone-700"
                      }`}
                    >
                      <Home className="w-4 h-4" />
                      Home (Residential)
                    </button>
                    <button
                      type="button"
                      onClick={() => setPujaType("business")}
                      className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-sm font-semibold border transition-all ${
                        pujaType === "business" 
                          ? "bg-amber-600 text-white border-amber-500" 
                          : "bg-stone-800 text-stone-300 border-stone-700 hover:bg-stone-700"
                      }`}
                    >
                      <Building2 className="w-4 h-4" />
                      Shop / Office
                    </button>
                  </div>
                  <p className="text-[11px] text-stone-400">
                    {pujaType === 'business' 
                      ? 'Includes Bahi-Khata (Accounting/Billing device), safe-vault pujan & Swastik.' 
                      : 'Focused on family prosperity, health, and Lakshmi-Ganesh home blessings.'}
                  </p>
                </div>

                {/* Puja Mode */}
                <div className="p-4 rounded-xl bg-stone-800/40 border border-stone-700/80 space-y-2">
                  <Label className="text-stone-200 font-medium text-xs uppercase tracking-wide">
                    Choose Puja Mode
                  </Label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setPujaMode("offline")}
                      className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-sm font-semibold border transition-all ${
                        pujaMode === "offline" 
                          ? "bg-amber-600 text-white border-amber-500" 
                          : "bg-stone-800 text-stone-300 border-stone-700 hover:bg-stone-700"
                      }`}
                    >
                      <Flame className="w-4 h-4" />
                      In-Person Pandit Ji
                    </button>
                    <button
                      type="button"
                      onClick={() => setPujaMode("online")}
                      className={`flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-sm font-semibold border transition-all ${
                        pujaMode === "online" 
                          ? "bg-amber-600 text-white border-amber-500" 
                          : "bg-stone-800 text-stone-300 border-stone-700 hover:bg-stone-700"
                      }`}
                    >
                      <Video className="w-4 h-4" />
                      Live Interactive HD
                    </button>
                  </div>
                  <p className="text-[11px] text-stone-400">
                    {pujaMode === 'offline' 
                      ? 'Verified Vedic Acharya visits your premises at the chosen Muhurat.' 
                      : 'Interactive 2-way Zoom/Meet broadcast tailored to your exact time zone.'}
                  </p>
                </div>
              </div>

              {/* 3. Devotee Details */}
              <div className="space-y-4">
                <div className="font-semibold text-amber-300 text-sm border-b border-stone-800 pb-1 flex items-center gap-2">
                  <User className="w-4 h-4 text-amber-400" />
                  Devotee & Sankalp Information
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <Label className="text-stone-300 text-xs">Yajman (Full Name) *</Label>
                    <Input 
                      required
                      placeholder="e.g. Rajesh Kumar Sharma"
                      value={formData.fullName}
                      onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                      className="bg-stone-800/80 border-stone-700 text-white focus:border-amber-500"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-stone-300 text-xs">
                      {isNRI ? "WhatsApp Number (with Country Code) *" : "WhatsApp Number *"}
                    </Label>
                    <Input 
                      required
                      type="tel"
                      inputMode={isNRI ? "tel" : "numeric"}
                      maxLength={isNRI ? undefined : 10}
                      placeholder={isNRI ? "e.g. +91 98765 43210 or +65 9123 4567" : "10-digit WhatsApp number"}
                      value={formData.whatsapp}
                      onChange={(e) => setFormData({
                        ...formData,
                        whatsapp: isNRI ? e.target.value : sanitizeMobileNumber(e.target.value)
                      })}
                      className="bg-stone-800/80 border-stone-700 text-white focus:border-amber-500"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-stone-300 text-xs">Email Address *</Label>
                    <Input 
                      required
                      type="email"
                      placeholder="e.g. devotee@example.com"
                      value={formData.email}
                      onChange={(e) => setFormData({...formData, email: e.target.value})}
                      className="bg-stone-800/80 border-stone-700 text-white focus:border-amber-500"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-stone-300 text-xs">Family Gotra (if known, for Sankalp)</Label>
                    <Input 
                      placeholder="e.g. Kashyap, Bhardwaj, Vashishtha, etc."
                      value={formData.gotra}
                      onChange={(e) => setFormData({...formData, gotra: e.target.value})}
                      className="bg-stone-800/80 border-stone-700 text-white focus:border-amber-500"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-stone-300 text-xs">City & Country *</Label>
                    <Input 
                      required
                      placeholder={isNRI ? `e.g. ${country.popularCities[0]}, ${country.name}` : "e.g. New Delhi, Mumbai, Bengaluru"}
                      value={formData.city}
                      onChange={(e) => setFormData({...formData, city: e.target.value})}
                      className="bg-stone-800/80 border-stone-700 text-white focus:border-amber-500"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <Label className="text-stone-300 text-xs">Preferred Muhurat Slot (Diwali Evening)</Label>
                    <select
                      value={formData.preferredSlot}
                      onChange={(e) => setFormData({...formData, preferredSlot: e.target.value})}
                      className="w-full bg-stone-800/80 border border-stone-700 text-white rounded-md px-3 py-2 text-sm focus:border-amber-500 focus:outline-none"
                    >
                      <option value="pradosh">Pradosh Kaal (Most Auspicious - Sunset / Early Evening)</option>
                      <option value="vrishabha">Vrishabha Sthir Lagna (Fixed Ascendant for Permanent Wealth)</option>
                      <option value="nishita">Nishita Kaal (Maha Nishith Midnight Kali-Lakshmi Pujan)</option>
                      <option value="daytime">Daytime / Shubh Choghadiya (Ideal for Business Accounts)</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <Label className="text-stone-300 text-xs">Family Members Participating in Sankalp (Names)</Label>
                  <Input 
                    placeholder="e.g. Rajesh Sharma, Sunita Sharma, Aryan Sharma"
                    value={formData.familyMembers}
                    onChange={(e) => setFormData({...formData, familyMembers: e.target.value})}
                    className="bg-stone-800/80 border-stone-700 text-white focus:border-amber-500"
                  />
                </div>

                {pujaMode === 'offline' && (
                  <div className="space-y-1.5">
                    <Label className="text-stone-300 text-xs">Full Address (for Pandit Ji Visit)</Label>
                    <Textarea 
                      rows={2}
                      placeholder="House/Office No, Building name, Street, Landmark, Pin code"
                      value={formData.address}
                      onChange={(e) => setFormData({...formData, address: e.target.value})}
                      className="bg-stone-800/80 border-stone-700 text-white focus:border-amber-500"
                    />
                  </div>
                )}
              </div>

              {/* Price Summary & Payment Trust Box */}
              <div className="p-4 rounded-xl bg-gradient-to-r from-stone-900 to-amber-950/40 border border-amber-500/30 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <div className="text-xs text-amber-400 font-semibold uppercase">Total Sacred Dakshina</div>
                  <div className="text-2xl font-bold text-white flex items-baseline gap-2">
                    {calculateDisplayPrice()}
                  </div>
                  <div className="text-[11px] text-stone-400 flex items-center gap-1.5 mt-0.5">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Includes Acharya Dakshina, Vedic Samagri & Dedicated Puja Coordination</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 text-xs text-stone-300">
                  <Lock className="w-4 h-4 text-amber-400" />
                  <span>256-Bit SSL Encrypted Razorpay Gateway</span>
                </div>
              </div>

              {/* Terms Checkbox */}
              <div className="flex items-start gap-2 pt-1">
                <Checkbox 
                  id="terms" 
                  checked={formData.termsAccepted}
                  onCheckedChange={(checked) => setFormData({...formData, termsAccepted: !!checked})}
                  className="mt-1 border-amber-500 data-[state=checked]:bg-amber-500 data-[state=checked]:text-black"
                />
                <label htmlFor="terms" className="text-xs text-stone-400 leading-tight">
                  I agree to the terms of Vedic service. I understand that cash, jewelry, and personal valuables remain 100% in my custody and are never handed over to the priest.
                </label>
              </div>

              {/* Submit Button */}
              <div className="space-y-2">
                <Button 
                  type="submit" 
                  disabled={isProcessing}
                  className="w-full py-4 text-base font-bold bg-gradient-to-r from-amber-500 via-amber-600 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-stone-950 rounded-xl shadow-lg shadow-amber-600/20 transition-all flex items-center justify-center gap-2"
                >
                  {isProcessing ? (
                    <>
                      <div className="w-5 h-5 border-2 border-stone-950 border-t-transparent rounded-full animate-spin" />
                      <span>Connecting to Secure Payment Gateway...</span>
                    </>
                  ) : (
                    <>
                      <CreditCard className="w-5 h-5" />
                      <span>Proceed to Payment ({calculateDisplayPrice()})</span>
                    </>
                  )}
                </Button>

                <div className="text-center">
                  <a 
                    href="https://api.whatsapp.com/send/?phone=919311973199&text=Hello%20Naman%20Darshan%20Team%2C%20I%20have%20an%20inquiry%20regarding%20Diwali%20Puja%20booking" 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs text-stone-400 hover:text-emerald-400 transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
                    Prefer to speak with an Acharya first? Chat on WhatsApp (+91 93119 73199)
                  </a>
                </div>
              </div>
            </form>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};
