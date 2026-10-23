import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Camera, Image as ImageIcon, Loader2, LogOut, Star, Send } from "lucide-react";
import Header from "@/components/layout/Header";
import RechargeModal from "@/components/astrologer/RechargeModal";
import SessionTimer from "@/components/session/sessionTimer";
import { useAuth } from "@/context/AuthContext";
import { getLoginUrl } from "@/utils/authRouting";
import { useSocket } from "@/context/SocketContext";
import { useWallet } from "@/context/WalletContext";
import { canStartConsultation } from "@/utils/consultationAccess";
import {
  FinalizeWalletSessionResponse,
  finalizeWalletConsultationSession,
  markPanditJoinedConsultationSession,
  startWalletConsultationSession,
  submitConsultationFeedback,
  fetchBookingSession,
  resumeWalletConsultationSession,
} from "@/utils/consultationSession";
import { toast } from "sonner";
import { getApiBaseUrl, getApiUrl } from "@/utils/api";

interface ChatMessage {
  id: string | number;
  sender: "user" | "astro";
  text: string;
  imageUrl?: string;
  time: string;
}

const formatMessageTime = (dateObj?: Date | string | number | null, fallbackTime?: string) => {
  if (dateObj) {
    const d = new Date(dateObj);
    if (!Number.isNaN(d.getTime())) {
      return d.toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });
    }
  }
  if (fallbackTime) return fallbackTime;
  return new Date().toLocaleTimeString("en-IN", { hour: "2-digit", minute: "2-digit", hour12: true });
};

const mapToClientMessage = (m: any): ChatMessage => {
  const isAstro =
    m.senderRole === "astrologer" ||
    m.senderRole === "pandit" ||
    m.sender === "astro" ||
    m.sender === "astrologer";
  return {
    id: m.id || String(Math.random()),
    sender: isAstro ? "astro" : "user",
    text: m.body || m.text || "",
    imageUrl: m.imageUrl,
    time: formatMessageTime(m.createdAt, m.time),
  };
};

type BookingSessionResponse = {
  booking?: {
    customerName?: string;
    customerEmail?: string;
  };
  session?: {
    remainingSeconds?: number;
    status?: string;
  };
};

type ConsultationAutoEndedPayload = {
  bookingId?: string;
  roomId?: string;
  message?: string;
};

const DEFAULT_SESSION_SECONDS = 300;
const DEFAULT_AVATAR = "/assets/pandit-assistant.webp";

const QUICK_REPLIES = [
  "Namaste! 🙏",
  "Aapka janam samay (Time of Birth) aur sthan (Place) kya hai?",
  "Kripya apni detail share karein.",
  "Main aapki kundali dekh raha hoon, thoda samay dijiye.",
  "Ji, bilkul.",
  "Koi aur sawaal hai aapka?",
];

const formatMoney = (amount?: number | null) =>
  `Rs. ${Number(amount || 0).toLocaleString("en-IN")}`;

const getFinalizedDebitAmount = (result?: FinalizeWalletSessionResponse | null) => {
  const amount = Number(result?.amountDebited ?? result?.walletDebitedAmount ?? result?.debitAmount ?? 0);
  return Number.isFinite(amount) && amount >= 0 ? amount : 0;
};

const getErrorMessage = (error: unknown, fallback: string) =>
  error instanceof Error ? error.message : fallback;

export interface AstroChatProps {
  initialState?: any;
  embedded?: boolean;
  onExit?: () => void;
}

