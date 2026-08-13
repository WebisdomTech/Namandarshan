import { useEffect, useState, useRef, Fragment } from "react";
import { useParams, useNavigate } from "react-router-dom";

import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import SEO from "@/components/SEO";

import { Flame, BookOpen, Languages, Sparkles, Play, Pause, Music, Volume2, HelpCircle, ArrowRight, Video, Heart, Clock, Calendar, Award, ChevronDown, ChevronUp } from "lucide-react";
import { getApiUrl } from "@/utils/api";
import { Button } from "react-day-picker";

import TempleCard from "@/pages/Temples/components/TempleCard";
import PujaCard from "@/pages/Puja/components/PujaCard";
import PrasadamCard from "@/pages/Prasadam/components/PrasadamCard";
import ChadhavaCard from "@/pages/Chadhava/components/ChadhavaCard";

const getTranslatedAarti = (rawAarti: any, isHindi: boolean) => {
  if (!rawAarti) return null;

  const translated = { ...rawAarti };

  if (rawAarti.faqs && Array.isArray(rawAarti.faqs)) {
    translated.faqs = rawAarti.faqs.map((faq: any) => {
      let q = "";
      let a = "";
      if (faq.question && typeof faq.question === 'object') {
        q = isHindi ? (faq.question.hindi || faq.question.english || "") : (faq.question.english || faq.question.hindi || "");
      } else {
        q = faq.question || "";
      }

      if (faq.answer && typeof faq.answer === 'object') {
        a = isHindi ? (faq.answer.hindi || faq.answer.english || "") : (faq.answer.english || faq.answer.hindi || "");
      } else {
        a = faq.answer || "";
      }

      return { question: q, answer: a };
    });
  }

  if (translated.title && typeof translated.title === 'object') {
    if (isHindi && translated.title.hindi) {
      translated.title = {
        ...translated.title,
        hindi: translated.title.hindi.replace(/\bLyrics\b/gi, "लिरिक्स").trim()
      };
    }
  }

  if (rawAarti.about && typeof rawAarti.about === 'object') {
    translated.about = isHindi
      ? (rawAarti.about.hindi || "")
      : (rawAarti.about.english || rawAarti.about.hindi || "");
  }

  if (rawAarti.spiritualSignificance && typeof rawAarti.spiritualSignificance === 'object') {
    translated.spiritualSignificance = isHindi
      ? (rawAarti.spiritualSignificance.hindi || "")
      : (rawAarti.spiritualSignificance.english || rawAarti.spiritualSignificance.hindi || "");
  }

  if (rawAarti.bestTime && typeof rawAarti.bestTime === 'object') {
    translated.bestTime = isHindi
      ? (rawAarti.bestTime.hindi || "")
      : (rawAarti.bestTime.english || rawAarti.bestTime.hindi || "");
  }

  if (rawAarti.howToSing && typeof rawAarti.howToSing === 'object') {
    translated.howToSing = isHindi
      ? (rawAarti.howToSing.hindi || "")
      : (rawAarti.howToSing.english || rawAarti.howToSing.hindi || "");
  }

  if (rawAarti.deityWorshipped && typeof rawAarti.deityWorshipped === 'object') {
    translated.deityWorshipped = isHindi
      ? (rawAarti.deityWorshipped.hindi || "")
      : (rawAarti.deityWorshipped.english || rawAarti.deityWorshipped.hindi || "");
  }

  if (rawAarti.teachings && typeof rawAarti.teachings === 'object') {
    translated.teachings = isHindi
      ? (rawAarti.teachings.hindi || "")
      : (rawAarti.teachings.english || rawAarti.teachings.hindi || "");
  }

  if (rawAarti.benefits && typeof rawAarti.benefits === 'object' && !Array.isArray(rawAarti.benefits)) {
    translated.benefits = isHindi
      ? (rawAarti.benefits.hindi || [])
      : (rawAarti.benefits.english || rawAarti.benefits.hindi || []);
  }

  if (rawAarti.festivals && typeof rawAarti.festivals === 'object' && !Array.isArray(rawAarti.festivals)) {
    translated.festivals = isHindi
      ? (rawAarti.festivals.hindi || [])
      : (rawAarti.festivals.english || rawAarti.festivals.hindi || []);
  }

  if (isHindi) return translated;

  if (rawAarti.slug === "शिव-जी-की-आरती–ॐ-जय-शिव-ओंकारा-Lyrics") {
    translated.title = {
      hindi: rawAarti.title?.hindi,
      english: "Shiv Ji Ki Aarti - Om Jai Shiv Omkara"
    };
    translated.about = "This Aarti is one of the most popular Aartis of Lord Shiva. Its composition describes the various forms, attributes, and divine glory of Shiva. Through the Aarti, devotees remember the oneness of Lord Shiva, Brahma, and Vishnu, as well as the divine mysteries of the preservation, creation, and destruction of the universe.";
    translated.spiritualSignificance = `<ul>
  <li>This Aarti describes both the manifest (Sagun) and unmanifest (Nirakar) forms of Lord Shiva.</li>
  <li>The Aarti conveys the message of unity among Brahma, Vishnu, and Mahesh (Shiva).</li>
  <li>Lord Shiva is presented not only as the destroyer of the universe but also as a benevolent and compassionate deity.</li>
  <li>Singing the Aarti provides peace of mind, stability, and spiritual strength.</li>
  <li>Devotion to Shiva inspires one to overcome ego, anger, and negative thoughts.</li>
</ul>`;
    translated.benefits = [
      "1. Peace of Mind: Regular recitation of the Aarti calms the mind and helps reduce stress.",
      "2. Positive Energy: Performing the Shiva Aarti at home increases spiritual atmosphere and positivity.",
      "3. Protection from Fear and Negativity: Lord Shiva is considered the remover of obstacles. His Aarti increases willpower and courage.",
      "4. Spiritual Progress: Regular Aarti fosters devotion, meditation, and surrender to God.",
      "5. Family Peace and Happiness: Performing the Aarti with family enhances mutual love, harmony, and goodwill."
    ];
    translated.bestTime = `<h3><strong>In Daily Worship</strong></h3>
<ul>
  <li>In the morning after taking a bath</li>
  <li>In the evening after lighting the lamp</li>
</ul>
<h3><strong>On Special Occasions</strong></h3>
<ul>
  <li>Mondays</li>
  <li>Pradosh Vrat</li>
  <li>Monthly Shivratri</li>
  <li>Mahashivratri</li>
  <li>Sawan and Shravan month</li>
  <li>Kartik month</li>
  <li>Before starting any important work</li>
</ul>`;
    translated.howToSing = `<h3><strong>1. Preparation of Worship Place</strong></h3>
<ul>
  <li>Install a Shivling or idol of Lord Shiva.</li>
  <li>Keep the place clean.</li>
</ul>
<h3><strong>2. Worship Materials</strong></h3>
<ul>
  <li>Lamp (ghee or oil)</li>
  <li>Incense sticks</li>
  <li>Flowers</li>
  <li>Bael leaves (Belpatra)</li>
  <li>Water or Holy Ganges water</li>
  <li>Aarti plate</li>
</ul>
<h3><strong>3. Worship Ceremony</strong></h3>
<ul>
  <li>Offer water, holy water, bael leaves, and flowers to the Shivling.</li>
  <li>Chant the mantra "Om Namah Shivaya".</li>
</ul>
<h3><strong>4. Perform Aarti</strong></h3>
<ul>
  <li>Light the lamp and sing the Aarti.</li>
  <li>Rotate the Aarti plate clockwise in front of the deity.</li>
</ul>
<h3><strong>5. Prayer</strong></h3>
<ul>
  <li>Offer prayers after the Aarti according to your faith.</li>
  <li>Distribute Prasadam.</li>
</ul>`;
  }

  if (translated.title?.english && /[\u0900-\u097F]/.test(translated.title.english)) {
    if (translated.title.english.includes("शिव जी की आरती")) {
      translated.title = {
        ...translated.title,
        english: "Shiv Ji Ki Aarti - Om Jai Shiv Omkara"
      };
    }
  }

  return translated;
};

const hasContent = (content: any) => {
  if (!content) return false;
  if (typeof content === 'string') {
    const stripped = content.replace(/<[^>]*>/g, '').replace(/&nbsp;/g, '').trim();
    return stripped.length > 0;
  }
  if (Array.isArray(content)) {
    return content.filter(item => item && item.trim().length > 0).length > 0;
  }
  return false;
};

