import { Link, useNavigate } from "react-router-dom";
import {
  Phone,
  Mail,
  MapPin,
  Facebook,
  Instagram,
  Youtube,
  Linkedin
} from "lucide-react";
import namanLogo from "@/assets/naman.webp";
import footerBg from "@/assets/home-decor/footer-bg.webp";
import skyLanterns from "@/assets/home-decor/sky-lanterns.webp";
import garland from "@/assets/home-decor/garland.webp";
import diyaPair from "@/assets/home-decor/diya-pair.webp";
import { openWhatsApp } from "@/services/native";

const Footer = () => {
  const navigate = useNavigate();
  const quickLinks = [
    { name: "Kedarnath Yatra", href: "/kedarnath-yatra" },
    { name: "Vrindavan Yatra", href: "/vrindavan-yatra" },
    { name: "Ayodhya Ram Mandir", href: "/ayodhya-yatra" },

    { name: "Live Darshan", href: "/live-darshan" },
  ];

  const services = [
    { name: "Temple Darshan", href: "/temples" },
    { name: "Puja Services", href: "/puja" },
    { name: "Chadhava Seva", href: "/chadhava" },
    { name: "Prasadam Seva", href: "/prasadam" },
    { name: "Astro Services", href: "/astro-naman" },
    { name: "International Temple", href: "international_temple_action" },
  ];

  const support = [
    { name: "About Us", href: "/about-us" },
    { name: "News & Events", href: "/news-events" },
    { name: "Blogs", href: "/blogs" },
    { name: "Gallery", href: "/gallery" },
    { name: "Media", href: "/media/aarti" },
    { name: "Volunteer", href: "/volunteer" },
    { name: "Privacy Policy", href: "/privacy-policy" },
    { name: "Terms & Conditions", href: "/terms-conditions" },
    { name: "Disclaimer", href: "/disclaimer" },
  ];

  return (
    <footer className="relative overflow-hidden bg-[#30231d] text-white">
      {/* Decorative artwork (purely presentational) */}
      <div aria-hidden="true" className="pointer-events-none select-none absolute inset-0">
        <img src={footerBg} alt="" loading="lazy" decoding="async" className="absolute inset-0 w-full h-full object-cover opacity-[0.17]" />
        <img src={garland} alt="" loading="lazy" decoding="async" width={88} height={173} className="hidden lg:block absolute top-2 right-4 w-[88px] h-[173px]" />
        <img src={skyLanterns} alt="" loading="lazy" decoding="async" width={294} height={196} className="hidden lg:block absolute bottom-11 right-0 w-[294px] h-auto opacity-80" />
        <img src={diyaPair} alt="" loading="lazy" decoding="async" width={78} height={40} className="hidden lg:block absolute bottom-[88px] left-[69px] w-[78px] h-10 object-cover object-bottom" />
      </div>
      {/* Main Footer */}
      <div className="container relative mx-auto px-4 py-12 md:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          {/* Brand Column */}
          <div className="space-y-6">
            <Link to="/" className="flex flex-col items-start leading-none">
              <img src={namanLogo} alt="Naman" width={600} height={433} loading="lazy" className="h-20 w-auto object-contain" />
              <span className="text-[7px] font-bold text-primary uppercase tracking-[0.05em] mt-1 whitespace-nowrap opacity-80">
                Seva • Suvidha • Samarpan
              </span>
            </Link>
            <p className="text-white/70 leading-relaxed">
              Experience divine ease with Guided Darshan Assistance from Namandarshan. A knowledgeable Pandit Ji will accompany you, guide you through the temple, and share insights about the temple's history and significance, prioritizing tranquility and reverence.
            </p>
            <div className="flex gap-4">
              <a href="https://www.facebook.com/people/Naman-Darshan/61562897897801/" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-primary transition-colors">
                <Facebook className="w-5 h-5" />
              </a>
              <a href="https://www.instagram.com/namandarshanofficial/" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-primary transition-colors">
                <Instagram className="w-5 h-5" />
              </a>
              <a href="https://www.youtube.com/@Naman.Darshan" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-primary transition-colors">
                <Youtube className="w-5 h-5" />
              </a>
              <a href="https://www.linkedin.com/company/naman-darshan/" target="_blank" rel="noopener noreferrer" className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-primary transition-colors">
                <Linkedin className="w-5 h-5" />
              </a>
            </div>
          </div>
          {/* Contact Info / Company Links */}
          <div className="lg:pl-12">
            <h3 className="font-display text-xl font-semibold mb-6">Quick Links</h3>
            <ul className="space-y-3">
              {support.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.href}
                    className="text-white/70 hover:text-primary transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Links */}
          <div className="lg:pl-12">
            <h3 className="font-display text-xl font-semibold mb-6">Popular Yatras</h3>
            <ul className="space-y-3">
              {quickLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    to={link.href}
                    className="text-white/70 hover:text-primary transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>

            {/* Our App */}
            <div className="mt-8">
              <h3 className="font-display text-xl font-semibold mb-4">Our App</h3>
              <ul className="space-y-3">
                <li>
                  <Link
                    to="/namandarshan-app"
                    className="text-white/70 hover:text-primary transition-colors"
                  >
                    App
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          {/* Services */}
          <div className="lg:pl-12">
            <h3 className="font-display text-xl font-semibold mb-6">Our Services</h3>
            <ul className="space-y-3">
              {services.map((link) => (
                <li key={link.name}>
                  {link.name === "International Temple" ? (
                    <button
                      onClick={() => {
                        navigate('/darshan?category=international#available-darshans');
                      }}
                      className="text-white/70 hover:text-primary transition-colors text-left"
                    >
                      {link.name}
                    </button>
                  ) : link.href.startsWith("http") ? (
                    <a
                      href={link.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-white/70 hover:text-primary transition-colors"
                    >
                      {link.name}
                    </a>
                  ) : (
                    <Link
                      to={link.href}
                      className="text-white/70 hover:text-primary transition-colors"
                    >
                      {link.name}
                    </Link>
                  )}
                </li>
              ))}
            </ul>

            
          </div>


        </div>
      </div>

      {/* Bottom Bar */}
      <div className="relative border-t border-white/10">
        <div className="container mx-auto px-4 py-6">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-white/50 text-sm text-center">
              Copyright 2026 by NAMANDARSHAN (Namandarshan is an alliance of Traininglobe Consultancy Private Limited)
            </p>
            <p className="text-white/50 text-xs text-center max-w-xl">
              Guided Darshan Assistance is designed to provide dedicated guide and accompaniment services from local Pandit Jis for temple visits.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
