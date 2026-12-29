import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { isValidMobileNumber, isValidEmail, sanitizeMobileNumber } from "@/utils/validation";

interface LeadFormProps {
    triggerText?: string;
    title?: string;
    source?: string; // To track which blog the enquiry came from
}

const LeadForm = ({ triggerText = "Plan This Yatra", title = "Plan Your Journey", source = "Blog" }: LeadFormProps) => {
    const [isOpen, setIsOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [isSuccess, setIsSuccess] = useState(false);

    const [formData, setFormData] = useState({
        name: "",
        phone: "",
        email: "",
        message: ""
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();

        const trimmedName = formData.name.trim();
        if (!trimmedName) {
            toast.error("Please enter your full name.");
            return;
        }

        if (!isValidMobileNumber(formData.phone, true)) {
            toast.error("Please enter a valid 10-digit mobile number.");
            return;
        }

        if (!isValidEmail(formData.email, false)) {
            toast.error("Please enter a valid email address.");
            return;
        }

        const trimmedMessage = formData.message.trim();
        if (trimmedMessage.length > 500) {
            toast.error("Requirements must not exceed 500 characters.");
            return;
        }

        setIsSubmitting(true);

        // Simulate API call
        setTimeout(() => {
            setIsSubmitting(false);
            setIsSuccess(true);
            setFormData({ name: "", phone: "", email: "", message: "" });
            // Reset after 3 seconds
            setTimeout(() => {
                setIsOpen(false);
                setIsSuccess(false);
            }, 3000);
        }, 1500);
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
                <Button size="lg" className="w-full sm:w-auto bg-white text-orange-700 hover:bg-orange-50 font-bold text-lg h-12 shadow-md">
                    {triggerText}
                </Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[425px]">
                {!isSuccess ? (
                    <>
                        <DialogHeader>
                            <DialogTitle className="text-2xl font-display font-bold text-orange-900">{title}</DialogTitle>
                            <DialogDescription>
                                Fill in your details and our travel experts will contact you shortly to plan your custom pilgrimage.
                            </DialogDescription>
                        </DialogHeader>
                        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
                            <div className="space-y-2">
                                <label htmlFor="lead-name" className="text-sm font-medium text-stone-700">Full Name *</label>
                                <Input
                                    id="lead-name"
                                    required
                                    placeholder="Enter your name"
                                    value={formData.name}
                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <label htmlFor="lead-phone" className="text-sm font-medium text-stone-700">Phone Number *</label>
                                <Input
                                    id="lead-phone"
                                    type="tel"
                                    inputMode="numeric"
                                    maxLength={10}
                                    required
                                    placeholder="10-digit mobile number"
                                    value={formData.phone}
                                    onChange={(e) => setFormData({ ...formData, phone: sanitizeMobileNumber(e.target.value) })}
                                />
                            </div>
                            <div className="space-y-2">
                                <label htmlFor="lead-email" className="text-sm font-medium text-stone-700">Email (Optional)</label>
                                <Input
                                    id="lead-email"
                                    type="email"
                                    placeholder="name@example.com"
                                    value={formData.email}
                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                />
                            </div>
                            <div className="space-y-2">
                                <label htmlFor="lead-message" className="text-sm font-medium text-stone-700">Requirements (Optional)</label>
                                <Textarea
                                    id="lead-message"
                                    placeholder="No. of people, travel dates, etc."
                                    value={formData.message}
                                    onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                />
                            </div>
                            <Button type="submit" className="w-full bg-orange-600 hover:bg-orange-700 text-white font-bold" disabled={isSubmitting}>
                                {isSubmitting ? "Submitting..." : "Request Call Back"}
                            </Button>
                        </form>
                    </>
                ) : (
                    <div className="py-10 text-center space-y-4">
                        <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                            <CheckCircle2 className="w-10 h-10 text-green-600" />
                        </div>
                        <h3 className="text-2xl font-bold text-stone-900">Request Received!</h3>
                        <p className="text-stone-600">
                            Thank you for your interest. Our Naman Darshan experts will reach out to you within 24 hours.
                        </p>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
};

export default LeadForm;
