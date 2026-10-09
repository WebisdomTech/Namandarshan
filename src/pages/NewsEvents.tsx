import { newsData } from "@/data/newsData";
import { Link } from "react-router-dom";
import Layout from "../components/layout/Layout";
import { Container } from "../components/ui/container";
import SEO from "@/components/SEO";
import PageHero from "@/components/common/PageHero";

const NewsEvents = () => {
    return (
        <Layout>
            <SEO title="News & Events | Naman Darshan" description="Latest news, announcements and devotional events from Naman Darshan." />
            <PageHero eyebrow="Updates & Events" className="mb-4">
                <h1 className="font-display text-4xl md:text-5xl font-bold text-[#30231d] mb-2">
                    Sacred <span className="text-gradient-sacred">News & Events</span>
                </h1>
                <p className="max-w-3xl mx-auto font-['Tangerine'] font-bold text-4xl md:text-6xl leading-tight text-[#e0763f]">
                    Stay connected with recent happenings, spiritual ceremonies and upcoming celebrations.
                </p>
            </PageHero>
            <Container className="py-8 md:py-14">

                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
                    {newsData.map((item, index) => (
                        <Link
                            to={`/news-events/${item.slug}`}
                            key={item.id}
                            className="group bg-white rounded-lg shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 overflow-hidden animate-fade-in-up"
                            style={{ animationDelay: `${index * 100}ms` }}
                        >
                            <div className="relative aspect-[4/3] overflow-hidden">
                                <img
                                    src={item.image}
                                    alt={item.title}
                                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                />
                            </div>
                            <div className="bg-stone-100 p-6 text-center space-y-3">
                                <h3 className="font-bold text-lg text-stone-800 line-clamp-2 leading-tight group-hover:text-orange-600 transition-colors">
                                    {item.title}
                                </h3>
                                <div className="w-10 h-0.5 bg-stone-300 mx-auto"></div>
                                <p className="text-xs text-stone-500 font-medium uppercase tracking-wider">
                                    {item.date}
                                </p>
                            </div>
                        </Link>
                    ))}
                </div>
            </Container>
        </Layout>
    );
};

export default NewsEvents;
