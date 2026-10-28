export interface DiwaliPackage {
  id: string;
  name: string;
  hindiName: string;
  tagline: string;
  priceINR: number;
  currencyEquivalents: {
    USD: number;
    SGD: number;
    GBP: number;
    CAD: number;
    AED: number;
    AUD: number;
    EUR: number;
  };
  duration: string;
  priestCount: string;
  isPopular?: boolean;
  bestFor: string;
  locationsSupported: string;
  deities: string[];
  keyHighlights: string[];
  inclusions: string[];
  samagriSupplied: string[];
  devoteeArrangements: string[];
  businessSpecialAddon?: string;
}

export interface CountryConfig {
  code: string;
  name: string;
  flag: string;
  currency: "SGD" | "GBP" | "CAD" | "USD" | "AED" | "AUD" | "EUR";
  currencySymbol: string;
  muhuratWindow: string;
  timezone: string;
  customsNote: string;
  deliveryAvailable: boolean;
  offlinePriestAvailable: boolean;
  popularCities: string[];
}

export const COUNTRIES_CONFIG: CountryConfig[] = [
  {
    code: "SG",
    name: "Singapore",
    flag: "🇸🇬",
    currency: "SGD",
    currencySymbol: "S$",
    muhuratWindow: "07:15 PM – 09:20 PM SGT",
    timezone: "UTC+8 (Singapore Standard Time)",
    customsNote: "Strict plant/seed import controls. High-grade Vedic substitutes and consecrated brass yantras provided for ritual authenticity.",
    deliveryAvailable: true,
    offlinePriestAvailable: true,
    popularCities: ["Singapore Central", "Jurong", "Tampines", "Woodlands", "Marine Parade"]
  },
  {
    code: "UK",
    name: "United Kingdom",
    flag: "🇬🇧",
    currency: "GBP",
    currencySymbol: "£",
    muhuratWindow: "05:40 PM – 07:45 PM GMT/BST",
    timezone: "UTC+0 / UTC+1 (London Time)",
    customsNote: "UK customs regulations permit dry sacred samagri. Consecrated silver coins & yantras delivered safely.",
    deliveryAvailable: true,
    offlinePriestAvailable: true,
    popularCities: ["London", "Leicester", "Birmingham", "Manchester", "Harrow", "Slough"]
  },
  {
    code: "CA",
    name: "Canada",
    flag: "🇨🇦",
    currency: "CAD",
    currencySymbol: "C$",
    muhuratWindow: "06:10 PM – 08:15 PM EDT / PDT",
    timezone: "EDT (Toronto) / PDT (Vancouver)",
    customsNote: "Canadian Food Inspection Agency restricts raw seeds. We supply customs-compliant sacred substitutes for Kamal Gatta and raw paddy.",
    deliveryAvailable: true,
    offlinePriestAvailable: true,
    popularCities: ["Greater Toronto Area (Brampton, Mississauga)", "Vancouver", "Calgary", "Ottawa"]
  },
  {
    code: "US",
    name: "United States",
    flag: "🇺🇸",
    currency: "USD",
    currencySymbol: "$",
    muhuratWindow: "06:00 PM – 08:30 PM (EST / CST / PST)",
    timezone: "US Multi-Timezones (EST, CST, MST, PST)",
    customsNote: "USDA rules restrict fresh organic items. Full dry samagri kit & high-resolution digital sankalp broadcast offered.",
    deliveryAvailable: true,
    offlinePriestAvailable: true,
    popularCities: ["New York / New Jersey", "Bay Area / San Jose", "Dallas / Houston", "Chicago", "Atlanta"]
  },
  {
    code: "AE",
    name: "UAE & Middle East",
    flag: "🇦🇪",
    currency: "AED",
    currencySymbol: "AED ",
    muhuratWindow: "06:30 PM – 08:45 PM GST",
    timezone: "UTC+4 (Gulf Standard Time)",
    customsNote: "Fast dispatch across Dubai, Abu Dhabi & Sharjah. In-person temple priests also available on reservation.",
    deliveryAvailable: true,
    offlinePriestAvailable: true,
    popularCities: ["Dubai (Bur Dubai, Marina)", "Abu Dhabi", "Sharjah", "Ajman"]
  },
  {
    code: "AU",
    name: "Australia",
    flag: "🇦🇺",
    currency: "AUD",
    currencySymbol: "A$",
    muhuratWindow: "07:30 PM – 09:45 PM AEST",
    timezone: "UTC+10 / UTC+11 (Sydney/Melbourne)",
    customsNote: "Strict Australian biosecurity laws prohibit seeds and soil. We supply biosecurity-compliant brass and metallic sacred items.",
    deliveryAvailable: false,
    offlinePriestAvailable: true,
    popularCities: ["Sydney (Parramatta, Blacktown)", "Melbourne", "Brisbane", "Perth"]
  }
];

