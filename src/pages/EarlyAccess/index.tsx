import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';
import { Loader2, ArrowRight, CheckCircle2, Share2, Copy, Twitter, Facebook } from 'lucide-react';
import SEO from '@/components/SEO';
import Layout from '@/components/layout/Layout';
import { Link } from 'react-router-dom';
import { getApiUrl } from '@/utils/api';
import heroImage from '@/assets/ChatGPT Image Aug 10, 2026, 06_47_12 PM.png';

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

  const shareUrl = window.location.href;
  const shareTitle = "Get Early Access to the NamanDarshan App! 🙏✨";

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: shareTitle,
          text: "Be among the first to experience the future of digital spirituality.",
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
      
      <div className="min-h-screen bg-gradient-to-br from-orange-50 to-white flex flex-col pt-16 sm:pt-20">
        <div className="flex-grow flex items-center justify-center p-4 sm:p-6 md:p-8">
          
          <div className="w-full max-w-6xl bg-white rounded-3xl shadow-2xl overflow-hidden flex flex-col-reverse lg:flex-row border border-orange-100">
            
            {/* Left Content Column */}
            <div className="w-full lg:w-1/2 p-6 sm:p-10 md:p-12 lg:p-16 flex flex-col justify-center bg-white relative z-10">
              
              <div className="space-y-6 max-w-lg mx-auto w-full animate-fade-in-up">
                <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-orange-100/80 text-orange-800 text-sm font-bold tracking-wide border border-orange-200 shadow-sm">
                  <span className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-orange-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-orange-500"></span>
                  </span>
                  COMING SOON
                </div>
                
                <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-gray-900 leading-[1.15] tracking-tight">
                  Be Among the <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-600 to-amber-500">First to Experience</span> NamanDarshan
                </h1>
                
                <p className="text-base sm:text-lg text-gray-600 leading-relaxed font-medium">
                  We are building the future of digital spirituality. Get exclusive early access to the NamanDarshan app before anyone else.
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

                <div className="pt-2">
                  {success ? (
                    <div className="bg-green-50 rounded-2xl p-6 border border-green-100 text-center space-y-4 animate-fade-in">
                      <div className="mx-auto w-14 h-14 bg-green-100 rounded-full flex items-center justify-center shadow-inner">
                        <CheckCircle2 className="w-8 h-8 text-green-600" />
                      </div>
                      <h2 className="text-xl sm:text-2xl font-bold text-gray-900">{successMessage}</h2>
                      <p className="text-green-800 font-medium text-sm sm:text-base">
                        Thank you for joining. We'll notify you the moment the app is ready for you!
                      </p>
                      <Link to="/">
                        <Button variant="outline" className="mt-4 w-full rounded-xl py-6 font-bold border-green-200 hover:bg-green-100 text-green-800">
                          Explore NamanDarshan
                        </Button>
                      </Link>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} className="space-y-4 relative z-20">
                      <div className="relative group">
                        <Input 
                          id="email"
                          type="email" 
                          placeholder="Enter your email address" 
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          required
                          className="w-full text-base sm:text-lg py-6 sm:py-7 pl-5 sm:pl-6 pr-24 sm:pr-32 rounded-2xl border-2 border-gray-200 focus:border-orange-500 focus:ring-orange-500/20 shadow-sm transition-all bg-gray-50/50 hover:bg-white focus:bg-white"
                          disabled={loading}
                        />
                        <Button 
                          type="submit" 
                          disabled={loading || !email}
                          className="absolute right-2 top-2 bottom-2 rounded-xl bg-orange-600 hover:bg-orange-700 text-white font-bold px-4 sm:px-6 shadow-md shadow-orange-600/20 transition-all flex items-center justify-center"
                        >
                          {loading ? (
                            <Loader2 className="w-5 h-5 animate-spin" />
                          ) : (
                            <>
                              <span className="hidden sm:inline mr-2">Join</span>
                              <ArrowRight className="w-5 h-5" />
                            </>
                          )}
                        </Button>
                      </div>
                      <p className="text-xs text-gray-400 pl-2 font-medium">
                        * No spam. Just important launch updates.
                      </p>
                    </form>
                  )}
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
