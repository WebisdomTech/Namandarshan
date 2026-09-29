/**
 * Utility to resolve high-performance WebP card thumbnails for Darshan items.
 * Preserves the original full-resolution image URL as fallback and for detail pages.
 */

const AVAILABLE_THUMBNAILS: Record<string, string> = {
  'vontimitta-kodandarama-swamy-temple-vipdarshan': '/images/darshan/vontimitta-kodandarama-swamy-temple-vipdarshan-400.webp',
  'sabarimala-sastha-temple-pathanamthitta-vipdarshan': '/images/darshan/sabarimala-sastha-temple-pathanamthitta-vipdarshan-400.webp',
  'ram-mandir-darshan-vipdarshan': '/images/darshan/ram-mandir-darshan-vipdarshan-400.webp',
  'trinetra-ganesha-temple-vipdarshan': '/images/darshan/trinetra-ganesha-temple-vipdarshan-400.webp',
  'shiva-and-krishna-temple-bur-dubai-vipdarshan': '/images/darshan/shiva-and-krishna-temple-bur-dubai-vipdarshan-400.webp',
  'baps-hindu-mandir-abu-dhabi-vipdarshan': '/images/darshan/baps-hindu-mandir-abu-dhabi-vipdarshan-400.webp',
  'awakening-at-borobudur-temple-vipdarshan': '/images/darshan/awakening-at-borobudur-temple-vipdarshan-400.webp',
  'prambanan-temple-vipdarshan': '/images/darshan/prambanan-temple-vipdarshan-400.webp',
  'tanah-lot-temple-vipdarshan': '/images/darshan/tanah-lot-temple-vipdarshan-400.webp',
  'besakih-great-temple-vipdarshan': '/images/darshan/besakih-great-temple-vipdarshan-400.webp',
  'uluwatu-temple-bali-vipdarshan': '/images/darshan/uluwatu-temple-bali-vipdarshan-400.webp',
  'brihadeswara-temple-vipdarshan': '/images/darshan/brihadeswara-temple-vipdarshan-400.webp',
  'pura-ulun-danu-bratan--the-floating-temple-of-bali-vipdarshan': '/images/darshan/pura-ulun-danu-bratan--the-floating-temple-of-bali-vipdarshan-400.webp',
  'pura-ulun-danu-bratan-the-floating-temple-of-bali-vipdarshan': '/images/darshan/pura-ulun-danu-bratan--the-floating-temple-of-bali-vipdarshan-400.webp',
  'goa-gajah--the-mystical-elephant-cave-of-bali-vipdarshan': '/images/darshan/goa-gajah--the-mystical-elephant-cave-of-bali-vipdarshan-400.webp',
  'goa-gajah-the-mystical-elephant-cave-of-bali-vipdarshan': '/images/darshan/goa-gajah--the-mystical-elephant-cave-of-bali-vipdarshan-400.webp',
  'divine-darshan-at-shri-shantadurga-temple-vipdarshan': '/images/darshan/divine-darshan-at-shri-shantadurga-temple-vipdarshan-400.webp',
  'divine-darshan-at-sri-peddamma-thalli-temple-vipdarshan': '/images/darshan/divine-darshan-at-sri-peddamma-thalli-temple-vipdarshan-400.webp',
  'chilkur-balaji-temple-visa-balaji-vipdarshan': '/images/darshan/chilkur-balaji-temple-visa-balaji-vipdarshan-400.webp',
  'mansa-devi-temple-vipdarshan': '/images/darshan/mansa-devi-temple-vipdarshan-400.webp',
  'rangji-temple-vipdarshan': '/images/darshan/rangji-temple-vipdarshan-400.webp',
  'shahji-temple-vipdarshan': '/images/darshan/shahji-temple-vipdarshan-400.webp',
  'divine-darshan-at-nathdwara-shrinathji-temple-vipdarshan': '/images/darshan/divine-darshan-at-nathdwara-shrinathji-temple-vipdarshan-400.webp',
  'divine-darshan-at-shree-krishna-janmabhoomi-vipdarshan': '/images/darshan/divine-darshan-at-shree-krishna-janmabhoomi-vipdarshan-400.webp',
};

/**
 * Returns an optimized 400px WebP thumbnail for cards if available,
 * otherwise returns the original image URL.
 */
export const getDarshanThumbnailUrl = (slug?: string, originalUrl?: string): string => {
  if (!originalUrl) return "";
  if (!slug) return originalUrl;

  const cleanSlug = slug.toLowerCase().trim();
  if (AVAILABLE_THUMBNAILS[cleanSlug]) {
    return AVAILABLE_THUMBNAILS[cleanSlug];
  }

  // Also check without double hyphens if slug differs
  const normalizedSlug = cleanSlug.replace(/--+/g, "-");
  if (AVAILABLE_THUMBNAILS[normalizedSlug]) {
    return AVAILABLE_THUMBNAILS[normalizedSlug];
  }

  return originalUrl;
};
