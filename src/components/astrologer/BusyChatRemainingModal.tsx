import React, { useEffect, useState, useRef } from "react";
import { Clock, Loader2, X, AlertCircle, Sparkles, CheckCircle2, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { fetchPanditBusySession, PanditProfile } from "@/utils/consultationSession";
import { useSocket } from "@/context/SocketContext";

interface BusyChatRemainingModalProps {
  open: boolean;
  onClose: () => void;
  pandit: PanditProfile | null;
  onStartChat?: (pandit: PanditProfile) => void;
}

export const BusyChatRemainingModal: React.FC<BusyChatRemainingModalProps> = ({
  open,
  onClose,
  pandit,
  onStartChat,
}) => {
  const { socket } = useSocket();
  const [remainingSeconds, setRemainingSeconds] = useState<number>(() => {
    if (!pandit) return 300;
    if (pandit.sessionEndsAt) {
      const diff = Math.round((new Date(pandit.sessionEndsAt).getTime() - Date.now()) / 1000);
      return Math.max(0, diff);
    }
    return Math.max(0, Number(pandit.remainingSeconds) || 300);
  });
  const [isLoading, setIsLoading] = useState(false);
  const [isConcluded, setIsConcluded] = useState(false);
  const [timeExtendedNotice, setTimeExtendedNotice] = useState<string | null>(null);

  const prevEndsAtRef = useRef<string | null>(pandit?.sessionEndsAt || null);
  const noticeTimerRef = useRef<NodeJS.Timeout | null>(null);

  const isPanditMatch = (targetId?: string, targetUserId?: string) => {
    if (!pandit) return false;
    const tId = String(targetId || "").toLowerCase();
    const tUId = String(targetUserId || "").toLowerCase();

    const ids = [
      pandit.id,
      pandit.profileId,
      pandit.userId,
      pandit.email,
    ].filter(Boolean).map((v) => String(v).toLowerCase());

    return ids.includes(tId) || (tUId && ids.includes(tUId));
  };

  const showExtensionNotice = (addedSecs: number) => {
    const mins = Math.max(1, Math.round(addedSecs / 60));
    setTimeExtendedNotice(`+${mins} min extended by devotee`);
    if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    noticeTimerRef.current = setTimeout(() => {
      setTimeExtendedNotice(null);
    }, 6000);
  };

  // Initial sync on open or when pandit changes
  useEffect(() => {
    if (!open || !pandit) return;

    let isMounted = true;
    setIsConcluded(false);
    setTimeExtendedNotice(null);

    let initialSecs = 300;
    if (pandit.sessionEndsAt) {
      const diff = Math.round((new Date(pandit.sessionEndsAt).getTime() - Date.now()) / 1000);
      initialSecs = Math.max(0, diff);
    } else if (Number.isFinite(Number(pandit.remainingSeconds)) && Number(pandit.remainingSeconds) > 0) {
      initialSecs = Number(pandit.remainingSeconds);
    }

    setRemainingSeconds(initialSecs);
    prevEndsAtRef.current = pandit.sessionEndsAt || null;

    // Fetch authoritative server state immediately
    setIsLoading(true);
    fetchPanditBusySession(pandit.id)
      .then((data) => {
        if (!isMounted) return;
        if (!data?.isBusy || (Number.isFinite(data?.remainingSeconds) && Number(data.remainingSeconds) <= 0)) {
          setIsConcluded(true);
          setRemainingSeconds(0);
        } else if (data?.sessionEndsAt) {
          const diff = Math.round((new Date(data.sessionEndsAt).getTime() - Date.now()) / 1000);
          setRemainingSeconds(Math.max(0, diff));
          prevEndsAtRef.current = data.sessionEndsAt;
        } else if (data?.remainingSeconds) {
          setRemainingSeconds(Math.max(0, Number(data.remainingSeconds)));
        }
      })
      .catch((err) => {
        console.error("Failed to fetch pandit busy session:", err);
      })
      .finally(() => {
        if (isMounted) setIsLoading(false);
      });

    return () => {
      isMounted = false;
      if (noticeTimerRef.current) clearTimeout(noticeTimerRef.current);
    };
  }, [open, pandit]);

  // Real-time socket synchronization
  useEffect(() => {
    if (!open || !pandit || !socket) return;

    // Handle busy time updates (duration increase or session conclusion)
    const handleBusyTimeUpdated = (data: {
      panditId?: string;
      userId?: string;
      status?: string;
      isBusy?: boolean;
      remainingSeconds?: number;
      sessionEndsAt?: string | null;
    }) => {
      if (!isPanditMatch(data.panditId, data.userId)) return;

      const isNowBusy = data.isBusy ?? (data.status === "busy");

      if (!isNowBusy || data.status === "online" || (Number.isFinite(data.remainingSeconds) && data.remainingSeconds! <= 0)) {
        // Chat ended or cancelled!
        setIsConcluded(true);
        setRemainingSeconds(0);
        setTimeExtendedNotice(null);
        return;
      }

      // Chat duration extended / updated
      if (data.sessionEndsAt) {
        const newEndsAtMs = new Date(data.sessionEndsAt).getTime();
        const diff = Math.max(0, Math.round((newEndsAtMs - Date.now()) / 1000));

        setRemainingSeconds((prev) => {
          if (diff > prev + 15) {
            showExtensionNotice(diff - prev);
          }
          return diff;
        });
        prevEndsAtRef.current = data.sessionEndsAt;
        setIsConcluded(false);
      } else if (Number.isFinite(data.remainingSeconds)) {
        const newSecs = Math.max(0, Number(data.remainingSeconds));
        setRemainingSeconds((prev) => {
          if (newSecs > prev + 15) {
            showExtensionNotice(newSecs - prev);
          }
          return newSecs;
        });
        setIsConcluded(false);
      }
    };

    // Handle standard pandit status updates
    const handleStatusUpdate = (data: { panditId?: string; userId?: string; status?: string }) => {
      if (!isPanditMatch(data.panditId, data.userId)) return;

      if (data.status === "online") {
        // Chat ended or cancelled by user/pandit
        setIsConcluded(true);
        setRemainingSeconds(0);
        setTimeExtendedNotice(null);
      }
    };

    socket.on("pandit_busy_time_updated", handleBusyTimeUpdated);
    socket.on("pandit_status_updated", handleStatusUpdate);
    socket.on("chat:pandit_status", handleStatusUpdate);

    return () => {
      socket.off("pandit_busy_time_updated", handleBusyTimeUpdated);
      socket.off("pandit_status_updated", handleStatusUpdate);
      socket.off("chat:pandit_status", handleStatusUpdate);
    };
  }, [open, pandit, socket]);

  // Resilient 3-second background polling while modal is open
  useEffect(() => {
    if (!open || !pandit || isConcluded) return;

    const pollInterval = setInterval(() => {
      fetchPanditBusySession(pandit.id)
        .then((data) => {
          if (!data) return;
          if (!data.isBusy || (Number.isFinite(data.remainingSeconds) && Number(data.remainingSeconds) <= 0)) {
            setIsConcluded(true);
            setRemainingSeconds(0);
          } else if (data.sessionEndsAt) {
            const diff = Math.round((new Date(data.sessionEndsAt).getTime() - Date.now()) / 1000);
            if (diff > 0) {
              setRemainingSeconds((prev) => {
                if (diff > prev + 15) {
                  showExtensionNotice(diff - prev);
                }
                return diff;
              });
            } else {
              setIsConcluded(true);
              setRemainingSeconds(0);
            }
          }
        })
        .catch(() => {});
    }, 3000);

    return () => clearInterval(pollInterval);
  }, [open, pandit, isConcluded]);

  // Live 1-second countdown ticker
  useEffect(() => {
    if (!open || isConcluded) return;

    const timer = setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          setIsConcluded(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [open, isConcluded]);

  if (!open || !pandit) return null;

  const minutes = Math.floor(remainingSeconds / 60);
  const seconds = remainingSeconds % 60;
  const formattedTime = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

  const avatar = pandit.avatar || pandit.image || "/assets/pandit-assistant.webp";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="relative w-full max-w-md bg-white rounded-3xl shadow-2xl border border-stone-100 p-6 md:p-8 text-center animate-in zoom-in-95 duration-200">
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full text-stone-400 hover:text-stone-700 hover:bg-stone-100 transition"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Pandit Avatar with status badge */}
        <div className="relative inline-block mx-auto mb-4">
          <img
            src={avatar}
            alt={pandit.name}
            className={`w-24 h-24 rounded-full object-cover border-4 shadow-md transition-colors duration-300 ${
              isConcluded ? "border-emerald-200 ring-4 ring-emerald-50" : "border-amber-100"
            }`}
          />
          <div
            className={`absolute -bottom-1 -right-1 text-white p-1.5 rounded-full shadow-md transition-all duration-300 ${
              isConcluded ? "bg-emerald-600 scale-110" : "bg-amber-500 animate-pulse"
            }`}
          >
            {isConcluded ? <CheckCircle2 className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
          </div>
        </div>

        <h3 className="text-xl font-bold text-stone-900 font-display">
          {pandit.name}
        </h3>
        <p className="text-xs font-medium text-stone-500 mb-6">
          {pandit.expertise || "Vedic Astrologer"}
        </p>

        {/* Dynamic Card: Countdown or Session Concluded */}
        {isConcluded ? (
          <div className="bg-gradient-to-br from-emerald-50 to-teal-50/70 border border-emerald-200/90 rounded-2xl p-5 mb-5 shadow-sm animate-in zoom-in-95 duration-300">
            <div className="flex items-center justify-center gap-2 text-xs font-bold text-emerald-800 uppercase tracking-wider mb-2">
              <Sparkles className="w-4 h-4 text-emerald-600" />
              Chat Finished & Available Now
            </div>

            <div className="text-2xl md:text-3xl font-extrabold font-display text-emerald-900 tracking-tight my-2">
              Pandit Ji Is Ready!
            </div>

            <p className="text-xs text-emerald-700 font-medium leading-relaxed">
              The previous consultation has concluded. Pandit Ji is now online and available to connect with you.
            </p>
          </div>
        ) : (
          <div className="relative bg-gradient-to-br from-amber-50 to-orange-50/70 border border-amber-200/80 rounded-2xl p-5 mb-5 shadow-sm">
            {/* Extended timing badge if user added more minutes */}
            {timeExtendedNotice && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-amber-600 text-white text-[11px] font-bold px-3 py-0.5 rounded-full shadow-md animate-bounce">
                {timeExtendedNotice}
              </div>
            )}

            <div className="flex items-center justify-center gap-2 text-xs font-bold text-amber-800 uppercase tracking-wider mb-2">
              <span className="w-2 h-2 rounded-full bg-amber-500 animate-ping" />
              Current Chat Finishing Time
            </div>

            <div className="text-4xl md:text-5xl font-extrabold font-mono text-amber-900 tracking-tight my-2">
              {isLoading ? (
                <div className="flex items-center justify-center py-2">
                  <Loader2 className="w-8 h-8 text-amber-600 animate-spin" />
                </div>
              ) : remainingSeconds > 0 ? (
                formattedTime
              ) : (
                <span className="text-2xl font-bold text-amber-800">Concluding now...</span>
              )}
            </div>

            <p className="text-xs text-amber-700 font-medium">
              {remainingSeconds > 0
                ? `Estimated wait time: ~${minutes > 0 ? `${minutes}m ` : ""}${seconds}s`
                : "Previous session is wrapping up. Pandit Ji will be free momentarily."}
            </p>
          </div>
        )}

        {/* Informative text */}
        <div className="space-y-2 mb-6 text-xs text-stone-600 bg-stone-50 p-3.5 rounded-xl border border-stone-100">
          <div className="flex items-center justify-center gap-1.5 font-bold text-stone-800">
            {isConcluded ? (
              <>
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Ready for Consultation</span>
              </>
            ) : (
              <>
                <AlertCircle className="w-4 h-4 text-amber-600" />
                <span>Pandit Ji is in consultation</span>
              </>
            )}
          </div>
          <p className="text-stone-500 leading-relaxed text-center">
            {isConcluded
              ? `You can now start a live chat consultation directly with Acharya ${pandit.name}.`
              : `Acharya ${pandit.name} is currently assisting another devotee. The timer updates live if timing is increased or concluded.`}
          </p>
        </div>

        {/* Action Buttons */}
        {isConcluded && onStartChat ? (
          <div className="flex flex-col gap-2">
            <Button
              type="button"
              onClick={() => onStartChat(pandit)}
              className="w-full h-11 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 text-white hover:from-emerald-700 hover:to-teal-700 font-bold text-xs shadow-md shadow-emerald-600/20 transition flex items-center justify-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              Chat Now with {pandit.name}
            </Button>
            <button
              type="button"
              onClick={onClose}
              className="text-xs text-stone-400 hover:text-stone-600 py-1 font-medium transition"
            >
              Close
            </button>
          </div>
        ) : (
          <Button
            type="button"
            onClick={onClose}
            className="w-full h-11 rounded-xl bg-gradient-to-r from-amber-600 to-orange-600 text-white hover:from-amber-700 hover:to-orange-700 font-bold text-xs shadow-md shadow-amber-600/20 transition"
          >
            Got It
          </Button>
        )}
      </div>
    </div>
  );
};
