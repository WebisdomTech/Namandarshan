import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import kedarnathImg from "@/assets/blogs/kedarnath.webp";
import jagannathImg from "@/assets/blogs/jagannath.webp";
import readsBg from "@/assets/home-decor/reads-bg.webp";
import LotusMark from "@/components/common/LotusMark";

// Renders the title with its highlighted phrase in the accent colour.
const renderTitle = (title: string, highlight?: string) => {
    if (!highlight || !title.includes(highlight)) return title;
    const [before, ...rest] = title.split(highlight);
    return (
        <>
            {before}
            <span className="text-orange-500">{highlight}</span>
            {rest.join(highlight)}
        </>
    );
};

const SpiritualReads = () => {
    const blogs = [
        {
            id: "legend-of-kedarnath",
            title: "Discover how the Pandavas built this temple to seek Lord Shiva's forgiveness.",
            summary: "Burdened by the guilt of the Great War, the Pandavas searched for Lord Shiva to seek redemption for their sins. To evade them, Shiva disguised himself as a bull and tried to disappear into the earth, but the brothers' devotion held him back. In their quest for divine forgiveness, the Pandavas constructed this sacred temple at the very spot where the Lord manifested.",
            highlight: "Lord Shiva's",
            image: kedarnathImg,
            link: "/blogs/legend-of-kedarnath"
        },
        {
            id: "mysteries-of-jagannath-puri",
            title: "Flag flying opposite to wind and other divine miracles of Puri.",
            summary: "Step into the mystical world of the Jagannath Temple, where ancient divine will openly defies the laws of science. Witness the baffling phenomenon of the holy flag, Patita Pavana, always fluttering in the exact opposite direction of the wind. Here, the roar of the ocean falls silent the moment you cross the Lion's Gate, and no bird ever dares to fly above the main dome.",
            highlight: "divine miracles of Puri",
            image: jagannathImg,
            link: "/blogs/mysteries-of-jagannath-puri"
        }
    ];

    return (
        <section className="relative py-16 bg-white overflow-hidden">
            {/* Banana leaf / hanging diya artwork */}
            <img
                src={readsBg}
                alt=""
                aria-hidden="true"
                loading="lazy"
                decoding="async"
                className="pointer-events-none select-none absolute inset-0 w-full h-full object-cover"
            />
            <div className="container relative mx-auto px-4">
                <div className="text-center mb-12">
                    <h2 className="text-4xl md:text-5xl font-display font-bold text-[#30231d] md:mb-2">SPIRITUAL <span className="text-orange-500 font-handwriting italic">Reads</span></h2>
                    {/* Mobile Figma frame shows only the heading here */}
                    <p className="hidden md:block text-muted-foreground">Stories, legends and divine insights from India's sacred temples</p>
                </div>

                <div className="space-y-12 max-w-5xl mx-auto">
                    {blogs.map((blog, index) => (
                        <div key={blog.id} className={`flex flex-col ${index % 2 !== 0 ? 'md:flex-row-reverse' : 'md:flex-row'} gap-8 items-center group`}>
                            <div className="w-full md:w-1/2 overflow-hidden rounded-2xl shadow-lg relative">
                                <img
                                    src={blog.image}
                                    alt={blog.title}
                                    loading="lazy"
                                    decoding="async"
                                    className="w-full h-64 md:h-80 object-cover transition-transform duration-500 group-hover:scale-105"
                                />
                            </div>
                            <div className="w-full md:w-1/2 flex flex-col items-start gap-4">
                                <LotusMark lines="right" className="hidden md:flex" />
                                <h3 className="font-display text-2xl md:text-3xl font-bold text-[#30231d] leading-tight">
                                    {renderTitle(blog.title, blog.highlight)}
                                </h3>
                                <p className="text-muted-foreground leading-relaxed">
                                    {blog.summary}
                                </p>
                                <Link
                                    to={blog.link}
                                    className="inline-flex items-center text-orange-500 font-semibold hover:text-orange-600 transition-colors gap-1 group-hover:gap-2"
                                >
                                    Read More <ArrowRight className="w-4 h-4" />
                                </Link>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default SpiritualReads;
