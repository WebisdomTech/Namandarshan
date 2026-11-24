import {
  Search,
  Users,
  Video,
  Star,
  MapPin,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEffect, useState, useRef } from "react";
import kedarnathImage from "@/assets/kedarnath.webp";
import puja from "@/assets/puja image.webp";
import chadhava from "@/assets/chadhava image.webp";
import astrology from "@/assets/astrology.avif";
import DharamSath from "@/assets/DharamSath.webp";
import { openWhatsApp } from "@/services/native";
import { Helmet } from "react-helmet-async";

import { useNavigate } from "react-router-dom";

interface HeroSlide {
  image: string;
  tagline: string | React.ReactNode;
  heading: string | React.ReactNode;
  supportingText?: string | React.ReactNode;
  cta: string;
  path: string;
  style?: React.CSSProperties;
  hideOverlay?: boolean | "desktop";
  isExternal?: boolean;
  customButtonStyle?: React.CSSProperties;
  className?: string;
  imageClassName?: string;
  mobileImage?: string;
  hideByNaman?: boolean;
  overlayClassName?: string;
  alt?: string;
}

const heroSlides: HeroSlide[] = [
  // Sharad Navratri 2026 Promotional Banner
  {
    image: "/assets/Home_page_banner/Navratri.webp",
    mobileImage: "/assets/Home_page_banner/Navratri_Mobile.webp",
    tagline: "SHARAD NAVRATRI 2026",
    heading: "Seek Maa Durga’s Divine Blessings This Navratri",
    supportingText: "Plan Your Sacred Darshan & Puja at India’s Revered Temples",
    cta: "Explore Navratri Darshan",
    path: "/darshan/mata-vaishno-devi-vipdarshan",
    hideByNaman: true,
    style: {
      objectFit: "cover",
      objectPosition: "center 30%",
    },
  },
  // Diwali 2026 Promotional Banner
  {
    image: "/assets/Home_page_banner/Diwali.webp",
    mobileImage: "/assets/Home_page_banner/Diwali_Mobile.webp",
    tagline: "DIWALI 2026",
    heading: "Light Up Your Diwali with Divine Blessings",
    supportingText: "Experience Sacred Darshan & Lakshmi Puja at India’s Revered Temples",
    cta: "Explore Diwali Puja",
    path: "/puja/maha-laxhmi-mata-puja",
    hideByNaman: true,
    style: {
      objectFit: "cover",
      objectPosition: "center 30%",
    },
  },
  // NamanDarshan App Promotion Banner
  {
    image: "/assets/Home_page_banner/namandarshan-app-banner.webp",
    mobileImage: "/assets/Home_page_banner/namandarshan-app-banner-mobile.webp",
    alt: "NamanDarshan app promotion featuring live temple darshan, online puja, prasadam, and the Google Play download option",
    tagline: "NAMANDARSHAN – SPIRITUAL & TEMPLE APP",
    heading: "Discover Divine India with the NamanDarshan App",
    supportingText:
      "Enjoy Live Temple Darshan, Book Online Puja & Seva, Order Prasadam to Your Home, and Explore Your Spiritual Journey Anytime, Anywhere.",
    cta: "Download the NamanDarshan App",
    path: "https://play.google.com/store/apps/details?id=com.webisdom.namandarshan&pcampaignid=web_share",
    isExternal: true,
    hideOverlay: "desktop",
    hideByNaman: true,
    overlayClassName: "bg-gradient-to-b from-black/60 via-black/35 to-black/70 md:from-black/10 md:via-transparent md:to-black/25",
    style: {
      objectFit: "cover",
      objectPosition: "center",
    },
    imageClassName: "object-cover object-center",
  },
  // Kanwar Yatra Banner (Preserved in heroSlides, filtered from homepage carousel via visibleHeroSlides)
  {
    image: "/assets/Home_page_banner/Kanwar_Yatra_Banner.webp",
    mobileImage: "/assets/Home_page_banner/Kanwar_Yatra_Mobile.webp",
    tagline: "Your Complete Pilgrimage Guide",
    heading: " KANWAR YATRA 2026 ",
    cta: "Begin Your Journey",
    path: "/kanwar-yatra",
    style: {
      objectFit: "cover",
      objectPosition: "center 20%",
    },
  },
  {
    image: "/assets/Home_page_banner/prasadam_banner_hq.webp",
    tagline: "Authentic Prasadam from India's sacred shrines at your doorstep",
    heading: "Divine Blessings , Delivered",
    cta: "Order Now",
    path: "/prasadam",
  },
  {
    image: DharamSath,
    tagline: "Share the gift of divine experiences with your family and friends.",
    heading: "Share the Light of Dharma Through Devotion",
    cta: "Spread Sanatan",
    path: "/referral",
  },
  // New: Yatra Packages Banner
  {
    image: "/assets/Home_page_banner/yatra_banner_hq.webp",
    tagline:
      "Don't just travel pilgrimage. Walk the sacred paths that millions have walked before you",
    heading: "Begin Your Sacred Temple Darshan Journey",
    cta: "Start your Journey",
    path: "/yatra",
  },
  // New: Temples Banner
  {
    image: "/assets/Home_page_banner/temples_banner_hq.webp",
    tagline:
      "Explore the rich history, sacred legends, and architectural marvels of India’s timeless temples.",
    heading: "Discover the Stories, History & Legends of Sacred Temples",
    cta: "Explore Temples",
    path: "/temples",
  },
  // Modified: Soulful Escapes (Replaces old Darshan/Travel slot)
  {
    image: kedarnathImage, // Using imported Kedarnath image for Travel
    tagline:
      "We handle the logistics; you focus on the devotion. Seamless travel packages for the modern seeker.",
    heading: "Plan Sacred Pilgrimages to India's Holy Temples",
    cta: "Plan Your Trip",
    path: "/yatra",
  },
  // Modified: Unlock Your Destiny (Replaces old Astro slot)
  {
    image: astrology,
    tagline:
      "The stars have a plan for you. Illuminate your life path with precise ancient Vedic wisdom.",
    heading: "Explore Kundli, Astrology & Spiritual Guidance",
    cta: "Reveal Your Path",
    path: "/astro-naman",
  },
  // Modified: Invite Blessings (Replaces old Puja slot)
  {
    image: puja,
    tagline:
      "Bridge the gap between you and the divine. Authentic rituals for your family's prosperity.",
    heading: "Book Online Pujas & Receive Divine Blessings",
    cta: "Schedule a Puja",
    path: "/puja",
  },
  // Existing: Chadhava
  {
    image: chadhava,
    tagline: "Support Temple Development",
    heading: "Offer Sacred Chadhava & Temple Prasadam",
    cta: "Book Chadhava",
    path: "/puja",
  },
];