const AstroChat = ({ initialState, embedded = false, onExit }: AstroChatProps = {}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const state = initialState || location.state || {};
  const { socket, isConnected } = useSocket();
  const { user, isUserAuthenticated, isLoading: isAuthLoading } = useAuth();
  const { balance, isLoading: isWalletLoading, refreshBalance } = useWallet();
  const hasWalletBalance = canStartConsultation(balance, user);
  const isPandit = ["pandit", "astrologer"].includes(user?.role || "");
  const isFirstChat = state?.isFreeSession || (!user || (user as any).hasUsedFreeChat !== true);

  useEffect(() => {
    if (!isAuthLoading && !isUserAuthenticated) {
      navigate(getLoginUrl(location), { replace: true });
    }
  }, [isAuthLoading, isUserAuthenticated, navigate, location]);

  const astrologer = useMemo(() => {
    const stateAstrologer = state?.astrologer || {};
    return {
      id: String(stateAstrologer.id || stateAstrologer.userId || ""),
      name: stateAstrologer.name || stateAstrologer.displayName || "Pandit",
      avatar: stateAstrologer.avatar || stateAstrologer.image || DEFAULT_AVATAR,
      image: stateAstrologer.image || stateAstrologer.avatar || DEFAULT_AVATAR,
      price: stateAstrologer.price || stateAstrologer.pricePerMinute || 0,
    };
  }, [state?.astrologer]);

  const devotee = useMemo(() => {
    const stateDevotee = state?.devotee || {};
    return {
      name: stateDevotee.name || stateDevotee.displayName || state?.customerName || "Devotee",
      avatar: stateDevotee.avatar || stateDevotee.image || DEFAULT_AVATAR,
      image: stateDevotee.image || stateDevotee.avatar || DEFAULT_AVATAR,
    };
  }, [state?.customerName, state?.devotee]);

  const routeBookingId = String(state?.bookingId || "");
  const initialSessionSeconds = DEFAULT_SESSION_SECONDS; // Fixed 5-minute consultation time (300s)
  const [resolvedDevotee, setResolvedDevotee] = useState(devotee);
  const [activeBookingId, setActiveBookingId] = useState(routeBookingId);
  const [effectiveSessionSeconds, setEffectiveSessionSeconds] = useState(initialSessionSeconds);
  const [isStartingSession, setIsStartingSession] = useState(!routeBookingId && !isPandit);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      sender: "astro",
      text: "Namaste. Welcome to your Naman Darshan consultation.",
      time: formatMessageTime(new Date()),
    },
  ]);
  const [message, setMessage] = useState("");
  const [isFreeSession, setIsFreeSession] = useState(Boolean(state?.isFreeSession));
  const [isSessionLoaded, setIsSessionLoaded] = useState(isPandit || Boolean(state?.isFreeSession));
  const [sessionEnded, setSessionEnded] = useState(false);
  const [showRecharge, setShowRecharge] = useState(false);
  const [isFreeChatExpired, setIsFreeChatExpired] = useState(false);
  const [feedbackRating, setFeedbackRating] = useState(0);
  const [feedbackComment, setFeedbackComment] = useState("");
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false);
  const [hasSubmittedFeedback, setHasSubmittedFeedback] = useState(false);
  const [isEndingSession, setIsEndingSession] = useState(false);
  const [moneyDeducted, setMoneyDeducted] = useState(0);
  const [finalizedDebitAmount, setFinalizedDebitAmount] = useState<number | null>(null);
  const [finalizedWalletBalance, setFinalizedWalletBalance] = useState<number | null>(null);
  const [isFeedbackHidden, setIsFeedbackHidden] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const activeBookingIdRef = useRef(routeBookingId);
  const hasFinalizedRef = useRef(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const roomId =
    state?.roomId ||
    activeBookingId ||
    `room-${astrologer.id || "pandit"}-${user?._id || "guest"}`;
  const senderRole: "user" | "astro" = isPandit ? "astro" : "user";
  const chatHeaderPerson = isPandit ? resolvedDevotee : astrologer;

  const handleExitNav = useCallback(() => {
    if (embedded && onExit) onExit();
    else navigate(isPandit ? "/pandit-dashboard" : "/devotee-dashboard", { replace: true });
  }, [embedded, onExit, navigate, isPandit]);

  useEffect(() => {
    setResolvedDevotee(devotee);
  }, [devotee]);

  useEffect(() => {
    activeBookingIdRef.current = activeBookingId;
  }, [activeBookingId]);

  useEffect(() => {
    if (isPandit || !activeBookingId) return;

    let cancelled = false;

    const loadSessionDetails = async () => {
      try {
        const payload = await fetchBookingSession(activeBookingId);
        if (!cancelled && payload) {
          if (payload.booking) {
            if (payload.booking.isFreeSession) {
              setIsFreeSession(true);
            }
            setMoneyDeducted(Number(payload.booking.walletDebitedAmount || 0));
            if (payload.booking.status === "completed") {
              setSessionEnded(true);
            }
            if (payload.booking.devoteeRating) {
              setFeedbackRating(Number(payload.booking.devoteeRating));
              setHasSubmittedFeedback(true);
            }
            if (payload.booking.devoteeFeedback) {
              setFeedbackComment(payload.booking.devoteeFeedback);
            }
          }
          if (payload.session) {
            if (payload.session.isFreeSession) {
              setIsFreeSession(true);
            }
            const remaining = Number(payload.session.remainingSeconds);
            if (Number.isFinite(remaining) && remaining > 0) {
              setEffectiveSessionSeconds(remaining);
            }
            if (payload.session.status === "completed") {
              setSessionEnded(true);
            }
          }
          if (Array.isArray(payload.messages) && payload.messages.length > 0) {
            setMessages((prev) => {
              const prevWelcome = prev.filter(m => m.id === "welcome");
              const existingIds = new Set(prevWelcome.map(m => m.id));
              const clientMsgs = payload.messages.map(mapToClientMessage);
              const newMsgs = clientMsgs.filter((m: ChatMessage) => !existingIds.has(m.id));
              return [...prevWelcome, ...newMsgs];
            });
          }
        }
      } catch (error) {
        console.error("[AstroChat] Failed to load session details:", error);
      } finally {
        if (!cancelled) setIsSessionLoaded(true);
      }
    };

    loadSessionDetails();

    return () => {
      cancelled = true;
    };
  }, [activeBookingId, isPandit]);

  useEffect(() => {
    if (!isPandit || !activeBookingId) return;

    const token = localStorage.getItem("userToken");
    if (!token) return;

    let cancelled = false;

    const loadBookingDevotee = async () => {
      try {
        const [payload, sessionData] = await Promise.all([
          markPanditJoinedConsultationSession(activeBookingId).catch(() => null) as Promise<any>,
          fetchBookingSession(activeBookingId).catch(() => null) as Promise<any>
        ]);

        const effectivePayload = payload || sessionData || {};
        const customerName = effectivePayload.booking?.customerName?.trim();
        const remainingSeconds = Number(effectivePayload.session?.remainingSeconds);

        if (!cancelled && customerName) {
          setResolvedDevotee((prev) => ({
            ...prev,
            name: customerName,
          }));
        }

        if (!cancelled && Number.isFinite(remainingSeconds) && remainingSeconds > 0) {
          setEffectiveSessionSeconds(remainingSeconds);
        }

        if (!cancelled && effectivePayload && (effectivePayload.booking?.status === "completed" || effectivePayload.session?.status === "completed")) {
          setSessionEnded(true);
        }

        const msgs = sessionData?.messages || payload?.messages;
        if (!cancelled && msgs && Array.isArray(msgs) && msgs.length > 0) {
          setMessages((prev) => {
            const prevWelcome = prev.filter(m => m.id === "welcome");
            const existingIds = new Set(prevWelcome.map(m => m.id));
            const clientMsgs = msgs.map(mapToClientMessage);
            const newMsgs = clientMsgs.filter((m: ChatMessage) => !existingIds.has(m.id));
            return [...prevWelcome, ...newMsgs];
          });
        }
      } catch (error) {
        console.error("[AstroChat] Failed to load booking devotee:", error);
        if (!cancelled) {
          toast.error(error instanceof Error ? error.message : "Unable to join this chat.");
          handleExitNav();
        }
      } finally {
        if (!cancelled) setIsSessionLoaded(true);
      }
    };

    loadBookingDevotee();

    return () => {
      cancelled = true;
    };
  }, [activeBookingId, isPandit]);

  const finalizeSession = useCallback(async ({ showToast = false }: { showToast?: boolean } = {}) => {
    if (hasFinalizedRef.current) return null;

    const bookingId = activeBookingIdRef.current;
    if (!bookingId) return null;

    hasFinalizedRef.current = true;

    try {
      const result = await finalizeWalletConsultationSession(bookingId);
      if (!isPandit) {
        const chargedAmount = getFinalizedDebitAmount(result);
        const nextWalletBalance = Number(result.wallet?.balance);

        setFinalizedDebitAmount(chargedAmount);
        if (Number.isFinite(nextWalletBalance)) {
          setFinalizedWalletBalance(nextWalletBalance);
        }

        await refreshBalance();
        if (showToast) {
          toast.success(`Chat ended. ${formatMoney(chargedAmount)} deducted from your wallet.`);
        }
      } else {
        if (showToast) {
          toast.success("Chat ended.");
        }
      }
      return result;
    } catch (error) {
      hasFinalizedRef.current = false;
      console.error("[AstroChat] Failed to finalize consultation:", error);
      if (showToast) {
        toast.error(error instanceof Error ? error.message : "Unable to end this chat session.");
      }
      return null;
    }
  }, [isPandit, refreshBalance]);

  useEffect(() => {
    let cancelled = false;

    const startSession = async () => {
      if (isPandit || activeBookingIdRef.current) {
        setIsStartingSession(false);
        return;
      }

      if (isWalletLoading) return;

      if (!astrologer.id) {
        toast.error("Select a pandit to start a consultation.");
        navigate("/devotee-dashboard", { replace: true });
        return;
      }

      setIsStartingSession(true);

      try {
        const started = await startWalletConsultationSession({
          pandit: { id: astrologer.id, name: astrologer.name },
          mode: "chat",
          durationSeconds: initialSessionSeconds,
          name: user?.name,
          mobile: user?.phone || user?.mobile,
        });

        if (cancelled) {
          finalizeWalletConsultationSession(started.bookingId).catch((error) => {
            console.error("[AstroChat] Failed to clean up abandoned session:", error);
          });
          return;
        }

        if ((started.booking as any)?.isFreeSession || (started.session as any)?.isFreeSession) {
          setIsFreeSession(true);
        }

        activeBookingIdRef.current = started.bookingId;
        setActiveBookingId(started.bookingId);
        setEffectiveSessionSeconds(started.durationSeconds);
      } catch (error: unknown) {
        toast.error(getErrorMessage(error, "Unable to start consultation."));
        navigate("/wallet", { replace: true });
      } finally {
        if (!cancelled) setIsStartingSession(false);
      }
    };

    startSession();

    return () => {
      cancelled = true;
    };
  }, [
    astrologer.id,
    astrologer.name,
    activeBookingId,
    initialSessionSeconds,
    isPandit,
    isWalletLoading,
    navigate,
  ]);

  const socketRef = useRef(socket);
  const roomIdRef = useRef(roomId);
  const isPanditRef = useRef(isPandit);

  useEffect(() => {
    socketRef.current = socket;
    roomIdRef.current = roomId;
    isPanditRef.current = isPandit;
  }, [socket, roomId, isPandit]);

  useEffect(() => {
    const handleBeforeUnload = () => {
      if (!isPanditRef.current && !hasFinalizedRef.current && socketRef.current && roomIdRef.current) {
        socketRef.current.emit("chat:message", {
          roomId: roomIdRef.current,
          text: "⚠️ The Devotee has disconnected or closed the chat.",
          sender: "user",
          id: String(Date.now()),
        });
      }
    };
    
    window.addEventListener("beforeunload", handleBeforeUnload);
    
    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
      if (!isPanditRef.current && !hasFinalizedRef.current && socketRef.current && roomIdRef.current) {
        socketRef.current.emit("chat:message", {
          roomId: roomIdRef.current,
          text: "⚠️ The Devotee has left the chat room.",
          sender: "user",
          id: String(Date.now()),
        });
      }
    };
  }, []);

  useEffect(() => {
    if (isStartingSession || (activeBookingId && !isSessionLoaded)) return;

    if (!isPandit && !hasWalletBalance && !isFirstChat) {
      toast.error("Add money to your wallet to start this consultation.");
      navigate("/wallet", { replace: true });
      return;
    }

    if (!socket || !isConnected) return;
    socket.emit("chat:join", { roomId, astrologerId: astrologer.id });

    return () => {
      socket.emit("chat:leave", { roomId });
    };
  }, [
    astrologer.id,
    hasWalletBalance,
    isConnected,
    isPandit,
    isStartingSession,
    navigate,
    roomId,
    socket,
    activeBookingId,
    isSessionLoaded,
    isFirstChat
  ]);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages]);

  useEffect(() => {
    if (!socket) return;

    const handleIncoming = (rawMsg: any) => {
      const msg = mapToClientMessage(rawMsg);
      setMessages((prev) => {
        // If the server didn't provide a real ID, we assigned a random one in mapToClientMessage.
        // We only want to deduplicate if we have a real matching ID.
        if (prev.some((m) => m.id === msg.id && m.id !== undefined)) return prev;
        
        // As a fallback to prevent duplicate messages if the server relays our exact text immediately:
        // (This helps if the server echoes our message but without the ID we sent)
        if (prev.some(m => m.text === msg.text && m.sender === msg.sender && m.time === msg.time)) {
            return prev;
        }

        return [...prev, msg];
      });
    };

    const handleAutoEnded = (payload: ConsultationAutoEndedPayload) => {
      const matchesBooking = payload.bookingId && payload.bookingId === activeBookingIdRef.current;
      const matchesRoom = payload.roomId && payload.roomId === roomId;
      if (!matchesBooking && !matchesRoom) return;

      hasFinalizedRef.current = true;
      setSessionEnded(true);
      setIsEndingSession(false);
      setFinalizedDebitAmount(0);
      void refreshBalance();
      toast.error(payload.message || "Pandit did not join within 1 minute. This chat has ended.");

      if (isPandit) {
        if (embedded && onExit) onExit();
        else navigate("/pandit-dashboard", { replace: true });
      }
    };

    const handleWalletUpdate = (payload: { balance: number; walletDebitedAmount?: number }) => {
      if (typeof payload?.balance === "number") {
        void refreshBalance();
      }
      if (typeof payload?.walletDebitedAmount === "number") {
        setMoneyDeducted(payload.walletDebitedAmount);
      }
    };

    const handleSessionStats = (payload: { balance: number; walletDebitedAmount?: number }) => {
      if (typeof payload?.balance === "number") {
        void refreshBalance();
      }
      if (typeof payload?.walletDebitedAmount === "number") {
        setMoneyDeducted(payload.walletDebitedAmount);
      }
    };

    const handleWalletLow = (payload: { balance: number }) => {
      void refreshBalance();
      toast.warning("Your wallet balance is low. Please recharge to continue the chat.");
    };

    const handleConsultationEnded = (payload: { bookingId?: string; message?: string }) => {
      const matchesBooking = payload.bookingId && payload.bookingId === activeBookingIdRef.current;
      if (!matchesBooking) return;

      hasFinalizedRef.current = true;
      setSessionEnded(true);
      setIsEndingSession(false);
      void refreshBalance();
      toast.message(payload.message || "This consultation has ended.");

      if (isPandit) {
        if (embedded && onExit) onExit();
        else navigate("/pandit-dashboard", { replace: true });
      }
    };

    const handleFreeExpired = (payload: { bookingId?: string; message?: string }) => {
      const matchesBooking = payload.bookingId && payload.bookingId === activeBookingIdRef.current;
      if (!matchesBooking) return;

      setIsFreeChatExpired(true);
      setShowRecharge(true);
      toast.error(payload.message || "Your free session has ended.");
    };

    const handleResumed = (payload: { bookingId?: string; message?: string }) => {
      const matchesBooking = payload.bookingId && payload.bookingId === activeBookingIdRef.current;
      if (!matchesBooking) return;

      setIsFreeChatExpired(false);
      setShowRecharge(false);
      void refreshBalance();
      toast.success(payload.message || "Session resumed.");
    };

    socket.on("chat:message", handleIncoming);
    socket.on("consultation:auto-ended", handleAutoEnded);
    socket.on("consultation:ended", handleConsultationEnded);
    socket.on("wallet:update", handleWalletUpdate);
    socket.on("session:stats", handleSessionStats);
    socket.on("wallet:low", handleWalletLow);
    socket.on("consultation:free-expired", handleFreeExpired);
    socket.on("consultation:resumed", handleResumed);

    return () => {
      socket.off("chat:message", handleIncoming);
      socket.off("consultation:auto-ended", handleAutoEnded);
      socket.off("consultation:ended", handleConsultationEnded);
      socket.off("wallet:update", handleWalletUpdate);
      socket.off("session:stats", handleSessionStats);
      socket.off("wallet:low", handleWalletLow);
      socket.off("consultation:free-expired", handleFreeExpired);
      socket.off("consultation:resumed", handleResumed);
    };
  }, [isPandit, navigate, refreshBalance, roomId, socket]);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);


  const sendMessage = (textOverride?: string) => {
    if (isStartingSession || !roomId) {
      toast.message("Starting your consultation...");
      return;
    }

    if (!isPandit && !hasWalletBalance && !isFirstChat) {
      setShowRecharge(true);
      return;
    }

    const newMsgText = (typeof textOverride === 'string' ? textOverride : message).trim();
    if (!newMsgText || sessionEnded) return;

    const optimisticId = String(Date.now()) + Math.random().toString(36).slice(2, 6);
    const optimisticMessage: ChatMessage = {
      id: optimisticId,
      sender: senderRole,
      text: newMsgText,
      time: formatMessageTime(new Date()),
    };
    
    setMessages((prev) => [...prev, optimisticMessage]);

    socket?.emit("chat:message", { roomId, text: newMsgText, sender: senderRole, id: optimisticId });
    if (typeof textOverride !== 'string') {
      setMessage("");
    }
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || sessionEnded) return;

    if (isStartingSession || !roomId) {
      toast.message("Starting your consultation...");
      return;
    }

    if (!isPandit && !hasWalletBalance && !isFirstChat) {
      setShowRecharge(true);
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      toast.error("Image must be less than 10MB");
      return;
    }

    setIsUploadingImage(true);
    const formData = new FormData();
    formData.append("file", file);

    try {
      const response = await fetch(getApiUrl("/api/upload"), {
        method: "POST",
        body: formData,
      });

      if (!response.ok) throw new Error("Failed to upload image");

      const data = await response.json();
      if (data.url) {
        const optimisticId = String(Date.now()) + Math.random().toString(36).slice(2, 6);
        const optimisticMessage: ChatMessage = {
          id: optimisticId,
          sender: senderRole,
          text: "📷 Image",
          imageUrl: data.url,
          time: formatMessageTime(new Date()),
        };
        
        setMessages((prev) => [...prev, optimisticMessage]);

        socket?.emit("chat:message", {
          roomId,
          text: "📷 Image",
          imageUrl: data.url,
          sender: senderRole,
          id: optimisticId,
        });
      }
    } catch (error) {
      toast.error(getErrorMessage(error, "Unable to send image"));
    } finally {
      setIsUploadingImage(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
    }
  };

  const handleExpire = useCallback(() => {
    setSessionEnded(true);
    void finalizeSession();
    toast.error("Your session has ended.");
  }, [finalizeSession]);

  const exitChatSession = useCallback(async () => {
    if (sessionEnded || isEndingSession) return;

    setIsEndingSession(true);
    const result = await finalizeSession({ showToast: true });
    if (result) {
      setSessionEnded(true);
      if (isPandit) {
        if (embedded && onExit) onExit();
        else navigate("/pandit-dashboard", { replace: true });
      }
    }
    setIsEndingSession(false);
  }, [finalizeSession, isEndingSession, sessionEnded, isPandit, navigate]);

  const submitFeedback = async () => {
    const bookingId = activeBookingIdRef.current || activeBookingId || routeBookingId;
    if (!bookingId) {
      toast.error("Unable to find this booking for feedback.");
      return;
    }

    setIsSubmittingFeedback(true);

    try {
      await submitConsultationFeedback({
        bookingId,
        rating: feedbackRating,
        comment: feedbackComment,
      });
      socket?.emit("chat:feedback", {
        roomId,
        astrologerId: astrologer.id,
        rating: feedbackRating,
        comment: feedbackComment,
      });
      setHasSubmittedFeedback(true);
      toast.success("Thanks for your feedback!");
    } catch (error: unknown) {
      toast.error(getErrorMessage(error, "Unable to submit feedback."));
    } finally {
      setIsSubmittingFeedback(false);
    }
  };

  const handleContinueChat = async () => {
    if (isPandit) return;

    if (!astrologer.id) {
      toast.error("Select a pandit to start a consultation.");
      return;
    }

    setIsStartingSession(true);
    setSessionEnded(false);
    setIsFeedbackHidden(false);

    try {
      const maxSeconds = DEFAULT_SESSION_SECONDS; // Fixed 5-minute consultation time (300s)

      const started = await startWalletConsultationSession({
        pandit: { id: astrologer.id, name: astrologer.name },
        mode: "chat",
        durationSeconds: maxSeconds,
        name: user?.name,
        mobile: user?.phone || user?.mobile,
      });

      const isFree = Boolean((started.booking as any)?.isFreeSession || (started.session as any)?.isFreeSession);
      setIsFreeSession(isFree);

      activeBookingIdRef.current = started.bookingId;
      setActiveBookingId(started.bookingId);
      setEffectiveSessionSeconds(started.durationSeconds);

      navigate("/astro-chat", {
        replace: true,
        state: {
          ...location.state,
          bookingId: started.bookingId,
          roomId: started.bookingId,
          isFreeSession: isFree,
        }
      });

      if (socket) {
        socket.emit("chat:join", {
          roomId: started.bookingId,
          userId: user?._id || "guest",
          userRole: "user",
          userName: user?.name || "Guest User"
        });
      }
    } catch (error: unknown) {
      const msg = getErrorMessage(error, "Unable to start consultation.");
      if (msg.toLowerCase().includes("wallet") || msg.toLowerCase().includes("add money") || msg.toLowerCase().includes("recharge")) {
        setShowRecharge(true);
      } else {
        toast.error(msg);
      }
      setSessionEnded(true);
    } finally {
      setIsStartingSession(false);
    }
  };

  return (
    <div className={`flex flex-col overflow-hidden bg-gray-100 ${embedded ? "h-full rounded-xl border shadow-sm relative z-0" : "h-screen"}`}>
      {!embedded && <Header />}
      
      {/* Rest of UI */}

      <main className={`flex min-h-0 flex-1 flex-col pb-3 ${embedded ? "px-0 pt-0" : "container mx-auto px-3 sm:px-5 pt-[calc(var(--header-height,176px)+0.5rem)]"}`}>
        <div className={`flex min-h-0 w-full flex-1 flex-col ${embedded ? "" : "mx-auto max-w-5xl"}`}>
          <div className="flex shrink-0 flex-col gap-3 rounded-t-xl border bg-white p-3 shadow-sm sm:flex-row sm:flex-wrap sm:items-center sm:justify-between sm:p-4">
            <div className="flex min-w-0 flex-1 items-center gap-3">
              <button
                type="button"
                onClick={handleExitNav}
                className="shrink-0 p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-full transition-colors mr-1"
                title="Back to Dashboard"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="m15 18-6-6 6-6"/></svg>
              </button>
              <img
                src={chatHeaderPerson.avatar}
                alt={chatHeaderPerson.name}
                className="h-10 w-10 shrink-0 rounded-full object-cover sm:h-12 sm:w-12"
              />
              <div className="min-w-0">
                <h2 className="truncate text-base font-bold sm:text-lg">{chatHeaderPerson.name}</h2>
                <p className={`text-sm ${isConnected ? "text-green-600" : "text-gray-400"}`}>
                  {isConnected ? "Online" : "Connecting..."}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 sm:gap-3">
              {!isPandit && (
                <>
                  <div
                    onClick={() => navigate("/wallet")}
                    className="min-w-[96px] cursor-pointer rounded-lg border bg-green-50 px-3 py-2 hover:bg-green-100 sm:min-w-[116px] sm:px-4"
                  >
                    <p className="text-xs text-gray-500">Wallet</p>
                    <p className="font-bold text-green-600">Rs. {balance}</p>
                  </div>
                  <div
                    className="min-w-[120px] rounded-lg border bg-blue-50 px-3 py-2 sm:min-w-[140px] sm:px-4"
                  >
                    <p className="text-xs text-gray-500">Deducted ({astrologer.price || 0}/min)</p>
                    <p className="font-bold text-blue-600">Rs. {moneyDeducted}</p>
                  </div>
                  {isFreeSession && (
                    <div className="min-w-[120px] rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 sm:px-4">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-amber-600">New User Offer</p>
                      <p className="font-bold text-amber-700">🎁 5 Mins Free</p>
                    </div>
                  )}
                </>
              )}

              {!sessionEnded && !isPandit && (
                isStartingSession ? (
                  <div className="rounded-lg border border-orange-200 bg-orange-50 px-4 py-2 text-orange-600">
                    <p className="text-xs text-gray-500">Session</p>
                    <p className="font-bold">Starting...</p>
                  </div>
                ) : (
                  !isPandit && effectiveSessionSeconds > 0 && (
                    <SessionTimer
                      astrologerId={astrologer.id}
                      isFreeSession={isFreeSession}
                      initialSeconds={effectiveSessionSeconds}
                      onExpire={handleExpire}
                      onRequestContinue={() => setShowRecharge(true)}
                    />
                  )
                )
              )}

              {!sessionEnded && !isStartingSession && !isPandit && (
                <button
                  type="button"
                  onClick={exitChatSession}
                  disabled={isEndingSession}
                  className="inline-flex min-h-12 items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-4 py-2 text-sm font-semibold text-rose-700 transition hover:bg-rose-100 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isEndingSession ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <LogOut className="h-4 w-4" />
                  )}
                  {isEndingSession ? "Ending..." : "Exit Chat"}
                </button>
              )}
            </div>
          </div>

          <div ref={scrollRef} className="relative min-h-0 flex-1 space-y-4 overflow-y-auto border-x bg-white p-3 sm:p-5">
            {!isPandit && !sessionEnded && (
              <div className={`sticky top-0 z-10 mx-auto mb-4 flex w-full max-w-lg items-center gap-3 rounded-2xl border p-3 shadow-sm backdrop-blur-sm sm:p-4 ${isFreeSession ? "border-emerald-200 bg-emerald-50/95" : "border-blue-200 bg-blue-50/95"}`}>
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-xl shadow-inner ${isFreeSession ? "bg-emerald-100" : "bg-blue-100"}`}>
                  {isFreeSession ? "🎁" : "💎"}
                </div>
                <div className="flex-1">
                  <h3 className={`text-sm font-bold sm:text-base ${isFreeSession ? "text-emerald-900" : "text-blue-900"}`}>
                    {isFreeSession ? "First Chat is Free!" : "Premium Chat"}
                  </h3>
                  <p className={`text-xs font-medium sm:text-sm ${isFreeSession ? "text-emerald-700" : "text-blue-700"}`}>
                    {isFreeSession ? "New users get their first 5 minutes completely free." : `You are being charged Rs. ${astrologer.price || 13}/min for this session.`}
                  </p>
                </div>
              </div>
            )}
            {messages.map((msg) => {
              const isMyMessage = msg.sender === senderRole;
              return (
                <div
                  key={msg.id}
                  className={`flex ${isMyMessage ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[75%] rounded-2xl px-4 py-3 ${isMyMessage
                      ? "bg-orange-500 text-white shadow-sm"
                      : "bg-slate-100 text-slate-900 border border-slate-200 shadow-sm"
                      }`}
                  >
                    {msg.imageUrl && (
                      <img
                        src={msg.imageUrl}
                        alt="Attachment"
                        className="mb-2 max-h-60 w-auto cursor-pointer rounded-lg object-contain bg-black/5 transition hover:opacity-90"
                        onClick={() => setSelectedImage(msg.imageUrl!)}
                      />
                    )}
                    {(!msg.imageUrl || msg.text !== "📷 Image") && (
                      <p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{msg.text}</p>
                    )}
                    <p className={`mt-1 text-[11px] ${isMyMessage ? "text-orange-100 text-right" : "text-slate-500 text-left"}`}>
                      {msg.time}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>

          {sessionEnded && !isPandit && !isFeedbackHidden ? (
            <div className="relative shrink-0 max-h-[50vh] overflow-y-auto space-y-3 rounded-b-xl border bg-white p-4 text-center sm:space-y-4 sm:p-5">
              <button
                type="button"
                onClick={() => setIsFeedbackHidden(true)}
                className="absolute right-3 top-3 rounded-full p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                aria-label="Close"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
              </button>
              <p className="font-semibold text-gray-700">Your session has ended.</p>

              {finalizedDebitAmount !== null && (
                <div className="mx-auto grid max-w-md gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 text-left sm:grid-cols-2">
                  <div>
                    <p className="text-xs font-medium text-slate-500">Amount deducted</p>
                    <p className="mt-1 text-lg font-bold text-slate-950">
                      {formatMoney(finalizedDebitAmount)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-slate-500">Wallet balance</p>
                    <p className="mt-1 text-lg font-bold text-emerald-700">
                      {formatMoney(finalizedWalletBalance ?? balance)}
                    </p>
                  </div>
                </div>
              )}

              {!hasWalletBalance && (
                <button
                  type="button"
                  onClick={() => setShowRecharge(true)}
                  className="rounded-xl bg-orange-500 px-6 py-3 font-medium text-white hover:bg-orange-600"
                >
                  Add Money
                </button>
              )}

              <div className="border-t pt-4">
                <p className="mb-2 font-medium">
                  {hasSubmittedFeedback ? "Your Feedback" : "How was your consultation?"}
                </p>
                <div className="mb-3 flex justify-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      disabled={hasSubmittedFeedback}
                      onClick={() => setFeedbackRating(star)}
                      className={star <= feedbackRating ? "text-orange-500" : "text-gray-300"}
                      aria-label={`${star} star`}
                    >
                      <Star className="h-7 w-7 fill-current" />
                    </button>
                  ))}
                </div>
                <textarea
                  value={feedbackComment}
                  onChange={(event) => setFeedbackComment(event.target.value)}
                  disabled={hasSubmittedFeedback}
                  placeholder="Share your experience (optional)"
                  className="w-full rounded-lg border px-3 py-2 text-sm disabled:bg-slate-50 disabled:text-slate-600"
                  rows={1}
                />
                {hasSubmittedFeedback ? (
                  <button
                    type="button"
                    onClick={handleExitNav}
                    className="mt-3 w-full rounded-lg bg-orange-500 py-3 font-medium text-white hover:bg-orange-600"
                  >
                    Back to Dashboard
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={submitFeedback}
                    disabled={feedbackRating === 0 || isSubmittingFeedback}
                    className="mt-3 w-full rounded-lg bg-gray-800 py-2 font-medium text-white hover:bg-gray-900 disabled:opacity-40"
                  >
                    {isSubmittingFeedback ? "Submitting..." : "Submit Feedback"}
                  </button>
                )}
              </div>
            </div>
          ) : sessionEnded && isPandit && !isFeedbackHidden ? (
            <div className="relative shrink-0 space-y-3 rounded-b-xl border bg-white p-4 text-center sm:space-y-4 sm:p-5">
              <button
                type="button"
                onClick={() => setIsFeedbackHidden(true)}
                className="absolute right-3 top-3 rounded-full p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
                aria-label="Close"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
              </button>
              <p className="font-semibold text-gray-700">This consultation has ended.</p>
              <button
                type="button"
                onClick={handleExitNav}
                className="rounded-xl bg-orange-500 px-6 py-3 font-medium text-white hover:bg-orange-600"
              >
                Back to Dashboard
              </button>
            </div>
          ) : sessionEnded && isFeedbackHidden ? (
            <div className="shrink-0 rounded-b-xl border bg-white p-3 sm:p-4 text-center flex justify-between items-center">
              <p className="text-sm font-medium text-gray-500">Session Ended</p>
              <div className="flex gap-2">
                {!isPandit && (
                  <button
                    type="button"
                    onClick={handleContinueChat}
                    disabled={isStartingSession}
                    className="rounded-lg border border-orange-500 text-orange-500 px-4 py-2 text-sm font-medium hover:bg-orange-50 disabled:opacity-50"
                  >
                    {isStartingSession ? "Connecting..." : "Continue Chat"}
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleExitNav}
                  className="rounded-lg bg-orange-500 px-4 py-2 text-sm font-medium text-white hover:bg-orange-600"
                >
                  Back to Dashboard
                </button>
              </div>
            </div>
          ) : (
            <div className="shrink-0 rounded-b-xl border bg-white p-3 sm:p-4">
              {isPandit && !sessionEnded && !isEndingSession && !isFreeChatExpired && (
                <div className="mb-3 flex overflow-x-auto pb-2 scrollbar-hide gap-2.5 px-1 pt-1">
                  {QUICK_REPLIES.map((reply, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => sendMessage(reply)}
                      className="group relative flex shrink-0 items-center whitespace-nowrap rounded-full border border-orange-200/80 bg-gradient-to-br from-white to-orange-50/50 px-4 py-2 text-[13px] font-semibold tracking-wide text-orange-800 shadow-sm transition-all duration-300 ease-out hover:-translate-y-0.5 hover:border-orange-300 hover:from-orange-50 hover:to-orange-100 hover:text-orange-950 hover:shadow-md active:translate-y-0"
                    >
                      {reply}
                    </button>
                  ))}
                </div>
              )}
              <div className="flex gap-2 sm:gap-3">
                <input
                  type="file"
                  accept="image/*"
                  ref={fileInputRef}
                  onChange={handleImageUpload}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isEndingSession || isFreeChatExpired || isUploadingImage}
                  className="flex h-[46px] w-[46px] shrink-0 items-center justify-center rounded-xl border border-gray-200 bg-gray-50 text-gray-500 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-60 sm:h-[48px] sm:w-[48px]"
                  title="Attach Image"
                >
                  {isUploadingImage ? <Loader2 className="h-5 w-5 animate-spin" /> : <Camera className="h-5 w-5" />}
                </button>
                <input
                  value={message}
                  onChange={(event) => setMessage(event.target.value)}
                  onKeyDown={(event) => event.key === "Enter" && sendMessage()}
                  disabled={isEndingSession || isFreeChatExpired}
                  placeholder="Type your message..."
                  className="min-w-0 flex-1 rounded-xl border px-3 py-2 text-sm sm:px-4 sm:py-3 sm:text-base focus:outline-none disabled:cursor-not-allowed disabled:bg-slate-50"
                />
                <button
                  type="button"
                  onClick={() => sendMessage()}
                  disabled={isEndingSession || isFreeChatExpired}
                  className="flex h-[46px] items-center justify-center rounded-xl bg-orange-500 px-4 font-medium text-white hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60 sm:h-[48px] sm:px-6"
                >
                  <span className="hidden sm:inline">Send</span>
                  <Send className="h-5 w-5 sm:hidden" />
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      {showRecharge && (
        <RechargeModal
          onClose={() => setShowRecharge(false)}
          onSuccess={async (newBalance) => {
            if (isFreeChatExpired && activeBookingId) {
               try {
                 await resumeWalletConsultationSession(activeBookingId);
               } catch (e: unknown) {
                 toast.error(e instanceof Error ? e.message : 'Failed to resume session');
               }
            }
          }}
          reasonMessage={isFreeChatExpired ? "Your 5 Minutes Free Chat has ended. To continue chatting with this consultant, please recharge your wallet." : "Add money to continue your consultation."}
        />
      )}

      {selectedImage && (
        <div 
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setSelectedImage(null)}
        >
          <button 
            type="button"
            className="absolute right-4 top-4 rounded-full bg-white/20 p-2 text-white hover:bg-white/40"
            onClick={() => setSelectedImage(null)}
            title="Close image"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
          </button>
          <img 
            src={selectedImage} 
            alt="Full size attachment" 
            className="max-h-full max-w-full rounded-lg object-contain shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
};

export default AstroChat;
