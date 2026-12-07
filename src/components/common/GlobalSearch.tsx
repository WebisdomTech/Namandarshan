import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Search, Loader2 } from "lucide-react";
import { getApiUrl } from "@/utils/api";
import { isHiddenDarshanResult } from "@/utils/darshanVisibility";

interface SearchResult {
    title: string;
    url: string;
    category: string;
}

const STATIC_PAGES: SearchResult[] = [
    { title: "Home", url: "/", category: "Page" },
    { title: "About Us", url: "/about-us", category: "Page" },
    { title: "Gallery", url: "/gallery", category: "Page" },
    { title: "Referral Program", url: "/referral", category: "Page" },
    { title: "AI Yatra Planner", url: "/ai-yatra-planner", category: "Tool" },
    { title: "Exclusive Packages", url: "/exclusive-temple-darshan-packeges", category: "Service" },
    { title: "Volunteer", url: "/volunteer", category: "Page" },
    // Yatras
    { title: "Yatra Packages", url: "/yatra", category: "Service" },
    { title: "Shirdi Yatra", url: "/shirdi-yatra", category: "Yatra" },
    { title: "Char Dham Yatra", url: "/char-dham-yatra", category: "Yatra" },
    { title: "Kedarnath Yatra", url: "/kedarnath-yatra", category: "Yatra" },
    { title: "Ayodhya Yatra", url: "/ayodhya-yatra", category: "Yatra" },
    { title: "Vrindavan Yatra", url: "/vrindavan-yatra", category: "Yatra" },
    { title: "Jagannath Yatra", url: "/jagannath-yatra", category: "Yatra" },

    // Main Services
    { title: "Temples", url: "/temples", category: "Service" },
    { title: "Darshan Booking", url: "/darshan", category: "Service" },
    { title: "Puja Services", url: "/puja", category: "Service" },
    { title: "Prasadam", url: "/prasadam", category: "Service" },
    { title: "Online Chadhava", url: "/chadhava", category: "Service" },
    { title: "Astro Services", url: "/astro-naman", category: "Service" },
    { title: "Live Darshan", url: "/live-darshan", category: "Service" },

    // Blogs
    { title: "Blog Home", url: "/blogs", category: "Blog" },
    { title: "Legend of Kedarnath", url: "/blogs/legend-of-kedarnath", category: "Blog" },
    { title: "Mysteries of Jagannath Puri", url: "/blogs/mysteries-of-jagannath-puri", category: "Blog" },
    { title: "Kedarnath History & Legend", url: "/blog/kedarnath-temple-yatra-history-legend", category: "Blog" },
    { title: "Ram Mandir History", url: "/blog/ram-mandir-ayodhya-history-darshan-guide", category: "Blog" },
    { title: "Tirupati Balaji Mystery", url: "/blog/tirupati-balaji-darshan-booking-laddu-mystery", category: "Blog" },
    { title: "Golden Temple Guide", url: "/blog/golden-temple-amritsar-history-langar-guide", category: "Blog" },
    { title: "Chardham Medical Tips", url: "/blog/chardham-yatra-medical-tips-packing-guide", category: "Blog" },
    { title: "Kashi Vishwanath Guide", url: "/blog/kashi-vishwanath-moksha-ganga-aarti-guide", category: "Blog" },
    { title: "Mahakaleshwar Bhasma Aarti", url: "/blog/mahakaleshwar-ujjain-jyotirlinga-bhasma-aarti", category: "Blog" },
    { title: "Shirdi Sai Baba Promises", url: "/blog/shirdi-sai-baba-11-vachan-promises-meaning", category: "Blog" },

    // Legal
    { title: "Terms & Conditions", url: "/terms-conditions", category: "Page" },
    { title: "Privacy Policy", url: "/privacy-policy", category: "Page" },
    { title: "News & Events", url: "/news-events", category: "Page" },
];

// In-memory caches to prevent redundant network flooding
const searchResultsCache = new Map<string, SearchResult[]>();

let cachedCatalog: {
    darshan: any[];
    temples: any[];
    prasadam: any[];
    chadhava: any[];
    pujas: any[];
} | null = null;
let catalogFetchPromise: Promise<NonNullable<typeof cachedCatalog>> | null = null;

const loadCatalog = async (): Promise<NonNullable<typeof cachedCatalog>> => {
    if (cachedCatalog) return cachedCatalog;
    if (!catalogFetchPromise) {
        catalogFetchPromise = (async () => {
            const [darshanRes, templeRes, prasadamRes, chadhavaRes, pujaRes] = await Promise.allSettled([
                fetch(getApiUrl('/api/darshan')).then(res => res.json()),
                fetch(getApiUrl('/api/temples')).then(res => res.json()),
                fetch(getApiUrl('/api/prasadams')).then(res => res.json()).catch(() => fetch(getApiUrl('/api/prasadam')).then(r => r.json())),
                fetch(getApiUrl('/api/chadhava')).then(res => res.json()),
                fetch(getApiUrl('/api/pujas')).then(res => res.json())
            ]);

            const getArray = (res: PromiseSettledResult<any>) => {
                if (res.status === 'fulfilled') {
                    if (Array.isArray(res.value)) return res.value;
                    if (Array.isArray(res.value?.data)) return res.value.data;
                }
                return [];
            };

            const data = {
                darshan: getArray(darshanRes),
                temples: getArray(templeRes),
                prasadam: getArray(prasadamRes),
                chadhava: getArray(chadhavaRes),
                pujas: getArray(pujaRes)
            };

            if (data.darshan.length > 0 || data.temples.length > 0 || data.chadhava.length > 0) {
                cachedCatalog = data;
            }
            return data;
        })().finally(() => {
            catalogFetchPromise = null;
        });
    }
    return catalogFetchPromise;
};

