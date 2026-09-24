import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { Loader2, ArrowRight, CheckCircle2, Share2, Copy, Twitter, Facebook } from 'lucide-react';
import SEO from '@/components/SEO';
import Layout from '@/components/layout/Layout';
import { Link } from 'react-router-dom';
import { getApiUrl } from '@/utils/api';
import heroImage from '@/assets/ChatGPT Image Aug 10, 2026, 06_47_12 PM.webp';

const EarlyAccess = () => {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState("You're on the list! 🎉");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;

    setLoading(true);
    try {
      const response = await fetch(getApiUrl('/api/early-access'), {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess(true);
        if (data.message) {
          setSuccessMessage(data.message);
        }
        
        if (typeof window !== 'undefined' && (window as any).gtag) {
          (window as any).gtag('event', 'early_access_signup_success', {
            event_category: 'engagement',
          });
        }
      } else {
        toast.error(data.message || 'Something went wrong. Please try again.');
        
        if (typeof window !== 'undefined' && (window as any).gtag) {
          (window as any).gtag('event', 'early_access_signup_error', {
            event_category: 'engagement',
          });
        }
      }
    } catch (error) {
      toast.error('Failed to connect to server. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', 'early_access_page_view', {
        event_category: 'engagement',
      });
    }
  }, []);

  const shareUrl = "https://play.google.com/store/apps/details?id=com.webisdom.namandarshan&hl=en_IN";
  const shareTitle = "Experience the NamanDarshan App! 🙏✨ Download now on Google Play.";

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: shareTitle,
          text: "Download the NamanDarshan app now and connect with the divine like never before.",
          url: shareUrl,
        });
      } catch (err) {
        console.log("Error sharing", err);
      }
    } else {
      navigator.clipboard.writeText(shareUrl);
      toast.success("Link copied to clipboard!");
    }
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(shareUrl);
    toast.success("Link copied to clipboard!");
  };

  const handleTwitterShare = () => {
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(shareTitle)}&url=${encodeURIComponent(shareUrl)}`, '_blank');
  };

  const handleFacebookShare = () => {
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(shareUrl)}`, '_blank');
  };

  const handleWhatsAppShare = () => {
    window.open(`https://api.whatsapp.com/send?text=${encodeURIComponent(shareTitle + " " + shareUrl)}`, '_blank');
  };

  return (
    <Layout>
      <SEO 
        title="NamanDarshan App — Get Early Access" 
        description="Join the NamanDarshan App early-access list and be among the first to experience a better way to discover and connect with temples, spiritual experiences, and devotional services." 
      />
      
      <div className="min-h-[90vh] bg-gradient-to-br from-orange-50 to-white flex flex-col pt-8 sm:pt-10">
        <div className="flex-grow flex items-start justify-center p-4 sm:p-6 md:p-8">
          
          <div className="w-full max-w-6xl bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col-reverse lg:flex-row border border-orange-100">
            
            {/* Left Content Column */}
            <div className="w-full lg:w-1/2 p-6 sm:p-10 md:p-12 lg:p-16 flex flex-col justify-center bg-white relative z-10">
              
              <div className="space-y-6 max-w-lg mx-auto w-full animate-fade-in-up">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-green-100/80 text-green-800 text-sm font-bold tracking-wide border border-green-200 shadow-sm">
                  <span className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500"></span>
                  </span>
                  NOW AVAILABLE
                </div>
                
                <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-gray-900 leading-[1.15] tracking-tight">
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-amber-500">Experience NamanDarshan</span> Today
                </h1>
                
                <p className="text-base sm:text-lg text-gray-600 leading-relaxed font-medium">
                  The future of digital spirituality is here. Download the NamanDarshan app now and connect with the divine like never before.
                </p>

                <div className="flex flex-col gap-3 py-2">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 font-bold shrink-0">✨</div>
                    <p className="text-gray-700 font-medium">Priority Darshan Bookings</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 font-bold shrink-0">🪔</div>
                    <p className="text-gray-700 font-medium">Personalized Live Aartis</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 font-bold shrink-0">🎁</div>
                    <p className="text-gray-700 font-medium">Authentic Prasad Delivery</p>
                  </div>
                </div>

                <div className="pt-6">
                  <a 
                    href="https://play.google.com/store/apps/details?id=com.webisdom.namandarshan&hl=en_IN"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex w-full sm:w-auto items-center justify-center gap-4 bg-gray-900 hover:bg-black text-white px-8 py-5 rounded-2xl shadow-xl hover:shadow-2xl hover:-translate-y-1 transition-all group"
                  >
                    <svg viewBox="0 0 512 512" className="w-8 h-8 group-hover:scale-110 transition-transform" fill="currentColor">
                        <path d="M325.3 234.3L104.6 13l280.8 161.2-60.1 60.1zM47 0C34 6.8 25.3 19.2 25.3 35.3v441.3c0 16.1 8.7 28.5 21.7 35.3l256.6-256L47 0zm425.2 225.6l-58.9-34.1-65.7 64.5 65.7 64.5 60.1-34.1c18-14.3 18-46.5-1.2-60.8zM104.6 499l280.8-161.2-60.1-60.1L104.6 499z"/>
                    </svg>
                    <div className="text-left flex flex-col justify-center">
                        <span className="text-[10px] uppercase font-bold tracking-wider opacity-80 leading-none mb-1">Get it on</span>
                        <span className="text-xl font-bold leading-none">Google Play</span>
                    </div>
                  </a>
                </div>

                {/* Share Section */}
                <div className="pt-6 sm:pt-8 mt-6 border-t border-gray-100">
                  <p className="text-xs sm:text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">
                    Share with family & friends
                  </p>
                  <div className="flex flex-wrap items-center gap-2 sm:gap-3">
                    <Button onClick={handleWhatsAppShare} variant="outline" size="sm" className="rounded-full bg-[#25D366]/10 text-[#25D366] hover:bg-[#25D366] hover:text-white border-transparent font-semibold shadow-sm transition-all hover:-translate-y-0.5">
                      WhatsApp
                    </Button>
                    <Button onClick={handleFacebookShare} variant="outline" size="icon" className="w-9 h-9 rounded-full bg-[#1877F2]/10 text-[#1877F2] hover:bg-[#1877F2] hover:text-white border-transparent shadow-sm transition-all hover:-translate-y-0.5">
                      <Facebook className="w-4 h-4" />
                    </Button>
                    <Button onClick={handleTwitterShare} variant="outline" size="icon" className="w-9 h-9 rounded-full bg-[#1DA1F2]/10 text-[#1DA1F2] hover:bg-[#1DA1F2] hover:text-white border-transparent shadow-sm transition-all hover:-translate-y-0.5">
                      <Twitter className="w-4 h-4" />
                    </Button>
                    <Button onClick={handleCopy} variant="outline" size="sm" className="rounded-full border-gray-200 text-gray-600 hover:bg-gray-100 font-semibold shadow-sm transition-all hover:-translate-y-0.5 ml-auto">
                      <Copy className="w-3.5 h-3.5 mr-1.5" />
                      Copy Link
                    </Button>
                  </div>
                </div>

              </div>
            </div>
            
            {/* Right Image Column */}
            <div className="w-full lg:w-1/2 relative bg-[#F9861B] overflow-hidden min-h-[400px] sm:min-h-[500px] lg:min-h-auto">
              <img 
                src={heroImage} 
                alt="NamanDarshan Early Access" 
                className="absolute inset-0 w-full h-full object-cover object-center scale-105 hover:scale-100 transition-transform duration-1000"
              />
            </div>
            
          </div>
          
        </div>
      </div>
    </Layout>
  );
};

export default EarlyAccess;
