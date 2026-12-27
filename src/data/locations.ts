export interface DistrictEntry {
  key: string;
  bn: string;
  en: string;
  thanas: readonly { bn: string; en: string }[];
}

export interface DivisionEntry {
  key: "dhaka" | "chattogram" | "rajshahi" | "khulna" | "barishal" | "sylhet" | "rangpur" | "mymensingh";
  bn: string;
  en: string;
  districts: readonly DistrictEntry[];
}

const genericThana = (dBn: string, dEn: string) => [
  { bn: `${dBn} সদর`, en: `${dEn} Sadar` },
  { bn: "শিল্প / বাণিজ্যিক এলাকা", en: "Industrial / Commercial Zone" },
];

/** All 8 divisions and 64 districts of Bangladesh (with key industrial/urban Thanas). */
export const bangladeshLocations: readonly DivisionEntry[] = [
  {
    key: "dhaka",
    bn: "ঢাকা",
    en: "Dhaka",
    districts: [
      {
        key: "dhaka",
        bn: "ঢাকা",
        en: "Dhaka",
        thanas: [
          { bn: "গুলশান / বনানী", en: "Gulshan / Banani" },
          { bn: "মতিঝিল / দিলকুশা", en: "Motijheel / Dilkusha" },
          { bn: "উত্তরা", en: "Uttara" },
          { bn: "মিরপুর", en: "Mirpur" },
          { bn: "ধানমন্ডি / মোহাম্মদপুর", en: "Dhanmondi / Mohammadpur" },
          { bn: "তেজগাঁও শিল্প এলাকা", en: "Tejgaon Industrial Area" },
          { bn: "সাভার / আশুলিয়া", en: "Savar / Ashulia" },
        ],
      },
      {
        key: "gazipur",
        bn: "গাজীপুর",
        en: "Gazipur",
        thanas: [
          { bn: "টঙ্গী", en: "Tongi" },
          { bn: "গাজীপুর সদর / কোনাবাড়ী", en: "Gazipur Sadar / Konabari" },
          { bn: "কালিয়াকৈর", en: "Kaliakair" },
          { bn: "শ্রীপুর", en: "Sreepur" },
        ],
      },
      {
        key: "narayanganj",
        bn: "নারায়ণগঞ্জ",
        en: "Narayanganj",
        thanas: [
          { bn: "ফতুল্লা / বিসিক", en: "Fatullah / BSCIC" },
          { bn: "রূপগঞ্জ", en: "Rupganj" },
          { bn: "সিদ্ধিরগঞ্জ", en: "Siddhirganj" },
        ],
      },
      { key: "narsingdi", bn: "নরসিংদী", en: "Narsingdi", thanas: genericThana("নরসিংদী", "Narsingdi") },
      { key: "manikganj", bn: "মানিকগঞ্জ", en: "Manikganj", thanas: genericThana("মানিকগঞ্জ", "Manikganj") },
      { key: "munshiganj", bn: "মুন্সিগঞ্জ", en: "Munshiganj", thanas: genericThana("মুন্সিগঞ্জ", "Munshiganj") },
      { key: "tangail", bn: "টাঙ্গাইল", en: "Tangail", thanas: genericThana("টাঙ্গাইল", "Tangail") },
      { key: "kishoreganj", bn: "কিশোরগঞ্জ", en: "Kishoreganj", thanas: genericThana("কিশোরগঞ্জ", "Kishoreganj") },
      { key: "faridpur", bn: "ফরিদপুর", en: "Faridpur", thanas: genericThana("ফরিদপুর", "Faridpur") },
      { key: "gopalganj", bn: "গোপালগঞ্জ", en: "Gopalganj", thanas: genericThana("গোপালগঞ্জ", "Gopalganj") },
      { key: "madaripur", bn: "মাদারীপুর", en: "Madaripur", thanas: genericThana("মাদারীপুর", "Madaripur") },
      { key: "rajbari", bn: "রাজবাড়ী", en: "Rajbari", thanas: genericThana("রাজবাড়ী", "Rajbari") },
      { key: "shariatpur", bn: "শরীয়তপুর", en: "Shariatpur", thanas: genericThana("শরীয়তপুর", "Shariatpur") },
    ],
  },
  {
    key: "chattogram",
    bn: "চট্টগ্রাম",
    en: "Chattogram",
    districts: [
      {
        key: "chattogram",
        bn: "চট্টগ্রাম",
        en: "Chattogram",
        thanas: [
          { bn: "আগ্রাবাদ / বন্দর", en: "Agrabad / Port" },
          { bn: "নাসিরাবাদ / জিইসি", en: "Nasirabad / GEC" },
          { bn: "সিইপিজেড / পতেঙ্গা", en: "CEPZ / Patenga" },
          { bn: "সীতাকুণ্ড", en: "Sitakunda" },
        ],
      },
      { key: "coxsbazar", bn: "কক্সবাজার", en: "Cox's Bazar", thanas: genericThana("কক্সবাজার", "Cox's Bazar") },
      { key: "cumilla", bn: "কুমিল্লা", en: "Cumilla", thanas: genericThana("কুমিল্লা", "Cumilla") },
      { key: "feni", bn: "ফেনী", en: "Feni", thanas: genericThana("ফেনী", "Feni") },
      { key: "brahmanbaria", bn: "ব্রাহ্মণবাড়িয়া", en: "Brahmanbaria", thanas: genericThana("ব্রাহ্মণবাড়িয়া", "Brahmanbaria") },
      { key: "chandpur", bn: "চাঁদপুর", en: "Chandpur", thanas: genericThana("চাঁদপুর", "Chandpur") },
      { key: "noakhali", bn: "নোয়াখালী", en: "Noakhali", thanas: genericThana("নোয়াখালী", "Noakhali") },
      { key: "lakshmipur", bn: "লক্ষ্মীপুর", en: "Lakshmipur", thanas: genericThana("লক্ষ্মীপুর", "Lakshmipur") },
      { key: "rangamati", bn: "রাঙ্গামাটি", en: "Rangamati", thanas: genericThana("রাঙ্গামাটি", "Rangamati") },
      { key: "khagrachhari", bn: "খাগড়াছড়ি", en: "Khagrachhari", thanas: genericThana("খাগড়াছড়ি", "Khagrachhari") },
      { key: "bandarban", bn: "বান্দরবান", en: "Bandarban", thanas: genericThana("বান্দরবান", "Bandarban") },
    ],
  },
  {
    key: "rajshahi",
    bn: "রাজশাহী",
    en: "Rajshahi",
    districts: [
      { key: "rajshahi", bn: "রাজশাহী", en: "Rajshahi", thanas: genericThana("রাজশাহী", "Rajshahi") },
      { key: "bogura", bn: "বগুড়া", en: "Bogura", thanas: genericThana("বগুড়া", "Bogura") },
      { key: "pabna", bn: "পাবনা", en: "Pabna", thanas: genericThana("পাবনা", "Pabna") },
      { key: "sirajganj", bn: "সিরাজগঞ্জ", en: "Sirajganj", thanas: genericThana("সিরাজগঞ্জ", "Sirajganj") },
      { key: "natore", bn: "নাটোর", en: "Natore", thanas: genericThana("নাটোর", "Natore") },
      { key: "naogaon", bn: "নওগাঁ", en: "Naogaon", thanas: genericThana("নওগাঁ", "Naogaon") },
      { key: "chapainawabganj", bn: "চাঁপাইনবাবগঞ্জ", en: "Chapainawabganj", thanas: genericThana("চাঁপাইনবাবগঞ্জ", "Chapainawabganj") },
      { key: "joypurhat", bn: "জয়পুরহাট", en: "Joypurhat", thanas: genericThana("জয়পুরহাট", "Joypurhat") },
    ],
  },
  {
    key: "khulna",
    bn: "খুলনা",
    en: "Khulna",
    districts: [
      { key: "khulna", bn: "খুলনা", en: "Khulna", thanas: genericThana("খুলনা", "Khulna") },
      { key: "jashore", bn: "যশোর", en: "Jashore", thanas: genericThana("যশোর", "Jashore") },
      { key: "satkhira", bn: "সাতক্ষীরা", en: "Satkhira", thanas: genericThana("সাতক্ষীরা", "Satkhira") },
      { key: "bagerhat", bn: "বাগেরহাট", en: "Bagerhat", thanas: genericThana("বাগেরহাট", "Bagerhat") },
      { key: "kushtia", bn: "কুষ্টিয়া", en: "Kushtia", thanas: genericThana("কুষ্টিয়া", "Kushtia") },
      { key: "jhenaidah", bn: "ঝিনাইদহ", en: "Jhenaidah", thanas: genericThana("ঝিনাইদহ", "Jhenaidah") },
      { key: "chuadanga", bn: "চুয়াডাঙ্গা", en: "Chuadanga", thanas: genericThana("চুয়াডাঙ্গা", "Chuadanga") },
      { key: "meherpur", bn: "মেহেরপুর", en: "Meherpur", thanas: genericThana("মেহেরপুর", "Meherpur") },
      { key: "magura", bn: "মাগুরা", en: "Magura", thanas: genericThana("মাগুরা", "Magura") },
      { key: "narail", bn: "নড়াইল", en: "Narail", thanas: genericThana("নড়াইল", "Narail") },
    ],
  },
  {
    key: "barishal",
    bn: "বরিশাল",
    en: "Barishal",
    districts: [
      { key: "barishal", bn: "বরিশাল", en: "Barishal", thanas: genericThana("বরিশাল", "Barishal") },
      { key: "patuakhali", bn: "পটুয়াখালী", en: "Patuakhali", thanas: genericThana("পটুয়াখালী", "Patuakhali") },
      { key: "bhola", bn: "ভোলা", en: "Bhola", thanas: genericThana("ভোলা", "Bhola") },
      { key: "pirojpur", bn: "পিরোজপুর", en: "Pirojpur", thanas: genericThana("পিরোজপুর", "Pirojpur") },
      { key: "jhalokathi", bn: "ঝালকাঠি", en: "Jhalokathi", thanas: genericThana("ঝালকাঠি", "Jhalokathi") },
      { key: "barguna", bn: "বরগুনা", en: "Barguna", thanas: genericThana("বরগুনা", "Barguna") },
    ],
  },
  {
    key: "sylhet",
    bn: "সিলেট",
    en: "Sylhet",
    districts: [
      { key: "sylhet", bn: "সিলেট", en: "Sylhet", thanas: genericThana("সিলেট", "Sylhet") },
      { key: "moulvibazar", bn: "মৌলভীবাজার", en: "Moulvibazar", thanas: genericThana("মৌলভীবাজার", "Moulvibazar") },
      { key: "habiganj", bn: "হবিগঞ্জ", en: "Habiganj", thanas: genericThana("হবিগঞ্জ", "Habiganj") },
      { key: "sunamganj", bn: "সুনামগঞ্জ", en: "Sunamganj", thanas: genericThana("সুনামগঞ্জ", "Sunamganj") },
    ],
  },
  {
    key: "rangpur",
    bn: "রংপুর",
    en: "Rangpur",
    districts: [
      { key: "rangpur", bn: "রংপুর", en: "Rangpur", thanas: genericThana("রংপুর", "Rangpur") },
      { key: "dinajpur", bn: "দিনাজপুর", en: "Dinajpur", thanas: genericThana("দিনাজপুর", "Dinajpur") },
      { key: "kurigram", bn: "কুড়িগ্রাম", en: "Kurigram", thanas: genericThana("কুড়িগ্রাম", "Kurigram") },
      { key: "gaibandha", bn: "গাইবান্ধা", en: "Gaibandha", thanas: genericThana("গাইবান্ধা", "Gaibandha") },
      { key: "nilphamari", bn: "নীলফামারী", en: "Nilphamari", thanas: genericThana("নীলফামারী", "Nilphamari") },
      { key: "lalmonirhat", bn: "লালমনিরহাট", en: "Lalmonirhat", thanas: genericThana("লালমনিরহাট", "Lalmonirhat") },
      { key: "thakurgaon", bn: "ঠাকুরগাঁও", en: "Thakurgaon", thanas: genericThana("ঠাকুরগাঁও", "Thakurgaon") },
      { key: "panchagarh", bn: "পঞ্চগড়", en: "Panchagarh", thanas: genericThana("পঞ্চগড়", "Panchagarh") },
    ],
  },
  {
    key: "mymensingh",
    bn: "ময়মনসিংহ",
    en: "Mymensingh",
    districts: [
      { key: "mymensingh", bn: "ময়মনসিংহ", en: "Mymensingh", thanas: genericThana("ময়মনসিংহ", "Mymensingh") },
      { key: "jamalpur", bn: "জামালপুর", en: "Jamalpur", thanas: genericThana("জামালপুর", "Jamalpur") },
      { key: "netrokona", bn: "নেত্রকোণা", en: "Netrokona", thanas: genericThana("নেত্রকোণা", "Netrokona") },
      { key: "sherpur", bn: "শেরপুর", en: "Sherpur", thanas: genericThana("শেরপুর", "Sherpur") },
    ],
  },
] as const;
