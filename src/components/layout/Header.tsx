import { useState, useEffect, useRef } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Search, Menu, X, User, CreditCard, LogOut, ChevronDown, ShoppingCart } from "lucide-react";
import namanLogo from "@/assets/naman-header.webp";
import garland from "@/assets/home-decor/garland.webp";
import diyaPair from "@/assets/home-decor/diya-pair.webp";
import navMandala from "@/assets/home-decor/nav-mandala.webp";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { getLoginUrl } from "@/utils/authRouting";

import TopBar from "./TopBar";
import GlobalSearch from "@/components/common/GlobalSearch";

const Header = () => {
  const { isUserAuthenticated, isLoading, logoutUser, user } = useAuth();
  const { cartTotalCount, clearCart } = useCart();
  const location = useLocation();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAstroDropdownOpen, setIsAstroDropdownOpen] = useState(false);
  const [isAccommodationDropdownOpen, setIsAccommodationDropdownOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const setHeaderHeight = (height: number) => {
      if (height > 0) {
        document.documentElement.style.setProperty("--header-height", `${Math.round(height)}px`);
      }
    };

    // Initial read
    if (headerRef.current) {
      setHeaderHeight(headerRef.current.offsetHeight);
    }

    // Observe changes without forced reflow by reading blockSize from ResizeObserverEntry
    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined" && headerRef.current) {
      resizeObserver = new ResizeObserver((entries) => {
        const entry = entries[0];
        if (!entry) return;
        const height = entry.borderBoxSize?.[0]?.blockSize ?? entry.contentRect?.height;
        if (height) {
          setHeaderHeight(height);
        }
      });
      resizeObserver.observe(headerRef.current);
    } else {
      const handleResize = () => {
        if (headerRef.current) {
          setHeaderHeight(headerRef.current.offsetHeight);
        }
      };
      window.addEventListener("resize", handleResize);
      return () => window.removeEventListener("resize", handleResize);
    }

    return () => {
      if (resizeObserver) {
        resizeObserver.disconnect();
      }
    };
  }, []);

  const navLinks = [
    { name: "Temples", href: "/temples" },
    { name: "Darshan", href: "/darshan" },
    { name: "Occasions", href: "/occasions" },
    { name: "Puja", href: "/puja" },
    { name: "Yatra Packages", href: "/yatra" },
    { name: "Prasadam", href: "/prasadam" },
    { name: "Chadhava", href: "/chadhava" },
  ];

  const handleLogout = () => {
    logoutUser();
    clearCart();
    setIsMenuOpen(false);
    navigate("/", { replace: true });
  };

  return (
    <header ref={headerRef} className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-md shadow-sm safe-area-top">
      <TopBar />
      {/* Hanging marigold garlands framing the header (wide screens only, where they clear the logo) */}
      <img src={garland} alt="" aria-hidden="true" width={86} height={169} className="pointer-events-none select-none hidden min-[1480px]:block absolute z-10 -left-1.5 top-[18px] w-[86px] h-[169px]" />
      <img src={garland} alt="" aria-hidden="true" width={88} height={173} className="pointer-events-none select-none hidden min-[1480px]:block absolute z-10 -right-0.5 top-[17px] w-[88px] h-[173px]" />
      {/* Mobile Figma frame: smaller garlands straddling the top bar and logo row */}
      <img src={garland} alt="" aria-hidden="true" width={28} height={55} className="pointer-events-none select-none md:hidden absolute z-10 left-2 top-[82px] w-[28px] h-[55px]" />
      <img src={garland} alt="" aria-hidden="true" width={28} height={55} className="pointer-events-none select-none md:hidden absolute z-10 right-4 top-[82px] w-[28px] h-[55px]" />
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <Link to={user?.role === "pandit" || user?.role === "astrologer" ? "/pandit-dashboard" : "/"} className="relative flex flex-col items-center leading-none">
            {/* Mobile Figma frame: diya pair sitting just right of the logo */}
            <img src={diyaPair} alt="" aria-hidden="true" width={42} height={22} className="pointer-events-none select-none md:hidden absolute left-full top-5 w-[42px] h-[22px] rounded-[45px] object-cover object-bottom" />
            {/* Intrinsic size (240x173) lets the browser reserve the box before the
                image decodes. The height/w-auto classes still control rendered size. */}
            <img src={namanLogo} alt="Naman" width={240} height={173} className="h-10 md:h-14 w-auto object-contain" />
            <span className="text-[5.5px] md:text-[7.5px] font-bold text-primary uppercase tracking-[0.05em] mt-0.5 whitespace-nowrap opacity-80 scale-95 origin-center">
              Seva • Suvidha • Samarpan
            </span>
          </Link>

          {/* Search Bar - Desktop */}
          <div className="hidden lg:flex flex-1 justify-center px-8">
            <div className="w-full max-w-2xl">
              <GlobalSearch placeholder="Search city, package, and pooja..." />
            </div>
          </div>


          {/* Right Actions */}
          <div className="flex items-center gap-3">
            {/* Mobile Search Toggle */}
            <button
              onClick={() => setIsSearchOpen(!isSearchOpen)}
              className="lg:hidden p-2 text-stone-900 rounded-full hover:bg-secondary transition-colors"
            >
              <Search className="w-5 h-5" />
            </button>
            {/* Cart Icon */}
            <Link to="/cart" id="header-cart-icon" className="relative p-2 rounded-full hover:bg-secondary transition-colors mr-2">
              <ShoppingCart className="w-5 h-5 text-stone-700" />
              {cartTotalCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-orange-600 text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full">
                  {cartTotalCount}
                </span>
              )}
            </Link>

            {/* Auth Links */}
            <div className="hidden md:flex items-center gap-2">
              <Link
                to="/referral"
                className="bg-green-600 hover:bg-green-700 text-white font-extrabold py-2 px-6 rounded-full mr-4 transition-all shadow-md hover:shadow-lg animate-pulse"
              >
                {/* Join Naman Parivaar */} Spread Sanatan Dharma
              </Link>

              {isLoading ? (
                // Subtle placeholder while auth is loading
                <div className="w-24 h-9 bg-gray-100 animate-pulse rounded-full" />
              ) : isUserAuthenticated ? (
                <>
                  <Link to="/my-trips">
                    <Button variant="outline" size="sm" className="text-stone-900 rounded-full gap-2">
                      <User className="w-4 h-4" />
                      {user?.name || "My Account"}
                    </Button>
                  </Link>
                  <Button
                    onClick={handleLogout}
                    variant="ghost"
                    size="icon"
                    className="rounded-full text-stone-900 hover:bg-red-100 hover:text-red-600"
                    title="Logout"
                  >
                    <LogOut className="w-4 h-4" />
                  </Button>
                </>
              ) : (
                <Link to={getLoginUrl(location)}>
                  <Button variant="outline" size="sm" className="text-stone-900 rounded-full gap-2">
                    <User className="w-4 h-4" />
                    Login
                  </Button>
                </Link>
              )}
            </div>

            {/* Mobile Menu Toggle */}
            <button
              type="button"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-label={isMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={isMenuOpen}
              className="lg:hidden p-2 rounded-full hover:bg-secondary text-stone-900 transition-colors"
            >
              {isMenuOpen ? <X className="w-5 h-5" aria-hidden="true" /> : <Menu className="w-5 h-5" aria-hidden="true" />}
            </button>
          </div>
        </div>

        {/* Mobile Search */}
        {isSearchOpen && (
          <div className="lg:hidden pb-4">
            <GlobalSearch placeholder="Search city, package..." />
          </div>
        )}
      </div>

      {/* Secondary Navigation Bar */}
      <div className="hidden lg:block relative bg-primary text-primary-foreground">
        {/* Faint mandala accents, clipped to the bar so the Astro dropdown can still overflow */}
        <div aria-hidden="true" className="pointer-events-none select-none absolute inset-0 overflow-hidden">
          <img src={navMandala} alt="" width={98} height={95} className="absolute top-1/2 -translate-y-1/2 left-[calc(50%-590px)] w-[98px] h-[95px] object-cover object-bottom" />
          <img src={navMandala} alt="" width={98} height={95} className="absolute top-1/2 -translate-y-1/2 left-[calc(50%+514px)] w-[98px] h-[95px] object-cover object-bottom" />
        </div>
        {/* Diya pairs at either end of the bar */}
        <img src={diyaPair} alt="" aria-hidden="true" width={78} height={40} className="pointer-events-none select-none hidden xl:block absolute z-10 left-14 top-4 w-[78px] h-10 rounded-[45px] object-cover object-bottom" />
        <img src={diyaPair} alt="" aria-hidden="true" width={78} height={40} className="pointer-events-none select-none hidden xl:block absolute z-10 right-[52px] top-4 w-[78px] h-10 rounded-[45px] object-cover object-bottom -scale-x-100" />
        <div className="container relative mx-auto px-4">
          <div className="flex items-center justify-center gap-8 h-12">
            {navLinks.map((link) => {
              const isActive = location.pathname === link.href;
              return (
                <Link
                  key={link.name}
                  to={link.href}
                  className={`font-medium transition-colors ${isActive
                    ? "text-divine-blue font-semibold"
                    : "text-primary-foreground hover:text-divine-blue"
                    }`}
                >
                  {link.name}
                </Link>
              );
            })}


            {/* Astro Dropdown */}
            <div
              className="relative group"
              onMouseEnter={() => setIsAstroDropdownOpen(true)}
              onMouseLeave={() => setIsAstroDropdownOpen(false)}
            >
              <Link
                to="/astro-naman"
                className={`font-medium transition-colors flex items-center gap-1 ${(location.pathname === "/astro-naman" || location.pathname.startsWith("/astro-naman/"))
                  ? "text-divine-blue font-semibold"
                  : "text-primary-foreground hover:text-divine-blue"
                  }`}
              >
                Astro
                <ChevronDown className="w-4 h-4" />
              </Link>

              {/* Dropdown Menu */}
              <div
                className={`absolute z-50 top-full left-1/2 -translate-x-1/2 pt-2 w-48 transition-all origin-top flex flex-col ${isAstroDropdownOpen ? "opacity-100 scale-100 visible" : "opacity-0 scale-95 invisible"
                  }`}
              >
                <div className="bg-white rounded-xl shadow-xl border border-border py-2 px-1">
                  {/* <Link
                    to="/astro-naman?service=kundli"
                    className="block px-4 py-2.5 text-sm font-medium text-slate-700 hover:text-primary hover:bg-slate-50 rounded-lg transition-colors"
                    onClick={() => setIsAstroDropdownOpen(false)}
                  >
                    Kundli
                  </Link> */}
                  <Link
                    to="/ai-kundli"
                    className="block px-4 py-2.5 text-sm font-medium text-slate-700 hover:text-primary hover:bg-slate-50 rounded-lg transition-colors"
                    onClick={() => setIsAstroDropdownOpen(false)}
                  >
                    AI Kundli
                  </Link>
                  <Link
                    to="/vedic-consultants"
                    className="block px-4 py-2.5 text-sm font-medium text-slate-700 hover:text-primary hover:bg-slate-50 rounded-lg transition-colors"
                    onClick={() => setIsAstroDropdownOpen(false)}
                  >
                    Vedic Consultant
                  </Link>
                  <Link
                    to="/zodiac-signs"
                    className="block px-4 py-2.5 text-sm font-medium text-slate-700 hover:text-primary hover:bg-slate-50 rounded-lg transition-colors"
                    onClick={() => setIsAstroDropdownOpen(false)}
                  >
                    Zodiac Signs
                  </Link>
                </div>
              </div>
            </div>

            <Link
              to="/devotee-wall"
              className={`font-medium transition-colors ${location.pathname === "/devotee-wall"
                ? "text-divine-blue font-semibold"
                : "text-primary-foreground hover:text-divine-blue"
                }`}
            >
              Sanatan Wall
            </Link>

            {/* Occasions Link */}
            {/* <Link
              to="/occasions"
              className={`font-medium transition-colors ${location.pathname.startsWith("/occasions") || location.pathname.startsWith("/occasion/")
                ? "text-divine-blue font-semibold"
                : "text-primary-foreground hover:text-divine-blue"
                }`}
            >
              Occasions
            </Link> */}

            {/* App Link */}
            {/* <Link
              to="/namandarshan-app"
              className={`font-medium transition-colors ${location.pathname === "/namandarshan-app"
                ? "text-divine-blue font-semibold"
                : "text-primary-foreground hover:text-divine-blue"
                }`}
            >
              App
            </Link> */}
          </div>
        </div>
      </div>

      {/* Payment Gateway Banner */}
      <div className="hidden lg:block bg-primary/10 border-t border-primary/20">
        <div className="container mx-auto px-4 overflow-hidden">
          <div className="flex items-center h-8 text-primary animate-marquee-continuous w-max">
            {/* Set 1 */}
            <div className="flex items-center gap-2 pr-12">
              <CreditCard className="w-4 h-4" />

            </div>
            <div className="flex items-center gap-2 pr-12">
              <CreditCard className="w-4 h-4" />
              <span className="text-xs font-medium whitespace-nowrap">100% Darshan Guaranteed</span>
            </div>
            <div className="flex items-center gap-2 pr-12">
              <CreditCard className="w-4 h-4" />
              <span className="text-xs font-medium whitespace-nowrap">India’s Largest Community for Devotees</span>
            </div>

            {/* Set 2 */}
            <div className="flex items-center gap-2 pr-12">
              <CreditCard className="w-4 h-4" />

            </div>
            <div className="flex items-center gap-2 pr-12">
              <CreditCard className="w-4 h-4" />
              <span className="text-xs font-medium whitespace-nowrap">100% Darshan Guaranteed</span>
            </div>
            <div className="flex items-center gap-2 pr-12">
              <CreditCard className="w-4 h-4" />
              <span className="text-xs font-medium whitespace-nowrap">India’s Largest Community for Devotees</span>
            </div>

            {/* Set 3 */}
            <div className="flex items-center gap-2 pr-12">
              <CreditCard className="w-4 h-4" />

            </div>
            <div className="flex items-center gap-2 pr-12">
              <CreditCard className="w-4 h-4" />
              <span className="text-xs font-medium whitespace-nowrap">100% Darshan Guaranteed</span>
            </div>
            <div className="flex items-center gap-2 pr-12">
              <CreditCard className="w-4 h-4" />
              <span className="text-xs font-medium whitespace-nowrap">India’s Largest Community for Devotees</span>
            </div>

            {/* Set 4 */}
            <div className="flex items-center gap-2 pr-12">
              <CreditCard className="w-4 h-4" />

            </div>
            <div className="flex items-center gap-2 pr-12">
              <CreditCard className="w-4 h-4" />
              <span className="text-xs font-medium whitespace-nowrap">100% Darshan Guaranteed</span>
            </div>
            <div className="flex items-center gap-2 pr-12">
              <CreditCard className="w-4 h-4" />
              <span className="text-xs font-medium whitespace-nowrap">India’s Largest Community for Devotees</span>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isMenuOpen && (
        <div className="lg:hidden absolute top-full left-0 right-0 bg-white border-t border-border shadow-lg">
          <nav className="container mx-auto px-4 py-4">
            <div className="flex flex-col gap-2">
              {navLinks.map((link) => {
                const isActive = location.pathname === link.href;
                return (
                  <Link
                    key={link.name}
                    to={link.href}
                    className={`px-4 py-3 rounded-lg transition-colors font-medium ${isActive
                      ? "bg-secondary text-primary font-bold"
                      : "text-foreground hover:bg-secondary"
                      }`}
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {link.name}
                  </Link>
                );
              })}


              {/* Mobile Astro Links */}
              <div className="flex flex-col gap-1 border-t border-b border-border py-2 my-1">
                <Link
                  to="/astro-naman"
                  className="px-4 py-2 rounded-lg text-foreground font-semibold hover:bg-secondary transition-colors"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Astro Services
                </Link>
                <div className="pl-8 flex flex-col gap-1">
                  {/* <Link
                    to="/astro-naman?service=kundli"
                    className="px-4 py-2 rounded-lg text-slate-600 hover:bg-secondary transition-colors text-sm font-medium"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Kundli
                  </Link> */}
                  <Link
                    to="/ai-kundli"
                    className="px-4 py-2 rounded-lg text-slate-600 hover:bg-secondary transition-colors text-sm font-medium"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    AI Kundli
                  </Link>
                  <Link
                    to="/vedic-consultants"
                    className="px-4 py-2 rounded-lg text-slate-600 hover:bg-secondary transition-colors text-sm font-medium"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Vedic Consultant
                  </Link>
                  <Link
                    to="/zodiac-signs"
                    className="px-4 py-2 rounded-lg text-slate-600 hover:bg-secondary transition-colors text-sm font-medium"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    Zodiac Signs
                  </Link>
                </div>
              </div>

              {/* Mobile Devotee Wall Link */}
              <Link
                to="/devotee-wall"
                className={`text-lg font-medium py-2 px-4 ${location.pathname === "/devotee-wall"
                  ? "text-divine-blue bg-secondary"
                  : "text-slate-800 hover:bg-secondary"
                  }`}
                onClick={() => setIsMenuOpen(false)}
              >
                Sanatan Wall
              </Link>
              {/* Mobile Occasions Link */}
              {/* <Link
                to="/occasions"
                className={`text-lg font-medium py-2 px-4 ${location.pathname.startsWith("/occasions") || location.pathname.startsWith("/occasion/")
                  ? "text-divine-blue bg-secondary"
                  : "text-slate-800 hover:bg-secondary"
                  }`}
                onClick={() => setIsMenuOpen(false)}
              >
                Occasions
              </Link> */}
              {/* <Link
                to="/namandarshan-app"
                className={`text-lg font-medium py-2 px-4 ${location.pathname === "/namandarshan-app"
                  ? "text-divine-blue bg-secondary"
                  : "text-slate-800 hover:bg-secondary"
                  }`}
                onClick={() => setIsMenuOpen(false)}
              >
                App
              </Link> */}

              <hr className="my-2 border-border" />
              {isUserAuthenticated ? (
                <>
                  <Link
                    to="/my-trips"
                    className="px-4 py-3 rounded-lg text-foreground hover:bg-secondary transition-colors font-medium"
                    onClick={() => setIsMenuOpen(false)}
                  >
                    {user?.name || "My Account"}
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="px-4 py-3 rounded-lg text-red-600 hover:bg-red-50 transition-colors font-medium text-left flex items-center gap-2"
                  >
                    <LogOut className="w-4 h-4" />
                    Logout
                  </button>
                </>
              ) : (
                <Link
                  to={getLoginUrl(location)}
                  className="px-4 py-3 rounded-lg border border-border text-center font-medium hover:bg-secondary transition-colors"
                  onClick={() => setIsMenuOpen(false)}
                >
                  Login
                </Link>
              )}
            </div>
          </nav>
        </div>
      )}
    </header>
  );
};

export default Header;
