import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * Small saffron pill shown above section and page headings
 * (e.g. "Sacred Accommodation", "Why Choose Naman" on the homepage).
 */
const SectionEyebrow = ({ children, className }: { children: ReactNode; className?: string }) => (
  <span
    className={cn(
      "inline-block bg-[#D77E1E]/10 text-[#D77E1E] text-xs font-extrabold px-3.5 py-1.5 rounded-full uppercase tracking-wider",
      className
    )}
  >
    {children}
  </span>
);

export default SectionEyebrow;