const GlobalSearch = ({ className, placeholder = "Search city, package, panditji..." }: { className?: string, placeholder?: string }) => {
    const [query, setQuery] = useState("");
    const [results, setResults] = useState<SearchResult[]>([]);
    const [isOpen, setIsOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(false);
    const wrapperRef = useRef<HTMLDivElement>(null);
    const navigate = useNavigate();

    // Close on click outside
    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [wrapperRef]);

    useEffect(() => {
        const trimmed = query.trim().toLowerCase();
        if (trimmed.length < 2) {
            setResults([]);
            setIsLoading(false);
            return;
        }

        // Return immediately if results for this exact query are already cached
        if (searchResultsCache.has(trimmed)) {
            setResults(searchResultsCache.get(trimmed)!);
            setIsOpen(true);
            setIsLoading(false);
            return;
        }

        const abortController = new AbortController();

        const fetchResults = async () => {
            setIsLoading(true);
            setIsOpen(true);

            try {
                // 1. Filter Static Pages (instant)
                const staticResults = STATIC_PAGES.filter(page =>
                    page.title.toLowerCase().includes(trimmed)
                );

                // 2. Try Backend Search API first (Point 3: /api/search)
                try {
                    const serverRes = await fetch(getApiUrl(`/api/search?q=${encodeURIComponent(trimmed)}`), {
                        signal: abortController.signal
                    });
                    if (serverRes.ok) {
                        const serverData = await serverRes.json();
                        if (Array.isArray(serverData)) {
                            const visibleServerData = serverData.filter((item: SearchResult) => !isHiddenDarshanResult(item));
                            const combined = [...staticResults, ...visibleServerData];
                            searchResultsCache.set(trimmed, combined);
                            if (!abortController.signal.aborted) {
                                setResults(combined);
                                setIsLoading(false);
                            }
                            return;
                        }
                    }
                } catch (apiErr: any) {
                    if (apiErr.name === 'AbortError') return;
                    // Fall back to client catalog search if backend /api/search isn't deployed yet
                }

                if (abortController.signal.aborted) return;

                // 3. Fallback: Search using in-memory cached catalog (Point 1: Caching)
                const catalog = await loadCatalog();
                if (abortController.signal.aborted) return;

                const dynamicResults: SearchResult[] = [];
                const processItems = (items: any[], category: string, urlPrefix: string) => {
                    items.forEach((item: any) => {
                        const name = (item.name || item.title || '').toLowerCase();
                        const location = (item.location || item.templeName || item.temple || '').toLowerCase();
                        if (name.includes(trimmed) || location.includes(trimmed)) {
                            dynamicResults.push({
                                title: item.name || item.title,
                                url: `${urlPrefix}/${item.slug || item.id}`,
                                category: category
                            });
                        }
                    });
                };

                processItems(catalog.darshan.filter((item: any) => !isHiddenDarshanResult({ ...item, category: "Darshan" })), "Darshan", "/darshan");
                processItems(catalog.temples, "Temple", "/temples");
                processItems(catalog.prasadam, "Prasadam", "/prasadam");
                processItems(catalog.chadhava, "Chadhava", "/chadhava");
                processItems(catalog.pujas, "Puja", "/puja");

                const combined = [...staticResults, ...dynamicResults];
                searchResultsCache.set(trimmed, combined);

                if (!abortController.signal.aborted) {
                    setResults(combined);
                }
            } catch (error: any) {
                if (error.name === 'AbortError') return;
                console.error("Search error:", error);
                setResults(STATIC_PAGES.filter(page =>
                    page.title.toLowerCase().includes(trimmed)
                ));
            } finally {
                if (!abortController.signal.aborted) {
                    setIsLoading(false);
                }
            }
        };

        const timeoutId = setTimeout(fetchResults, 300); // 300ms debounce
        return () => {
            clearTimeout(timeoutId);
            abortController.abort(); // Point 2: Cancel pending search if user types again
        };
    }, [query]);

    const handleSelect = (url: string) => {
        navigate(url);
        setIsOpen(false);
        setQuery("");
    };

    return (
        <div ref={wrapperRef} className={`relative ${className}`}>
            <div className="relative w-full">
                <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onFocus={() => {
                        if (query.length >= 2) setIsOpen(true);
                    }}
                    placeholder={placeholder}
                    className="w-full h-11 pl-4 pr-12 rounded-full border border-border bg-secondary/50 focus:bg-white focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all"
                />
                <button className="absolute right-1 top-1/2 -translate-y-1/2 h-9 w-9 rounded-full bg-primary text-primary-foreground flex items-center justify-center hover:bg-primary/90 transition-colors pointer-events-none">
                    {isLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
                </button>
            </div>

            {isOpen && results.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-border max-h-96 overflow-y-auto z-50">
                    <div className="py-2">
                        {results.map((result, index) => (
                            <button
                                key={index}
                                onClick={() => handleSelect(result.url)}
                                className="w-full text-left px-4 py-3 hover:bg-secondary/50 transition-colors flex items-center justify-between group border-b border-border/50 last:border-0"
                            >
                                <span className="font-medium text-foreground group-hover:text-primary transition-colors">
                                    {result.title}
                                </span>
                                <span className="text-xs text-muted-foreground bg-secondary px-2 py-1 rounded-full uppercase tracking-wider">
                                    {result.category}
                                </span>
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {isOpen && query.length >= 2 && results.length === 0 && !isLoading && (
                <div className="absolute top-full left-0 right-0 mt-2 bg-white rounded-xl shadow-xl border border-border p-4 text-center text-muted-foreground z-50">
                    No results found for "{query}"
                </div>
            )}
        </div>
    );
};

export default GlobalSearch;
