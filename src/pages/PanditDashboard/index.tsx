import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import {
  AlertCircle,
  Bell,
  CalendarCheck,
  CheckCircle2,
  Clock3,
  IndianRupee,
  MessageCircle,
  PhoneCall,
  RefreshCw,
  LogOut,
  Save,
  UserRound,
  Users,
  Wallet,
  Camera,
  Crop,
  RotateCw,
  ZoomIn,
  ZoomOut,
  Upload,
  X,
  Loader2,
  Star,
  type LucideIcon,
} from "lucide-react";
import Cropper from "react-easy-crop";
import { toast, Toaster } from "sonner";
import { getApiUrl, getAuthHeaders, readJsonResponse } from "@/utils/api";
import { useAuth } from "@/context/AuthContext";
import { useSocket } from "@/context/SocketContext";
import { useWallet } from "@/context/WalletContext";
import RechargeModal from "@/components/astrologer/RechargeModal";

import { Button } from "@/components/ui/button";
import { markPanditJoinedConsultationSession } from "@/utils/consultationSession";

import { DashboardLayout } from "./components/DashboardLayout";
import { DashboardHero } from "./components/DashboardHero";
import { ProfileCards } from "./components/ProfileCards";
import { AnalyticsCharts } from "./components/AnalyticsCharts";
import { WalletPayouts } from "./components/WalletPayouts";
import { ReviewsSection } from "./components/ReviewsSection";
import { ScheduleSection } from "./components/ScheduleSection";
import { NotificationsSection } from "./components/NotificationsSection";
import { HelpSection } from "./components/HelpSection";
import { BookingsSection } from "./components/BookingsSection";
import { IncomingRequestPopup } from "./components/IncomingRequestPopup";

type RangeOption = "7d" | "30d" | "90d" | "all";

export interface DashboardTotals {
  totalBookings: number;
  callBookings: number;
  chatBookings: number;
  completedBookings: number;
  activeBookings: number;
  totalMinutes: number;
  earnings: number;
  completedEarnings: number;
  averageBookingValue: number;
}

interface ModeSummary {
  bookings: number;
  minutes: number;
  earnings: number;
}

interface DailySummary {
  date: string;
  callBookings: number;
  chatBookings: number;
  bookings: number;
  minutes: number;
  earnings: number;
}

interface RecentBooking {
  bookingId: string;
  astrologerId: string;
  astrologerName: string;
  customerName: string;
  customerEmail?: string;
  concern?: string;
  mode: "chat" | "call";
  durationMinutes: number;
  earnings: number;
  paymentStatus: string;
  status: string;
  bookedAt: string | null;
}

interface PanditBookingNotification {
  bookingId: string;
  roomId?: string;
  astrologerId: string;
  astrologerName: string;
  customerName: string;
  customerEmail?: string;
  concern?: string;
  mode: "chat" | "call";
  durationMinutes: number;
  status?: string;
  bookedAt?: string | null;
  receivedAt: string;
  unread: boolean;
}

interface PanditProfile {
  id: string;
  userId?: string | null;
  name: string;
  displayName?: string;
  email?: string;
  expertise?: string;
  bio?: string;
  languages?: string[];
  modes?: Array<"chat" | "call">;
  pricePerMinute?: number;
  experienceYears?: number;
  status?: "online" | "busy" | "offline";
  availabilityStatus?: "online" | "busy" | "offline";
  avatar?: string;
  image?: string;
  rating?: number;
  ratingCount?: number;
  isActive?: boolean;
}

interface ProfileResponse {
  success: boolean;
  message?: string;
  profile: PanditProfile;
}

interface PanditDashboardResponse {
  success: boolean;
  message?: string;
  generatedAt: string;
  scope: {
    panditId: string | null;
    panditName: string | null;
    authMode: string;
    range: RangeOption;
  };
  totals: DashboardTotals;
  byMode: {
    call: ModeSummary;
    chat: ModeSummary;
  };
  daily: DailySummary[];
  recentBookings: RecentBooking[];
}

const ranges: Array<{ label: string; value: RangeOption }> = [
  { label: "7D", value: "7d" },
  { label: "30D", value: "30d" },
  { label: "90D", value: "90d" },
  { label: "All", value: "all" },
];

