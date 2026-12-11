import { stripHtmlToText } from "./stripHtml";

export const indianStates = [
  "Andaman and Nicobar Islands",
  "Andhra Pradesh",
  "Arunachal Pradesh",
  "Assam",
  "Bihar",
  "Chandigarh",
  "Chhattisgarh",
  "Dadra and Nagar Haveli and Daman and Diu",
  "Delhi",
  "Goa",
  "Gujarat",
  "Haryana",
  "Himachal Pradesh",
  "Jammu and Kashmir",
  "Jharkhand",
  "Karnataka",
  "Kerala",
  "Ladakh",
  "Lakshadweep",
  "Madhya Pradesh",
  "Maharashtra",
  "Manipur",
  "Meghalaya",
  "Mizoram",
  "Nagaland",
  "Odisha",
  "Puducherry",
  "Punjab",
  "Rajasthan",
  "Sikkim",
  "Tamil Nadu",
  "Telangana",
  "Tripura",
  "Uttar Pradesh",
  "Uttarakhand",
  "West Bengal"
];

const STATE_ALIASES: Array<[string, string]> = [
  ["andaman & nicobar islands", "Andaman and Nicobar Islands"],
  ["andaman and nicobar", "Andaman and Nicobar Islands"],
  ["dadra & nagar haveli", "Dadra and Nagar Haveli and Daman and Diu"],
  ["daman and diu", "Dadra and Nagar Haveli and Daman and Diu"],
  ["jammu & kashmir", "Jammu and Kashmir"],
  ["nct of delhi", "Delhi"],
  ["new delhi", "Delhi"],
  ["pondicherry", "Puducherry"],
  ["uttaranchal", "Uttarakhand"],
  ["orissa", "Odisha"],
  ["j&k", "Jammu and Kashmir"],
];

const SEGMENT_ABBREVIATIONS: Record<string, string> = {
  ap: "Andhra Pradesh",
  "a.p": "Andhra Pradesh",
  gj: "Gujarat",
  hp: "Himachal Pradesh",
  "h.p": "Himachal Pradesh",
  hr: "Haryana",
  jk: "Jammu and Kashmir",
  "j&k": "Jammu and Kashmir",
  ka: "Karnataka",
  kl: "Kerala",
  mh: "Maharashtra",
  mp: "Madhya Pradesh",
  "m.p": "Madhya Pradesh",
  pb: "Punjab",
  rj: "Rajasthan",
  tn: "Tamil Nadu",
  uk: "Uttarakhand",
  up: "Uttar Pradesh",
  "u.p": "Uttar Pradesh",
  wb: "West Bengal",
};

