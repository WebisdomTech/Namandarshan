import { cn } from "@/lib/utils";
import lotusMark from "@/assets/home-decor/lotus-mark.webp";

/**
 * Decorative saffron lotus ornament used above headings (Figma "Spiritual Reads"
 * and CTA sections). `lines` adds the thin rule(s) that flank the lotus.
 */
const LotusMark = ({ lines = "none", className }: { lines?: "none" | "right" | "both"; className?: string }) => (
  <span aria-hidden="true" className={cn("flex items-center gap-2 text-primary", className)}>
    {lines === "both" && <span className="h-px w-10 bg-current opacity-60" />}
    <span
      className="inline-block w-10 h-[30px] bg-current"
      style={{
        WebkitMaskImage: `url(${lotusMark})`,
        maskImage: `url(${lotusMark})`,
        WebkitMaskSize: "contain",
        maskSize: "contain",
        WebkitMaskRepeat: "no-repeat",
        maskRepeat: "no-repeat",
        WebkitMaskPosition: "center",
        maskPosition: "center",
      }}
    />
    {lines !== "none" && <span className="h-px w-10 bg-current opacity-60" />}
  </span>
);

export default LotusMark;
