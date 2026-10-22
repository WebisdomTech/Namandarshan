import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams, useNavigate, useLocation, Link } from "react-router-dom";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SEO from "@/components/SEO";
import { ShareGuide } from "@/components/common/ShareGuide";
import RechargeModal from "@/components/astrologer/RechargeModal";
import { BusyChatRemainingModal } from "@/components/astrologer/BusyChatRemainingModal";
import { DevoteeChatIntakeModal } from "@/components/astrologer/DevoteeChatIntakeModal";
import { Button } from "@/components/ui/button";
import {
  Star,
  MapPin,
  Languages,
  Award,
  MessageCircle,
  Loader2,
  Search,
  Wallet,
  CalendarDays,
  RefreshCw,
  AlertCircle,
  ShieldCheck,
} from "lucide-react";
import { toast } from "sonner";

import { useAuth } from "@/context/AuthContext";
import { getLoginUrl } from "@/utils/authRouting";
import { useWallet } from "@/context/WalletContext";
import { canStartConsultation } from "@/utils/consultationAccess";
import {
  fetchPanditProfiles,
  PanditProfile,
  startWalletConsultationSession,
} from "@/utils/consultationSession";
import { getApiUrl, getAuthHeaders, extractDataArray } from "@/utils/api";

import { useSocket } from "@/context/SocketContext";

const DEFAULT_DURATION_SECONDS = 300;
const filterOptions = ["All", "Vedic", "Numerology", "Tarot", "Puja"];
const DEFAULT_AVATAR = "/assets/pandit-assistant.webp";

const formatMoney = (amount: number) =>
  `Rs. ${Number(amount || 0).toLocaleString("en-IN")}`;