const CITY_TO_STATE: Record<string, string> = {
  // Andhra Pradesh
  ahobilam: "Andhra Pradesh",
  annavaram: "Andhra Pradesh",
  kanipakam: "Andhra Pradesh",
  kotappakonda: "Andhra Pradesh",
  lepakshi: "Andhra Pradesh",
  malyadri: "Andhra Pradesh",
  mangalagiri: "Andhra Pradesh",
  penchalakona: "Andhra Pradesh",
  simhachalam: "Andhra Pradesh",
  srisailam: "Andhra Pradesh",
  tiruchanur: "Andhra Pradesh",
  tirumala: "Andhra Pradesh",
  tirupati: "Andhra Pradesh",
  vijayawada: "Andhra Pradesh",
  // Assam
  guwahati: "Assam",
  kamakhya: "Assam",
  // Bihar
  bodhgaya: "Bihar",
  "bodh gaya": "Bihar",
  gaya: "Bihar",
  patna: "Bihar",
  rajgir: "Bihar",
  // Chhattisgarh
  dantewada: "Chhattisgarh",
  dongargarh: "Chhattisgarh",
  raipur: "Chhattisgarh",
  // Delhi
  chhatarpur: "Delhi",
  jhandewalan: "Delhi",
  kalkaji: "Delhi",
  "kalka ji": "Delhi",
  // Goa
  mangeshi: "Goa",
  panaji: "Goa",
  ponda: "Goa",
  // Gujarat
  ahmedabad: "Gujarat",
  ambaji: "Gujarat",
  bhavnagar: "Gujarat",
  dakor: "Gujarat",
  dwarka: "Gujarat",
  gandhinagar: "Gujarat",
  junagadh: "Gujarat",
  nageshwar: "Gujarat",
  palitana: "Gujarat",
  pavagadh: "Gujarat",
  "prabhas patan": "Gujarat",
  somnath: "Gujarat",
  surat: "Gujarat",
  veraval: "Gujarat",
  // Haryana
  faridabad: "Haryana",
  gurgaon: "Haryana",
  gurugram: "Haryana",
  kurukshetra: "Haryana",
  panchkula: "Haryana",
  // Himachal Pradesh
  baijnath: "Himachal Pradesh",
  bilaspur: "Himachal Pradesh",
  chamunda: "Himachal Pradesh",
  chintpurni: "Himachal Pradesh",
  dharamshala: "Himachal Pradesh",
  jwalamukhi: "Himachal Pradesh",
  jwalaji: "Himachal Pradesh",
  kangra: "Himachal Pradesh",
  manali: "Himachal Pradesh",
  "naina devi": "Himachal Pradesh",
  shimla: "Himachal Pradesh",
  // Jammu and Kashmir
  amarnath: "Jammu and Kashmir",
  jammu: "Jammu and Kashmir",
  katra: "Jammu and Kashmir",
  srinagar: "Jammu and Kashmir",
  "vaishno devi": "Jammu and Kashmir",
  // Jharkhand
  babadham: "Jharkhand",
  baidyanath: "Jharkhand",
  deoghar: "Jharkhand",
  ranchi: "Jharkhand",
  // Karnataka
  bangalore: "Karnataka",
  belur: "Karnataka",
  bengaluru: "Karnataka",
  dharmasthala: "Karnataka",
  gokarna: "Karnataka",
  halebidu: "Karnataka",
  hampi: "Karnataka",
  horanadu: "Karnataka",
  kateel: "Karnataka",
  kollur: "Karnataka",
  kukke: "Karnataka",
  "mm hills": "Karnataka",
  murudeshwar: "Karnataka",
  mysore: "Karnataka",
  mysuru: "Karnataka",
  sringeri: "Karnataka",
  subramanya: "Karnataka",
  udupi: "Karnataka",
  // Kerala
  attukal: "Kerala",
  chottanikkara: "Kerala",
  guruvayur: "Kerala",
  kalady: "Kerala",
  kochi: "Kerala",
  sabarimala: "Kerala",
  thiruvananthapuram: "Kerala",
  thrissur: "Kerala",
  trivandrum: "Kerala",
  // Madhya Pradesh
  amarkantak: "Madhya Pradesh",
  bhopal: "Madhya Pradesh",
  datia: "Madhya Pradesh",
  indore: "Madhya Pradesh",
  khajuraho: "Madhya Pradesh",
  maheshwar: "Madhya Pradesh",
  maihar: "Madhya Pradesh",
  omkareshwar: "Madhya Pradesh",
  orchha: "Madhya Pradesh",
  sanchi: "Madhya Pradesh",
  ujjain: "Madhya Pradesh",
  // Maharashtra
  "aundha nagnath": "Maharashtra",
  bhimashankar: "Maharashtra",
  ganpatipule: "Maharashtra",
  grishneshwar: "Maharashtra",
  jejuri: "Maharashtra",
  kolhapur: "Maharashtra",
  mumbai: "Maharashtra",
  nagpur: "Maharashtra",
  nashik: "Maharashtra",
  pandharpur: "Maharashtra",
  "parli vaijnath": "Maharashtra",
  pune: "Maharashtra",
  "shani shingnapur": "Maharashtra",
  shirdi: "Maharashtra",
  trimbakeshwar: "Maharashtra",
  tuljapur: "Maharashtra",
  // Odisha
  bhubaneswar: "Odisha",
  cuttack: "Odisha",
  konark: "Odisha",
  puri: "Odisha",
  sambalpur: "Odisha",
  // Punjab
  amritsar: "Punjab",
  "anandpur sahib": "Punjab",
  jalandhar: "Punjab",
  ludhiana: "Punjab",
  patiala: "Punjab",
  // Rajasthan
  ajmer: "Rajasthan",
  bikaner: "Rajasthan",
  deshnoke: "Rajasthan",
  eklingji: "Rajasthan",
  jaipur: "Rajasthan",
  karauli: "Rajasthan",
  khatu: "Rajasthan",
  "khatu shyam": "Rajasthan",
  khatushyam: "Rajasthan",
  mehandipur: "Rajasthan",
  mehndipur: "Rajasthan",
  "mount abu": "Rajasthan",
  nathdwara: "Rajasthan",
  pushkar: "Rajasthan",
  ranakpur: "Rajasthan",
  salasar: "Rajasthan",
  udaipur: "Rajasthan",
  // Tamil Nadu
  chennai: "Tamil Nadu",
  chidambaram: "Tamil Nadu",
  coimbatore: "Tamil Nadu",
  kanchipuram: "Tamil Nadu",
  kanyakumari: "Tamil Nadu",
  kumbakonam: "Tamil Nadu",
  madurai: "Tamil Nadu",
  mahabalipuram: "Tamil Nadu",
  palani: "Tamil Nadu",
  rameshwaram: "Tamil Nadu",
  rameswaram: "Tamil Nadu",
  srirangam: "Tamil Nadu",
  suchindram: "Tamil Nadu",
  thanjavur: "Tamil Nadu",
  thiruchendur: "Tamil Nadu",
  tiruchirappalli: "Tamil Nadu",
  tiruvannamalai: "Tamil Nadu",
  trichy: "Tamil Nadu",
  // Telangana
  alampur: "Telangana",
  basar: "Telangana",
  bhadrachalam: "Telangana",
  hyderabad: "Telangana",
  kondagattu: "Telangana",
  vemulawada: "Telangana",
  warangal: "Telangana",
  yadadri: "Telangana",
  yadagirigutta: "Telangana",
  // Tripura
  agartala: "Tripura",
  matabari: "Tripura",
  "tripura sundari": "Tripura",
  // Uttar Pradesh
  allahabad: "Uttar Pradesh",
  ayodhya: "Uttar Pradesh",
  banaras: "Uttar Pradesh",
  barsana: "Uttar Pradesh",
  chitrakoot: "Uttar Pradesh",
  gokul: "Uttar Pradesh",
  govardhan: "Uttar Pradesh",
  kashi: "Uttar Pradesh",
  mathura: "Uttar Pradesh",
  naimisharanya: "Uttar Pradesh",
  noida: "Uttar Pradesh",
  prayagraj: "Uttar Pradesh",
  varanasi: "Uttar Pradesh",
  vindhyachal: "Uttar Pradesh",
  vrindavan: "Uttar Pradesh",
  // Uttarakhand
  almora: "Uttarakhand",
  badrinath: "Uttarakhand",
  dehradun: "Uttarakhand",
  devprayag: "Uttarakhand",
  gangotri: "Uttarakhand",
  haridwar: "Uttarakhand",
  joshimath: "Uttarakhand",
  kedarnath: "Uttarakhand",
  nainital: "Uttarakhand",
  rishikesh: "Uttarakhand",
  rudraprayag: "Uttarakhand",
  yamunotri: "Uttarakhand",
  // West Bengal
  "belur math": "West Bengal",
  dakshineswar: "West Bengal",
  gangasagar: "West Bengal",
  kalighat: "West Bengal",
  kolkata: "West Bengal",
  mayapur: "West Bengal",
  siliguri: "West Bengal",
  tarapith: "West Bengal",
};

