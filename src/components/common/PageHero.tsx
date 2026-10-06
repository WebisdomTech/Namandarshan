import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import SectionEyebrow from "./SectionEyebrow";
import pageHeroBg from "@/assets/home-decor/page-hero-bg.webp";

interface PageHeroProps {
  /** Optional saffron pill above the heading. */
  eyebrow?: ReactNode;
  /** The page's own heading markup (keep the page's existing <h1> here). */
  children: ReactNode;
  className?: string;
  contentClassName?: string;
}

/**
 * Full-width page header band used by listing pages. It reuses the Figma
 * sunrise-ghat banner so inner pages share the homepage's visual language.
 * Purely presentational: callers keep their own heading text and markup.
 */
const PageHero = ({ eyebrow, children, className, contentClassName }: PageHeroProps) => (
  <section className={cn("relative overflow-hidden bg-[#fdf3e7] border-b border-[#eae0d7]", className)}>
    <img
      src={pageHeroBg}
      alt=""
      aria-hidden="true"
      decoding="async"
      className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover object-center"
    />
    {/* Soft central wash keeps heading text readable while the ghat art stays visible at the edges */}
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_75%_at_center,rgba(255,255,255,0.88)_0%,rgba(255,255,255,0.6)_55%,rgba(255,255,255,0.05)_100%)]"
    />
    <div className={cn("container relative mx-auto px-4 py-10 md:py-14 text-center", contentClassName)}>
      {eyebrow && <SectionEyebrow className="mb-4">{eyebrow}</SectionEyebrow>}
      {children}
    </div>
  </section>
);

export default PageHero;