export const DIWALI_PACKAGES: DiwaliPackage[] = [
  {
    id: "shubh-11000",
    name: "Shubh Deepawali Puja",
    hindiName: "शुभ दीपावली वैदिक पूजन",
    tagline: "Essential Vedic Lakshmi-Ganesha Puja for Residences & Small Retail Businesses",
    priceINR: 11000,
    currencyEquivalents: {
      USD: 135,
      SGD: 180,
      GBP: 105,
      CAD: 185,
      AED: 490,
      AUD: 205,
      EUR: 125
    },
    duration: "45 – 60 Minutes",
    priestCount: "1 Senior Vedic Acharya",
    bestFor: "Nuclear families, modern apartments, home offices & retail shops seeking authentic traditional rituals.",
    locationsSupported: "Pan-India In-Person / Doorstep Visit OR Worldwide 2-Way Interactive HD Live Stream",
    deities: ["Lord Shri Ganesha", "Maa Maha Lakshmi", "Lord Kuber"],
    keyHighlights: [
      "Vedic Swasti Vachan & Gauri-Ganesh Pujan",
      "Kalash Sthapana with Varun Devta Ahvan",
      "Shodashopachara Pujan of Maa Lakshmi & Shri Ganesh",
      "Kuber Pujan for Financial Protection & Wealth",
      "Worship of Cash, Jewellery, Ledger / Laptop before deities",
      "Lakshmi Ji & Shri Ganesh Ji Aarti with Karpura Gauram"
    ],
    inclusions: [
      "Complete Puja conducted as per authentic Vedic Shastras",
      "Personalized Family Gotra & Name Sankalp",
      "Pre-puja consultation on auspicious Muhurat for your city/country",
      "Comprehensive Samagri Checklist and Preparation Guide",
      "For In-Person (India): Pandit Ji brings sacred Gangajal, Roli, Akshat, Kalava, Janeu, Dhoop & Attar",
      "For Online (Worldwide): High-speed dual-camera live stream with real-time mantra guidance"
    ],
    samagriSupplied: [
      "Sacred Kalava & Raksha Sutra",
      "Gangajal & Rose Water",
      "Sindoor, Kumkum & Ashta-gandha Chandan",
      "Janeu (Sacred Thread) & Betel nuts (Supari)",
      "Camphor (Bhimseni Kapoor) & Agarbatti/Dhoop",
      "Energized Lakshmi coin for your purse or safe"
    ],
    devoteeArrangements: [
      "Clean wooden Chowki with fresh red cloth",
      "Lakshmi-Ganesh idols or photo frame",
      "Devotee personal valuables (cash, coins, gold, ledgers/laptop) placed for blessings",
      "Fresh flowers, 11 earthen diyas (soaked in water), oil/ghee and festive sweets (prasad)"
    ],
    businessSpecialAddon: "Includes dedicated Bahi-Khata (accounts book / billing laptop) pujan and auspicious Swastik marking."
  },
  {
    id: "labh-21000",
    name: "Labh & Samriddhi Maha Puja",
    hindiName: "लाभ एवं समृद्धि महापूजन",
    tagline: "Grand Shodashopachara Puja with Sri Suktam Path, Special Samagri & Business Expansion Rituals",
    priceINR: 21000,
    currencyEquivalents: {
      USD: 255,
      SGD: 345,
      GBP: 200,
      CAD: 350,
      AED: 935,
      AUD: 390,
      EUR: 240
    },
    duration: "75 – 90 Minutes",
    priestCount: "1-2 Senior Vedic Acharyas",
    isPopular: true,
    bestFor: "Joint families, luxury homes, established retail stores, corporate offices & overseas NRI residences seeking maximum festive prosperity.",
    locationsSupported: "Pan-India Doorstep In-Person OR Worldwide Interactive Multi-Camera Live Puja",
    deities: ["Lord Shri Ganesha", "Goddess Maha Lakshmi", "Lord Kuber", "Maa Saraswati (Wisdom & Accounts)"],
    keyHighlights: [
      "Full Shodashopachara 16-Step Vedic Pujan",
      "Recitation of Rigvedic Sri Suktam (16 Sacred Riks) & Kanakadhara Stotram",
      "Special Dhan Pujan with 5 Divine Prosperity Elements: Lotus, Kamal Gatta, Gomti Chakra, Kodiyan & Sacred Dhan",
      "Vyapar Vriddhi & Tijori (Vault/Safe) Deep Pujan",
      "Sthir Lagna (Fixed Ascendant) Astrological Muhurat Optimization",
      "Grand 21 Earthen Diya Lighting & Maha Aarti"
    ],
    inclusions: [
      "All inclusions of the Shubh Package",
      "Recitation of Sri Suktam by learned Acharyas for steady financial growth",
      "Consecrated 11 Kamal Gatta seeds, 11 Gomti Chakras & 11 Peeli Cowries arranged",
      "Special prayer for freedom from debt (Rin-Mukti) and business prosperity",
      "Detailed Astrological guidance on Choghadiya and Sthir Lagna for your exact location",
      "For In-Person: Complete Pandit Samagri kit including rare herbs and attar",
      "For Online: Multi-link broadcast for relatives joining from different cities/countries"
    ],
    samagriSupplied: [
      "All Shubh package materials",
      "11 Consecrated Kamal Gatta (Lotus seeds)",
      "11 Auspicious Gomti Chakras from Dwarka",
      "11 Peeli Kodiyan (Sacred Cowrie Shells)",
      "Sacred unpolished Dhan (Paddy) & Kheel-Batasha packet",
      "Kasturi Attar & Pure Desi Cow Ghee batti",
      "Consecrated Lakshmi-Kuber Yantra for Home/Tijori"
    ],
    devoteeArrangements: [
      "Chowki with red and yellow silk cloth",
      "Cash, gold/silver coins, jewelry, business account books and pens",
      "21 Mitti ke Deepak, fresh lotus flowers (if available locally), fruits & Panchamrit",
      "Family members present in traditional ethnic attire for the joint Sankalp"
    ],
    businessSpecialAddon: "Exclusive Vyapar Vriddhi Pujan with pen & ledger energization, safe-door Swastik and auspicious trade longevity prayers."
  },
  {
    id: "amrit-51000",
    name: "Raj-Rajeshwari Maha Lakshmi-Kuber Grand Anushthan",
    hindiName: "राज-राजेश्वरी महालक्ष्मी-कुबेर महा अनुष्ठान",
    tagline: "Supreme Royal Diwali Celebration with Maha Lakshmi Sahasranama, Samputit Sri Suktam & Sacred Havan",
    priceINR: 51000,
    currencyEquivalents: {
      USD: 620,
      SGD: 830,
      GBP: 490,
      CAD: 850,
      AED: 2275,
      AUD: 950,
      EUR: 580
    },
    duration: "120 – 150 Minutes",
    priestCount: "2 – 3 Eminent Vedic Shastris & Acharyas",
    bestFor: "Industrialists, high-net-worth families, large corporate offices, factories, and prominent NRI patrons desiring the ultimate Vedic festival observance.",
    locationsSupported: "Pan-India Dedicated In-Person Team OR Dedicated Global Executive Virtual Broadcast",
    deities: ["Ashta Lakshmi (8 Sacred Forms)", "Maha Ganapati", "Lord Kubera", "Maha Vishnu", "Maa Saraswati", "Kuldevi / Kuldevta"],
    keyHighlights: [
      "Elaborate Navagraha & Ashta-Digpal Sthapana",
      "Maha Lakshmi Sahasranama Archana (Offering 1008 Sacred Names)",
      "Rigvedic Samputit Sri Suktam & Purusha Suktam Havan / Homa",
      "Consecration of Pure Silver Coin & Ashta-Lakshmi Kuber Maha Yantra",
      "Royal 51/108 Deepak Sthapana & Shankhanaad Aarti",
      "Multi-Generational Family Gotra Sankalp for uninterrupted lineage prosperity"
    ],
    inclusions: [
      "Full delegation of 2-3 Vedic Brahmins conducting synchronous choral chanting",
      "Complete sacred Havan ritual with pure ghee, rare samagri herbs and Bilva fruit offerings",
      "Prana-Pratishtha of 24K Gold-Plated Ashta-Lakshmi Yantra for perpetual home/office abundance",
      "Comprehensive ritual of all business assets: Server rooms, cash vaults, corporate ledgers, key vehicles",
      "Year-long spiritual helpline & consultation with senior Acharyas",
      "Physical dispatch of energised silver coin, yantra, and divine Mahaprasad kit"
    ],
    samagriSupplied: [
      "Supreme Royal Puja Kit containing 108 Kamal Gatta",
      "21 Large Gomti Chakras & 21 Energized Peeli Kodiyan",
      "Dakshinavarti Shankh (Right-Handed Sacred Conch) blessings",
      "Laghu Nariyal & Ekakshi Nariyal",
      "Full Vedic Havan Samagri with Samidha wood, Guggul, Loban & Camphor",
      "Consecrated Silver Coin & Framed Ashta Lakshmi Yantra",
      "Dry fruit bhog basket and holy Gangotri jal"
    ],
    devoteeArrangements: [
      "Grand altar/chowki setup in home or corporate office lobby",
      "Personal wealth valuables (cash, family jewelry, company shares / bank tokens, ledgers)",
      "51 or 108 Mitti ke Deepak, fresh garlands, Panchamrit & Chhappan Bhog / sweet platter",
      "Designated havan area or fire-safe setup (for in-person) or clean tabletop for virtual homa"
    ],
    businessSpecialAddon: "Corporate-wide blessing ceremony covering directors, employees, inventory, premises, and financial balance sheets for corporate expansion."
  }
];