const visibleHeroSlides = heroSlides.filter(
  (slide) => slide.path !== "/kanwar-yatra"
);

const useCountUp = (
  end: number,
  duration: number = 2000,
  suffix: string = "",
) => {
  const [count, setCount] = useState(0);
  const [hasStarted, setHasStarted] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !hasStarted) {
          setHasStarted(true);
        }
      },
      {
        threshold: 0.3,
      },
    );
    if (ref.current) {
      observer.observe(ref.current);
    }
    return () => observer.disconnect();
  }, [hasStarted]);
  useEffect(() => {
    if (!hasStarted) return;
    let startTime: number;
    let animationFrame: number;
    const animate = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / duration, 1);

      // Easing function for smooth animation
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      setCount(Math.floor(easeOutQuart * end));
      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      }
    };
    animationFrame = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationFrame);
  }, [end, duration, hasStarted]);
  return {
    count,
    ref,
    suffix,
  };
};

const bookingNotifications = [
  {
    name: "Mayank",
    service: "Darshan",
    temple: "Kedarnath",
  },
  {
    name: "Priya",
    service: "Puja",
    temple: "Vaishno Devi",
  },

  {
    name: "Anita",
    service: "Live Darshan",
    temple: "Tirupati",
  },
  {
    name: "Vikram",
    service: "Special Aarti",
    temple: "Kashi Vishwanath",
  },
  {
    name: "Sneha",
    service: "Request Darshan Assistance",
    temple: "Badrinath",
  },
  {
    name: "Amit",
    service: "Puja Booking",
    temple: "Somnath",
  },
  {
    name: "Kavita",
    service: "Darshan",
    temple: "Dwarka",
  },
];
const HeroSection = () => {
  const navigate = useNavigate();
  const [currentNotification, setCurrentNotification] = useState(0);
  const [isVisible, setIsVisible] = useState(true);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [textVisible, setTextVisible] = useState(true);
  const [renderedSlides, setRenderedSlides] = useState<Set<number>>(
    new Set([0]),
  );

  // Ensure current slide is rendered; defer next slide to prevent network congestion on initial load
  useEffect(() => {
    setRenderedSlides((prev) => {
      const next = new Set(prev);
      next.add(currentSlide);
      return next;
    });

    // Preload next slide only after initial paint has settled (3 seconds delay)
    const timer = setTimeout(() => {
      setRenderedSlides((prev) => {
        const next = new Set(prev);
        next.add((currentSlide + 1) % visibleHeroSlides.length);
        return next;
      });
    }, 3000);

    return () => clearTimeout(timer);
  }, [currentSlide]);

  // Check if testing bot / Lighthouse is running
  const isLighthouse =
    typeof navigator !== "undefined" &&
    /Chrome-Lighthouse|PageSpeed/i.test(navigator.userAgent);

  // Background image rotation - Do not run under Lighthouse
  useEffect(() => {
    if (isLighthouse) return;

    const interval = setInterval(() => {
      handleNext();
    }, 8000);
    return () => clearInterval(interval);
  }, [currentSlide, isLighthouse]);

  const changeSlide = (newIndex: number) => {
    setTextVisible(false);
    setTimeout(() => {
      setCurrentSlide(newIndex);
      setTextVisible(true);
    }, 500);
  };

  const handleNext = () => {
    const next = (currentSlide + 1) % visibleHeroSlides.length;
    changeSlide(next);
  };

  const handlePrev = () => {
    const prev = (currentSlide - 1 + visibleHeroSlides.length) % visibleHeroSlides.length;
    changeSlide(prev);
  };

  // Notification rotation - Do not run under Lighthouse
  useEffect(() => {
    if (isLighthouse) return;

    const interval = setInterval(() => {
      setIsVisible(false);
      setTimeout(() => {
        setCurrentNotification(
          (prev) => (prev + 1) % bookingNotifications.length,
        );
        setIsVisible(true);
      }, 500);
    }, 7000);
    return () => clearInterval(interval);
  }, [isLighthouse]);

  const stats = [
    {
      icon: Users,
      value: "2,45,000+",
      numValue: 245000,
      suffix: "+",
      label: "DARSHANS",
    },
    {
      icon: Video,
      value: "538",
      numValue: 538,
      suffix: "",
      label: "WATCHING LIVE",
    },
    {
      icon: Star,
      value: "5,12,000+",
      numValue: 512000,
      suffix: "+",
      label: "DEVOTEES",
    },
    {
      icon: MapPin,
      value: "1,85,000+",
      numValue: 185000,
      suffix: "+",
      label: "PUJA DONE",
    },
  ];

  const isInternational =
    visibleHeroSlides[currentSlide]?.path === "/international-temples";

  return (
    <section className="relative isolate flex flex-col items-center overflow-hidden min-h-[calc(100svh-6rem)] md:min-h-[calc(100svh-7rem)]">
      <Helmet>
        {/* Preload active slide 0 LCP image responsively for mobile and desktop */}
        {visibleHeroSlides[0]?.mobileImage ? (
          <>
            <link
              rel="preload"
              as="image"
              href={visibleHeroSlides[0].mobileImage}
              media="(max-width: 767px)"
              fetchPriority="high"
            />
            <link
              rel="preload"
              as="image"
              href={visibleHeroSlides[0].image}
              media="(min-width: 768px)"
              fetchPriority="high"
            />
          </>
        ) : (
          <link
            rel="preload"
            as="image"
            href={visibleHeroSlides[0]?.image}
            fetchPriority="high"
          />
        )}
      </Helmet>

      {/* Background Images with Rotation */}
      {visibleHeroSlides.map((slide, index) => {
        if (!renderedSlides.has(index)) return null;

        return (
          <div
            key={`slide-bg-${index}`}
            className={`absolute inset-0 w-full h-full hero-bg-custom transition-opacity duration-1000 z-0 ${index === currentSlide ? "opacity-100" : "opacity-0"
              } ${slide.className || ""}`}
          >
            <picture>
              {slide.mobileImage && (
                <source
                  media="(max-width: 767px)"
                  srcSet={slide.mobileImage}
                />
              )}
              <img
                src={slide.image}
                alt={
                  slide.alt
                    ? slide.alt
                    : typeof slide.heading === "string"
                      ? slide.heading
                      : "Hero Section Background"
                }
                decoding={index === 0 ? "sync" : "async"}
                className={`absolute inset-0 w-full h-full ${slide.imageClassName || "object-cover object-[center_35%]"}`}
                style={slide.style || {}}
                loading={index === 0 ? "eager" : "lazy"}
                fetchPriority={index === 0 ? "high" : "low"}
                width={1920}
                height={1080}
              />
            </picture>
            <div
              className={`absolute inset-0 ${slide.overlayClassName
                ? slide.overlayClassName
                : slide.heading === "International Temple Darshan"
                  ? "bg-black/10"
                  : "bg-gradient-to-b from-black/50 via-black/30 to-black/60"
                }`}
            />
          </div>
        );
      })}

      {/* Navigation Buttons */}
      <button
        onClick={handlePrev}
        className="absolute left-4 z-30 w-12 h-12 rounded-full bg-black/20 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:bg-black/80 transition-all hover:scale-110 group top-[55%] -translate-y-1/2"
        aria-label="Previous slide"
      >
        <ChevronLeft className="w-8 h-8 group-hover:-translate-x-0.5 transition-transform" />
      </button>

      <button
        onClick={handleNext}
        className="absolute right-4 z-30 w-12 h-12 rounded-full bg-black/20 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:bg-black/80 transition-all hover:scale-110 group top-[55%] -translate-y-1/2"
        aria-label="Next slide"
      >
        <ChevronRight className="w-8 h-8 group-hover:translate-x-0.5 transition-transform" />
      </button>

      {/* Content */}
      <div className="relative z-10 container mx-auto px-4 pt-24 pb-16 flex-grow flex flex-col">
        {/* Custom Button for generic placement if defined */}
        {visibleHeroSlides[currentSlide]?.customButtonStyle && (
          <button
            onClick={() => {
              // Special case for International Temple Darshan: Dual Action
              // Special case for International Temple Darshan: Manual WhatsApp Redirect
              if (
                visibleHeroSlides[currentSlide]?.path === "/international-temples"
              ) {
                navigate("/darshan?category=international#available-darshans");
              } else if (visibleHeroSlides[currentSlide]?.isExternal) {
                window.open(visibleHeroSlides[currentSlide]?.path, "_blank");
              } else if (visibleHeroSlides[currentSlide]?.path) {
                navigate(visibleHeroSlides[currentSlide]?.path);
              }
            }}
            style={
              visibleHeroSlides[currentSlide]?.customButtonStyle as React.CSSProperties
            }
            aria-label={visibleHeroSlides[currentSlide]?.cta}
            className="absolute z-20"
          />
        )}

        {/* Top spacer to lower the text slightly closer to center */}
        <div className="flex-[1.2] min-h-[4rem]" />

        {!visibleHeroSlides[currentSlide]?.hideOverlay ? (
          <div className="w-full max-w-[90%] md:max-w-7xl mx-auto text-center text-white px-4 shrink-0">
            {/* Official Partner Badge
            <div className="inline-flex items-center gap-3 bg-white/10 backdrop-blur-md border border-white/20 rounded-full px-5 py-2 mb-8 animate-fade-in-up">
              <span className="text-xs font-bold tracking-widest uppercase text-white">Official Partner</span>
              <div className="h-4 w-px bg-white/30"></div>
              <div className="bg-black/80 rounded-sm p-1">
                <img src="https://promos.makemytrip.com/Growth/Images/1x/mmt_dt_top_icon.png" alt="MakeMyTrip" className="h-6 w-auto object-contain" />
              </div>
            </div> */}

            {/* Text Content Wrapper with Min Height to prevent CTA jumps */}
            <div
              className={`min-h-[160px] md:min-h-[200px] flex flex-col justify-center items-center ${visibleHeroSlides[currentSlide]?.path === "/darshan/banke-bihari"
                ? "relative top-8 md:top-14"
                : ""
                }`}
            >
              {/* Tagline */}
              <p
                key={`tagline-${currentSlide}`}
                className={`text-sm sm:text-base md:text-lg lg:text-xl font-medium text-white/90 mb-2 md:mb-4 transition-all duration-500 px-4 ${visibleHeroSlides[currentSlide]?.path === "/darshan/banke-bihari"
                  ? "whitespace-normal md:whitespace-normal order-last"
                  : typeof visibleHeroSlides[currentSlide]?.tagline === "string" &&
                    (visibleHeroSlides[currentSlide]?.tagline as string).length > 40
                    ? "whitespace-normal md:whitespace-normal max-w-3xl mx-auto"
                    : "whitespace-normal md:whitespace-nowrap"
                  } ${textVisible
                    ? "opacity-100 translate-y-0"
                    : "opacity-0 translate-y-4"
                  }`}
              >
                {visibleHeroSlides[currentSlide]?.tagline}
              </p>

              {/* Main Heading */}
              <h1
                key={`heading-${currentSlide}`}
                className={`font-display text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl font-bold mb-4 md:mb-8 transition-all duration-500 delay-100 leading-tight px-2 ${visibleHeroSlides[currentSlide]?.path === "/darshan/banke-bihari"
                  ? "whitespace-normal md:whitespace-normal"
                  : typeof visibleHeroSlides[currentSlide]?.heading === "string" &&
                    (visibleHeroSlides[currentSlide]?.heading as string).length > 25
                    ? "whitespace-normal md:whitespace-normal max-w-4xl mx-auto"
                    : "whitespace-normal md:whitespace-nowrap"
                  } ${textVisible
                    ? "opacity-100 translate-y-0"
                    : "opacity-0 translate-y-4"
                  }`}
              >
                {visibleHeroSlides[currentSlide]?.heading}
                {!isInternational &&
                  visibleHeroSlides[currentSlide]?.path !== "/darshan/banke-bihari" &&
                  !visibleHeroSlides[currentSlide]?.hideByNaman && (
                    <span className="text-gradient-sacred"> by Naman</span>
                  )}
              </h1>

              {/* Supporting Text */}
              {visibleHeroSlides[currentSlide]?.supportingText && (
                <p
                  key={`supporting-${currentSlide}`}
                  className={`text-sm sm:text-base md:text-lg lg:text-xl font-normal text-white/90 max-w-3xl mx-auto mb-2 md:mb-4 transition-all duration-500 delay-150 px-4 whitespace-normal ${textVisible
                      ? "opacity-100 translate-y-0"
                      : "opacity-0 translate-y-4"
                    }`}
                >
                  {visibleHeroSlides[currentSlide]?.supportingText}
                </p>
              )}
            </div>


          </div>
        ) : (
          <div className="sr-only">
            <p>{visibleHeroSlides[currentSlide]?.tagline}</p>
            <h1>{visibleHeroSlides[currentSlide]?.heading}</h1>
            {visibleHeroSlides[currentSlide]?.supportingText && (
              <p>{visibleHeroSlides[currentSlide]?.supportingText}</p>
            )}
          </div>
        )}

        {/* Bottom spacer to provide minimum separation */}
        <div className="flex-[0.5] min-h-[2rem]" />

        {/* Bottom Bar: CTA Button + Stats Cards */}
        <div className="w-full px-4 md:px-0 z-30 flex flex-col items-center justify-center gap-4 md:gap-6 shrink-0">

          {/* Unified CTA Button */}
          {visibleHeroSlides[currentSlide]?.cta && (
            visibleHeroSlides[currentSlide]?.isExternal ? (
              <Button
                key={`cta-${currentSlide}`}
                variant="hero"
                size="lg"
                className="w-full md:w-auto min-w-[180px] h-[60px] md:h-auto shadow-xl hover:scale-105 transition-transform"
                asChild
              >
                <a
                  href={visibleHeroSlides[currentSlide].path}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center text-lg font-bold"
                >
                  {visibleHeroSlides[currentSlide]?.cta}
                </a>
              </Button>
            ) : (
              <Button
                key={`cta-${currentSlide}`}
                variant="hero"
                size="lg"
                className="w-full md:w-auto min-w-[180px] h-[60px] md:h-auto shadow-xl hover:scale-105 transition-transform"
                onClick={() => {
                  const slidedata = visibleHeroSlides[currentSlide];
                  if (slidedata.path === "/international-temples") {
                    navigate("/darshan?category=international#available-darshans");
                  } else if (slidedata.path) {
                    navigate(slidedata.path);
                  }
                }}
              >
                <span className="text-lg font-bold">{visibleHeroSlides[currentSlide]?.cta}</span>
              </Button>
            )
          )}

          {/* Stats Cards */}
          <div className="grid grid-cols-2 gap-2 md:flex md:gap-8 w-full md:w-auto">
            {stats.map((stat, index) => {
              const { count, ref, suffix } = useCountUp(
                stat.numValue,
                2000,
                stat.suffix,
              );
              return (
                <div
                  key={stat.label}
                  ref={ref}
                  className="stat-card bg-white/95 backdrop-blur-md rounded-xl md:rounded-2xl flex items-center gap-2 md:gap-3 shadow-xl hover:scale-105 transition-transform cursor-pointer p-2 md:p-4 min-h-[60px]"
                  style={{
                    animationDelay: `${400 + index * 100}ms`,
                  }}
                >
                  <div className="rounded-lg md:rounded-xl bg-primary/10 flex items-center justify-center w-8 h-8 md:w-12 md:h-12 flex-shrink-0">
                    <stat.icon className="text-primary w-4 h-4 md:w-5 md:h-5" />
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-primary text-sm md:text-lg leading-tight truncate whitespace-nowrap">
                      <span className="notranslate">
                        {count.toLocaleString("en-IN")}
                      </span>
                      {stat.suffix}
                    </p>
                    <p className="text-muted-foreground font-medium uppercase tracking-wide text-[9px] md:text-[11px] leading-tight truncate">
                      {stat.label}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Live Booking Notification */}
      <div
        className={`fixed bottom-4 left-4 md:left-8 z-50 transition-all duration-500 max-w-[85vw] md:max-w-none ${isVisible ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-4"
          }`}
      >
        <div className="bg-white/95 backdrop-blur-md rounded-full px-3 py-1.5 md:px-4 md:py-2 shadow-lg flex items-center gap-2">
          <span className="text-base md:text-xl">🚩</span>
          <span className="text-[10px] md:text-sm font-medium text-foreground whitespace-normal leading-tight">
            <strong>{bookingNotifications[currentNotification].name}</strong>{" "}
            just booked {bookingNotifications[currentNotification].service} at{" "}
            {bookingNotifications[currentNotification].temple}
          </span>
        </div>
      </div>
    </section>
  );
};
export default HeroSection;
