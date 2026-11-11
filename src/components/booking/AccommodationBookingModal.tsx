import React, { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { Dialog, DialogContent, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { User, Phone, Mail, Calendar, Home, Users, Building, MessageSquare, ShieldCheck, X, CheckCircle2 } from "lucide-react";
import { getApiUrl } from "@/utils/api";
import { useAuth } from "@/context/AuthContext";
import { useFormAbandonmentTracker } from "@/hooks/useFormAbandonmentTracker";
import { isValidPhoneNumber, isValidEmail, isDateAfter, normalizeDevoteeEmail } from "@/utils/validation";

const formatDateToYYYYMMDD = (d: Date) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
};

interface AccommodationBookingModalProps {
    isOpen: boolean;
    onClose: () => void;
    templeName?: string;
    propertyName?: string;
    accommodationType?: string;
}

const AccommodationBookingModal = ({
    isOpen,
    onClose,
    templeName = "",
    propertyName = "",
    accommodationType = ""
}: AccommodationBookingModalProps) => {
    const { user } = useAuth();
    const navigate = useNavigate();

    const { minDate, maxDate } = useMemo(() => {
        const today = new Date();
        const max = new Date(today.getFullYear() + 10, today.getMonth(), today.getDate());
        return {
            minDate: formatDateToYYYYMMDD(today),
            maxDate: formatDateToYYYYMMDD(max)
        };
    }, []);

    const [formData, setFormData] = useState({
        temple: templeName || "Mahakaleshwar",
        propertyName: propertyName || "",
        roomType: accommodationType || "Dharamshala",
        name: "",
        phone: "",
        email: "",
        checkInDate: "",
        checkOutDate: "",
        guests: "2",
        rooms: "1",
        specialRequests: ""
    });

    const serviceTitle = `${formData.roomType} near ${formData.temple}${formData.propertyName ? ` - ${formData.propertyName}` : ""}`;

    const { markConverted } = useFormAbandonmentTracker({
        isOpen,
        formType: "accommodation",
        serviceName: serviceTitle,
        formData,
    });

    useEffect(() => {
        if (isOpen) {
            setFormData((prev) => ({
                ...prev,
                temple: templeName || prev.temple || "Mahakaleshwar",
                propertyName: propertyName || prev.propertyName || "",
                roomType: accommodationType || prev.roomType || "Dharamshala",
                name: user?.name || prev.name || "",
                email: user?.email || prev.email || ""
            }));
        }
    }, [isOpen, templeName, propertyName, accommodationType, user]);

    const [isLoading, setIsLoading] = useState(false);

    const handleChange = (field: string, value: string) => {
        setFormData((prev) => ({ ...prev, [field]: value }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        const trimmedName = formData.name.trim();
        if (!trimmedName) {
            toast.error("Please enter your name.");
            return;
        }

        if (!isValidPhoneNumber(formData.phone, true)) {
            toast.error("Please enter a valid mobile / WhatsApp number.");
            return;
        }

        if (!isValidEmail(formData.email, false)) {
            toast.error("Please enter a valid email address.");
            return;
        }

        if (!formData.checkInDate) {
            toast.error("Please select a check-in date.");
            return;
        }

        const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
        if (!dateRegex.test(formData.checkInDate)) {
            toast.error("Please enter a valid check-in date in the format YYYY-MM-DD.");
            return;
        }

        if (formData.checkInDate < minDate) {
            toast.error("Check-in date cannot be in the past.");
            return;
        }

        if (formData.checkInDate > maxDate) {
            toast.error("Check-in date must be within the next 10 years.");
            return;
        }

        if (!formData.checkOutDate) {
            toast.error("Please select a check-out date.");
            return;
        }

        if (!dateRegex.test(formData.checkOutDate)) {
            toast.error("Please enter a valid check-out date in the format YYYY-MM-DD.");
            return;
        }

        if (formData.checkOutDate > maxDate) {
            toast.error("Check-out date must be within the next 10 years.");
            return;
        }

        if (!isDateAfter(formData.checkOutDate, formData.checkInDate)) {
            toast.error("Check-out date must be later than check-in date.");
            return;
        }

        if (!formData.guests) {
            toast.error("Please select the number of guests.");
            return;
        }

        if (!formData.rooms) {
            toast.error("Please select the number of rooms.");
            return;
        }

        setIsLoading(true);

        const userEmail = normalizeDevoteeEmail(formData.email, formData.phone);
        const bookingData = {
            type: "accommodation",
            serviceName: serviceTitle,
            userDetails: {
                name: formData.name.trim(),
                mobile: formData.phone.trim(),
                whatsapp: formData.phone.trim(),
                email: userEmail
            },
            bookingDetails: {
                temple: formData.temple,
                propertyName: formData.propertyName,
                roomType: formData.roomType,
                checkInDate: formData.checkInDate,
                checkOutDate: formData.checkOutDate,
                guests: formData.guests,
                rooms: formData.rooms,
                message: formData.specialRequests
            },
            referredBy: localStorage.getItem("naman_referral_code") || undefined,
            source: localStorage.getItem("naman_referral_code") ? "referral" : "website"
        };

        try {
            const res = await fetch(getApiUrl("/api/bookings"), {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(bookingData)
            });

            if (res.ok) {
                markConverted();
                toast.success("Accommodation inquiry submitted! 🙏", {
                    description: "Our travel team will check availability and confirm your stay shortly."
                });

                const waMessage = `Namaste 🙏\n\nI want to book accommodation near *${formData.temple}*.\n\n*Name:* ${formData.name}\n*Phone:* ${formData.phone}\n*Property:* ${formData.propertyName || "Recommended Stay"}\n*Type:* ${formData.roomType}\n*Check-In:* ${formData.checkInDate || "TBD"}\n*Check-Out:* ${formData.checkOutDate || "TBD"}\n*Guests:* ${formData.guests} | *Rooms:* ${formData.rooms}\n*Requests:* ${formData.specialRequests || "None"}\n\nPlease confirm availability and details.`;
                const whatsappLink = `https://api.whatsapp.com/send/?phone=918796973199&text=${encodeURIComponent(waMessage)}&type=phone_number&app_absent=0`;

                onClose();
                const currentPath = window.location.pathname;
                let targetUrl = "/thank-you";
                
                // If we have a specific service ID/slug, and we are not already on its page, append it
                const specificSlug = typeof serviceId !== 'undefined' ? serviceId : (typeof slug !== 'undefined' ? slug : null);
                
                if (currentPath !== "/" && currentPath !== "") {
                    if (specificSlug && !currentPath.includes(specificSlug)) {
                        targetUrl = `${currentPath}/${specificSlug}/thank-you`;
                    } else {
                        targetUrl = `${currentPath}/thank-you`;
                    }
                } else if (specificSlug) {
                    targetUrl = `/${specificSlug}/thank-you`;
                }
                
                // Clean up double slashes just in case
                targetUrl = targetUrl.replace(/\/\//g, '/');
                navigate(targetUrl, {
                    state: { whatsappLink, returnUrl: window.location.pathname },
                    replace: true
                });
                setFormData({
                    name: "",
                    phone: "",
                    email: "",
                    temple: templeName || "Mahakaleshwar",
                    propertyName: propertyName || "",
                    roomType: accommodationType || "Dharamshala",
                    checkInDate: "",
                    checkOutDate: "",
                    guests: "2",
                    rooms: "1",
                    specialRequests: ""
                });
            } else {
                toast.error("Submission failed", { description: "Please try again or contact support." });
            }
        } catch (error) {
            console.error("Booking submission error:", error);
            toast.error("Network error", { description: "Failed to connect. Please check your network." });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={onClose}>
            <DialogContent className="sm:max-w-[550px] p-0 border-none bg-transparent shadow-none [&>button]:hidden">
                <div className="bg-white rounded-3xl overflow-hidden shadow-2xl max-h-[92vh] flex flex-col border border-stone-100">
                    {/* Header Banner */}
                    <div className="bg-gradient-to-r from-[#D77E1E] to-amber-600 p-6 text-white relative shrink-0">
                        <button
                            type="button"
                            onClick={onClose}
                            className="absolute top-4 right-4 text-white/80 hover:text-white bg-black/20 hover:bg-black/40 rounded-full p-1.5 transition-colors"
                        >
                            <X className="w-5 h-5" />
                        </button>
                        <div className="flex items-center gap-2 mb-1">
                            <span className="bg-white/20 text-white text-xs font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1">
                                <ShieldCheck className="w-3.5 h-3.5" /> Verified Stay Booking
                            </span>
                        </div>
                        <DialogTitle className="text-2xl sm:text-3xl font-display font-bold text-white tracking-tight">
                            Book Sacred Accommodation 🏨
                        </DialogTitle>
                        <DialogDescription className="text-amber-100 text-xs sm:text-sm mt-1">
                            Fill in your stay dates and guests. Our team will verify room availability & confirm your booking.
                        </DialogDescription>
                    </div>

                    {/* Auto-filled Context Banner */}
                    <div className="bg-amber-50/80 border-b border-amber-200/60 p-4 px-6 shrink-0">
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                            <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-800 flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5 text-[#D77E1E]" /> Auto-Filled Details
                            </span>
                        </div>
                        <div className="grid grid-cols-3 gap-2 text-xs">
                            <div className="bg-white/80 border border-amber-200/80 p-2 rounded-xl">
                                <span className="text-[10px] font-bold text-stone-400 block uppercase">Property</span>
                                <span className="font-extrabold text-stone-800 truncate block">
                                    {formData.propertyName || "Recommended Stay"}
                                </span>
                            </div>
                            <div className="bg-white/80 border border-amber-200/80 p-2 rounded-xl">
                                <span className="text-[10px] font-bold text-stone-400 block uppercase">Destination</span>
                                <span className="font-extrabold text-stone-800 truncate block">
                                    {formData.temple || "Mahakaleshwar"}
                                </span>
                            </div>
                            <div className="bg-white/80 border border-amber-200/80 p-2 rounded-xl">
                                <span className="text-[10px] font-bold text-stone-400 block uppercase">Category</span>
                                <span className="font-extrabold text-orange-700 truncate block">
                                    {formData.roomType || "Dharamshala"}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Form Scroll Area */}
                    <form onSubmit={handleSubmit} className="p-6 overflow-y-auto space-y-4 text-stone-800">
                        {/* Name & Mobile Number */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-stone-700 flex items-center gap-1">
                                    <User className="w-3.5 h-3.5 text-[#D77E1E]" /> Full Name <span className="text-red-500">*</span>
                                </label>
                                <Input
                                    required
                                    placeholder="Enter your name"
                                    value={formData.name}
                                    onChange={(e) => handleChange("name", e.target.value)}
                                    className="rounded-xl border-stone-300 focus:border-[#D77E1E] focus:ring-[#D77E1E]"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-stone-700 flex items-center gap-1">
                                    <Phone className="w-3.5 h-3.5 text-[#D77E1E]" /> Mobile / WhatsApp <span className="text-red-500">*</span>
                                </label>
                                <Input
                                    required
                                    type="tel"
                                    placeholder="+91 98765 43210"
                                    value={formData.phone}
                                    onChange={(e) => handleChange("phone", e.target.value)}
                                    className="rounded-xl border-stone-300 focus:border-[#D77E1E] focus:ring-[#D77E1E]"
                                />
                            </div>
                        </div>

                        {/* Email Address */}
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-stone-700 flex items-center gap-1">
                                <Mail className="w-3.5 h-3.5 text-[#D77E1E]" /> Email Address <span className="text-stone-400 font-normal">(Optional)</span>
                            </label>
                            <Input
                                type="email"
                                placeholder="name@example.com"
                                value={formData.email}
                                onChange={(e) => handleChange("email", e.target.value)}
                                className="rounded-xl border-stone-300 focus:border-[#D77E1E] focus:ring-[#D77E1E]"
                            />
                        </div>

                        {/* Check-In & Check-Out Dates */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-stone-700 flex items-center gap-1">
                                    <Calendar className="w-3.5 h-3.5 text-[#D77E1E]" /> Check-In Date <span className="text-red-500">*</span>
                                </label>
                                <Input
                                    required
                                    type="date"
                                    min={minDate}
                                    max={maxDate}
                                    value={formData.checkInDate}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        if (val) {
                                            const parts = val.split("-");
                                            if (parts[0] && parts[0].length > 4) return;
                                        }
                                        handleChange("checkInDate", val);
                                    }}
                                    className="rounded-xl border-stone-300 focus:border-[#D77E1E] focus:ring-[#D77E1E]"
                                />
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-stone-700 flex items-center gap-1">
                                    <Calendar className="w-3.5 h-3.5 text-[#D77E1E]" /> Check-Out Date <span className="text-red-500">*</span>
                                </label>
                                <Input
                                    required
                                    type="date"
                                    min={formData.checkInDate || minDate}
                                    max={maxDate}
                                    value={formData.checkOutDate}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        if (val) {
                                            const parts = val.split("-");
                                            if (parts[0] && parts[0].length > 4) return;
                                        }
                                        handleChange("checkOutDate", val);
                                    }}
                                    className="rounded-xl border-stone-300 focus:border-[#D77E1E] focus:ring-[#D77E1E]"
                                />
                            </div>
                        </div>

                        {/* Total Guests & Rooms Required */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-stone-700 flex items-center gap-1">
                                    <Users className="w-3.5 h-3.5 text-[#D77E1E]" /> Total Guests
                                </label>
                                <Select value={formData.guests} onValueChange={(val) => handleChange("guests", val)}>
                                    <SelectTrigger className="rounded-xl border-stone-300">
                                        <SelectValue placeholder="Select Guests" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="1">1 Person</SelectItem>
                                        <SelectItem value="2">2 Persons</SelectItem>
                                        <SelectItem value="3">3 Persons</SelectItem>
                                        <SelectItem value="4">4 Persons</SelectItem>
                                        <SelectItem value="5+">5+ Persons (Family Group)</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-1.5">
                                <label className="text-xs font-bold text-stone-700 flex items-center gap-1">
                                    <Home className="w-3.5 h-3.5 text-[#D77E1E]" /> Rooms Required
                                </label>
                                <Select value={formData.rooms} onValueChange={(val) => handleChange("rooms", val)}>
                                    <SelectTrigger className="rounded-xl border-stone-300">
                                        <SelectValue placeholder="Select Rooms" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="1">1 Room</SelectItem>
                                        <SelectItem value="2">2 Rooms</SelectItem>
                                        <SelectItem value="3">3 Rooms</SelectItem>
                                        <SelectItem value="4+">4+ Rooms</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>
                        </div>

                        {/* Special Requests / Notes */}
                        <div className="space-y-1.5">
                            <label className="text-xs font-bold text-stone-700 flex items-center gap-1">
                                <MessageSquare className="w-3.5 h-3.5 text-[#D77E1E]" /> Special Requests / Notes
                            </label>
                            <Textarea
                                rows={2}
                                placeholder="e.g. Need ground floor room for senior citizens, Satvik food preference, AC room..."
                                value={formData.specialRequests}
                                onChange={(e) => handleChange("specialRequests", e.target.value)}
                                className="rounded-xl border-stone-300 focus:border-[#D77E1E] focus:ring-[#D77E1E] resize-none"
                            />
                        </div>

                        {/* Submit CTA Button */}
                        <div className="pt-2">
                            <Button
                                type="submit"
                                disabled={isLoading}
                                className="w-full bg-gradient-to-r from-[#D77E1E] to-amber-600 hover:from-amber-600 hover:to-[#D77E1E] text-white font-extrabold py-3.5 rounded-xl shadow-lg hover:shadow-xl transition-all text-base"
                            >
                                {isLoading ? "Submitting Booking..." : "Submit Booking Request 🙏"}
                            </Button>
                        </div>
                    </form>
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default AccommodationBookingModal;
