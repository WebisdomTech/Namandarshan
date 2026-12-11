
import React, { useEffect, useState } from "react";
import Layout from "../components/layout/Layout";
import { Container } from "../components/ui/container";
import { ShareGuide } from "@/components/common/ShareGuide";
import PageHero from "@/components/common/PageHero";
import SEO from "@/components/SEO";

const GALLERY_IMAGES = [
    {
        type: "image",
        url: "https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/WhatsApp+Image+2026-09-05+at+18.42.15.jpeg",
        alt: "Pilgrims and devotees taking part in evening rituals along the banks of Shipra River",
        caption: "Devotees participating in the serene evening rituals at Shipra River",
    },
    // {
    //     type: "image",
    //     url: "https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/WhatsApp+Image+2026-09-05+at+18.42.14.jpeg",
    //     alt: "Devotees gathered along the riverbank steps at Ram Ghat during Shipra Aarti",
    //     caption: "Devotees gathering for the evening Shipra Aarti at Ram Ghat",
    // },
    // {
    //     type: "image",
    //     url: "https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/WhatsApp+Image+2026-09-05+at+18.42.15+(2).jpeg",
    //     alt: "Priests holding elevated multi-tiered brass lamps during Shipra Aarti",
    //     caption: "Priests offering illuminated worship with brass deepaks",
    // },
    {
        type: "image",
        url: "https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/WhatsApp+Image+2026-09-05+at+18.42.15+(1).jpeg",
        alt: "Close-up of a glowing multi-tiered sacred ritual lamp during Shipra Aarti",
        caption: "The radiant flames of the ceremonial Shipra Aarti lamp",
    },
    // {
    //     type: "image",
    //     url: "https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/WhatsApp+Image+2026-09-05+at+18.42.14.jpeg",
    //     alt: "Illuminated evening view of Ram Ghat steps along the Shipra River during Aarti",
    //     caption: "Evening devotion and spiritual gathering along the Shipra River",
    // },
    {
        type: "image",
        url: "https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/neelkanth-3_gg9djt.jpg",
        alt: "Neelkanth Mahadev",
    },
    {
        type: "image",
        url: "https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/o_yux8jp.jpg",
        alt: "Temple Darshan",
    },
    {
        type: "image",
        url: "https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/n_c16tqe.jpg",
        alt: "Pilgrimage Site",
    },
    {
        type: "image",
        url: "https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/m_l3axkh.jpg",
        alt: "Devotees",
    },
    {
        type: "image",
        url: "https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/l_syn8d5.jpg",
        alt: "Holy Shrine",
    },
    {
        type: "image",
        url: "https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/j_o3tyts.jpg",
        alt: "Ganga Aarti",
    },
    {
        type: "image",
        url: "https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/k_o5a6cu.jpg",
        alt: "Mountain Temple",
    },
    {
        type: "image",
        url: "https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/ste_atxo2b.jpg",
        alt: "Spiritual Journey",
    },
    {
        type: "image",
        url: "https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/lmn_rjlith.jpg",
        alt: "Sacred Rituals",
    },
    {
        type: "image",
        url: "https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/bd_xphbyb.jpg",
        alt: "Temple Architecture",
    },
    {
        type: "image",
        url: "https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/mn_tyawm2.jpg",
        alt: "Divine Blessings",
    },
    {
        type: "image",
        url: "https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/nl_zytrga.jpg",
        alt: "Yatra Experience",
    },
    {
        type: "image",
        url: "https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/WhatsApp+Image+2026-12-07+at+12.59.48+PM.webp",
        alt: "Devotees and priest performing Shivling Abhishek inside the temple sanctum",
        caption: "Devotees offering sacred milk and water during Shivling Abhishek",
    },
    {
        type: "image",
        url: "https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/WhatsApp+Image+2026-12-07+at+12.59.49+PM.webp",
        alt: "Priest guiding devotees during sacred Shivling Rudrabhishek",
        caption: "Sacred Rudrabhishek ritual performed inside the temple sanctum",
    },
    {
        type: "image",
        url: "https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/WhatsApp+Image+2026-12-07+at+12.59.57+PM.webp",
        alt: "Devotee holding sacred kalash before the flower-adorned Shivling",
        caption: "Devotee offering sacred jalabhishek at the Shivling",
    },
    {
        type: "image",
        url: "https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/WhatsApp+Image+2026-12-07+at+12.59.58+PM.webp",
        alt: "Devotee pouring milk over the Shivling during Abhishek ritual",
        caption: "Performing sacred milk Abhishek on the Shivling",
    },
    {
        type: "image",
        url: "https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/WhatsApp+Image+2026-12-07+at+12.59.58+PM+(1).webp",
        alt: "Shivling adorned with marigold garlands, bilva leaves, and sacred offerings",
        caption: "Flower and bilva-leaf adorned Shivling after Abhishek",
    },
    {
        type: "image",
        url: "https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/WhatsApp+Image+2026-12-07+at+1.09.43+PM.webp",
        alt: "Sacred temple prasadam sealed in protective pouch",
        caption: "Hygienically packed sacred temple prasadam",
    },
    {
        type: "image",
        url: "https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/WhatsApp+Image+2026-12-07+at+1.09.45+PM.webp",
        alt: "Temple prasadam packed in protective box for delivery",
        caption: "Sacred temple prasadam boxed for devotee delivery",
    },
    {
        type: "image",
        url: "https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/WhatsApp+Image+2026-12-07+at+1.09.46+PM.webp",
        alt: "Stacked traditional sweet temple prasadam in sealed container",
        caption: "Traditional sacred sweet prasadam sealed for devotees",
    },
    {
        type: "image",
        url: "https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/WhatsApp+Image+2026-12-07+at+1.09.47+PM.webp",
        alt: "Box of traditional temple laddoo prasadam",
        caption: "Sacred temple sweet prasadam prepared for dispatch",
    },
    {
        type: "image",
        url: "https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/WhatsApp+Image+2026-12-07+at+1.09.49+PM.webp",
        alt: "Carton containing individually sealed temple prasadam packs",
        caption: "Individually sealed temple prasadam packs ready for dispatch",
    },

    // Video
    //     {
    //         type: "video",
    //         url: "https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/WhatsApp+Video+2026-09-05+at+18.42.16.mp4",
    //         alt: "Devotees participating in the evening Shipra Aarti",
    //         caption: "Evening Shipra Aarti at Ram Ghat",
    //     },
    //     {
    //     type: "video",
    //     url: "https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/VID-20260905-WA0029.mp4",
    //     alt: "Yamuna Ghat Aarti",
    //     caption: "Devotees participating in the evening Aarti at the Yamuna Ghat",
    // },
    {
        type: "video",
        url: "https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/VID-20260905-WA0020.mp4",
        alt: "Aarti at Yamuna Ghat",
        caption: "Devotees participating in the evening Shipra Aarti at New Shipra Ghat",
    },
    {
        type: "video",
        url: "https://namandarshan-bucket.s3.ap-south-1.amazonaws.com/images/puja.webm",
        alt: "Sacred Shivling Rudrabhishek puja with Vedic chanting",
        caption: "Rudrabhishek and milk Abhishek ceremony at the temple sanctum",
    },
];

