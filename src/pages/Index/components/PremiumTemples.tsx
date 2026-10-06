import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import skyLanterns from "@/assets/home-decor/sky-lanterns.webp";
import mandala from "@/assets/home-decor/mandala.webp";
import clayDiya from "@/assets/home-decor/clay-diya.webp";
import DarshanCard from "../../Darshan/components/DarshanCard";
import { useState, useEffect } from "react";
import { getApiUrl } from "@/utils/api";

const PremiumTemples = () => {
  const [temples, setTemples] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch(getApiUrl('/api/darshan?limit=3&fields=id,name,location,image,slug'))
      .then(res => res.json())
      .then(data => {
        if (Array.isArray(data)) {
          setTemples(data.slice(0, 3));
        }
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to fetch premium temples:", err);
        setLoading(false);
      });
  }, []);

  return (
    <section className="relative py-16 md:py-24 bg-[rgba(250,244,235,0.3)]">
      {/* Decorative layer: lanterns spill above the section, mandala is clipped at the page edge */}
      <div aria-hidden="true" className="pointer-events-none select-none absolute inset-x-0 -top-[68px] bottom-0 overflow-hidden">
        <img src={skyLanterns} alt="" loading="lazy" decoding="async" width={294} height={196} className="absolute left-[5px] top-[68px] w-[96px] md:-left-[34px] md:top-0 md:w-[294px] h-auto opacity-80" />
        <img src={mandala} alt="" loading="lazy" decoding="async" width={472} height={472} className="absolute top-[103px] -right-[144px] w-[258px] h-[258px] md:top-[44px] md:-right-[236px] md:w-[472px] md:h-[472px] opacity-25" />
        {/* Mobile Figma frame adds a second lantern cluster at the bottom-right */}
        <img src={skyLanterns} alt="" loading="lazy" decoding="async" width={166} height={111} className="md:hidden absolute -bottom-[11px] -right-[27px] w-[166px] h-auto opacity-80" />
      </div>
      <div className="container relative mx-auto px-4">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-4">
          <div>
            <p className="text-primary font-semibold mb-2">PREMIUM EXPERIENCE</p>
            <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-foreground">
              Our Premium Darshan
            </h2>
          </div>
          <Link to="/darshan">
            <Button variant="outline" className="gap-2 bg-[#fcfaf7] border-[#eae0d7] rounded-xl text-[#30231d] pr-3">
              View All Temples
              <img src={clayDiya} alt="" aria-hidden="true" width={26} height={26} className="w-[26px] h-[26px] object-contain -scale-x-100" />
            </Button>
          </Link>
        </div>

        {/* Temple Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {loading ? (
            <div className="col-span-full text-center py-12 text-muted-foreground">Loading premium experiences...</div>
          ) : (
            temples.map((temple: any) => (
              <div key={temple.id} className="h-full">
                <DarshanCard
                  id={temple.id}
                  name={temple.name}
                  location={temple.location}
                  image={temple.image}
                  slug={temple.slug || temple.id}
                />
              </div>
            ))
          )}
        </div>
      </div>
    </section>
  );
};

export default PremiumTemples;