export const FORGOTTEN_SAMAGRI_ITEMS = [
  {
    name: "Kamal Gatta (Lotus Seeds) vs Lotus Flowers",
    hindiName: "कमल गट्टा (कमल के बीज) बनाम कमल का फूल",
    importance: "Crucial for Wealth (Maha Lakshmi)",
    whyForgotten: "Devotees frequently assume fresh lotus flowers and lotus seeds are the same. Fresh lotus is offered as an archana flower, whereas dry black Kamal Gatta seeds are placed before Maa Lakshmi or used for japa to invoke permanent wealth (Sthir Lakshmi). Both are required!",
    solution: "We explicitly separate and provide consecrated dry Kamal Gatta in all packages."
  },
  {
    name: "Peeli Kodiyan (Yellow Cowrie Shells)",
    hindiName: "पीली कौड़ियां (धन व सौभाग्य की प्रतीक)",
    importance: "Symbol of Ocean Wealth (Kuber & Lakshmi)",
    whyForgotten: "Often missed until the evening of Diwali. In Vedic tradition, Kodiyan represent the treasures born of the Samudra Manthan alongside Goddess Lakshmi.",
    solution: "Included in our Labh (11 pcs) and Raj-Rajeshwari (21 pcs) packages."
  },
  {
    name: "Gomti Chakra (Sacred Dwarka Spiral Shells)",
    hindiName: "गोमती चक्र (सुरक्षा एवं वास्तु दोष निवारण)",
    importance: "Divine Protection of House & Safe",
    whyForgotten: "Devotees often cannot find pure, unbroken Gomti Chakras in local markets during rush hours.",
    solution: "100% natural, unbroken Gomti Chakras are sanctified and provided."
  },
  {
    name: "Soaked Earthen Lamps (Mitti Ke Deepak)",
    hindiName: "पानी में भिगोए हुए मिट्टी के दीपक",
    importance: "Tradition & Fire-Safety",
    whyForgotten: "Devotees often buy fresh clay diyas at the last minute and light them directly without soaking. Clay absorbs unsoaked oil within minutes causing the flame to flicker and go out early.",
    solution: "Reminder: Always soak earthen diyas in clean water for at least 3-4 hours prior to puja, dry them in the sun, then fill with ghee/oil."
  },
  {
    name: "Raw Unpolished Dhan (Paddy) & Kheel-Batasha",
    hindiName: "कच्चा धान (अन्नपूर्णा कृपा) एवं खील-बताशे",
    importance: "Agricultural Sustenance & Festive Abundance",
    whyForgotten: "Many people mistakenly buy polished grocery rice instead of raw unhusked paddy (Dhan) which symbolizes harvest prosperity and Annapurna blessings.",
    solution: "Included in our comprehensive puja checklist and kit."
  },
  {
    name: "Bahi-Khata / Business Ledgers & Red Pen",
    hindiName: "बही-खाता, कलम एवं तिजोरी पूजन सामग्री",
    importance: "Commerce, Career & Wealth Accounting",
    whyForgotten: "People prepare the deity altar but forget to place their new financial diary, billing software laptop, or treasury key for Swastik marking.",
    solution: "Devotees are guided to place these before the pujan begins; all sacred items remain in your custody!"
  }
];