const getDynamicSectionHeading = (section: any, isHindi: boolean, aarti: any) => {
  if (!section || !aarti) return "";

  const headingEnglish = (section.heading?.english || "").toLowerCase();
  const headingHindi = (section.heading?.hindi || "").toLowerCase();
  const type = (section.type || "").toLowerCase();

  const titleEnglish = aarti.title?.english || "";
  const titleHindi = aarti.title?.hindi || titleEnglish;

  if (type === "introduction" || headingHindi.includes("परिचय") || headingEnglish.includes("introduction") || headingEnglish.includes("about")) {
    return isHindi ? `${titleHindi} के बारे में` : `About ${titleEnglish}`;
  }
  if (
    type === "hinglish" ||
    headingEnglish.includes("transliteration") ||
    headingEnglish.includes("hinglish") ||
    headingEnglish.includes("english lyrics")
  ) {
    return isHindi ? `${titleHindi} अंग्रेजी (Transliteration) में` : `${titleEnglish} Transliteration Lyrics in English`;
  }
  if (type === "lyrics" || headingHindi.includes("लिरिक्स") || headingEnglish.includes("lyrics")) {
    return isHindi ? `${titleHindi} हिंदी लिरिक्स` : `${titleEnglish} Hindi Lyrics`;
  }
  if (type === "meaning" || headingHindi.includes("अर्थ") || headingEnglish.includes("meaning") || headingEnglish.includes("translation")) {
    return isHindi ? `${titleHindi} का अर्थ और अनुवाद` : `Meaning & Translation of ${titleEnglish}`;
  }
  if (type === "benefits" || headingHindi.includes("लाभ") || headingEnglish.includes("benefits")) {
    return isHindi ? `${titleHindi} गाने के लाभ` : `Benefits of Singing ${titleEnglish}`;
  }
  if (type === "spiritual-message" || type === "spiritual" || headingHindi.includes("आध्यात्मिक") || headingEnglish.includes("spiritual") || headingEnglish.includes("significance")) {
    return isHindi ? `${titleHindi} का आध्यात्मिक महत्व` : `Spiritual Significance of ${titleEnglish}`;
  }
  if (type === "conclusion" || headingHindi.includes("निष्कर्ष") || headingEnglish.includes("conclusion")) {
    return isHindi ? `${titleHindi} का निष्कर्ष` : `Conclusion of ${titleEnglish}`;
  }

  return isHindi ? (section.heading?.hindi || "") : (section.heading?.english || "");
};