const VedicConsultants = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { socket } = useSocket();
  const { isUserAuthenticated, isLoading: isAuthLoading, user, updateUserProfile } = useAuth();
  const { balance, isLoading: isWalletLoading, isLowBalance, refreshBalance } = useWallet();
  const isFreeEligible = !user || (user as any)?.hasUsedFreeChat !== true;
  const hasWalletBalance = canStartConsultation(balance, user);

  const [pandits, setPandits] = useState<PanditProfile[]>([]);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All");
  const [isLoadingPandits, setIsLoadingPandits] = useState(true);
  const [isStartingId, setIsStartingId] = useState<string | null>(null);
  const [showRecharge, setShowRecharge] = useState(false);
  const [recentBookings, setRecentBookings] = useState<any[]>([]);
  const [isLoadingBookings, setIsLoadingBookings] = useState(false);
  const [selectedBusyPandit, setSelectedBusyPandit] = useState<PanditProfile | null>(null);
  const [intakePandit, setIntakePandit] = useState<PanditProfile | null>(null);

  const firstName = user?.name?.split(" ")[0] || "Devotee";

  // Listen for real-time socket status updates
  useEffect(() => {
    if (!socket) return;

    const handleStatusUpdate = (data: { panditId?: string; userId?: string; status?: string }) => {
      if (!data?.status) return;

      const pId = String(data.panditId || "").toLowerCase();
      const uId = String(data.userId || "").toLowerCase();

      setPandits((prev) =>
        prev.map((p) => {
          const matches =
            (p.id && String(p.id).toLowerCase() === pId) ||
            (p.profileId && String(p.profileId).toLowerCase() === pId) ||
            (p.userId && String(p.userId).toLowerCase() === uId) ||
            (p.userId && String(p.userId).toLowerCase() === pId) ||
            (p.email && String(p.email).toLowerCase() === pId);

          const validStatus = (["online", "busy", "offline"].includes(String(data.status).toLowerCase())
            ? (String(data.status).toLowerCase() as "online" | "busy" | "offline")
            : "online");

          return matches
            ? {
                ...p,
                status: validStatus,
                availabilityStatus: validStatus,
                remainingSeconds: validStatus === "online" ? 0 : p.remainingSeconds,
                sessionEndsAt: validStatus === "online" ? null : p.sessionEndsAt,
              }
            : p;
        })
      );
    };

    const handleBusyTimeUpdated = (data: {
      panditId?: string;
      userId?: string;
      status?: string;
      isBusy?: boolean;
      remainingSeconds?: number;
      sessionEndsAt?: string | null;
    }) => {
      const pId = String(data.panditId || "").toLowerCase();
      const uId = String(data.userId || "").toLowerCase();

      setPandits((prev) =>
        prev.map((p) => {
          const matches =
            (p.id && String(p.id).toLowerCase() === pId) ||
            (p.profileId && String(p.profileId).toLowerCase() === pId) ||
            (p.userId && String(p.userId).toLowerCase() === uId) ||
            (p.userId && String(p.userId).toLowerCase() === pId) ||
            (p.email && String(p.email).toLowerCase() === pId);

          if (!matches) return p;

          const isNowBusy = data.isBusy ?? (data.status === "busy");
          const nextStatus = isNowBusy ? "busy" : (data.status === "offline" ? "offline" : "online");

          return {
            ...p,
            status: nextStatus,
            availabilityStatus: nextStatus,
            remainingSeconds: isNowBusy ? (data.remainingSeconds ?? p.remainingSeconds) : 0,
            sessionEndsAt: isNowBusy ? (data.sessionEndsAt ?? p.sessionEndsAt) : null,
          };
        })
      );
    };

    socket.on("pandit_status_updated", handleStatusUpdate);
    socket.on("chat:pandit_status", handleStatusUpdate);
    socket.on("pandit_busy_time_updated", handleBusyTimeUpdated);

    return () => {
      socket.off("pandit_status_updated", handleStatusUpdate);
      socket.off("chat:pandit_status", handleStatusUpdate);
      socket.off("pandit_busy_time_updated", handleBusyTimeUpdated);
    };
  }, [socket]);

  // Fetch recent user consultations
  useEffect(() => {
    if (!isUserAuthenticated || !user?.email) return;

    setIsLoadingBookings(true);
    fetch(getApiUrl(`/api/bookings/user/${encodeURIComponent(user.email)}`), {
      headers: getAuthHeaders(),
    })
      .then((res) => (res.ok ? res.json() : []))
      .then((data) => {
        const bookingsList = extractDataArray(data);
        const astroBookings = bookingsList.filter((b: any) => b.type === "astro");
        setRecentBookings(astroBookings);
      })
      .catch((err) => console.error("Failed to load user bookings:", err))
      .finally(() => setIsLoadingBookings(false));
  }, [isUserAuthenticated, user?.email]);

  const loadPandits = useCallback(async () => {
    setIsLoadingPandits(true);
    try {
      setPandits(await fetchPanditProfiles());
    } catch (error: any) {
      toast.error(error?.message || "Unable to load pandits.");
      setPandits([]);
    } finally {
      setIsLoadingPandits(false);
    }
  }, []);

  useEffect(() => {
    loadPandits();
  }, [loadPandits]);

  const filteredPandits = useMemo(() => {
    const query = search.trim().toLowerCase();
    return pandits.filter((pandit) => {
      const matchesSearch =
        !query ||
        [pandit.name, pandit.expertise, pandit.bio, ...(pandit.languages || [])]
          .join(" ")
          .toLowerCase()
          .includes(query);

      const matchesFilter =
        activeFilter === "All" ||
        (pandit.expertise || "").toLowerCase().includes(activeFilter.toLowerCase());

      return matchesSearch && matchesFilter;
    });
  }, [activeFilter, pandits, search]);

  const requireAccess = (pandit: PanditProfile) => {
    if (!isUserAuthenticated) {
      navigate(getLoginUrl(location), { replace: true });
      return false;
    }

    if (isWalletLoading) {
      toast.message("Checking wallet balance...");
      return false;
    }

    return true;
  };

  const handleChatClick = (pandit: PanditProfile) => {
    if (!requireAccess(pandit)) return;
    setIntakePandit(pandit);
  };

  const startSession = async (pandit: PanditProfile, devoteeDetails?: { name?: string; mobile?: string }) => {
    if (!requireAccess(pandit)) return;

    setIsStartingId(`${pandit.id}-chat`);

    try {
      const maxSeconds = DEFAULT_DURATION_SECONDS; // Fixed 5-minute consultation time (300s)

      const started = await startWalletConsultationSession({
        pandit,
        mode: "chat",
        durationSeconds: maxSeconds,
        name: devoteeDetails?.name,
        mobile: devoteeDetails?.mobile,
      });
      const astrologer = {
        ...pandit,
        avatar: pandit.avatar || pandit.image || DEFAULT_AVATAR,
        image: pandit.image || pandit.avatar || DEFAULT_AVATAR,
        price: pandit.pricePerMinute || pandit.price || 0,
      };

      const isFreeSession = Boolean((started.booking as any)?.isFreeSession || (started.session as any)?.isFreeSession || !user || (user as any).hasUsedFreeChat !== true);

      navigate("/astro-chat", {
        state: {
          astrologer,
          bookingId: started.bookingId,
          roomId: started.bookingId,
          durationSeconds: started.durationSeconds,
          isFreeSession: Boolean((started.booking as any)?.isFreeSession || (started.session as any)?.isFreeSession),
        },
      });
    } catch (error: any) {
      const msg = error?.message || "Unable to start consultation.";
      if (msg.toLowerCase().includes("wallet") || msg.toLowerCase().includes("add money")) {
        setShowRecharge(true);
      } else {
        toast.error(msg);
      }
    } finally {
      setIsStartingId(null);
    }
  };

  const walletState = !isUserAuthenticated
    ? "Sign in required"
    : isFreeEligible
      ? "First Chat Free (5 Mins)"
      : hasWalletBalance
        ? isLowBalance
          ? "Low balance"
          : "Ready"
        : "Recharge needed";

  return (
    <div className="min-h-screen flex flex-col bg-stone-50">
      <SEO
        title="Vedic Consultants & Devotee Dashboard | Naman Darshan"
        description="Connect with India's top certified Vedic astrologers, numerologists, and Vastu experts for Kundali matching, career growth, and live consultations."
        keywords={["Vedic Consultants", "Astrologers India", "Kundali Matching", "Vastu Shastra", "Online Puja"]}
      />
      <Header />
      <main className="flex-grow pt-40 md:pt-48 lg:pt-52 pb-16">
        {/* Breadcrumbs and Share */}
        <div className="container mx-auto px-4 mb-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-4 rounded-2xl shadow-sm border border-stone-100">
            <nav className="flex items-center space-x-2 text-sm text-stone-500">
              <a href="/" className="hover:text-primary transition-colors">Home</a>
              <span>/</span>
              <a href="/astro-naman" className="hover:text-primary transition-colors">Astro</a>
              <span>/</span>
              <span className="text-primary font-medium">Vedic Consultants</span>
            </nav>
            <ShareGuide />
          </div>
        </div>

        {/* Hero Banner / Devotee Dashboard Welcome */}
        <div className="container mx-auto px-4 mb-8">
          <div className="bg-white rounded-3xl p-6 md:p-8 shadow-sm border border-stone-100">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              {/* Left Section: Heading, description, free chat card */}
              <div className="flex-1 max-w-2xl space-y-4">
                <div className="inline-block px-4 py-1.5 bg-orange-100 text-orange-700 font-bold text-xs rounded-full uppercase tracking-wider">
                  Devotee & Consultation Hub
                </div>
                <h1 className="text-3xl md:text-4xl font-bold font-display text-stone-900">
                  {isUserAuthenticated ? `Namaste, ${firstName}` : "Vedic Consultants"}
                </h1>
                <p className="text-base md:text-lg text-stone-600 leading-relaxed">
                  Find answers to your life's most pressing questions. Connect with our experienced astrologers for personalized readings, Kundali matching, and Vastu advice.
                </p>
                
                {/* New User Offer Banner */}
                {(!user || (user as any).hasUsedFreeChat !== true) && (
                  <div className="pt-2">
                    <div className="inline-flex items-center gap-3 bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 text-green-800 px-6 py-4 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
                      <div className="bg-green-100 p-2 rounded-full">
                        <span className="text-2xl block animate-bounce">🎁</span>
                      </div>
                      <div className="text-left">
                        <h3 className="font-bold text-lg leading-tight">First Chat is Free!</h3>
                        <p className="text-sm font-medium text-green-700">New users get their first 5 minutes completely free.</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Right Section: Vertically stacked, perfectly aligned buttons */}
              <div className="flex flex-col sm:flex-row lg:flex-col items-center justify-center gap-4 shrink-0 w-full sm:w-auto lg:w-44 self-center lg:self-auto pt-4 lg:pt-0">
                {isUserAuthenticated && (
                  <Button
                    type="button"
                    size="lg"
                    onClick={() => setShowRecharge(true)}
                    className="w-full sm:w-40 lg:w-full h-11 rounded-2xl bg-orange-600 hover:bg-orange-700 font-bold text-sm text-white shadow-sm flex items-center justify-center gap-2"
                  >
                    <Wallet className="h-4 w-4" />
                    Recharge Wallet
                  </Button>
                )}
                <Button
                  asChild
                  type="button"
                  variant="outline"
                  size="lg"
                  className="w-full sm:w-40 lg:w-full h-11 rounded-2xl border border-orange-200 bg-white text-stone-800 hover:bg-orange-600 hover:text-white hover:border-orange-600 font-bold text-sm shadow-sm transition-all duration-200 flex items-center justify-center gap-2"
                >
                  <Link to="/wallet">Wallet</Link>
                </Button>
                <Button
                  asChild
                  type="button"
                  variant="outline"
                  size="lg"
                  className="w-full sm:w-40 lg:w-full h-11 rounded-2xl border border-orange-200 bg-white text-stone-800 hover:bg-orange-600 hover:text-white hover:border-orange-600 font-bold text-sm shadow-sm transition-all duration-200 flex items-center justify-center gap-2"
                >
                  <Link to="/my-trips">
                    <CalendarDays className="h-4 w-4" />
                    My Trips
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Main Grid: Sidebar + Pandits */}
        <div className="container mx-auto px-4">
          <div className="grid gap-8 lg:grid-cols-[320px_minmax(0,1fr)]">
            {/* Sidebar */}
            <aside className="space-y-6">
              {/* Wallet Summary Card */}
              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold text-stone-500 uppercase tracking-wider">Wallet Balance</p>
                    <p className="mt-1 text-3xl font-extrabold text-emerald-600">
                      {isUserAuthenticated ? formatMoney(balance) : "Rs. 0"}
                    </p>
                  </div>
                  <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                    <Wallet className="h-6 w-6" />
                  </div>
                </div>
                <div className="mt-4 flex items-center justify-between rounded-xl bg-stone-50 px-3 py-2">
                  <span className="text-xs font-medium text-stone-600">Status</span>
                  <span className={`rounded-full px-3 py-1 text-xs font-bold ${
                    hasWalletBalance ? "bg-emerald-100 text-emerald-700" : "bg-amber-100 text-amber-800"
                  }`}>
                    {walletState}
                  </span>
                </div>
              </div>

              {/* Consultation History */}
              {isUserAuthenticated && (
                <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
                  <h3 className="text-sm font-bold text-stone-800 flex items-center gap-2">
                    <MessageCircle className="h-4 w-4 text-orange-500" />
                    Previous Consultations
                  </h3>
                  <div className="mt-4 max-h-72 overflow-y-auto space-y-3 pr-1">
                    {isLoadingBookings ? (
                      <div className="flex justify-center py-4">
                        <RefreshCw className="h-5 w-5 animate-spin text-stone-400" />
                      </div>
                    ) : recentBookings.length > 0 ? (
                      recentBookings.map((b) => {
                        const displayPandit = b.astrologerName || "Pandit";
                        const dateLabel = new Date(b.createdAt || b.date).toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "short",
                        });

                        return (
                          <div key={b.bookingId || b._id} className="flex items-center justify-between border-b border-stone-100 pb-2.5 last:border-0 last:pb-0">
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-xs font-bold text-stone-900">
                                Acharya {displayPandit}
                              </p>
                              <p className="text-[11px] text-stone-500">
                                {dateLabel} • Consultation
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => {
                                navigate("/astro-chat", {
                                  state: {
                                    astrologer: {
                                      id: b.astrologerId,
                                      name: displayPandit,
                                    },
                                    bookingId: b.bookingId,
                                    roomId: b.bookingId,
                                    durationSeconds: Number(b.durationMinutes || 5) * 60,
                                  },
                                });
                              }}
                              className="ml-2 rounded-lg bg-orange-50 px-2.5 py-1 text-xs font-bold text-orange-600 hover:bg-orange-100 transition"
                            >
                              View Chat
                            </button>
                          </div>
                        );
                      })
                    ) : (
                      <p className="text-xs text-stone-500">No previous consultations found.</p>
                    )}
                  </div>
                </div>
              )}

              {/* Search & Filters */}
              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
                <label htmlFor="pandit-search" className="text-xs font-bold text-stone-700 uppercase tracking-wider block mb-2">
                  Search Pandits
                </label>
                <div className="flex items-center gap-2 rounded-xl border border-stone-200 bg-white px-3 py-1">
                  <Search className="h-4 w-4 text-stone-400" />
                  <input
                    id="pandit-search"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Name, language, expertise..."
                    className="h-10 min-w-0 flex-1 bg-transparent text-xs outline-none"
                  />
                </div>

                <div className="mt-4">
                  <p className="text-xs font-bold text-stone-700 uppercase tracking-wider mb-2">Filter Category</p>
                  <div className="flex flex-wrap gap-1.5">
                    {filterOptions.map((filter) => (
                      <button
                        key={filter}
                        onClick={() => setActiveFilter(filter)}
                        className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                          activeFilter === filter
                            ? "bg-orange-500 text-white shadow-sm"
                            : "border border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100"
                        }`}
                      >
                        {filter}
                      </button>
                    ))}
                  </div>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  onClick={loadPandits}
                  className="mt-4 w-full rounded-xl border-stone-300 bg-white text-xs font-bold"
                >
                  <RefreshCw className={`h-3.5 w-3.5 mr-1.5 ${isLoadingPandits ? "animate-spin" : ""}`} />
                  Refresh List
                </Button>
              </div>
            </aside>

            {/* Main Consultants Grid */}
            <div className="min-w-0">
              <div className="mb-4 flex items-center justify-between gap-3">
                <div>
                  <h2 className="text-2xl font-bold font-display text-stone-900">Available Vedic Consultants</h2>
                  <p className="text-xs text-stone-500">{filteredPandits.length} certified experts online</p>
                </div>
                <div className="hidden sm:flex items-center gap-2 rounded-xl bg-white px-3.5 py-2 text-xs font-bold text-stone-700 border border-stone-200 shadow-sm">
                  <ShieldCheck className="h-4 w-4 text-emerald-600" />
                  Verified Experts
                </div>
              </div>

              {isLoadingPandits ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {[1, 2, 3].map((item) => (
                    <div key={item} className="h-96 animate-pulse rounded-[2rem] border bg-white" />
                  ))}
                </div>
              ) : filteredPandits.length ? (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {filteredPandits.map((pandit) => {
                    const image = pandit.image || pandit.avatar || DEFAULT_AVATAR;
                    const price = pandit.pricePerMinute || pandit.price || 0;
                    const canChat = !pandit.modes || pandit.modes.includes("chat");
                    const experience = pandit.experience || `${pandit.experienceYears || 0} Years`;
                    const status = pandit.availabilityStatus || ((pandit.status as string) === "Approved" ? "online" : pandit.status) || "online";
                    const ratingCount = Number(pandit.ratingCount || 0);
                    const ratingValue = Number(pandit.rating || 0);
                    const ratingLabel = ratingCount > 0 ? ratingValue.toFixed(1) : "New";

                    return (
                      <div
                        key={pandit.id}
                        className="bg-white rounded-[2rem] shadow-sm hover:shadow-xl transition-all duration-300 border border-stone-100 overflow-hidden flex flex-col h-full group relative"
                      >
                        {/* Dynamic Live Availability Badge (Top-Left) */}
                        <div
                          className={`absolute left-4 top-4 z-20 rounded-full px-3 py-1.5 text-xs font-bold text-white capitalize shadow-md transition-all duration-300 flex items-center gap-1.5 ${
                            status === "busy"
                              ? "bg-red-500 shadow-red-500/20"
                              : status === "offline"
                              ? "bg-slate-400 shadow-slate-400/20"
                              : "bg-emerald-500 shadow-emerald-500/20"
                          }`}
                        >
                          <span
                            className={`w-2 h-2 rounded-full ${
                              status === "busy"
                                ? "bg-white animate-ping"
                                : status === "offline"
                                ? "bg-slate-200"
                                : "bg-emerald-200 animate-pulse"
                            }`}
                          />
                          <span>{status === "busy" ? "Busy" : status === "offline" ? "Offline" : "Online"}</span>
                        </div>
                        
                        {/* Free Chat Badge (Top-Right) */}
                        {(!user || (user as any).hasUsedFreeChat !== true) && (
                          <div className="absolute top-4 right-4 z-20 bg-gradient-to-r from-green-600 to-emerald-500 text-white px-3 py-1.5 rounded-full font-bold text-xs shadow-lg flex items-center gap-1.5 border border-green-400/50 backdrop-blur-sm">
                              <span>⭐</span> 5 Mins Free
                          </div>
                        )}

                        {/* Consultant Image & Header */}
                        <div className="relative h-60 overflow-hidden bg-white">
                          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent z-10" />
                          <img
                            src={image}
                            alt={pandit.name}
                            className="w-full h-full object-contain object-bottom group-hover:scale-105 transition-transform duration-500"
                          />
                          <div className="absolute bottom-4 left-4 right-4 z-20 text-white">
                            <h2 className="text-xl font-bold font-display leading-tight mb-1 drop-shadow-md">
                              {pandit.name}
                            </h2>
                            <div className="flex items-center gap-1.5 text-orange-300 text-xs font-medium">
                              <Award className="w-3.5 h-3.5" />
                              <span>{experience}</span>
                            </div>
                          </div>
                        </div>

                        {/* Body Content */}
                        <div className="p-5 flex flex-col flex-grow">
                          {/* Info */}
                          <div className="space-y-2.5 mb-4 pb-4 border-b border-stone-100 text-xs">
                            <div className="flex items-start gap-2.5">
                              <MapPin className="w-4 h-4 text-stone-400 mt-0.5 shrink-0" />
                              <span className="text-stone-600 font-medium">{pandit.expertise || "Vedic Astrologer"}</span>
                            </div>
                            <div className="flex items-center gap-2.5">
                              <Languages className="w-4 h-4 text-stone-400 shrink-0" />
                              <span className="text-stone-600 font-medium">
                                {(pandit.languages || []).join(", ") || "Hindi, English"}
                              </span>
                            </div>
                            <div className="flex items-center gap-2.5">
                              <Star className="w-4 h-4 text-amber-500 fill-amber-500 shrink-0" />
                              <span className="text-stone-700 font-bold">
                                {ratingLabel} {ratingCount > 0 ? `(${ratingCount} reviews)` : ""}
                              </span>
                            </div>
                          </div>

                          {/* Fee */}
                          <div className="mb-4">
                            <span className="text-[10px] text-gray-500 uppercase tracking-wider block font-bold">
                              Consultation Fee
                            </span>
                            <span className="text-xl font-extrabold text-orange-600">
                              ₹{price}{" "}
                              <span className="text-xs font-normal text-stone-500">/ min</span>
                            </span>
                          </div>

                          {/* Single Chat Now / Request Chat Action Button */}
                          <div className="mt-auto pt-3 border-t border-stone-100">
                            {status === "busy" ? (
                              <button
                                onClick={() => setSelectedBusyPandit(pandit)}
                                className="w-full flex items-center justify-center gap-2 rounded-xl py-3 text-xs font-bold transition shadow-sm bg-amber-600 text-white hover:bg-amber-700 shadow-amber-600/20"
                              >
                                <MessageCircle className="w-4 h-4" />
                                Request Chat
                              </button>
                            ) : (
                              <button
                                onClick={() => handleChatClick(pandit)}
                                disabled={
                                  !canChat ||
                                  status === "offline" ||
                                  isStartingId === `${pandit.id}-chat`
                                }
                                className={`w-full flex items-center justify-center gap-2 rounded-xl py-3 text-xs font-bold transition shadow-sm ${
                                  status === "offline"
                                    ? "bg-stone-200 text-stone-500 cursor-not-allowed"
                                    : "bg-emerald-600 text-white hover:bg-emerald-700 shadow-emerald-600/20 disabled:opacity-50"
                                }`}
                              >
                                <MessageCircle className="w-4 h-4" />
                                {isStartingId === `${pandit.id}-chat`
                                  ? "Connecting..."
                                  : status === "offline"
                                  ? "Offline"
                                  : "Chat Now"}
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center">
                  <p className="text-lg font-semibold">No pandit profiles found.</p>
                  <p className="mt-2 text-sm text-stone-500">No pandits match your search criteria.</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Recharge Modal */}
      {showRecharge && (
        <RechargeModal
          onClose={() => setShowRecharge(false)}
          onSuccess={() => {
            refreshBalance();
          }}
          reasonMessage="Add money to start a live chat consultation with a pandit."
        />
      )}

      {/* Busy Chat Remaining Time Modal */}
      {selectedBusyPandit && (
        <BusyChatRemainingModal
          open={Boolean(selectedBusyPandit)}
          onClose={() => setSelectedBusyPandit(null)}
          pandit={selectedBusyPandit}
          onStartChat={(pandit) => {
            setSelectedBusyPandit(null);
            handleChatClick(pandit);
          }}
        />
      )}

      {/* Devotee Chat Intake Modal (Takes Name & Mobile before chat) */}
      {intakePandit && (
        <DevoteeChatIntakeModal
          isOpen={Boolean(intakePandit)}
          onClose={() => setIntakePandit(null)}
          pandit={intakePandit}
          onProceed={async ({ name, mobile, pandit }) => {
            setIntakePandit(null);
            await startSession(pandit, { name, mobile });
          }}
        />
      )}

      <Footer />
    </div>
  );
};

export default VedicConsultants;