export const PUJA_VIDHI_STEPS = [
  {
    step: 1,
    title: "Preparation of the Puja Sthan",
    hindiTitle: "पूजा स्थल एवं चौकी स्थापना",
    duration: "5-10 mins",
    desc: "The designated altar area is cleansed with Gangajal. A wooden chowki is placed and covered with a new red silk cloth for Goddess Lakshmi and yellow cloth for Lord Ganesha. Raw grains or akshat are placed to form an Ashta-Dala Padma (eight-petaled lotus) base.",
    details: "Deities are arranged facing East or North. devotess clean their hands (Achaman) with water from a copper spoon."
  },
  {
    step: 2,
    title: "Shri Ganesh Ji Pujan",
    hindiTitle: "प्रथम पूज्य श्री गणेश पूजन",
    duration: "10 mins",
    desc: "Lord Ganesha is worshipped first as the remover of obstacles (Vighnaharta) and deity of wisdom. Tilak of Chandan and Kumkum is applied, followed by offering of sacred Janeu, Durva grass, Sindoor, fresh flowers and Modak/Laddoo.",
    details: "Prayers are chanted: 'Vakratunda Mahakaya Suryakoti Samaprabha...'"
  },
  {
    step: 3,
    title: "Kalash Sthapana & Varun Ahvan",
    hindiTitle: "कलश स्थापना एवं वरुण पूजन",
    duration: "10 mins",
    desc: "A copper or brass kalash filled with pure water, gangajal, supari, a sacred coin and medicinal herbs is placed. Five mango leaves or Ashoka leaves are arranged around the rim, topped with a coconut wrapped in red kalava.",
    details: "All sacred rivers and Varun Devta are invoked into the Kalash to bless the residence/premises."
  },
  {
    step: 4,
    title: "Maha Lakshmi Shodashopachara Pujan",
    hindiTitle: "माँ महालक्ष्मी जी का षोडशोपचार पूजन",
    duration: "20-25 mins",
    desc: "Goddess Lakshmi is ceremonially invited (Avahana), offered seat (Asana), holy bath (Snana/Panchamrit), sacred garments (Vastra), fragrant Chandan, Kumkum, Akshat, and fresh Lotus flowers.",
    details: "Recitation of Vedic mantras invoking Sthir Lakshmi (permanent wealth, peace and virtue)."
  },
  {
    step: 5,
    title: "Special Samagri & Dhan Pujan",
    hindiTitle: "विशेष दीपावली सामग्री एवं धन पूजन",
    duration: "15 mins",
    desc: "The sacred Diwali offerings are presented one by one: 11 Kamal Gatta seeds, 11 Peeli Kodiyan, Gomti Chakras, unpolished Dhan (paddy), and puffed rice (Kheel) with batasha. Each item carries specific energetic symbolism for financial stability.",
    details: "Devotees touch and offer these sacred items while chanting the Lakshmi Beej Mantra."
  },
  {
    step: 6,
    title: "Worship of Cash, Jewellery & Bahi-Khata",
    hindiTitle: "तिजोरी, स्वर्ण-रजत, नगद एवं बही-खाता पूजन",
    duration: "10 mins",
    desc: "Devotees place their own cash notes, gold/silver coins, family jewelry, business account books, pens, or work laptops before the deities. Roli tilak and Swastik marks are placed with prayers for honest abundance and wise financial stewardship.",
    details: "Important Note: All cash, gold, and valuables placed by the devotee remain 100% in their own possession and are never handed over to the priest."
  },
  {
    step: 7,
    title: "Bhog, Naivedya & Maha Aarti",
    hindiTitle: "भोग, नैवेद्य एवं महाआरती",
    duration: "10-15 mins",
    desc: "Traditional festive sweets (Kheer, Ladoos, Dry fruits, and seasonal fruits) are offered as Naivedya. Shri Ganesh Ji Aarti, followed by Om Jai Lakshmi Mata Aarti is performed with ringing of bells, camphor flames and conch (Shankh).",
    details: "All family members participate together, singing the aarti with reverence."
  },
  {
    step: 8,
    title: "Diya Lighting (Deep Daan) & Prasad Distribution",
    hindiTitle: "दीप प्रज्ज्वलन एवं प्रसाद वितरण",
    duration: "10 mins",
    desc: "The primary Akhand Diya is lit before the altar. Subsequently, 11, 21, or 51 earthen diyas filled with pure mustard oil or sesame/ghee are lit and placed at the entrance, corners, safe, and puja altar with safety precautions. Holy charnamrit and sweet prasad are shared.",
    details: "The ceremony concludes with Kshama Prarthana (prayer seeking forgiveness for any unintended ritual omissions)."
  }
];