const Gallery = () => {
    const [selectedIndex, setSelectedIndex] = useState(null);

    const selectedItem =
        selectedIndex !== null ? GALLERY_IMAGES[selectedIndex] : null;

    // Close modal with Escape key
    useEffect(() => {
        const handleKeyDown = (event) => {
            if (event.key === "Escape") {
                setSelectedIndex(null);
            }

            if (event.key === "ArrowRight") {
                setSelectedIndex((current) => {
                    if (current === null) return current;
                    return (current + 1) % GALLERY_IMAGES.length;
                });
            }

            if (event.key === "ArrowLeft") {
                setSelectedIndex((current) => {
                    if (current === null) return current;
                    return (
                        (current - 1 + GALLERY_IMAGES.length) %
                        GALLERY_IMAGES.length
                    );
                });
            }
        };

        if (selectedIndex !== null) {
            document.addEventListener("keydown", handleKeyDown);

            // Prevent background page scrolling
            document.body.style.overflow = "hidden";
        }

        return () => {
            document.removeEventListener("keydown", handleKeyDown);
            document.body.style.overflow = "";
        };
    }, [selectedIndex]);

    const openModal = (index) => {
        setSelectedIndex(index);
    };

    const closeModal = () => {
        setSelectedIndex(null);
    };

    const goToPrevious = (event) => {
        event.stopPropagation();

        setSelectedIndex((current) => {
            if (current === null) return current;

            return (
                (current - 1 + GALLERY_IMAGES.length) %
                GALLERY_IMAGES.length
            );
        });
    };

    const goToNext = (event) => {
        event.stopPropagation();

        setSelectedIndex((current) => {
            if (current === null) return current;

            return (current + 1) % GALLERY_IMAGES.length;
        });
    };

    return (
        <Layout>
            <SEO title="Sacred Gallery - Photos & Videos | Naman Darshan" description="Glimpses of spiritual journeys, divine darshan and rituals with Naman." />
            <PageHero eyebrow="Sacred Moments" className="mb-4">
                <h1 className="font-display text-4xl md:text-5xl font-bold text-[#30231d] mb-2">
                    Spiritual <span className="text-gradient-sacred">Gallery</span>
                </h1>
                <p className="max-w-3xl mx-auto font-['Tangerine'] font-bold text-4xl md:text-6xl leading-tight text-[#e0763f]">
                    Glimpses of divine darshan, sacred rituals and memorable spiritual journeys.
                </p>
            </PageHero>

            <Container className="py-8 md:py-12">
                {/* Breadcrumbs and Share */}
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-4 rounded-2xl shadow-sm border border-stone-100 mb-12">
                    <nav className="flex items-center space-x-2 text-sm text-stone-500">
                        <a
                            href="/"
                            className="hover:text-primary transition-colors"
                        >
                            Home
                        </a>

                        <span>/</span>

                        <span className="text-primary font-medium">
                            Gallery
                        </span>
                    </nav>

                    <ShareGuide />
                </div>

                {/* Gallery Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    {GALLERY_IMAGES.map((item, index) => (
                        <div
                            key={index}
                            onClick={() => openModal(index)}
                            className="relative group overflow-hidden rounded-xl aspect-[4/3] cursor-pointer bg-stone-900"
                        >
                            {item.type === "video" ? (
                                <>
                                    <video
                                        src={item.url}
                                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                        muted
                                        playsInline
                                        preload="metadata"
                                    />

                                    {/* Video Play Icon */}
                                    <div className="absolute inset-0 flex items-center justify-center">
                                        <div className="w-14 h-14 rounded-full bg-black/60 backdrop-blur-sm flex items-center justify-center text-white transition-transform duration-300 group-hover:scale-110">
                                            <svg
                                                className="w-7 h-7 ml-1"
                                                fill="currentColor"
                                                viewBox="0 0 24 24"
                                            >
                                                <path d="M8 5v14l11-7z" />
                                            </svg>
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <img
                                    src={item.url}
                                    alt={item.alt}
                                    loading="lazy"
                                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                />
                            )}

                            {/* Hover Overlay */}
                            <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                                <span className="text-white font-medium text-lg text-center px-4">
                                    {item.caption || item.alt}
                                </span>
                            </div>
                        </div>
                    ))}
                </div>
            </Container>

            {/* Fullscreen Media Modal */}
            {selectedItem && (
                <div
                    className="fixed inset-0 z-[9999] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 md:p-8"
                    onClick={closeModal}
                    role="dialog"
                    aria-modal="true"
                    aria-label={selectedItem.alt}
                >
                    {/* Close Button */}
                    <button
                        type="button"
                        onClick={closeModal}
                        className="absolute top-4 right-4 md:top-6 md:right-6 z-20 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
                        aria-label="Close gallery"
                    >
                        <svg
                            className="w-6 h-6"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M6 18L18 6M6 6l12 12"
                            />
                        </svg>
                    </button>

                    {/* Previous Button */}
                    <button
                        type="button"
                        onClick={goToPrevious}
                        className="absolute left-3 md:left-6 z-20 w-11 h-11 md:w-12 md:h-12 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
                        aria-label="Previous item"
                    >
                        <svg
                            className="w-6 h-6"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M15 18l-6-6 6-6"
                            />
                        </svg>
                    </button>

                    {/* Next Button */}
                    <button
                        type="button"
                        onClick={goToNext}
                        className="absolute right-3 md:right-6 z-20 w-11 h-11 md:w-12 md:h-12 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
                        aria-label="Next item"
                    >
                        <svg
                            className="w-6 h-6"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            viewBox="0 0 24 24"
                        >
                            <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                d="M9 18l6-6-6-6"
                            />
                        </svg>
                    </button>

                    {/* Media Container */}
                    <div
                        className="relative max-w-7xl w-full max-h-[90vh] flex flex-col items-center justify-center"
                        onClick={(event) => event.stopPropagation()}
                    >
                        {selectedItem.type === "video" ? (
                            <video
                                key={selectedItem.url}
                                src={selectedItem.url}
                                controls
                                autoPlay
                                playsInline
                                className="max-w-full max-h-[78vh] rounded-lg shadow-2xl object-contain"
                            />
                        ) : (
                            <img
                                key={selectedItem.url}
                                src={selectedItem.url}
                                alt={selectedItem.alt}
                                className="max-w-full max-h-[78vh] rounded-lg shadow-2xl object-contain"
                            />
                        )}

                        {/* Caption */}
                        {(selectedItem.caption || selectedItem.alt) && (
                            <div className="mt-4 text-center max-w-3xl px-4">
                                <p className="text-white text-base md:text-lg font-medium">
                                    {selectedItem.caption || selectedItem.alt}
                                </p>
                            </div>
                        )}

                        {/* Counter */}
                        <div className="mt-2 text-white/60 text-sm">
                            {selectedIndex + 1} / {GALLERY_IMAGES.length}
                        </div>
                    </div>
                </div>
            )}
        </Layout>
    );
};

export default Gallery;

