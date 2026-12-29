import React, { useState, useEffect } from "react";
import { MessageSquare, User, Phone, Sparkles, Loader2, X, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { PanditProfile } from "@/utils/consultationSession";
import { useAuth } from "@/context/AuthContext";
import { getApiUrl, getAuthHeaders, readJsonResponse } from "@/utils/api";
import { normalizePrefilledMobile, sanitizeMobileNumber } from "@/utils/validation";
import { toast } from "sonner";

interface DevoteeChatIntakeModalProps {
  isOpen: boolean;
  onClose: () => void;
  pandit: PanditProfile | null;
  onProceed: (details: { name: string; mobile: string; pandit: PanditProfile }) => void | Promise<void>;
}

export const DevoteeChatIntakeModal: React.FC<DevoteeChatIntakeModalProps> = ({
  isOpen,
  onClose,
  pandit,
  onProceed,
}) => {
  const { user, refreshUser } = useAuth();
  const [name, setName] = useState("");
  const [mobile, setMobile] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Sync initial user details when opened or user loads
  useEffect(() => {
    if (isOpen) {
      if (user?.name && user.name !== "User") {
        setName(user.name);
      }
      if (user?.phone || user?.mobile) {
        setMobile(normalizePrefilledMobile(user.phone || user.mobile));
      }
      setError(null);
    }
  }, [isOpen, user]);

  if (!isOpen || !pandit) return null;

  const panditDisplayName = pandit.displayName || pandit.name || "Pandit Ji";
  const panditImage = pandit.image || pandit.avatar || "/assets/pandit-assistant.webp";

  const handleMobileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMobile(sanitizeMobileNumber(e.target.value));
    if (error) setError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const cleanMobile = mobile.trim().replace(/\D/g, "");

    if (!trimmedName || trimmedName.length < 2) {
      setError("Please enter your full name.");
      toast.error("Please enter your full name.");
      return;
    }

    if (!cleanMobile || cleanMobile.length !== 10) {
      setError("Please enter a valid 10-digit mobile number.");
      toast.error("Please enter a valid 10-digit mobile number.");
      return;
    }

    if (!/^[6-9]\d{9}$/.test(cleanMobile)) {
      setError("Please enter a valid Indian mobile number starting with 6-9.");
      toast.error("Please enter a valid Indian mobile number.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      // 1. Submit to backend chat-intake API
      // This saves name & mobile to devotee account (if not present) and creates the lead for CRM All Leads page
      const response = await fetch(getApiUrl("/api/auth/chat-intake"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...getAuthHeaders(),
        },
        body: JSON.stringify({
          name: trimmedName,
          mobile: cleanMobile,
          phone: cleanMobile,
          panditId: pandit.id || (pandit as any)._id,
          panditName: panditDisplayName,
          email: user?.email || undefined,
        }),
      });

      const data = await readJsonResponse<{ success?: boolean; message?: string }>(response);
      if (!response.ok || data.success === false) {
        console.warn("[ChatIntake] Backend response:", data?.message);
      }

      // 2. Refresh user state so phone is immediately accessible in context
      if (refreshUser) {
        refreshUser().catch(() => {});
      }

      // 3. Close this modal and proceed with chat consultation
      onClose();
      await onProceed({
        name: trimmedName,
        mobile: cleanMobile,
        pandit,
      });
    } catch (err: any) {
      console.error("[ChatIntake] Error saving devotee details:", err);
      // Still allow proceeding so user is not permanently stuck if background save had a network hiccup
      toast.error(err?.message || "Error saving details. Continuing to chat...");
      onClose();
      await onProceed({
        name: trimmedName,
        mobile: cleanMobile,
        pandit,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-md bg-white dark:bg-stone-900 rounded-3xl shadow-2xl border border-amber-200 dark:border-stone-800 overflow-hidden transform transition-all"
        role="dialog"
        aria-modal="true"
        aria-labelledby="devotee-intake-title"
      >
        {/* Decorative Top Accent Bar */}
        <div className="h-2 w-full bg-gradient-to-r from-amber-500 via-orange-500 to-amber-600" />

        {/* Close Button */}
        <button
          onClick={onClose}
          disabled={isSubmitting}
          className="absolute top-4 right-4 text-stone-400 hover:text-stone-700 dark:hover:text-stone-200 p-1 rounded-full hover:bg-stone-100 dark:hover:bg-stone-800 transition-colors"
          aria-label="Close"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="p-6 md:p-8">
          {/* Header with Pandit Avatar & Badge */}
          <div className="flex items-center gap-4 mb-6">
            <div className="relative">
              <img
                src={panditImage}
                alt={panditDisplayName}
                className="w-16 h-16 rounded-2xl object-cover border-2 border-amber-400 shadow-md bg-amber-50"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = "/assets/pandit-assistant.webp";
                }}
              />
              <span className="absolute -bottom-1 -right-1 bg-gradient-to-r from-amber-500 to-orange-500 text-white p-1 rounded-full shadow">
                <MessageSquare className="w-3.5 h-3.5" />
              </span>
            </div>
            <div>
              <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                <Sparkles className="w-3 h-3 text-amber-600" /> Live Chat Consultation
              </span>
              <h2 id="devotee-intake-title" className="text-xl font-bold text-stone-800 dark:text-stone-100 mt-0.5">
                {panditDisplayName}
              </h2>
              <p className="text-xs text-stone-500 dark:text-stone-400">
                {pandit.expertise || "Vedic Astrologer & Ritual Expert"}
              </p>
            </div>
          </div>

          <div className="bg-amber-50/70 dark:bg-amber-950/20 border border-amber-200/60 dark:border-amber-900/40 rounded-2xl p-3.5 mb-5 text-xs text-amber-900 dark:text-amber-200">
            <p className="font-semibold text-amber-950 dark:text-amber-100 flex items-center gap-1.5 mb-1">
              <ShieldCheck className="w-4 h-4 text-amber-600" /> Share your details to begin
            </p>
            Please provide your name and mobile number. Pandit Ji will address you with your name during the live chat.
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900 rounded-xl text-xs text-red-700 dark:text-red-300">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="devotee-intake-name" className="text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider">
                Your Full Name <span className="text-red-500">*</span>
              </Label>
              <div className="relative">
                <User className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <Input
                  id="devotee-intake-name"
                  type="text"
                  required
                  placeholder="e.g. Ramesh Kumar"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (error) setError(null);
                  }}
                  disabled={isSubmitting}
                  className="pl-10 h-11 bg-white dark:bg-stone-800 border-stone-200 dark:border-stone-700 rounded-xl focus-visible:ring-amber-500 text-sm font-medium"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="devotee-intake-mobile" className="text-xs font-bold text-stone-700 dark:text-stone-300 uppercase tracking-wider">
                Mobile Number <span className="text-red-500">*</span>
              </Label>
              <div className="relative">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 flex items-center gap-1 text-stone-500 font-medium text-sm border-r border-stone-200 dark:border-stone-700 pr-2">
                  <Phone className="w-3.5 h-3.5 text-stone-400" />
                  <span>+91</span>
                </div>
                <Input
                  id="devotee-intake-mobile"
                  type="tel"
                  inputMode="numeric"
                  required
                  placeholder="10-digit number"
                  value={mobile}
                  onChange={handleMobileChange}
                  disabled={isSubmitting}
                  maxLength={10}
                  className="pl-20 h-11 bg-white dark:bg-stone-800 border-stone-200 dark:border-stone-700 rounded-xl focus-visible:ring-amber-500 text-sm font-medium tracking-wide"
                />
              </div>
              <p className="text-[11px] text-stone-500">Pandit Ji will contact you on this number if needed.</p>
            </div>

            <div className="pt-2 flex items-center gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                disabled={isSubmitting}
                className="w-1/3 h-11 rounded-xl border-stone-300 text-stone-700 hover:bg-stone-100"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting || !name.trim() || mobile.length !== 10}
                className="w-2/3 h-11 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-600 hover:to-orange-700 text-white font-bold shadow-md shadow-orange-500/20 transition-all flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Connecting...</span>
                  </>
                ) : (
                  <>
                    <span>Start Chat</span>
                    <Sparkles className="w-4 h-4 text-amber-200" />
                  </>
                )}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default DevoteeChatIntakeModal;