export const SACRED_MANTRAS = [
  {
    title: "Shri Ganesh Dhyan Mantra",
    sanskrit: "वक्रतुण्ड महाकाय सूर्यकोटि समप्रभ।\nनिर्विघ्नं कुरु मे देव सर्वकार्येषु सर्वदा॥",
    transliteration: "Vakratuṇḍa Mahākāya Sūryakoṭi Samaprabha |\nNirvighnaṁ Kuru Me Deva Sarvakāryeṣu Sarvadā ||",
    meaning: "O Lord Ganesha of curved trunk, huge form, and brilliance equal to millions of suns, please make all my endeavors free of obstacles, always."
  },
  {
    title: "Maha Lakshmi Ekakshari & Beej Mantra",
    sanskrit: "ॐ श्रीं ह्रीं श्रीं कमले कमलालये प्रसीद प्रसीद श्रीं ह्रीं श्रीं ॐ महालक्ष्म्यै नमः॥",
    transliteration: "Oṁ Śrīṁ Hrīṁ Śrīṁ Kamale Kamalālaye Prasīda Prasīda Śrīṁ Hrīṁ Śrīṁ Oṁ Mahālakṣmyai Namaḥ ||",
    meaning: "Salutations to Supreme Goddess Lakshmi, who resides in the sacred lotus. Be pleased with us, shower divine grace, and bestow lasting spiritual and material prosperity."
  },
  {
    title: "Maha Lakshmi Gayatri Mantra",
    sanskrit: "ॐ महालक्ष्म्यै च विद्महे विष्णुपत्नी च धीमहि।\nतन्नो लक्ष्मीः प्रचोदयात्॥",
    transliteration: "Oṁ Mahālakṣmyai Ca Vidmahe Viṣṇupatnī Ca Dhīmahi |\nTanno Lakṣmīḥ Pracodayāt ||",
    meaning: "May we know the Great Goddess Lakshmi. May we meditate upon the eternal consort of Lord Vishnu. May that Goddess inspire and illuminate our intellect."
  },
  {
    title: "Lord Kubera Wealth & Abundance Mantra",
    sanskrit: "ॐ यक्षाय कुबेराय वैश्रवणाय धनधान्याधिपतये।\nधनधान्यसमृद्धिं मे देहि दापय स्वाहा॥",
    transliteration: "Oṁ Yakṣāya Kuberāya Vaiśravaṇāya Dhanadhānyādhipataye |\nDhanadhānyasamṛddhiṁ Me Dehi Dāpaya Svāhā ||",
    meaning: "Salutations to Lord Kubera, the custodian of all universal wealth and grains. Bless us with abundance of wealth, honest sustenance, and prosperity."
  }
];

