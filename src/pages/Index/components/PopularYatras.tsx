import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import YatraPackageCard from "../../Yatra/components/YatraPackageCard";
import kedarnathImg from "@/assets/kedarnath.webp";
import vrindavanImg from "@/assets/vrindavan.webp";
import ayodhyaImg from "@/assets/ayodhya.webp";
import badrinathImg from "@/assets/badrinath.webp";
import packagesBg from "@/assets/home-decor/packages-bg.webp";

const PopularYatras = () => {
  const yatras = [
    {
      id: "kedarnath",
      title: "Kedarnath Yatra",
      description: "A holy journey to the abode of Lord Shiva in the Himalayas.",
      image: "/images/kedarnath-yatra-banner.webp",
      link: "/kedarnath-yatra",
      duration: "5 Days / 4 Nights",
      location: "Uttarakhand"
    },
    {
      id: "vrindavan",
      title: "Vrindavan Yatra",
      description: "Experience the divine love of Radha and Krishna in Vrindavan.",
      image: "/assets/vrindavan_4k.webp",
      link: "/vrindavan-yatra",
      duration: "3 Days / 2 Nights",
      location: "Uttar Pradesh"
    },
    {
      id: "ayodhya",
      title: "Ayodhya Yatra",
      description: "The birthplace of Lord Ram and spiritual capital of devotion.",
      image: "/images/ayodhya-yatra-banner.webp",
      link: "/ayodhya-yatra",
      duration: "3 Days / 2 Nights",
      location: "Ayodhya, UP"
    },
    {
      id: "chardham",
      title: "Char Dham Yatra",
      description: "One of the most sacred Hindu pilgrimages covering four divine abodes.",
      image: "/images/chardham-yatra-banner.webp",
      link: "/char-dham-yatra",
      duration: "11 Days / 10 Nights",
      location: "Uttarakhand"
    },
  ];

  return (
    <section className="relative overflow-hidden py-16 md:py-24 bg-background">
      {/* Hanging diyas / marigold artwork */}
      <img
        src={packagesBg}
        alt=""
        aria-hidden="true"
        loading="lazy"
        decoding="async"
        className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover opacity-70"
      />
      <div className="container relative mx-auto px-4">
        {/* Section Header */}
        <div className="text-center mb-12">
          <h2 className="font-display text-3xl md:text-4xl lg:text-5xl font-bold text-foreground mb-4">
            Most Popular Packages
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Discover India's most sacred pilgrimage destinations and embark on a spiritual journey
          </p>
        </div>

        {/* Yatra Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {yatras.map((yatra, index) => (
            <div key={yatra.id} style={{ animationDelay: `${index * 100}ms` }} className="p-2 h-full">
              <YatraPackageCard
                title={yatra.title}
                image={yatra.image}
                description={yatra.description}
                duration={yatra.duration}
                location={yatra.location}
                slug={yatra.link}
              />
            </div>
          ))}
        </div>

        {/* View All Button */}
        <div className="text-center mt-12">
          <Link to="/yatra">
            <Button variant="outline" size="lg" className="gap-2 bg-[#fcfaf7] border-[#eae0d7] rounded-xl text-[#30231d]">
              View All Yatras
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>
      </div>
    </section>
  );
};

export default PopularYatras;
