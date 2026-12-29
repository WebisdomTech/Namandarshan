import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";
import { X } from "lucide-react";
import Layout from "@/components/layout/Layout";
import SEO from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { getApiUrl } from "@/utils/api";
import { isValidMobileNumber, isValidEmail, isValidText, sanitizeMobileNumber } from "@/utils/validation";
import { buildThankYouNavigation } from "@/utils/utm";

const formatDateToYYYYMMDD = (d: Date) => {
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
};

const Consultation = () => {
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState({
        fullName: "",
        whatsappNumber: "",
        email: "",
        preferredDate: "",
        specialRequest: ""
    });

    const { minDate, maxDate } = useMemo(() => {
        const today = new Date();
        const max = new Date(today.getFullYear() + 10, today.getMonth(), today.getDate());
        return {
            minDate: formatDateToYYYYMMDD(today),
            maxDate: formatDateToYYYYMMDD(max)
        };
    }, []);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (!formData.fullName.trim()) {
            toast.error("Please enter your full name.");
            return;
        }

        if (!isValidMobileNumber(formData.whatsappNumber, true)) {
            toast.error("Please enter a valid 10-digit WhatsApp number.");
            return;
        }

        if (!isValidEmail(formData.email, false)) {
            toast.error("Please enter a valid email address.");
            return;
        }

        if (!formData.preferredDate) {
            toast.error("Please select a preferred date.");
            return;
        }

        const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
        if (!dateRegex.test(formData.preferredDate)) {
            toast.error("Please enter a valid date in the format YYYY-MM-DD.");
            return;
        }

        const parsedDate = new Date(formData.preferredDate);
        if (isNaN(parsedDate.getTime())) {
            toast.error("Please enter a valid date.");
            return;
        }

        if (formData.preferredDate < minDate) {
            toast.error("Preferred date cannot be in the past.");
            return;
        }

        if (formData.preferredDate > maxDate) {
            toast.error("Preferred date must be within the next 10 years.");
            return;
        }

        if (formData.specialRequest && !isValidText(formData.specialRequest, { required: false, maxLength: 1000 })) {
            toast.error("Special request cannot exceed 1000 characters.");
            return;
        }

        setIsLoading(true);

        const bookingData = {
            fullName: formData.fullName.trim(),
            whatsappNumber: formData.whatsappNumber.trim(),
            email: formData.email.trim(),
            preferredDate: formData.preferredDate,
            specialRequest: formData.specialRequest.trim()
        };

        // Log the properly formatted JSON as requested
        console.log("Submitting Consultation Data (Mock):", JSON.stringify(bookingData, null, 2));

        try {
            // Mocking the API response since no backend endpoint exists yet
            // This ensures the form works and provides feedback to the user
            await new Promise(resolve => setTimeout(resolve, 1500));

            // Success handling
            toast.success("Consultation request submitted successfully!", {
                description: "Namaste! We will contact you shortly to confirm your session."
            });

            const message = `Namaste 🙏\n\nI just booked a Consultation using the form.\n\n*Name:* ${formData.fullName}\n*Date:* ${formData.preferredDate}\n*Email:* ${formData.email}\n*Request:* ${formData.specialRequest}\n\nPlease confirm my booking.`;
            const whatsappLink = `https://api.whatsapp.com/send/?phone=918796973199&text=${encodeURIComponent(message)}&type=phone_number&app_absent=0`;

            const { url: targetUrl, utm } = buildThankYouNavigation(window.location.pathname, null, "/thank-you");
            navigate(targetUrl, {
                state: { whatsappLink, returnUrl: "/blogs", utm },
                replace: true
            });
        } catch (error) {
            console.error("Submission error:", error);
            toast.error("Failed to submit consultation request.", {
                description: "Please check your connection and try again."
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <Layout>
            <SEO
                title="Book Consultation | Naman Darshan"
                description="Connect with our experts for a detailed analysis of your spiritual journey."
            />
            <div className="container mx-auto px-4 py-8 md:py-12 flex justify-center items-center">
                <div className="w-full max-w-[500px] bg-white rounded-3xl overflow-hidden shadow-2xl relative">
                    {/* Header */}
                    <div className="bg-gradient-to-r from-orange-500 to-red-500 p-8 text-center relative text-white">
                        <h1 className="text-3xl md:text-4xl font-display font-bold mb-2 tracking-wide">
                            Namaste 🙏 नमस्ते
                        </h1>
                        <p className="text-orange-50 font-medium text-sm md:text-base tracking-wide">
                            Secure your visit • अपनी यात्रा सुरक्षित करें
                        </p>
                        <button
                            onClick={() => navigate(-1)}
                            className="absolute top-4 right-4 text-white hover:text-orange-100 transition-colors"
                        >
                            <X className="w-6 h-6" />
                            <span className="sr-only">Close</span>
                        </button>
                    </div>

                    {/* Form Content */}
                    <form onSubmit={handleSubmit} className="p-8 md:p-10 space-y-6">
                        <div className="space-y-4">
                            <div className="space-y-1">
                                <label htmlFor="name" className="text-sm font-semibold text-stone-600 ml-1">Full Name / पूरा नाम *</label>
                                <Input
                                    id="name"
                                    placeholder="Your Name"
                                    value={formData.fullName}
                                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                                    className="h-12 border-stone-200 rounded-xl focus:border-orange-500 focus:ring-orange-500 text-base"
                                    required
                                />
                            </div>

                            <div className="space-y-1">
                                <label htmlFor="whatsapp" className="text-sm font-semibold text-stone-600 ml-1">Whatsapp Number / व्हाट्सएप नंबर *</label>
                                <Input
                                    id="whatsapp"
                                    type="tel"
                                    inputMode="numeric"
                                    maxLength={10}
                                    placeholder="10-digit WhatsApp number"
                                    value={formData.whatsappNumber}
                                    onChange={(e) => setFormData({ ...formData, whatsappNumber: sanitizeMobileNumber(e.target.value) })}
                                    className="h-12 border-stone-200 rounded-xl focus:border-orange-500 focus:ring-orange-500 text-base"
                                    required
                                />
                            </div>

                            <div className="space-y-1">
                                <label htmlFor="email" className="text-sm font-semibold text-stone-600 ml-1">Email / ईमेल (Optional)</label>
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="Email Address (Optional)"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                    className="h-12 border-stone-200 rounded-xl focus:border-orange-500 focus:ring-orange-500 text-base"
                                />
                            </div>

                            <div className="space-y-1">
                                <label htmlFor="date" className="text-sm font-semibold text-stone-600 ml-1">Preferred Date / तिथि चुनें *</label>
                                <Input
                                    id="date"
                                    type="date"
                                    min={minDate}
                                    max={maxDate}
                                    value={formData.preferredDate}
                                    onChange={(e) => {
                                        const val = e.target.value;
                                        if (val) {
                                            const parts = val.split("-");
                                            // Prevent entering year longer than 4 digits (e.g. 55555)
                                            if (parts[0] && parts[0].length > 4) {
                                                return;
                                            }
                                        }
                                        setFormData({ ...formData, preferredDate: val });
                                    }}
                                    className={`h-12 border-stone-200 rounded-xl focus:border-orange-500 focus:ring-orange-500 text-base ${!formData.preferredDate ? 'text-stone-400' : 'text-stone-900'}`}
                                    required
                                />
                                <p className="text-[10px] text-stone-400 ml-2 mt-1 italic">Select a date between today and 10 years ahead</p>
                            </div>

                            <div className="space-y-1">
                                <label htmlFor="request" className="text-sm font-semibold text-stone-600 ml-1">Special Request / विशेष अनुरोध (Optional)</label>
                                <Textarea
                                    id="request"
                                    placeholder="Any specific requirements?"
                                    maxLength={1000}
                                    value={formData.specialRequest}
                                    onChange={(e) => setFormData({ ...formData, specialRequest: e.target.value })}
                                    className="min-h-[100px] border-stone-200 rounded-xl focus:border-orange-500 focus:ring-orange-500 text-base resize-none p-4"
                                />
                            </div>
                        </div>

                        <Button
                            type="submit"
                            disabled={isLoading}
                            className="w-full bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 text-white font-bold text-sm sm:text-base md:text-lg h-auto min-h-[3.5rem] py-3 px-4 rounded-2xl mt-4 transition-all duration-300 shadow-xl shadow-orange-200/50 transform hover:-translate-y-0.5 whitespace-normal leading-tight"
                        >
                            {isLoading ? "Submitting..." : "Confirm Consultation/ परामर्श की पुष्टि करें"}
                        </Button>
                    </form>
                </div>
            </div>
        </Layout>
    );
};

export default Consultation;
