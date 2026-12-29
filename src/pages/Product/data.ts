export interface ProductData {
  id: string;
  slug: string;
  name: string;
  title: string;
  brand: string;
  category: string;
  description: string;
  price: number;
  originalPrice: number;
  discount: string;
  ratingValue: number;
  reviewCount: number;
  image: string;
  url: string;
  inclusions: string[];
  significance: { item: string; description: string }[];
}

export const PRODUCTS_DATA: ProductData[] = [
  {
    id: "om-shanthi-parijata-pure-puja-oil",
    slug: "om-shanthi-parijata-pure-puja-oil",
    name: "Parijatha Pure Puja Oil",
    title: "Om Shanthi Parijatha Pure Puja Oil (500ml)",
    brand: "Om Shanthi",
    category: "Puja Oil",
    description:
      "Om Shanthi Pure Puja Oil is a blend of five sacred puja oils - Coconut, Rice Bran, Sesame (Til), Castor and Mahua, infused with delicate Parijatha fragrance. Formulated for long-lasting, smoke-free diya lighting.",
    price: 130,
    originalPrice: 160,
    discount: "19% OFF",
    ratingValue: 4.77,
    reviewCount: 199,
    image: "https://cycle.in/cdn/shop/files/Puja-Oil-800x800.webp?v=1708682666",
    url: "https://www.namankart.com/product",
    inclusions: [
      "5 Sacred Oils Blend: Coconut, Sesame (Til), Rice Bran, Castor & Mahua",
      "100% Pure Natural Parijatha (Night-Flowering Jasmine) Aroma",
      "Spill-Proof & Leak-Resistant 500ml Bottle",
      "Clean-Burning & Smoke-Free Formula for Daily Diya Lighting",
    ],
    significance: [
      {
        item: "Five Sacred Oils (Pancha Deepam)",
        description:
          "Lighting deepam with five sacred oils removes negative cosmic energy, inviting prosperity, health, and spiritual clarity into the home.",
      },
      {
        item: "Parijatha Divine Fragrance",
        description:
          "Derived from the celestial Kalpavriksha tree, Parijatha fragrance evokes deep meditative focus during daily morning & evening worship.",
      },
    ],
  },
  {
    id: "brass-krishna-idol",
    slug: "brass-krishna-idol",
    name: "Brass Krishna with Flute (5 inch)",
    title: "Handcrafted Solid Brass Lord Krishna Idol (5 inch)",
    brand: "NamanKart Crafts",
    category: "Brass Deities",
    description:
      "Hand-crafted solid brass Lord Krishna idol with intricate flute detailing and lotus pedestal, sanctified for home worship and sacred altar spaces.",
    price: 2299,
    originalPrice: 2999,
    discount: "23% OFF",
    ratingValue: 4.8,
    reviewCount: 215,
    image:
      "https://res.cloudinary.com/hrtldntt/image/upload/f_auto,q_auto,w_400,c_limit/v1785927569/namankart/products/6a60b79847a3b4beb948511c/img-1785927566786-1.png",
    url: "https://www.namankart.com/product/brass-krishna-idol",
    inclusions: [
      "5-Inch Heavy Solid Brass Lord Krishna Idol",
      "Hand-Engraved Detachable Brass Flute",
      "Carved Lotus Pedestal Stand",
      "Temple-Sanctified Protective Coating",
    ],
    significance: [
      {
        item: "Vastu Harmony & Peace",
        description:
          "Placing Lord Krishna at home promotes family affection, dissolves disputes, and radiates joyful divine energy.",
      },
      {
        item: "Unadulterated Brass Energy",
        description:
          "Brass naturally conducts high-frequency spiritual vibrations, making it the ideal metal for home mandirs.",
      },
    ],
  },
  {
    id: "puja-thali-set",
    slug: "puja-thali-set",
    name: "Brass Puja Thali Set (9 piece)",
    title: "Traditional 9-Piece Brass Puja Thali Set",
    brand: "NamanKart Crafts",
    category: "Copper & Brass",
    description:
      "Traditional 9-piece solid brass puja thali set complete with diya, bell, kalash, incense holder, and ritual katoris for daily devotional offerings.",
    price: 1099,
    originalPrice: 1499,
    discount: "27% OFF",
    ratingValue: 4.7,
    reviewCount: 214,
    image:
      "https://res.cloudinary.com/hrtldntt/image/upload/f_auto,q_auto,w_400,c_limit/v1785912716/namankart/products/6a60b79847a3b4beb9485113/img-1785912714550-1.png",
    url: "https://www.namankart.com/product/puja-thali-set",
    inclusions: [
      "Heavy Carved Brass Thali (Plate)",
      "Traditional Brass Diya (Oil Lamp)",
      "Divine Resonance Brass Ghanti (Bell)",
      "Holy Water Kalash / Lota",
      "Incense & Dhoop Stick Holder",
      "Roli, Kumkum & Chandan Bowls (4 Katoris)",
    ],
    significance: [
      {
        item: "Complete Vedic Puja Assembly",
        description:
          "Includes all 9 sacred elements required to execute traditional Shodashopachara deity worship flawlessly.",
      },
      {
        item: "Auspicious Metal Purity",
        description:
          "Brass retains spiritual purity across generations and elevates ambient devotion during festive rituals.",
      },
    ],
  },
  {
    id: "rudraksha-5-mukhi-mala",
    slug: "rudraksha-5-mukhi-mala",
    name: "5 Mukhi Rudraksha Mala",
    title: "Authentic 5 Mukhi Nepal Rudraksha Mala (108+1 Beads)",
    brand: "NamanKart Sacred",
    category: "Rudraksha & Malas",
    description:
      "Authentic 108+1 bead 5 Mukhi Nepal Rudraksha Mala for meditation, focus, stress relief, and spiritual protection, accompanied by lab certification.",
    price: 1499,
    originalPrice: 1799,
    discount: "17% OFF",
    ratingValue: 4.8,
    reviewCount: 164,
    image:
      "https://res.cloudinary.com/hrtldntt/image/upload/f_auto,q_auto,w_400,c_limit/v1785905532/namankart/products/6a7050d3921bcb0def1baafd/img-1785905529549-1.png",
    url: "https://www.namankart.com/product/rudraksha-5-mukhi-mala",
    inclusions: [
      "108+1 Hand-Sorted 5 Mukhi Nepal Rudraksha Beads",
      "Pure Silk Tassel & Durable Knotting Thread",
      "Lab Test Certificate of Gemological Authenticity",
      "Protective Sacred Cotton Pouch",
    ],
    significance: [
      {
        item: "Lord Kalagni Rudra Blessings",
        description:
          "5 Mukhi Rudraksha is blessed by Lord Shiva himself, boosting self-discipline, mental calmness, and inner awakening.",
      },
      {
        item: "Holistic Health & Protection",
        description:
          "Protects against negative psychic influences, helps balance blood pressure, and stills the busy mind during mantra japa.",
      },
    ],
  },
  {
    id: "bhagavad-gita-book",
    slug: "bhagavad-gita-book",
    name: "Bhagavad Gita (Hindi/English)",
    title: "Shrimad Bhagavad Gita Deluxe Hardbound Edition",
    brand: "NamanKart",
    category: "Books & Idols",
    description:
      "Complete deluxe edition of Shrimad Bhagavad Gita with Sanskrit shlokas, line-by-line Hindi translation & English commentary.",
    price: 449,
    originalPrice: 599,
    discount: "25% OFF",
    ratingValue: 4.5,
    reviewCount: 86,
    image:
      "https://res.cloudinary.com/hrtldntt/image/upload/f_auto,q_auto,w_400,c_limit/v1785990873/namankart/products/6a60b79847a3b4beb948511d/img-1785990871459-1.png",
    url: "https://www.namankart.com/product/bhagavad-gita-book",
    inclusions: [
      "Hardbound Gold-Foil Embossed Edition",
      "All 700 Original Sanskrit Verses",
      "Simple Hindi Translation & Deep English Commentary",
      "Satin Ribbon Bookmark",
    ],
    significance: [
      {
        item: "Eternal Universal Wisdom",
        description:
          "The supreme dialogue between Lord Krishna and Arjuna offering immortal guidance for life, karma, and spiritual peace.",
      },
      {
        item: "Daily Spiritual Reading",
        description:
          "Reading even a single chapter daily purifies the intellect, dispels anxiety, and brings divine wisdom into home life.",
      },
    ],
  },
  {
    id: "jagannath-idol",
    slug: "jagannath-idol",
    name: "Jagannath Idol",
    title: "Lord Jagannath Idol for Home Altar",
    brand: "NamanKart",
    category: "Books & Idols",
    description:
      "Lord Jagannath idol for daily home altar worship, hand-crafted according to revered Puri temple iconography.",
    price: 270,
    originalPrice: 799,
    discount: "66% OFF",
    ratingValue: 4.5,
    reviewCount: 95,
    image:
      "https://res.cloudinary.com/hrtldntt/image/upload/f_auto,q_auto,w_400,c_limit/v1787565054/namankart/products/6a8c1232d31cea3f31f50cd8/img-1787565051200-1.png",
    url: "https://www.namankart.com/product/jagannath-idol",
    inclusions: [
      "Hand-Painted Lord Jagannath Idol",
      "Vivid Non-Toxic Temple Paints",
      "Protective Wooden Base Stand",
      "Puri Temple Consecrated Pouch",
    ],
    significance: [
      {
        item: "Lord of the Universe (Jagannath)",
        description:
          "Invites the boundless compassion and joy of Lord Jagannath into your residence, warding off food shortages and sorrow.",
      },
      {
        item: "Mahaprasadam Tradition",
        description:
          "Connects your daily home prayers directly with the eternal cosmic darshan of Sri Kshetra Puri Dham.",
      },
    ],
  },
  {
    id: "puja-samagri-kit",
    slug: "puja-samagri-kit",
    name: "Diwali Puja Samagri Kit",
    title: "Complete Diwali Laxmi Puja Samagri Kit",
    brand: "NamanKart",
    category: "Combo Packs",
    description:
      "Complete Laxmi & Diwali Puja Samagri Kit with incense, camphor, kumkum, turmeric, akshat, attar & sacred ritual essentials.",
    price: 899,
    originalPrice: 1199,
    discount: "25% OFF",
    ratingValue: 4.5,
    reviewCount: 142,
    image:
      "https://res.cloudinary.com/hrtldntt/image/upload/v1789649916/namankart/products/535dbcb5-49a3-4942-a766-fced5f78f73c/img-1789649915907-1.webp",
    url: "https://www.namankart.com/product/puja-samagri-kit",
    inclusions: [
      "Pure Cow Ghee Diya Wicks & Natural Camphor",
      "Organic Roli-Kumkum, Haldi & Sacred Akshat",
      "Natural Sandalwood & Rose Attar Bottle",
      "Laxmi-Ganesh Puja Yantra & Red Mauli Thread",
      "Dhoop Cone & Herbal Agarbatti Pack",
    ],
    significance: [
      {
        item: "Complete Laxmi-Ganesh Pujan",
        description:
          "Contains all 30+ pure ritual ingredients needed to conduct Deepawali Pujan smoothly without missing anything.",
      },
      {
        item: "Purity & Prosperity",
        description:
          "100% pure, natural, and chemical-free items that invoke Goddess Lakshmi's permanent residence and wealth.",
      },
    ],
  },
  {
    id: "navratri-puja-samagri-kit",
    slug: "navratri-puja-samagri-kit",
    name: "Navratri Pujan Samagri Kit",
    title: "Shubhaarambh Navratri Pujan Samagri Kit",
    brand: "NamanKart",
    category: "Combo Packs",
    description:
      "Complete Shubhaarambh Navratri Pujan Samagri Kit for Durga Puja, Ghat Sthapana & 9-day holy rituals.",
    price: 899,
    originalPrice: 1199,
    discount: "25% OFF",
    ratingValue: 4.5,
    reviewCount: 120,
    image:
      "https://res.cloudinary.com/hrtldntt/image/upload/f_auto,q_auto,w_400,c_limit/v1789650440/namankart/products/b8cb75de-8392-4f4c-a8b1-8e320ca219ec/img-1789650439009-1.webp",
    url: "https://www.namankart.com/product/navratri-puja-samagri-kit",
    inclusions: [
      "Ghat Sthapana Kalash & Clay Earthen Diya",
      "Saptadhanya (7 Sacred Germinating Grains)",
      "Maa Durga Red Chunri & Full Shringar Kit",
      "Sacred Dry Fruits & Mishri Prasad Packs",
      "Laung, Elaichi, Supari & Hawan Samagri",
    ],
    significance: [
      {
        item: "Navdurga Grace & Protection",
        description:
          "Curated specifically for 9 days of Ghat Sthapana and Akhand Jyoti lighting for victory over all obstacles.",
      },
      {
        item: "Authentic Ritual Sanctity",
        description:
          "Prepared under strict Vedic cleanliness guidelines to maintain the divine sanctity of Mother Durga's worship.",
      },
    ],
  },
];