const STATE_MATCHERS: Array<[RegExp, string]> = [
  ...indianStates.map((state): [string, string] => [state.toLowerCase(), state]),
  ...STATE_ALIASES,
]
  .sort((a, b) => b[0].length - a[0].length)
  .map(([needle, canonical]) => [
    new RegExp(`(?:^|[^a-z0-9])${needle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?=$|[^a-z0-9])`, "i"),
    canonical,
  ]);

const CITY_MATCHERS: Array<[RegExp, string]> = Object.entries(CITY_TO_STATE)
  .sort((a, b) => b[0].length - a[0].length)
  .map(([city, state]) => [
    new RegExp(`(?:^|[^a-z0-9])${city.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}(?=$|[^a-z0-9])`, "i"),
    state,
  ]);

/**
 * Resolves a raw location string (e.g. "Haridwar, Uttarakhand", "Ayodhya",
 * "Somnath, Gujarat, India") to a canonical Indian state/UT name, or null if
 * none can be reliably determined.
 */
export const extractIndianState = (rawLocation?: string | null): string | null => {
  const cleaned = stripHtmlToText(rawLocation)
    .replace(/\s*,\s*india\s*$/i, "")
    .trim();

  if (!cleaned || /^india$/i.test(cleaned)) {
    return null;
  }

  for (const [pattern, state] of STATE_MATCHERS) {
    if (pattern.test(cleaned)) {
      return state;
    }
  }

  const segments = cleaned
    .split(",")
    .map((s) => s.trim().toLowerCase().replace(/\.$/, ""))
    .filter(Boolean);

  for (let i = segments.length - 1; i >= 0; i -= 1) {
    const abbr = SEGMENT_ABBREVIATIONS[segments[i]];
    if (abbr) {
      return abbr;
    }
  }

  for (const [pattern, state] of CITY_MATCHERS) {
    if (pattern.test(cleaned)) {
      return state;
    }
  }

  return null;
};

/**
 * Resolves a service item's (Prasadam / Chadhava) Indian state from its
 * location, matched temple location, or temple name/title fallback.
 */
export const resolveLocationState = (
  item: { location?: string; templeName?: string; templeSlug?: string; title?: string; name?: string },
  temples: Array<{ name?: string; slug?: string; location?: string }> = []
): string | null => {
  const fromLocation = extractIndianState(item.location);
  if (fromLocation) return fromLocation;

  if (Array.isArray(temples) && temples.length > 0) {
    const slugLower = (item.templeSlug || "").toLowerCase().trim();
    const templeLower = stripHtmlToText(item.templeName).toLowerCase();
    const matchedTemple = temples.find((t) => {
      if (slugLower && t.slug?.toLowerCase().trim() === slugLower) return true;
      const tName = stripHtmlToText(t.name).toLowerCase();
      return Boolean(
        templeLower &&
          tName &&
          (tName === templeLower || tName.includes(templeLower) || templeLower.includes(tName))
      );
    });
    if (matchedTemple?.location) {
      const fromTemple = extractIndianState(matchedTemple.location);
      if (fromTemple) return fromTemple;
    }
  }

  return extractIndianState(item.templeName) || extractIndianState(item.title || item.name);
};

export const resolvePrasadamState = resolveLocationState;