const playNotificationSound = () => {
  try {
    const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
    const duration = 10; 
    const now = audioCtx.currentTime;
    
    const playTone = (freq: number, time: number, dur: number) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, time);
      
      gain.gain.setValueAtTime(0, time);
      gain.gain.linearRampToValueAtTime(0.2, time + dur * 0.1);
      gain.gain.exponentialRampToValueAtTime(0.001, time + dur);
      
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(time);
      osc.stop(time + dur);
    };

    // Play a pleasant ring sequence every 2 seconds for 10 seconds
    for (let i = 0; i < duration; i += 2) {
      playTone(659.25, now + i + 0.0, 0.4); // E5
      playTone(523.25, now + i + 0.2, 0.4); // C5
      playTone(659.25, now + i + 0.4, 0.4); // E5
      
      playTone(659.25, now + i + 0.8, 0.4); // E5
      playTone(523.25, now + i + 1.0, 0.4); // C5
      playTone(659.25, now + i + 1.2, 0.4); // E5
    }
  } catch (e) {
    console.error("Failed to play notification sound", e);
  }
};

const emptyTotals: DashboardTotals = {
  totalBookings: 0,
  callBookings: 0,
  chatBookings: 0,
  completedBookings: 0,
  activeBookings: 0,
  totalMinutes: 0,
  earnings: 0,
  completedEarnings: 0,
  averageBookingValue: 0,
};

const emptyMode: ModeSummary = {
  bookings: 0,
  minutes: 0,
  earnings: 0,
};

const emptyProfileForm = {
  displayName: "",
  expertise: "",
  bio: "",
  languages: "",
  modes: ["chat", "call"] as Array<"chat" | "call">,
  pricePerMinute: "13",
  experienceYears: "0",
  status: "online" as "online" | "busy" | "offline",
  availabilityStatus: "online" as "online" | "busy" | "offline",
  avatar: "",
  isActive: true,
};

const currency = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const compactNumber = new Intl.NumberFormat("en-IN", {
  maximumFractionDigits: 0,
});

function isRange(value: string | null): value is RangeOption {
  return value === "7d" || value === "30d" || value === "90d" || value === "all";
}

function formatDate(value: string | null) {
  if (!value) return "Not scheduled";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Not scheduled";

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);
}

function formatDayLabel(value: string) {
  if (value === "unscheduled") return "NA";
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
  }).format(date);
}

function statusClass(status: string) {
  const normalized = status.toLowerCase();
  if (normalized === "completed") return "bg-emerald-50 text-emerald-700 border-emerald-200";
  if (normalized === "active") return "bg-blue-50 text-blue-700 border-blue-200";
  if (normalized === "failed" || normalized === "cancelled") return "bg-rose-50 text-rose-700 border-rose-200";
  return "bg-amber-50 text-amber-700 border-amber-200";
}

function modeClass(mode: string) {
  return mode === "call"
    ? "bg-sky-50 text-sky-700 border-sky-200"
    : "bg-emerald-50 text-emerald-700 border-emerald-200";
}

function isOpenRequestStatus(status: string) {
  return ["active", "confirmed"].includes(String(status || "").toLowerCase());
}

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

const MetricCard = ({
  title,
  value,
  helper,
  icon: Icon,
  accent,
}: {
  title: string;
  value: string;
  helper: string;
  icon: LucideIcon;
  accent: string;
}) => (
  <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
    <div className="flex items-start justify-between gap-4">
      <div>
        <p className="text-sm font-medium text-slate-500">{title}</p>
        <p className="mt-3 text-2xl font-bold text-slate-950">{value}</p>
        <p className="mt-2 text-sm text-slate-500">{helper}</p>
      </div>
      <div className={`rounded-lg p-3 ${accent}`}>
        <Icon className="h-5 w-5" />
      </div>
    </div>
  </section>
);