const AartiDetailPage = () => {
  const { slug: rawSlug } = useParams();
  const slug = rawSlug ? rawSlug.replace(/\/+$/, "") : "";
  const navigate = useNavigate();

  useEffect(() => {
    if (slug === "maa-saraswati-aarti-om-jai-veene-wali") {
      navigate("/bhajan-aarti/maa-saraswati-aarti-hindi-lyrics", { replace: true });
    } else if (slug === "solah-shukrawar-vidhi-anusar-lyrics") {
      navigate("/bhajan-aarti", { replace: true });
    }
  }, [slug, navigate]);

  const [rawAarti, setRawAarti] = useState<any>(null);
  const [allAartis, setAllAartis] = useState<any[]>([]);
  const [allTemples, setAllTemples] = useState<any[]>([]);
  const [allPujas, setAllPujas] = useState<any[]>([]);
  const [allPrasadams, setAllPrasadams] = useState<any[]>([]);
  const [allChadhavas, setAllChadhavas] = useState<any[]>([]);

  // true = hindi | false = english
  const [isHindi, setIsHindi] = useState(true);
  const [isLyricsExpanded, setIsLyricsExpanded] = useState(false);
  const [isRomanLyricsExpanded, setIsRomanLyricsExpanded] = useState(false);

  const [loading, setLoading] = useState(true);

  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(0);
  const audioRef = useRef<HTMLAudioElement>(null);

  const togglePlay = () => {
    if (audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
      } else {
        audioRef.current.play();
      }
      setIsPlaying(!isPlaying);
    }
  };

  const handleTimeUpdate = () => {
    if (audioRef.current) {
      setProgress(audioRef.current.currentTime);
    }
  };

  const handleLoadedMetadata = () => {
    if (audioRef.current) {
      setDuration(audioRef.current.duration);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = Number(e.target.value);
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setProgress(time);
    }
  };

  const renderVideoCard = (extraClasses: string = "") => {
    if (!aarti || !aarti.videoUrl) return null;
    return (
      <div className={`bg-white/90 backdrop-blur-md rounded-[32px] p-8 md:p-12 shadow-[0_8px_30px_rgb(0,0,0,0.015)] border border-orange-100/70 hover:shadow-[0_20px_50px_rgba(249,115,22,0.03)] hover:border-orange-200/50 transition-all duration-500 ${extraClasses}`}>
        <div className="flex items-center gap-3 mb-6">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center shadow-md shadow-orange-500/20">
            <Video className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-2xl md:text-3xl font-black text-stone-900">
            {isHindi ? `${aarti.title.hindi || aarti.title.english} का वीडियो देखें` : `Watch ${aarti.title.english} Video`}
          </h2>
        </div>
        <div className="relative rounded-3xl overflow-hidden shadow-lg aspect-video w-full border border-orange-100 bg-black">
          {isYouTubeUrl(aarti.videoUrl) ? (
            <iframe
              src={getEmbedUrl(aarti.videoUrl)}
              title={aarti.title.english}
              className="absolute inset-0 w-full h-full"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            ></iframe>
          ) : (
            <video
              src={getResolvedVideoUrl(aarti.videoUrl)}
              controls
              playsInline
              preload="auto"
              className="absolute inset-0 w-full h-full object-contain"
            />
          )}
        </div>
      </div>
    );
  };

  const [suggestedAartis, setSuggestedAartis] = useState<any[]>([]);
  const [suggestedBhajans, setSuggestedBhajans] = useState<any[]>([]);

  useEffect(() => {
    const fetchAllAartis = async () => {
      try {
        const response = await fetch(getApiUrl("/api/aarti"));
        const result = await response.json();
        if (result.success && Array.isArray(result.data)) {
          setAllAartis(result.data);
        } else if (Array.isArray(result)) {
          setAllAartis(result);
        }
      } catch (err) {
        console.error("Error fetching all aartis:", err);
      }
    };
    fetchAllAartis();

    const fetchAllTemples = async () => {
      try {
        const response = await fetch(getApiUrl("/api/temples"));
        const result = await response.json();
        if (Array.isArray(result)) {
          setAllTemples(result);
        }
      } catch (err) {
        console.error("Error fetching all temples:", err);
      }
    };
    fetchAllTemples();

    const fetchAllPujas = async () => {
      try {
        const response = await fetch(getApiUrl("/api/pujas"));
        const result = await response.json();
        if (Array.isArray(result)) {
          setAllPujas(result);
        }
      } catch (err) {
        console.error("Error fetching all pujas:", err);
      }
    };
    fetchAllPujas();

    const fetchAllPrasadams = async () => {
      try {
        const response = await fetch(getApiUrl("/api/prasadams"));
        const result = await response.json();
        if (Array.isArray(result)) {
          setAllPrasadams(result);
        }
      } catch (err) {
        console.error("Error fetching all prasadams:", err);
      }
    };
    fetchAllPrasadams();

    const fetchAllChadhavas = async () => {
      try {
        const response = await fetch(getApiUrl("/api/chadhava"));
        const result = await response.json();
        if (Array.isArray(result)) {
          setAllChadhavas(result);
        }
      } catch (err) {
        console.error("Error fetching all chadhavas:", err);
      }
    };
    fetchAllChadhavas();
  }, []);

  useEffect(() => {
    const fetchAarti = async () => {
      try {
        const response = await fetch(getApiUrl(`/api/aarti/${slug}`), {
          method: "GET"
        });

        const result = await response.json();

        if (result.success) {
          setRawAarti(result.data);
        }
      } catch (error) {
        console.log(error);
      } finally {
        setLoading(false);
      }
    };

    fetchAarti();
  }, [slug]);

  useEffect(() => {
    if (rawAarti && allAartis.length > 0) {
      if (rawAarti.relatedAartis && rawAarti.relatedAartis.length > 0) {
        setSuggestedAartis(rawAarti.relatedAartis);
      } else {
        const random = [...allAartis].filter(a => a.slug !== rawAarti.slug).sort(() => 0.5 - Math.random()).slice(0, 3).map(a => a.slug);
        setSuggestedAartis(random);
      }

      if (rawAarti.relatedBhajans && rawAarti.relatedBhajans.length > 0) {
        setSuggestedBhajans(rawAarti.relatedBhajans);
      } else {
        const random = [...allAartis].filter(a => a.slug !== rawAarti.slug).sort(() => 0.5 - Math.random()).slice(0, 3).map(a => a.slug);
        setSuggestedBhajans(random);
      }
    }
  }, [rawAarti, allAartis]);

  const aarti = getTranslatedAarti(rawAarti, isHindi);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50">
        <div className="flex flex-col items-center gap-2">
          <div className="w-8 h-8 border-4 border-orange-500 border-t-transparent rounded-full animate-spin" />
          <span className="text-sm font-semibold text-stone-500">Loading...</span>
        </div>
      </div>
    );
  }

  if (!aarti) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-stone-50">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-stone-700 mb-2">Aarti / Bhajan Not Found</h1>
          <a href="/bhajan-aarti" className="text-orange-500 font-bold hover:underline">Go Back to Listing</a>
        </div>
      </div>
    );
  }

  // Youtube embed helper
  const getEmbedUrl = (url: string) => {
    if (!url) return "";
    if (url.includes("youtube.com/embed/")) return url;
    if (url.includes("youtube.com/watch?v=")) {
      const id = url.split("v=")[1]?.split("&")[0];
      return `https://www.youtube.com/embed/${id}`;
    }
    if (url.includes("youtu.be/")) {
      const id = url.split("youtu.be/")[1]?.split("?")[0];
      return `https://www.youtube.com/embed/${id}`;
    }
    return url;
  };

  const isYouTubeUrl = (url: string) => {
    if (!url) return false;
    return url.includes("youtube.com") || url.includes("youtu.be");
  };

  const getResolvedVideoUrl = (url: string) => {
    if (!url) return "";
    if (url.startsWith("http://") || url.startsWith("https://")) return url;
    return getApiUrl(url);
  };

  // Convert slug to readable text
  const formatSlug = (slugText: string) => {
    return slugText
      .split("-")
      .map(w => w.charAt(0).toUpperCase() + w.slice(1))
      .join(" ");
  };

  // SEO Schema Definitions
  const buildSchemas = () => {
    if (!aarti) return [];

    const breadcrumbSchema = {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      "itemListElement": [
        {
          "@type": "ListItem",
          "position": 1,
          "name": "Home",
          "item": "https://namandarshan.com"
        },
        {
          "@type": "ListItem",
          "position": 2,
          "name": "Bhajans & Aartis",
          "item": "https://namandarshan.com/bhajan-aarti"
        },
        {
          "@type": "ListItem",
          "position": 3,
          "name": isHindi ? aarti.title.hindi : aarti.title.english,
          "item": `https://namandarshan.com/bhajan-aarti/${aarti.slug}`
        }
      ]
    };

    const articleSchema = {
      "@context": "https://schema.org",
      "@type": "Article",
      "headline": isHindi ? aarti.title.hindi : aarti.title.english,
      "image": [aarti.thumbnail],
      "datePublished": aarti.createdAt || new Date().toISOString(),
      "dateModified": aarti.updatedAt || new Date().toISOString(),
      "author": {
        "@type": "Organization",
        "name": "Namandarshan",
        "url": "https://namandarshan.com"
      },
      "publisher": {
        "@type": "Organization",
        "name": "Namandarshan",
        "logo": {
          "@type": "ImageObject",
          "url": "https://namandarshan.com/logo.png"
        }
      },
      "description": isHindi
        ? `${aarti.title.hindi} के लिरिक्स, हिंदी और अंग्रेजी में, अंग्रेजी अर्थ, लाभ और आध्यात्मिक महत्व।`
        : `Read ${aarti.title.english} lyrics in Hindi & English along with English meaning, spiritual significance, benefits, and FAQ.`
    };

    const faqSchema = aarti.faqs && aarti.faqs.length > 0 ? {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": aarti.faqs.map((faq: any) => ({
        "@type": "Question",
        "name": faq.question,
        "acceptedAnswer": {
          "@type": "Answer",
          "text": faq.answer
        }
      }))
    } : null;

    const audioSchema = aarti.audioUrl ? {
      "@context": "https://schema.org",
      "@type": "AudioObject",
      "name": isHindi ? `${aarti.title.hindi} ऑडियो` : `${aarti.title.english} Audio`,
      "contentUrl": aarti.audioUrl,
      "description": isHindi ? `${aarti.title.hindi} सुनने के लिए ऑडियो ट्रैक` : `Audio track to listen to ${aarti.title.english}`,
      "encodingFormat": "audio/mpeg"
    } : null;

    const videoSchema = aarti.videoUrl ? {
      "@context": "https://schema.org",
      "@type": "VideoObject",
      "name": isHindi ? `${aarti.title.hindi} वीडियो` : `${aarti.title.english} Video`,
      "description": isHindi ? `${aarti.title.hindi} वीडियो ट्रैक` : `Video player to watch ${aarti.title.english}`,
      "thumbnailUrl": [aarti.thumbnail],
      "uploadDate": aarti.createdAt || new Date().toISOString(),
      "contentUrl": aarti.videoUrl,
      "embedUrl": getEmbedUrl(aarti.videoUrl)
    } : null;

    return [
      breadcrumbSchema,
      articleSchema,
      ...(faqSchema ? [faqSchema] : []),
      ...(audioSchema ? [audioSchema] : []),
      ...(videoSchema ? [videoSchema] : [])
    ];
  };

  const hasSidebarContent = !!(
    (suggestedAartis && suggestedAartis.length > 0) ||
    (suggestedBhajans && suggestedBhajans.length > 0) ||
    (aarti.relatedTemples && aarti.relatedTemples.length > 0) ||
    (aarti.relatedPujas && aarti.relatedPujas.length > 0) ||
    (aarti.relatedPrasadam && aarti.relatedPrasadam.length > 0) ||
    (aarti.relatedChadhava && aarti.relatedChadhava.length > 0)
  );

  return (
    <div className="min-h-screen flex flex-col bg-[#F9F5EB] relative overflow-x-clip">
      {/* Decorative fixed gradient blobs that stay visible on scroll */}
      <div className="fixed top-0 left-0 w-[500px] h-[500px] bg-gradient-to-br from-orange-200/20 to-amber-100/0 rounded-full blur-[140px] pointer-events-none" />
      <div className="fixed top-0 right-0 w-[600px] h-[600px] bg-gradient-to-br from-amber-200/25 to-orange-200/0 rounded-full blur-[140px] pointer-events-none" />
      <div className="fixed top-[40%] left-0 w-[600px] h-[600px] bg-gradient-to-tr from-orange-200/15 to-amber-100/0 rounded-full blur-[140px] pointer-events-none" />
      <div className="fixed bottom-0 right-0 w-[500px] h-[500px] bg-gradient-to-br from-rose-100/20 to-orange-100/0 rounded-full blur-[120px] pointer-events-none" />
      <SEO
        title={aarti.seoTitle || (isHindi ? aarti.title.hindi : aarti.title.english)}
        description={aarti.seoDescription || (isHindi ? aarti.deity.hindi : aarti.deity.english)}
        keywords={aarti.seoKeywords}
        schemas={buildSchemas()}
        structuredData={aarti.structuredData}
      />

      <Header />

      <main className="flex-grow pt-40 md:pt-48 lg:pt-52 pb-16">
        {/* Hero */}
        <section className="container mx-auto px-4 mb-12">
          <div className="relative rounded-[40px] overflow-hidden shadow-2xl">
            <img
              src={aarti.thumbnail}
              alt={aarti.title.english}
              className="w-full h-[500px] object-contain bg-stone-900"
            />

            <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/20" />

            <div className="absolute bottom-0 left-0 right-0 p-8 md:p-14 text-white">
              <div className="inline-flex items-center gap-2 bg-orange-500/90 backdrop-blur-md px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-[0.25em] mb-5">
                <Flame className="w-4 h-4" />

                {isHindi ? aarti.deity?.hindi : aarti.deity?.english}
              </div>

              {/* H1 Title */}
              <h1 className="text-2xl md:text-4xl lg:text-5xl font-black tracking-tight leading-tight mb-4">
                {isHindi
                  ? `${aarti.title.hindi || aarti.title.english} अर्थ, लाभ और आध्यात्मिक महत्व`
                  : `${aarti.title.english} Meaning, Benefits & Spiritual Significance`}
              </h1>

              <p className="text-orange-100 text-lg max-w-2xl mb-8">
                {isHindi
                  ? "भक्ति, श्रद्धा और आध्यात्मिक ऊर्जा से भरपूर आरती"
                  : "A devotional bhajan filled with faith, positivity and divine energy"}
              </p>

              {aarti.audioUrl && (
                <div className="flex flex-col gap-4 max-w-3xl">
                  <div className="flex items-center gap-4">
                    <button
                      onClick={togglePlay}
                      className="w-14 h-14 flex-shrink-0 bg-orange-500 hover:bg-orange-600 text-white rounded-full flex items-center justify-center transition-transform hover:scale-105 shadow-lg"
                    >
                      {isPlaying ? <Pause className="w-6 h-6" /> : <Play className="w-6 h-6 ml-1" />}
                    </button>

                    <div className="flex-grow flex items-center gap-3">
                      <span className="text-xs font-medium w-10 text-right">
                        {Math.floor(progress / 60)}:{(Math.floor(progress % 60)).toString().padStart(2, '0')}
                      </span>
                      <input
                        type="range"
                        min={0}
                        max={duration || 100}
                        value={progress}
                        onChange={handleSeek}
                        className="w-full h-2 bg-white/30 rounded-lg appearance-none cursor-pointer accent-orange-500"
                      />
                      <span className="text-xs font-medium w-10">
                        {Math.floor(duration / 60)}:{(Math.floor(duration % 60)).toString().padStart(2, '0')}
                      </span>
                    </div>
                  </div>

                  <audio
                    ref={audioRef}
                    src={aarti.audioUrl}
                    onTimeUpdate={handleTimeUpdate}
                    onLoadedMetadata={handleLoadedMetadata}
                    onEnded={() => setIsPlaying(false)}
                    className="hidden"
                  />
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Language Toggle */}
        <section className="container mx-auto px-4 mb-10">
          <div className="flex justify-center">
            <div className="bg-white p-2 rounded-full shadow-md border border-orange-100 inline-flex items-center gap-2">
              <button
                onClick={() => setIsHindi(true)}
                className={`px-6 py-3 rounded-full text-sm font-bold transition-all duration-300 ${isHindi
                    ? "bg-orange-500 text-white"
                    : "text-stone-600 hover:bg-orange-50"
                  }`}
              >
                हिंदी
              </button>

              <button
                onClick={() => setIsHindi(false)}
                className={`px-6 py-3 rounded-full text-sm font-bold transition-all duration-300 ${!isHindi
                    ? "bg-orange-500 text-white"
                    : "text-stone-600 hover:bg-orange-50"
                  }`}
              >
                English
              </button>
            </div>
          </div>
        </section>

        {/* Content sections */}
        <div className={`container mx-auto px-4 flex flex-col lg:flex-row gap-8 items-start ${!hasSidebarContent ? "justify-center" : ""}`}>
          <div className={`flex-1 w-full min-w-0 ${!hasSidebarContent ? "max-w-4xl mx-auto" : ""}`}>
            {aarti.isTemplate ? (
              /* NEW TEMPLATE RENDER */
              <div className="space-y-12">
                {/* About Section */}
                {hasContent(aarti.about) && (
                  <div className="bg-white/90 backdrop-blur-md rounded-[32px] p-8 md:p-12 shadow-[0_8px_30px_rgb(0,0,0,0.015)] border border-orange-100/70 hover:shadow-[0_20px_50px_rgba(249,115,22,0.03)] hover:border-orange-200/50 transition-all duration-500">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-orange-500 to-amber-500 flex items-center justify-center shadow-md shadow-orange-500/20">
                        <Sparkles className="w-6 h-6 text-white" />
                      </div>
                      <h2 className="text-2xl md:text-3xl font-black text-stone-900">
                        {isHindi ? `${aarti.title.hindi || aarti.title.english} के बारे में` : `About ${aarti.title.english}`}
                      </h2>
                    </div>
                    <div
                      className="text-stone-700 leading-relaxed text-lg prose prose-stone max-w-none [&_strong]:text-orange-950 [&_strong]:font-black [&_strong]:block [&_strong]:text-xl [&_strong]:mt-8 [&_strong]:mb-3 [&_strong]:border-l-4 [&_strong]:border-orange-500 [&_strong]:pl-3 [&_strong:first-of-type]:mt-2 [&_p]:mb-4"
                      dangerouslySetInnerHTML={{ __html: aarti.about }}
                    />
                  </div>
                )}

                {/* Watch Video (Above lyrics, visible on desktop and mobile) */}
                {renderVideoCard("block mb-12")}

                {/* Hindi Lyrics Section */}
                {hasContent(aarti.lyricsHindi) && (isHindi || !aarti.lyricsRoman) && (
                  <div className="bg-gradient-to-br from-amber-50/60 via-orange-50/30 to-amber-50/50 rounded-[32px] p-8 md:p-12 shadow-[0_8px_30px_rgb(0,0,0,0.01)] border border-amber-200/50 relative group hover:shadow-[0_20px_50px_rgba(245,158,11,0.06)] hover:border-amber-300 transition-all duration-500">
                    {/* Decorative gold frame corners */}
                    <div className="absolute top-4 left-4 w-6 h-6 border-t-2 border-l-2 border-amber-400 opacity-60 group-hover:opacity-100 transition-opacity pointer-events-none" />
                    <div className="absolute top-4 right-4 w-6 h-6 border-t-2 border-r-2 border-amber-400 opacity-60 group-hover:opacity-100 transition-opacity pointer-events-none" />
                    <div className="absolute bottom-4 left-4 w-6 h-6 border-b-2 border-l-2 border-amber-400 opacity-60 group-hover:opacity-100 transition-opacity pointer-events-none" />
                    <div className="absolute bottom-4 right-4 w-6 h-6 border-b-2 border-r-2 border-amber-400 opacity-60 group-hover:opacity-100 transition-opacity pointer-events-none" />

                    <div className="flex items-center gap-3 mb-8">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-red-600 to-orange-500 flex items-center justify-center shadow-md shadow-orange-500/20">
                        <Music className="w-6 h-6 text-white" />
                      </div>
                      <h2 className="text-2xl md:text-3xl font-black text-stone-900">
                        {isHindi ? `${aarti.title.hindi || aarti.title.english} हिंदी लिरिक्स` : `${aarti.title.english} Hindi Lyrics`}
                      </h2>
                    </div>

                    <div className={`relative transition-all duration-500 overflow-hidden ${!isLyricsExpanded ? "max-h-[380px]" : "max-h-none"}`}>
                      {/<[a-z][\s\S]*>/i.test(aarti.lyricsHindi) ? (
                        <div
                          className="text-stone-900 leading-relaxed text-xl md:text-2xl font-extrabold text-center prose prose-stone max-w-none [&_p]:text-center [&_p]:mb-4 [&_p]:font-extrabold [&_p]:text-stone-900 [&_p]:leading-loose [&_p]:tracking-wide"
                          dangerouslySetInnerHTML={{ __html: aarti.lyricsHindi }}
                        />
                      ) : (
                        <div className="space-y-4 text-center">
                          {aarti.lyricsHindi.split("\n").map((line: string, i: number) => (
                            <p key={i} className="text-lg md:text-2xl font-extrabold text-stone-900 leading-loose tracking-wide">
                              {line}
                            </p>
                          ))}
                        </div>
                      )}

                      {!isLyricsExpanded && (
                        <div className="absolute bottom-0 left-0 right-0 h-44 bg-gradient-to-t from-amber-50/95 via-amber-50/80 to-transparent pointer-events-none" />
                      )}
                    </div>

                    <div className="mt-6 flex justify-center relative z-10">
                      <button
                        onClick={() => setIsLyricsExpanded(!isLyricsExpanded)}
                        className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white font-bold text-base md:text-lg shadow-lg shadow-orange-500/25 hover:shadow-orange-500/40 transition-all duration-300 active:scale-95 cursor-pointer"
                      >
                        {isLyricsExpanded ? (
                          <>
                            {isHindi ? "कम दिखाएं" : "Show Less"}
                            <ChevronUp className="w-5 h-5" />
                          </>
                        ) : (
                          <>
                            {isHindi ? "और पढ़ें (Read More)" : "Read Full Lyrics"}
                            <ChevronDown className="w-5 h-5 animate-bounce" />
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* Roman Hindi Lyrics Section */}
                {hasContent(aarti.lyricsRoman) && (!isHindi || !aarti.lyricsHindi) && (
                  <div className="bg-gradient-to-br from-amber-50/60 via-orange-50/30 to-amber-50/50 rounded-[32px] p-8 md:p-12 shadow-[0_8px_30px_rgb(0,0,0,0.01)] border border-amber-200/50 relative group hover:shadow-[0_20px_50px_rgba(245,158,11,0.06)] hover:border-amber-300 transition-all duration-500">
                    {/* Decorative gold frame corners */}
                    <div className="absolute top-4 left-4 w-6 h-6 border-t-2 border-l-2 border-amber-400 opacity-60 group-hover:opacity-100 transition-opacity pointer-events-none" />
                    <div className="absolute top-4 right-4 w-6 h-6 border-t-2 border-r-2 border-amber-400 opacity-60 group-hover:opacity-100 transition-opacity pointer-events-none" />
                    <div className="absolute bottom-4 left-4 w-6 h-6 border-b-2 border-l-2 border-amber-400 opacity-60 group-hover:opacity-100 transition-opacity pointer-events-none" />
                    <div className="absolute bottom-4 right-4 w-6 h-6 border-b-2 border-r-2 border-amber-400 opacity-60 group-hover:opacity-100 transition-opacity pointer-events-none" />

                    <div className="flex items-center gap-3 mb-8">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-red-600 to-orange-500 flex items-center justify-center shadow-md shadow-orange-500/20">
                        <Music className="w-6 h-6 text-white" />
                      </div>
                      <h2 className="text-2xl md:text-3xl font-black text-stone-900">
                        {isHindi ? `${aarti.title.hindi || aarti.title.english} अंग्रेजी (Transliteration) में` : `${aarti.title.english} Transliteration Lyrics in English`}
                      </h2>
                    </div>

                    <div className={`relative transition-all duration-500 overflow-hidden ${!isRomanLyricsExpanded ? "max-h-[380px]" : "max-h-none"}`}>
                      {/<[a-z][\s\S]*>/i.test(aarti.lyricsRoman) ? (
                        <div
                          className="text-stone-700 leading-relaxed text-lg md:text-xl font-semibold italic text-center prose prose-stone max-w-none [&_p]:text-center [&_p]:mb-4 [&_p]:font-semibold [&_p]:text-stone-800 [&_p]:leading-loose"
                          dangerouslySetInnerHTML={{ __html: aarti.lyricsRoman }}
                        />
                      ) : (
                        <div className="space-y-4 text-center">
                          {aarti.lyricsRoman.split("\n").map((line: string, i: number) => (
                            <p key={i} className="text-lg md:text-xl font-semibold text-stone-800 leading-loose italic">
                              {line}
                            </p>
                          ))}
                        </div>
                      )}

                      {!isRomanLyricsExpanded && (
                        <div className="absolute bottom-0 left-0 right-0 h-44 bg-gradient-to-t from-amber-50/95 via-amber-50/80 to-transparent pointer-events-none" />
                      )}
                    </div>

                    <div className="mt-6 flex justify-center relative z-10">
                      <button
                        onClick={() => setIsRomanLyricsExpanded(!isRomanLyricsExpanded)}
                        className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white font-bold text-base md:text-lg shadow-lg shadow-orange-500/25 hover:shadow-orange-500/40 transition-all duration-300 active:scale-95 cursor-pointer"
                      >
                        {isRomanLyricsExpanded ? (
                          <>
                            {isHindi ? "कम दिखाएं" : "Show Less"}
                            <ChevronUp className="w-5 h-5" />
                          </>
                        ) : (
                          <>
                            {isHindi ? "और पढ़ें (Read More)" : "Read Full Lyrics"}
                            <ChevronDown className="w-5 h-5 animate-bounce" />
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                )}

                {/* English Meaning Section */}
                {hasContent(aarti.englishMeaning) && (
                  <div className="bg-white/90 backdrop-blur-md rounded-[32px] p-8 md:p-12 shadow-[0_8px_30px_rgb(0,0,0,0.015)] border border-orange-100/70 hover:shadow-[0_20px_50px_rgba(249,115,22,0.03)] hover:border-orange-200/50 transition-all duration-500">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-500 flex items-center justify-center shadow-md shadow-indigo-500/20">
                        <Languages className="w-6 h-6 text-white" />
                      </div>
                      <h2 className="text-2xl md:text-3xl font-black text-stone-900">
                        {isHindi ? `${aarti.title.hindi || aarti.title.english} का अर्थ और अनुवाद` : `Meaning & Translation of ${aarti.title.english}`}
                      </h2>
                    </div>
                    <div
                      className="text-stone-700 leading-relaxed text-lg prose prose-stone max-w-none [&_strong]:text-orange-950 [&_strong]:font-black [&_strong]:block [&_strong]:text-xl [&_strong]:mt-8 [&_strong]:mb-3 [&_strong]:border-l-4 [&_strong]:border-orange-500 [&_strong]:pl-3 [&_strong:first-of-type]:mt-2 [&_p]:mb-4"
                      dangerouslySetInnerHTML={{ __html: aarti.englishMeaning }}
                    />
                  </div>
                )}

                {/* Spiritual Significance */}
                {hasContent(aarti.spiritualSignificance) && (
                  <div className="bg-white/90 backdrop-blur-md rounded-[32px] p-8 md:p-12 shadow-[0_8px_30px_rgb(0,0,0,0.015)] border border-orange-100/70 hover:shadow-[0_20px_50px_rgba(249,115,22,0.03)] hover:border-orange-200/50 transition-all duration-500">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-red-500 flex items-center justify-center shadow-md shadow-orange-500/20">
                        <Flame className="w-6 h-6 text-white" />
                      </div>
                      <h2 className="text-2xl md:text-3xl font-black text-stone-900">
                        {isHindi ? `${aarti.title.hindi || aarti.title.english} का आध्यात्मिक महत्व` : `Spiritual Significance of ${aarti.title.english}`}
                      </h2>
                    </div>
                    <div
                      className="text-stone-700 leading-relaxed text-lg prose prose-stone max-w-none [&_strong]:text-orange-950 [&_strong]:font-black [&_strong]:block [&_strong]:text-xl [&_strong]:mt-8 [&_strong]:mb-3 [&_strong]:border-l-4 [&_strong]:border-orange-500 [&_strong]:pl-3 [&_strong:first-of-type]:mt-2 [&_p]:mb-4"
                      dangerouslySetInnerHTML={{ __html: aarti.spiritualSignificance }}
                    />
                  </div>
                )}

                {/* Benefits */}
                {hasContent(aarti.benefits) && (
                  <div className="bg-white/90 backdrop-blur-md rounded-[32px] p-8 md:p-12 shadow-[0_8px_30px_rgb(0,0,0,0.015)] border border-orange-100/70 hover:shadow-[0_20px_50px_rgba(249,115,22,0.03)] hover:border-orange-200/50 transition-all duration-500">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-rose-500 to-pink-500 flex items-center justify-center shadow-md shadow-rose-500/20">
                        <Heart className="w-6 h-6 text-white" />
                      </div>
                      <h2 className="text-2xl md:text-3xl font-black text-stone-900">
                        {isHindi ? `${aarti.title.hindi || aarti.title.english} गाने के लाभ` : `Benefits of Singing ${aarti.title.english}`}
                      </h2>
                    </div>
                    <ul className="space-y-4">
                      {aarti.benefits.map((benefit: string, i: number) => (
                        <li key={i} className="flex items-start gap-3.5 text-stone-700 text-lg leading-relaxed group/li">
                          <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 mt-2.5 shrink-0 shadow-xs group-hover/li:scale-120 transition-transform" />
                          <span>{benefit}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Best Time to Sing */}
                {hasContent(aarti.bestTime) && (
                  <div className="bg-white/90 backdrop-blur-md rounded-[32px] p-8 md:p-12 shadow-[0_8px_30px_rgb(0,0,0,0.015)] border border-orange-100/70 hover:shadow-[0_20px_50px_rgba(249,115,22,0.03)] hover:border-orange-200/50 transition-all duration-500">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-sky-500 to-blue-500 flex items-center justify-center shadow-md shadow-blue-500/20">
                        <Clock className="w-6 h-6 text-white" />
                      </div>
                      <h2 className="text-2xl md:text-3xl font-black text-stone-900">
                        {isHindi ? `${aarti.title.hindi || aarti.title.english} गाने का सबसे अच्छा समय` : `Best Time to Sing ${aarti.title.english}`}
                      </h2>
                    </div>
                    <div
                      className="text-stone-700 leading-relaxed text-lg prose prose-stone max-w-none [&_strong]:text-orange-950 [&_strong]:font-black [&_strong]:block [&_strong]:text-xl [&_strong]:mt-8 [&_strong]:mb-3 [&_strong]:border-l-4 [&_strong]:border-orange-500 [&_strong]:pl-3 [&_strong:first-of-type]:mt-2 [&_p]:mb-4"
                      dangerouslySetInnerHTML={{ __html: aarti.bestTime }}
                    />
                  </div>
                )}

                {/* How to Sing Correctly */}
                {hasContent(aarti.howToSing) && (
                  <div className="bg-white/90 backdrop-blur-md rounded-[32px] p-8 md:p-12 shadow-[0_8px_30px_rgb(0,0,0,0.015)] border border-orange-100/70 hover:shadow-[0_20px_50px_rgba(249,115,22,0.03)] hover:border-orange-200/50 transition-all duration-500">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center shadow-md shadow-violet-500/20">
                        <Music className="w-6 h-6 text-white" />
                      </div>
                      <h2 className="text-2xl md:text-3xl font-black text-stone-900">
                        {isHindi ? `${aarti.title.hindi || aarti.title.english} कैसे गाएं` : `How to Sing ${aarti.title.english}`}
                      </h2>
                    </div>
                    <div
                      className="text-stone-700 leading-relaxed text-lg prose prose-stone max-w-none [&_strong]:text-orange-950 [&_strong]:font-black [&_strong]:block [&_strong]:text-xl [&_strong]:mt-8 [&_strong]:mb-3 [&_strong]:border-l-4 [&_strong]:border-orange-500 [&_strong]:pl-3 [&_strong:first-of-type]:mt-2 [&_p]:mb-4"
                      dangerouslySetInnerHTML={{ __html: aarti.howToSing }}
                    />
                  </div>
                )}

                {/* Which Deity is Worshipped */}
                {hasContent(aarti.deityWorshipped) && (
                  <div className="bg-white/90 backdrop-blur-md rounded-[32px] p-8 md:p-12 shadow-[0_8px_30px_rgb(0,0,0,0.015)] border border-orange-100/70 hover:shadow-[0_20px_50px_rgba(249,115,22,0.03)] hover:border-orange-200/50 transition-all duration-500">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-teal-500 to-emerald-500 flex items-center justify-center shadow-md shadow-teal-500/20">
                        <Flame className="w-6 h-6 text-white" />
                      </div>
                      <h2 className="text-2xl md:text-3xl font-black text-stone-900">
                        {isHindi ? "इस भजन के माध्यम से किस देवता की पूजा की जाती है?" : "Which Deity is Worshipped Through This Bhajan?"}
                      </h2>
                    </div>
                    <div
                      className="text-stone-700 leading-relaxed text-lg prose prose-stone max-w-none [&_strong]:text-orange-950 [&_strong]:font-black [&_strong]:block [&_strong]:text-xl [&_strong]:mt-8 [&_strong]:mb-3 [&_strong]:border-l-4 [&_strong]:border-orange-500 [&_strong]:pl-3 [&_strong:first-of-type]:mt-2 [&_p]:mb-4"
                      dangerouslySetInnerHTML={{ __html: aarti.deityWorshipped }}
                    />
                  </div>
                )}

                {/* Festivals & Occasions */}
                {hasContent(aarti.festivals) && (
                  <div className="bg-white/90 backdrop-blur-md rounded-[32px] p-8 md:p-12 shadow-[0_8px_30px_rgb(0,0,0,0.015)] border border-orange-100/70 hover:shadow-[0_20px_50px_rgba(249,115,22,0.03)] hover:border-orange-200/50 transition-all duration-500">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-500 flex items-center justify-center shadow-md shadow-teal-500/20">
                        <Calendar className="w-6 h-6 text-white" />
                      </div>
                      <h2 className="text-2xl md:text-3xl font-black text-stone-900">
                        {isHindi ? "इस भजन को गाने के त्यौहार और अवसर" : "Festivals & Occasions to Sing This Bhajan"}
                      </h2>
                    </div>
                    <ul className="space-y-4">
                      {aarti.festivals.map((occasion: string, i: number) => (
                        <li key={i} className="flex items-start gap-3.5 text-stone-700 text-lg leading-relaxed group/li">
                          <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-r from-orange-500 to-amber-500 mt-2.5 shrink-0 shadow-xs group-hover/li:scale-120 transition-transform" />
                          <span>{occasion}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* What This Bhajan Teaches Us */}
                {hasContent(aarti.teachings) && (
                  <div className="bg-white/90 backdrop-blur-md rounded-[32px] p-8 md:p-12 shadow-[0_8px_30px_rgb(0,0,0,0.015)] border border-orange-100/70 hover:shadow-[0_20px_50px_rgba(249,115,22,0.03)] hover:border-orange-200/50 transition-all duration-500">
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-amber-500 to-yellow-500 flex items-center justify-center shadow-md shadow-orange-500/20">
                        <Award className="w-6 h-6 text-white" />
                      </div>
                      <h2 className="text-2xl md:text-3xl font-black text-stone-900">
                        {isHindi ? "यह भजन हमें क्या सिखाता है" : "What This Bhajan Teaches Us"}
                      </h2>
                    </div>
                    <div
                      className="text-stone-700 leading-relaxed text-lg prose prose-stone max-w-none [&_strong]:text-orange-950 [&_strong]:font-black [&_strong]:block [&_strong]:text-xl [&_strong]:mt-8 [&_strong]:mb-3 [&_strong]:border-l-4 [&_strong]:border-orange-500 [&_strong]:pl-3 [&_strong:first-of-type]:mt-2 [&_p]:mb-4"
                      dangerouslySetInnerHTML={{ __html: aarti.teachings }}
                    />
                  </div>
                )}

                {/* Listen Audio */}
                {/* {aarti.audioUrl && (
                <div className="bg-white rounded-[32px] p-8 md:p-12 shadow-sm border border-orange-100">
                  <div className="flex items-center gap-3 mb-6">
                    <div className="w-12 h-12 rounded-2xl bg-orange-100 flex items-center justify-center">
                      <Music className="w-6 h-6 text-orange-600" />
                    </div>
                    <h2 className="text-2xl md:text-3xl font-black text-stone-900">
                      Listen to {isHindi ? aarti.title.hindi : aarti.title.english} Audio
                    </h2>
                  </div>
                  <div className="bg-orange-50/50 p-6 rounded-2xl border border-orange-100 flex flex-col md:flex-row items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-orange-500 flex items-center justify-center text-white shrink-0">
                      <Volume2 className="w-6 h-6" />
                    </div>
                    <div className="flex-grow w-full">
                      <audio controls className="w-full">
                        <source src={aarti.audioUrl} type="audio/mpeg" />
                        Your browser does not support the audio element.
                      </audio>
                    </div>
                  </div>
                </div>
              )} */}





                {/* Frequently Asked Questions */}
                {aarti.faqs && aarti.faqs.length > 0 && (
                  <div className="bg-white/90 backdrop-blur-md rounded-[32px] p-8 md:p-12 shadow-[0_8px_30px_rgb(0,0,0,0.015)] border border-orange-100/70 hover:shadow-[0_20px_50px_rgba(249,115,22,0.03)] hover:border-orange-200/50 transition-all duration-500">
                    <div className="flex items-center gap-3 mb-8">
                      <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center shadow-md shadow-blue-500/20">
                        <HelpCircle className="w-6 h-6 text-white" />
                      </div>
                      <h2 className="text-2xl md:text-3xl font-black text-stone-900">
                        {isHindi ? "अक्सर पूछे जाने वाले प्रश्न (FAQs)" : "Frequently Asked Questions (FAQs)"}
                      </h2>
                    </div>
                    <div className="space-y-4">
                      {aarti.faqs.map((faq: any, i: number) => (
                        <div key={i} className="border border-orange-100/70 rounded-2xl bg-stone-50/20 overflow-hidden shadow-xs hover:border-orange-200/60 transition-all duration-300">
                          <h3 className="text-lg font-black text-stone-900 p-5 bg-stone-50/40 flex justify-between items-center select-none leading-snug">
                            {faq.question}
                          </h3>
                          <div className="p-5 border-t border-orange-50/40 text-stone-600 leading-relaxed text-base bg-white/40">
                            {faq.answer || "Answer not available."}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* LEGACY LAYOUT FALLBACK */
              <div className="space-y-10">
                {(() => {
                  const filtered = (aarti.sections || []).filter((section: any) => {
                    const headingEnglish = (section.heading?.english || "").toLowerCase();
                    const headingHindi = (section.heading?.hindi || "").toLowerCase();

                    if (isHindi) {
                      // Hindi Mode:
                      // 1. Hide if no Hindi content
                      const hasHindiContent = section.content?.hindi && section.content.hindi.filter((l: string) => l && l.trim() !== "").length > 0;
                      if (!hasHindiContent) return false;

                      // 2. Hide if heading specifically points to English / Roman / Transliteration
                      if (
                        headingEnglish.includes("english") ||
                        headingEnglish.includes("roman") ||
                        headingEnglish.includes("transliteration") ||
                        headingHindi.includes("अंग्रेजी") ||
                        headingHindi.includes("इंग्लिश")
                      ) {
                        return false;
                      }
                    } else {
                      // English Mode:
                      // 1. Hide if no English content
                      const hasEnglishContent = section.content?.english && section.content.english.filter((l: string) => l && l.trim() !== "").length > 0;
                      if (!hasEnglishContent) return false;

                      // 2. Hide if heading specifically points to Hindi
                      if (
                        headingEnglish.includes("hindi") ||
                        headingHindi.includes("हिंदी")
                      ) {
                        return false;
                      }
                    }
                    return true;
                  });

                  // Find index of last lyrics section
                  let lastLyricsIndex = -1;
                  let firstLyricsIndex = -1;
                  filtered.forEach((section: any, idx: number) => {
                    if (section.type === "lyrics" || section.type === "hinglish") {
                      lastLyricsIndex = idx;
                      if (firstLyricsIndex === -1) {
                        firstLyricsIndex = idx;
                      }
                    }
                  });

                  return (
                    <div className="space-y-12">
                      {firstLyricsIndex === -1 && renderVideoCard("block mb-12")}
                      {filtered.map((section: any, index: number) => {
                        const isLyrics = section.type === "lyrics" || section.type === "hinglish";
                        return (
                          <Fragment key={index}>
                            {index === firstLyricsIndex && renderVideoCard("block mb-12")}
                            <div
                              className={isLyrics
                                ? "bg-gradient-to-br from-amber-50/60 via-orange-50/30 to-amber-50/50 rounded-[32px] p-8 md:p-12 shadow-[0_8px_30px_rgb(0,0,0,0.01)] border border-amber-200/50 relative overflow-hidden group hover:shadow-[0_20px_50px_rgba(245,158,11,0.06)] hover:border-amber-300 transition-all duration-500"
                                : "bg-white/90 backdrop-blur-md rounded-[32px] p-8 md:p-12 shadow-[0_8px_30px_rgb(0,0,0,0.015)] border border-orange-100/70 hover:shadow-[0_20px_50px_rgba(249,115,22,0.03)] hover:border-orange-200/50 transition-all duration-500"
                              }
                            >
                              {isLyrics && (
                                <>
                                  {/* Decorative gold frame corners */}
                                  <div className="absolute top-4 left-4 w-6 h-6 border-t-2 border-l-2 border-amber-400 opacity-60 group-hover:opacity-100 transition-opacity pointer-events-none" />
                                  <div className="absolute top-4 right-4 w-6 h-6 border-t-2 border-r-2 border-amber-400 opacity-60 group-hover:opacity-100 transition-opacity pointer-events-none" />
                                  <div className="absolute bottom-4 left-4 w-6 h-6 border-b-2 border-l-2 border-amber-400 opacity-60 group-hover:opacity-100 transition-opacity pointer-events-none" />
                                  <div className="absolute bottom-4 right-4 w-6 h-6 border-b-2 border-r-2 border-amber-400 opacity-60 group-hover:opacity-100 transition-opacity pointer-events-none" />
                                </>
                              )}

                              {/* Heading */}
                              <div className="flex items-center gap-3 mb-8">
                                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-md ${
                                  isLyrics 
                                    ? "bg-gradient-to-br from-red-600 to-orange-500 shadow-orange-500/20" 
                                    : "bg-gradient-to-br from-orange-500 to-amber-500 shadow-orange-500/20"
                                }`}>
                                  {isLyrics ? (
                                    <Music className="w-6 h-6 text-white" />
                                  ) : (
                                    <Sparkles className="w-6 h-6 text-white" />
                                  )}
                                </div>

                                <div>
                                  <h2 className="text-2xl md:text-3xl font-black text-stone-900">
                                    {getDynamicSectionHeading(section, isHindi, aarti)}
                                  </h2>
                                </div>
                              </div>

                              {/* Content */}
                              <div className={isLyrics ? "space-y-4 text-center" : "space-y-5 text-left text-stone-700 leading-relaxed text-lg prose prose-stone max-w-none [&_strong]:text-orange-950 [&_strong]:font-black [&_strong]:block [&_strong]:text-xl [&_strong]:mt-8 [&_strong]:mb-3 [&_strong]:border-l-4 [&_strong]:border-orange-500 [&_strong]:pl-3 [&_strong:first-of-type]:mt-2 [&_p]:mb-4"}>
                                {(isHindi
                                  ? section.content.hindi
                                  : section.content.english
                                )?.map((line: string, i: number) => (
                                  <p
                                    key={i}
                                    className={
                                      isLyrics
                                        ? (section.type === "lyrics" 
                                            ? "text-lg md:text-2xl font-extrabold text-stone-900 leading-loose tracking-wide"
                                            : "text-lg md:text-xl font-semibold text-stone-800 leading-loose italic"
                                          )
                                        : "text-stone-700 leading-relaxed text-lg"
                                    }
                                  >
                                    {line}
                                  </p>
                                ))}
                              </div>
                            </div>
                          </Fragment>
                        );
                      })}
                    </div>
                  );
                })()}
              </div>
            )}
          </div>

          {/* Right Sidebar */}
          {hasSidebarContent && (
            <div className="w-full lg:w-[400px] shrink-0 space-y-8 lg:sticky lg:top-56">
            {/* Related Aartis */}
            {suggestedAartis.length > 0 && (
              <div className="bg-white rounded-[32px] p-6 shadow-sm border border-orange-100">
                <h2 className="text-xl font-black text-stone-900 mb-6 border-b pb-2">
                  {isHindi ? "संबंधित आरती" : "Related Aartis"}
                </h2>
                <div className="flex flex-col gap-6">
                  {suggestedAartis.map((item: any, i: number) => {
                    const isString = typeof item === 'string';
                    const slug = isString ? item : item.slug;
                    const foundRaw = isString ? allAartis.find((a: any) => a.slug === slug) : null;
                    const found = foundRaw ? getTranslatedAarti(foundRaw, isHindi) : null;

                    const title = found
                      ? (isHindi ? found.title?.hindi : found.title?.english) || found.title?.english || found.title?.hindi || ""
                      : isString ? formatSlug(item) : (typeof item.title === 'string' ? item.title : item.title?.english || "");

                    const deity = found
                      ? (isHindi ? found.deity?.hindi : found.deity?.english) || found.deity?.english || found.deity?.hindi || ""
                      : isString ? "" : (typeof item.deity === 'string' ? item.deity : item.deity?.english || "");

                    const thumbnail = found ? found.thumbnail : (isString ? "" : item.thumbnail);

                    return (
                      <div key={i} className="bg-[#FCF8F2] rounded-3xl overflow-hidden border border-orange-100 shadow-sm flex flex-col group hover:shadow-md transition-all duration-300">
                        <div className="h-40 overflow-hidden relative bg-amber-50">
                          {thumbnail ? (
                            <img src={thumbnail} alt={title} className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Flame className="w-10 h-10 text-orange-400" />
                            </div>
                          )}
                        </div>
                        <div className="p-5 flex-grow flex flex-col justify-between">
                          <div>
                            <h3 className="text-base font-bold text-stone-900 mb-1 leading-snug">{title}</h3>
                            {deity && <p className="text-orange-600 text-[10px] font-semibold mb-4 uppercase tracking-wider">{deity}</p>}
                          </div>
                          <a
                            href={`/bhajan-aarti/${slug}`}
                            className="inline-flex items-center justify-center w-full py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm transition-colors duration-300"
                          >
                            {isHindi ? "लिरिक्स पढ़ें" : "Read Lyrics"}
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Related Bhajans */}
            {suggestedBhajans.length > 0 && (
              <div className="bg-white rounded-[32px] p-6 shadow-sm border border-orange-100">
                <h2 className="text-xl font-black text-stone-900 mb-6 border-b pb-2">
                  {isHindi ? "संबंधित भजन" : "Related Bhajans"}
                </h2>
                <div className="flex flex-col gap-6">
                  {suggestedBhajans.map((item: any, i: number) => {
                    const isString = typeof item === 'string';
                    const slug = isString ? item : item.slug;
                    const foundRaw = isString ? allAartis.find((a: any) => a.slug === slug) : null;
                    const found = foundRaw ? getTranslatedAarti(foundRaw, isHindi) : null;

                    const title = found
                      ? (isHindi ? found.title?.hindi : found.title?.english) || found.title?.english || found.title?.hindi || ""
                      : isString ? formatSlug(item) : (typeof item.title === 'string' ? item.title : item.title?.english || "");

                    const deity = found
                      ? (isHindi ? found.deity?.hindi : found.deity?.english) || found.deity?.english || found.deity?.hindi || ""
                      : isString ? "" : (typeof item.deity === 'string' ? item.deity : item.deity?.english || "");
                    const thumbnail = found ? found.thumbnail : (isString ? "" : item.thumbnail);

                    return (
                      <div key={i} className="bg-[#FCF8F2] rounded-3xl overflow-hidden border border-orange-100 shadow-sm flex flex-col group hover:shadow-md transition-all duration-300">
                        <div className="h-40 overflow-hidden relative bg-amber-50">
                          {thumbnail ? (
                            <img src={thumbnail} alt={title} className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform duration-500" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center">
                              <Flame className="w-10 h-10 text-orange-400" />
                            </div>
                          )}
                        </div>
                        <div className="p-5 flex-grow flex flex-col justify-between">
                          <div>
                            <h3 className="text-base font-bold text-stone-900 mb-1 leading-snug">{title}</h3>
                            {deity && <p className="text-orange-600 text-[10px] font-semibold mb-4 uppercase tracking-wider">{deity}</p>}
                          </div>
                          <a
                            href={`/bhajan-aarti/${slug}`}
                            className="inline-flex items-center justify-center w-full py-2.5 rounded-xl bg-orange-500 hover:bg-orange-600 text-white font-bold text-sm transition-colors duration-300"
                          >
                            {isHindi ? "लिरिक्स पढ़ें" : "Read Lyrics"}
                          </a>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}


            {/* Related Temples */}
            {aarti.relatedTemples && aarti.relatedTemples.length > 0 && (
              <div className="bg-white rounded-[32px] p-6 shadow-sm border border-orange-100">
                <h2 className="text-xl font-black text-stone-900 mb-6 border-b pb-2">
                  Related Temples
                </h2>
                <div className="flex flex-col gap-6">
                  {aarti.relatedTemples.map((slugStr: string, i: number) => {
                    const found = allTemples.find((t: any) => t.slug === slugStr || t.slug === slugStr.replace(/-temple$/, '') || t.slug === slugStr + '-temple');
                    if (found) {
                      return (
                        <div key={i} className="h-full">
                          <TempleCard temple={found} />
                        </div>
                      );
                    }
                    return (
                      <div key={i} className="h-full flex items-center">
                        <a
                          href={`/temples/${slugStr}`}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-orange-50 hover:bg-orange-100 text-orange-700 font-bold border border-orange-100 text-sm transition-all duration-300 shadow-xs"
                        >
                          <span>{formatSlug(slugStr)}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Related Online Pujas */}
            {aarti.relatedPujas && aarti.relatedPujas.length > 0 && (
              <div className="bg-white rounded-[32px] p-6 shadow-sm border border-orange-100">
                <h2 className="text-xl font-black text-stone-900 mb-6 border-b pb-2">
                  Related Pujas
                </h2>
                <div className="flex flex-col gap-6">
                  {aarti.relatedPujas.map((slugStr: string, i: number) => {
                    const found = allPujas.find((p: any) => p.slug === slugStr || p.slug === slugStr.replace(/-puja$/, '') || p.slug === slugStr + '-puja');
                    if (found) {
                      return (
                        <div key={i} className="h-full">
                          <PujaCard
                            id={found.id || found._id}
                            slug={found.slug}
                            title={found.title}
                            image={found.image}
                            description={found.description}
                            imageFit={found.imageFit}
                            location={found.location}
                            category={found.category}
                            problemAddressed={found.problemAddressed}
                            festival={found.festival}
                            temple={found.temple}
                            isOnline={found.isOnline}
                            isTemple={found.isTemple}
                            isHome={found.isHome}
                          />
                        </div>
                      );
                    }
                    return (
                      <div key={i} className="h-full flex items-center">
                        <a
                          href={`/puja/${slugStr}`}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-orange-50 hover:bg-orange-100 text-orange-700 font-bold border border-orange-100 text-sm transition-all duration-300 shadow-xs"
                        >
                          <span>{formatSlug(slugStr)}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Related Prasadam */}
            {aarti.relatedPrasadam && aarti.relatedPrasadam.length > 0 && (
              <div className="bg-white rounded-[32px] p-6 shadow-sm border border-orange-100">
                <h2 className="text-xl font-black text-stone-900 mb-6 border-b pb-2">
                  Related Prasadam
                </h2>
                <div className="flex flex-col gap-6">
                  {aarti.relatedPrasadam.map((slugStr: string, i: number) => {
                    const found = allPrasadams.find((p: any) => p.slug === slugStr || p.slug === slugStr.replace(/-prasadam$/, '') || p.slug === slugStr + '-prasadam');
                    if (found) {
                      return (
                        <div key={i} className="h-full">
                          <PrasadamCard
                            id={found.id || found._id}
                            slug={found.slug}
                            title={found.title}
                            image={found.image}
                            description={found.description}
                            templeName={found.templeName}
                            location={found.location}
                            templeSlug={found.templeSlug}
                            temples={allTemples}
                          />
                        </div>
                      );
                    }
                    return (
                      <div key={i} className="h-full flex items-center">
                        <a
                          href={`/prasadam/${slugStr}`}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-orange-50 hover:bg-orange-100 text-orange-700 font-bold border border-orange-100 text-sm transition-all duration-300 shadow-xs"
                        >
                          <span>{formatSlug(slugStr)}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Related Chadhava */}
            {aarti.relatedChadhava && aarti.relatedChadhava.length > 0 && (
              <div className="bg-white rounded-[32px] p-6 shadow-sm border border-orange-100">
                <h2 className="text-xl font-black text-stone-900 mb-6 border-b pb-2">
                  Related Chadhava
                </h2>
                <div className="flex flex-col gap-6">
                  {aarti.relatedChadhava.map((slugStr: string, i: number) => {
                    const found = allChadhavas.find((c: any) => c.slug === slugStr || c.slug === slugStr.replace(/-chadhava$/, '') || c.slug === slugStr + '-chadhava');
                    if (found) {
                      return (
                        <div key={i} className="h-full">
                          <ChadhavaCard
                            offering={{
                              id: found.id || found._id,
                              slug: found.slug,
                              name: found.name || found.title || "",
                              image: found.image,
                              description: found.description,
                              templeName: found.templeName || found.temple || "",
                              tag: found.tag || ""
                            }}
                            onBook={(offering) => {
                              navigate(`/chadhava/${offering.slug || offering.id}`);
                            }}
                          />
                        </div>
                      );
                    }
                    return (
                      <div key={i} className="h-full flex items-center">
                        <a
                          href={`/chadhava/${slugStr}`}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-2xl bg-orange-50 hover:bg-orange-100 text-orange-700 font-bold border border-orange-100 text-sm transition-all duration-300 shadow-xs"
                        >
                          <span>{formatSlug(slugStr)}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </a>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
          )}
        </div>


      </main>

      <Footer />
    </div>
  );
};

export default AartiDetailPage;