export const DIWALI_FAQS = [
  {
    q: "Which special items are important for Diwali Lakshmi Puja?",
    a: "Commonly used special sacred items include fresh lotus flowers, dry Kamal Gatta (lotus seeds), Peeli Kodiyan (cowrie shells), Gomti Chakra, unpolished Dhan (grain/paddy), Kheel (puffed rice), and Mitti ke Deepak (earthen lamps). Requirements vary by regional and family tradition, and our priests adapt the rituals accordingly."
  },
  {
    q: "Should I place cash, gold, silver, and jewellery during Lakshmi Puja?",
    a: "Yes, in traditional Hindu households, cash notes, gold ornaments, silver coins, and business account books / ledgers are placed before the deities for symbolic blessing and gratitude. These are strictly personal items supplied and arranged by the devotee. They remain entirely in your custody and are never handed over to the priest or service provider."
  },
  {
    q: "Are lotus flowers and lotus seeds (Kamal Gatta) the same item?",
    a: "No. Fresh lotus flowers (Kamal) are delicate fresh blooms offered during archana, while Kamal Gatta refers to the dry black seeds found inside the lotus pod. In Tantra and Vedic worship, Kamal Gatta is specially associated with Sthir (permanent) Lakshmi and used for prosperity rituals. They are listed and handled separately."
  },
  {
    q: "Can Non-Resident Indians (NRIs) book Diwali Puja for Singapore, UK, Canada, USA, etc.?",
    a: "Yes! Thousands of NRI families across Singapore, the UK, Canada, USA, Australia, and the Middle East perform their Diwali Puja through Naman Darshan. We offer both 2-Way High-Definition Interactive Online Live Pujas synchronized with your local time-zone Muhurat, as well as doorstep in-person Vedic Pandit coordination in key international diaspora cities."
  },
  {
    q: "How does the Online Puja work for families living outside India?",
    a: "You receive an auspicious Muhurat slot calculated for your specific city. Prior to Diwali, we provide a checklist of easily sourced local items and customs-safe sacred substitutes. On the evening of Diwali, our senior Vedic Acharya connects with your family via an HD private link (Zoom/Google Meet), invokes your family Gotra and names in the sacred Sankalp, and chants the mantras while guiding you through each ritual step with utmost warmth and devotion."
  },
  {
    q: "Can I book the puja for my Shop, Corporate Office, or Business?",
    a: "Yes, our Labh (₹21,000) and Raj-Rajeshwari (₹51,000) packages feature dedicated Bahi-Khata Pujan, Vyapar Vriddhi rituals, billing desk & safe blessing, laptop/gadget pujan, and prayers for employee harmony and commercial growth."
  },
  {
    q: "What payment methods are supported on the payment gateway?",
    a: "We support all major payment options via our secure Razorpay gateway: UPI (Google Pay, PhonePe, Paytm), Credit & Debit Cards (Visa, MasterCard, RuPay, Amex), Net Banking across 50+ banks, EMI, and International Credit/Debit Cards for NRIs paying from abroad in USD, SGD, GBP, CAD, AUD, or AED."
  },
  {
    q: "Is it necessary to have every single item on the samagri list?",
    a: "No. Vedic tradition emphasizes Bhava (sincerity of devotion) above material perfection. If an item is difficult to obtain in your location (especially abroad due to biosecurity customs), our Acharyas guide you with Vedic-approved substitutes such as Akshat (sacred rice), flower petals, or betel leaves."
  }
];