const PanditDashboard = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const rangeParam = searchParams.get("range");
  const range: RangeOption = isRange(rangeParam) ? rangeParam : "30d";
  const [data, setData] = useState<PanditDashboardResponse | null>(null);
  const [profile, setProfile] = useState<PanditProfile | null>(null);
  const [profileForm, setProfileForm] = useState(emptyProfileForm);
  const [isLoading, setIsLoading] = useState(true);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [notifications, setNotifications] = useState<PanditBookingNotification[]>([]);
  const [clearedBookingIds, setClearedBookingIds] = useState<Set<string>>(() => {
    try {
      const stored = localStorage.getItem("panditClearedNotifications");
      return new Set(stored ? JSON.parse(stored) : []);
    } catch {
      return new Set();
    }
  });
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [joiningBookingId, setJoiningBookingId] = useState<string | null>(null);
  const navigate = useNavigate();
  const { user, isUserAuthenticated, isLoading: authLoading, logoutUser } = useAuth();
  const { socket, isConnected } = useSocket();
  const { balance, refreshBalance } = useWallet();
  const [showRecharge, setShowRecharge] = useState(false);
  const activeTab = searchParams.get("tab") || "dashboard";
  const setActiveTab = (tab: string) => {
    setSearchParams((prev) => {
      prev.set("tab", tab);
      return prev;
    }, { replace: true });
  };

  // Profile Image Crop State
  const [cropModalOpen, setCropModalOpen] = useState(false);
  const [rawImageSrc, setRawImageSrc] = useState<string | null>(null);
  const [cropZoom, setCropZoom] = useState(1);
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<any>(null);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setRawImageSrc(reader.result as string);
      setCropZoom(1);
      setCrop({ x: 0, y: 0 });
      setCroppedAreaPixels(null);
      setCropModalOpen(true);
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleApplyCropAndUpload = async () => {
    if (!rawImageSrc || !croppedAreaPixels) return;
    setIsUploadingAvatar(true);

    try {
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.src = rawImageSrc;
      await new Promise((resolve, reject) => {
        img.onload = resolve;
        img.onerror = reject;
      });

      const canvas = document.createElement("canvas");
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("Could not initialize canvas context");

      canvas.width = croppedAreaPixels.width;
      canvas.height = croppedAreaPixels.height;

      ctx.drawImage(
        img,
        croppedAreaPixels.x,
        croppedAreaPixels.y,
        croppedAreaPixels.width,
        croppedAreaPixels.height,
        0,
        0,
        croppedAreaPixels.width,
        croppedAreaPixels.height
      );

      const blob = await new Promise<Blob | null>((resolve) =>
        canvas.toBlob(resolve, "image/jpeg", 0.9)
      );

      if (!blob) throw new Error("Failed to process image data");

      const body = new FormData();
      body.append("file", blob, `avatar_${Date.now()}.jpg`);

      const res = await fetch(getApiUrl("/api/upload"), {
        method: "POST",
        headers: getAuthHeaders(),
        body,
      });

      const data = await readJsonResponse<any>(res);
      if (!res.ok) throw new Error(data?.message || "Upload failed");

      const uploadedUrl = data?.url || data?.fileUrl || data?.location;
      if (!uploadedUrl) throw new Error("Image URL missing from server response");

      setProfileForm((prev) => ({ ...prev, avatar: uploadedUrl }));
      toast.success("Profile picture updated successfully!");
      setCropModalOpen(false);
      setRawImageSrc(null);
    } catch (err: any) {
      toast.error(err?.message || "Failed to crop and upload image");
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const updateParams = useCallback(
    (next: { range?: RangeOption }) => {
      const params = new URLSearchParams();
      if (next.range) params.set("range", next.range);
      setSearchParams(params, { replace: true });
    },
    [setSearchParams]
  );

  const loadDashboard = useCallback(async (options?: { silent?: boolean }) => {
    const silent = options?.silent === true;
    if (!silent) setIsLoading(true);
    setError(null);
    void refreshBalance();

    try {
      const params = new URLSearchParams({ range });

      const token = localStorage.getItem("userToken");
      const headers: HeadersInit = token ? { Authorization: `Bearer ${token}` } : {};
      const response = await fetch(getApiUrl(`/api/pandit-dashboard/summary?${params.toString()}`), {
        headers,
      });
      const payload = await readJsonResponse<PanditDashboardResponse>(response);

      if (!response.ok || !payload.success) {
        throw new Error(payload.message || "Unable to load dashboard.");
      }

      setData(payload);
    } catch (loadError: unknown) {
      if (!silent) {
        setError(getErrorMessage(loadError, "Unable to load dashboard."));
        setData(null);
      }
    } finally {
      if (!silent) setIsLoading(false);
    }
  }, [range]);

  const loadProfile = useCallback(async () => {
    const token = localStorage.getItem("userToken");
    if (!token) return;

    try {
      const response = await fetch(getApiUrl("/api/pandit-dashboard/profile"), {
        headers: { Authorization: `Bearer ${token}` },
      });
      const payload = await readJsonResponse<ProfileResponse>(response);

      if (!response.ok || !payload.success) {
        throw new Error(payload.message || "Unable to load profile.");
      }

      const nextProfile = payload.profile;
      setProfile(nextProfile);
      setProfileForm({
        displayName: nextProfile.displayName || nextProfile.name || "",
        expertise: nextProfile.expertise || "",
        bio: nextProfile.bio || "",
        languages: (nextProfile.languages || []).join(", "),
        modes: nextProfile.modes?.length ? nextProfile.modes : ["chat", "call"],
        pricePerMinute: String(nextProfile.pricePerMinute || 13),
        experienceYears: String(nextProfile.experienceYears || 0),
        status: nextProfile.status || "online",
        availabilityStatus: nextProfile.availabilityStatus || nextProfile.status || "online",
        avatar: nextProfile.avatar || nextProfile.image || "",
        isActive: nextProfile.isActive !== false,
      });
      setProfileError(null);
    } catch (loadError: unknown) {
      setProfileError(getErrorMessage(loadError, "Unable to load profile."));
    }
  }, []);

  const [feedbacks, setFeedbacks] = useState<any[]>([]);
  const [feedbackSummary, setFeedbackSummary] = useState<any>(null);
  const [isLoadingFeedback, setIsLoadingFeedback] = useState(false);

  const loadFeedbacks = useCallback(async () => {
    const token = localStorage.getItem("userToken");
    if (!token) return;
    setIsLoadingFeedback(true);
    try {
      const res = await fetch(getApiUrl("/api/pandit-dashboard/feedback"), {
        headers: { Authorization: `Bearer ${token}` }
      });
      const payload = await res.json();
      if (payload.success) {
        setFeedbacks(payload.feedbacks || []);
        setFeedbackSummary(payload.summary || null);
      }
    } catch (e) {
      console.error("Failed to load feedbacks", e);
    } finally {
      setIsLoadingFeedback(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading && !isUserAuthenticated) {
      navigate('/login?mode=login&role=pandit&redirect=%2Fpandit-dashboard', { replace: true });
      return;
    }

    if (!authLoading && user && !['pandit', 'astrologer'].includes(user.role || '')) {
      navigate('/login?mode=login&role=pandit&redirect=%2Fpandit-dashboard', { replace: true });
      return;
    }

    loadDashboard();
    loadProfile();
    loadFeedbacks();
  }, [authLoading, isUserAuthenticated, loadDashboard, loadFeedbacks, loadProfile, navigate, user]);

  const totals = data?.totals || emptyTotals;
  const byMode = data?.byMode || { call: emptyMode, chat: emptyMode };
  const visibleDaily = useMemo(() => (data?.daily || []).slice(-14), [data?.daily]);
  const dashboardLabel = data?.scope.panditName || profile?.displayName || user?.name || "Pandit";
  const currentPanditId = String(profile?.id || user?._id || data?.scope.panditId || "").trim();

  useEffect(() => {
    if (socket && currentPanditId && user) {
      socket.emit("pandit:register_online", { panditId: currentPanditId, email: user?.email });
    }
  }, [socket, currentPanditId, user]);

  const updateAvailabilityStatus = async (nextStatus: "online" | "busy" | "offline") => {
    const token = localStorage.getItem("userToken");
    if (!token) return;

    // Save previous state for rollback
    const previousStatus = profile?.availabilityStatus || "offline";
    
    // Optimistic Update
    setProfileForm((prev) => ({ ...prev, availabilityStatus: nextStatus }));
    setProfile((prev: any) => ({ ...prev, status: nextStatus, availabilityStatus: nextStatus }));

    try {
      const res = await fetch(getApiUrl("/api/pandit-dashboard/status"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: nextStatus })
      });
      const payload = await res.json();
      if (payload.success) {
        toast.success(`Availability status set to ${nextStatus.toUpperCase()}`);
      } else {
        throw new Error(payload.message || "Failed to update status");
      }
    } catch (e: any) {
      toast.error(e.message || "Failed to update status.");
      // Rollback on failure
      setProfileForm((prev) => ({ ...prev, availabilityStatus: previousStatus }));
      setProfile((prev: any) => ({ ...prev, status: previousStatus, availabilityStatus: previousStatus }));
    }
  };
  const unreadNotificationCount = notifications.filter((item) => item.unread).length;
  const maxDailyBookings = Math.max(1, ...visibleDaily.map((item) => item.bookings));
  const completionRate =
    totals.totalBookings > 0 ? Math.round((totals.completedBookings / totals.totalBookings) * 100) : 0;

  useEffect(() => {
    const allBookings = (data?.recentBookings || [])
      .filter((booking) => !clearedBookingIds.has(booking.bookingId))
      .map<PanditBookingNotification>((booking) => ({
        bookingId: booking.bookingId,
        roomId: booking.bookingId,
        astrologerId: booking.astrologerId,
        astrologerName: booking.astrologerName || dashboardLabel,
        customerName: booking.customerName || "Devotee",
        customerEmail: booking.customerEmail,
        concern: booking.concern,
        mode: booking.mode,
        durationMinutes: Number(booking.durationMinutes || 5),
        status: booking.status,
        bookedAt: booking.bookedAt,
        receivedAt: booking.bookedAt || new Date().toISOString(),
        unread: isOpenRequestStatus(booking.status),
      }));

    setNotifications((prev) => {
      const previousById = new Map(prev.map((item) => [item.bookingId, item]));
      let hasNew = false;

      const next = allBookings.map((request) => {
        const previous = previousById.get(request.bookingId);
        if (!previous) hasNew = true;
        return previous
          ? {
              ...request,
              receivedAt: previous.receivedAt,
              unread: previous.unread,
            }
          : request;
      });

      if (hasNew) {
        // Only play sound on direct socket events to avoid ringing on page load/refresh
      }

      return next;
    });
  }, [dashboardLabel, data?.recentBookings, clearedBookingIds]);

  useEffect(() => {
    if (!currentPanditId || authLoading || !isUserAuthenticated) return;

    const interval = window.setInterval(() => {
      void loadDashboard({ silent: true });
    }, 8000);

    return () => window.clearInterval(interval);
  }, [authLoading, currentPanditId, isUserAuthenticated, loadDashboard]);

  useEffect(() => {
    if (!socket || !isConnected || !currentPanditId) return;

    socket.emit("pandit:subscribe", { panditId: currentPanditId });

    const handleBookingRequest = (payload: Partial<PanditBookingNotification>) => {
      if (!payload.bookingId || !payload.astrologerId || !payload.mode) return;
      if (currentPanditId && String(payload.astrologerId) !== currentPanditId) return;

      const nextNotification: PanditBookingNotification = {
        bookingId: String(payload.bookingId),
        roomId: String(payload.roomId || payload.bookingId),
        astrologerId: String(payload.astrologerId),
        astrologerName: String(payload.astrologerName || dashboardLabel),
        customerName: String(payload.customerName || "Devotee"),
        customerEmail: payload.customerEmail,
        concern: payload.concern,
        mode: payload.mode,
        durationMinutes: Number(payload.durationMinutes || 5),
        status: payload.status || "active",
        bookedAt: payload.bookedAt || new Date().toISOString(),
        receivedAt: new Date().toISOString(),
        unread: true,
      };

      playNotificationSound();

      setNotifications((prev) => [
        nextNotification,
        ...prev.filter((item) => item.bookingId !== nextNotification.bookingId),
      ].slice(0, 12));
      toast.info(`${nextNotification.customerName} requested a ${nextNotification.mode}.`);
      void loadDashboard({ silent: true });
    };

    const handleBookingEnded = (payload: { bookingId?: string; message?: string }) => {
      if (!payload.bookingId) return;
      setNotifications((prev) => prev.filter((item) => item.bookingId !== payload.bookingId));
      toast.message(payload.message || "A consultation request has ended.");
      void loadDashboard({ silent: true });
    };

    socket.on("pandit:booking-request", handleBookingRequest);
    socket.on("pandit:booking-ended", handleBookingEnded);

    return () => {
      socket.emit("pandit:unsubscribe", { panditId: currentPanditId });
      socket.off("pandit:booking-request", handleBookingRequest);
      socket.off("pandit:booking-ended", handleBookingEnded);
    };
  }, [currentPanditId, dashboardLabel, isConnected, loadDashboard, socket]);

  const handleLogout = () => {
    logoutUser();
    navigate("/", { replace: true });
  };

  const updateProfileField = (field: keyof typeof emptyProfileForm, value: string | boolean) => {
    setProfileForm((prev) => ({ ...prev, [field]: value }));
  };

  const toggleProfileMode = (mode: "chat" | "call") => {
    setProfileForm((prev) => {
      const nextModes = prev.modes.includes(mode)
        ? prev.modes.filter((item) => item !== mode)
        : [...prev.modes, mode];

      return { ...prev, modes: nextModes.length ? nextModes : [mode] };
    });
  };

  const saveProfile = async (event: FormEvent) => {
    event.preventDefault();
    const token = localStorage.getItem("userToken");
    if (!token) return;

    setIsSavingProfile(true);
    setProfileError(null);

    const displayName = profileForm.displayName.trim() || user?.name || "Pandit Ji";
    const expertise = profileForm.expertise.trim() || "Vedic Astrology, Puja, Spiritual Guidance";

    try {
      const response = await fetch(getApiUrl("/api/pandit-dashboard/profile"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...profileForm,
          displayName,
          expertise,
          modes: ["chat"],
          pricePerMinute: Number(profileForm.pricePerMinute) || 13,
          experienceYears: Number(profileForm.experienceYears) || 0,
        }),
      });
      const payload = await readJsonResponse<ProfileResponse>(response);

      if (!response.ok || !payload.success) {
        throw new Error(payload.message || "Unable to save profile.");
      }

      setProfile(payload.profile);
      setProfileForm((prev) => ({
        ...prev,
        displayName: payload.profile.displayName || displayName,
        expertise: payload.profile.expertise || expertise,
      }));
      toast.success("Pandit profile saved successfully!");
      await loadDashboard();
    } catch (saveError: unknown) {
      setProfileError(getErrorMessage(saveError, "Unable to save profile."));
    } finally {
      setIsSavingProfile(false);
    }
  };

  const joinBooking = async (booking: RecentBooking) => {
    if (!isOpenRequestStatus(booking.status)) {
      toast.error("This consultation has already ended.");
      return;
    }

    if (joiningBookingId) return;

    setJoiningBookingId(booking.bookingId);

    try {
      const joined = await markPanditJoinedConsultationSession(booking.bookingId);
      const remainingSeconds = Number(joined.session?.remainingSeconds);
      const durationSeconds =
        Number.isFinite(remainingSeconds) && remainingSeconds > 0
          ? remainingSeconds
          : Math.max(1, Number(booking.durationMinutes) || 5) * 60;

      const astrologer = {
        id: booking.astrologerId,
        name: booking.astrologerName,
        avatar: profile?.avatar || profile?.image || "/assets/pandit-assistant.webp",
        image: profile?.image || profile?.avatar || "/assets/pandit-assistant.webp",
      };

      if (booking.mode === "chat") {
        navigate("/astro-chat", {
          state: {
            bookingId: booking.bookingId,
            roomId: booking.bookingId,
            astrologer,
            devotee: {
              name: booking.customerName || "Devotee",
              email: booking.customerEmail || "",
            },
            durationSeconds,
          },
        });
        return;
      }

      navigate("/astro-call", {
        state: {
          bookingId: booking.bookingId,
          roomId: booking.bookingId,
          astrologer,
          durationSeconds,
          joinExisting: true,
        },
      });
    } catch (error: unknown) {
      toast.error(getErrorMessage(error, "Unable to join this consultation."));
      void loadDashboard({ silent: true });
    } finally {
      setJoiningBookingId(null);
    }
  };

  const joinNotification = (notification: PanditBookingNotification) => {
    setNotifications((prev) =>
      prev.map((item) => item.bookingId === notification.bookingId ? { ...item, unread: false } : item)
    );
    setIsNotificationsOpen(false);
    void joinBooking({
      bookingId: notification.bookingId,
      astrologerId: notification.astrologerId,
      astrologerName: notification.astrologerName,
      customerName: notification.customerName,
      customerEmail: notification.customerEmail,
      concern: notification.concern,
      mode: notification.mode,
      durationMinutes: notification.durationMinutes,
      earnings: 0,
      paymentStatus: "wallet_pending",
      status: notification.status || "active",
      bookedAt: notification.bookedAt || notification.receivedAt,
    });
  };


  const toggleNotifications = () => {
    setIsNotificationsOpen((prev) => {
      const next = !prev;
      if (next) {
        setNotifications((items) => items.map((item) => ({ ...item, unread: false })));
      }
      return next;
    });
  };

  return (
    <>
      <DashboardLayout
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        walletBalance={balance}
        unreadNotifications={notifications.filter(n => n.unread).length}
        onLogout={logoutUser}
        panditName={profile?.displayName || profile?.name || "Pandit Ji"}
        isVerified={profile?.isActive}
        activeRange={range}
        onRangeChange={(val) => updateParams({ range: val as RangeOption })}
      >
        {activeTab === "dashboard" && data && (
          <DashboardHero 
            panditName={profile?.displayName || profile?.name || "Pandit Ji"}
            totals={data.totals}
            availabilityStatus={profile?.availabilityStatus || "offline"}
            onChangeStatus={updateAvailabilityStatus}
            setActiveTab={setActiveTab}
          />
        )}
        
        {activeTab === "settings" && (
          <ProfileCards
            form={profileForm}
            onChange={(field, value) => setProfileForm(prev => ({ ...prev, [field]: value }))}
            onUploadImage={async (file) => {
              const url = URL.createObjectURL(file);
              setRawImageSrc(url);
              setCropModalOpen(true);
            }}
            isUploading={isUploadingAvatar}
          />
        )}

        {activeTab === "analytics" && data && (
          <AnalyticsCharts daily={data.daily} />
        )}

        {activeTab === "wallet" || activeTab === "payouts" ? (
          <WalletPayouts 
            balance={balance} 
            totalEarnings={data?.totals.earnings || 0}
            completedEarnings={data?.totals.completedEarnings || 0}
            onRecharge={() => setShowRecharge(true)}
          />
        ) : null}

        {activeTab === "reviews" && (
          <ReviewsSection 
            rating={profile?.rating || 4.5} 
            ratingCount={profile?.ratingCount || 120}
            feedbacks={feedbacks}
          />
        )}

        {activeTab === "chats" && data && (
          <BookingsSection bookings={data.recentBookings as any} mode="chat" />
        )}

        {activeTab === "calls" && data && (
          <BookingsSection bookings={data.recentBookings as any} mode="call" />
        )}

        {activeTab === "schedule" && (
          <ScheduleSection />
        )}

        {activeTab === "notifications" && (
          <NotificationsSection 
            notifications={notifications as any} 
            onMarkAllRead={() => setNotifications(items => items.map(item => ({ ...item, unread: false })))}
            onClearAll={() => {
              const newCleared = new Set(clearedBookingIds);
              notifications.forEach(n => newCleared.add(n.bookingId));
              setClearedBookingIds(newCleared);
              localStorage.setItem("panditClearedNotifications", JSON.stringify(Array.from(newCleared)));
              setNotifications([]);
            }}
            onAccept={(n) => {
              setNotifications(items => items.map(item => item.bookingId === n.bookingId ? { ...item, unread: false } : item));
              
              // Find full booking details or reconstruct them to join
              const matchingBooking = data?.recentBookings?.find(b => b.bookingId === n.bookingId);
              if (matchingBooking) {
                void joinBooking(matchingBooking as RecentBooking);
              } else {
                void joinBooking({
                  bookingId: n.bookingId,
                  astrologerId: (n as any).astrologerId || currentPanditId || "",
                  astrologerName: (n as any).astrologerName || dashboardLabel,
                  customerName: n.customerName,
                  mode: n.mode as "chat" | "call",
                  durationMinutes: n.durationMinutes,
                  status: n.status || "active",
                  earnings: 0,
                  paymentStatus: "paid",
                  bookedAt: (n as any).bookedAt || n.receivedAt
                } as RecentBooking);
              }
            }}
            onDecline={(n) => {
              setNotifications(items => items.map(item => item.bookingId === n.bookingId ? { ...item, unread: false } : item));
              toast.success("Request declined.");
            }}
          />
        )}

        {activeTab === "help" && (
          <HelpSection />
        )}
      </DashboardLayout>

      {/* Floating Save Button for Settings */}
      {activeTab === "settings" && (
        <div className="fixed bottom-6 right-6 lg:right-10 z-50">
          <button
            onClick={saveProfile}
            disabled={isSavingProfile}
            className="px-8 py-3 bg-orange-600 hover:bg-orange-700 text-white font-bold rounded-full shadow-lg shadow-orange-500/30 flex items-center gap-2 transition-all disabled:opacity-50"
          >
            {isSavingProfile ? (
              <><Loader2 className="w-5 h-5 animate-spin" /> Saving...</>
            ) : (
              <><Save className="w-5 h-5" /> Save Profile</>
            )}
          </button>
        </div>
      )}

      {/* Modals from old code */}
      {cropModalOpen && rawImageSrc && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="w-full max-w-lg bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div>
                <h3 className="text-xl font-bold text-slate-900">Crop Profile Photo</h3>
                <p className="text-sm text-slate-500 mt-1">Position and scale your photo</p>
              </div>
              <button
                type="button"
                onClick={() => {
                  setCropModalOpen(false);
                  setRawImageSrc(null);
                }}
                className="w-10 h-10 flex items-center justify-center rounded-full bg-slate-200 text-slate-600 hover:bg-slate-300 transition"
              >
                <span className="sr-only">Close</span>
                &times;
              </button>
            </div>

            <div className="flex-1 bg-slate-900 relative overflow-hidden min-h-[350px] sm:min-h-[450px]">
              <Cropper
                image={rawImageSrc}
                crop={crop}
                zoom={cropZoom}
                aspect={1}
                cropShape="round"
                showGrid={false}
                onCropChange={setCrop}
                onZoomChange={setCropZoom}
                onCropComplete={(_croppedArea, croppedAreaPixels) => setCroppedAreaPixels(croppedAreaPixels)}
              />
            </div>

            <div className="p-6 bg-white border-t border-slate-100 space-y-6">
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <span className="text-xs font-bold text-slate-500 uppercase tracking-wider w-16">
                    Scale
                  </span>
                  <input
                    type="range"
                    min="1"
                    max="3"
                    step="0.05"
                    value={cropZoom}
                    onChange={(e) => setCropZoom(parseFloat(e.target.value))}
                    className="flex-1 h-2 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-orange-600"
                  />
                  <span className="text-xs font-mono font-medium text-slate-400 w-8 text-right">
                    {Math.round(cropZoom * 100)}%
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setCropModalOpen(false);
                    setRawImageSrc(null);
                  }}
                  className="px-6 py-2.5 text-sm font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={isUploadingAvatar}
                  onClick={handleApplyCropAndUpload}
                  className="px-8 py-2.5 text-sm font-bold text-white bg-orange-600 hover:bg-orange-700 rounded-xl shadow-md shadow-orange-600/20 flex items-center gap-2 transition-all disabled:opacity-50"
                >
                  {isUploadingAvatar ? "Uploading..." : "Save Photo"}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showRecharge && (
        <RechargeModal
          onClose={() => setShowRecharge(false)}
          onSuccess={() => {
            void refreshBalance();
          }}
          reasonMessage="Add money to your Pandit wallet."
        />
      )}

      <IncomingRequestPopup
        request={notifications.find(n => n.unread && (n.status === "active" || n.status === "pending")) || null}
        onAccept={(n) => {
          setNotifications(items => items.map(item => item.bookingId === n.bookingId ? { ...item, unread: false } : item));
          const matchingBooking = data?.recentBookings?.find(b => b.bookingId === n.bookingId);
          if (matchingBooking) {
            void joinBooking(matchingBooking as RecentBooking);
          } else {
            void joinBooking({
              bookingId: n.bookingId,
              astrologerId: (n as any).astrologerId || currentPanditId || "",
              astrologerName: (n as any).astrologerName || dashboardLabel,
              customerName: n.customerName,
              mode: n.mode as "chat" | "call",
              durationMinutes: n.durationMinutes,
              status: n.status || "active",
              earnings: 0,
              paymentStatus: "paid",
              bookedAt: (n as any).bookedAt || n.receivedAt
            } as RecentBooking);
          }
        }}
        onDecline={(n) => {
          setNotifications(items => items.map(item => item.bookingId === n.bookingId ? { ...item, unread: false } : item));
          toast.success("Request declined.");
        }}
      />
    </>
  );
};

export default PanditDashboard;
