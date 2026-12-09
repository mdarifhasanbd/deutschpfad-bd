export interface AlphabetItem {
  letter: string;
  nameDe: string;
  ipa: string;
  banglaSound: string;
  exampleDe: string;
  exampleMeaningBn: string;
  noteBn?: string;
}

export interface SoundCluster {
  pattern: string;
  ipa: string;
  banglaSound: string;
  ruleBn: string;
  examples: { word: string; phonetic: string; meaningBn: string }[];
}

export interface PitfallItem {
  id: string;
  title: string;
  commonMistakeBn: string;
  correctRuleBn: string;
  contrastPair: {
    wrongText: string;
    rightDe: string;
    phonetic: string;
    meaningBn: string;
  };
}

export const GERMAN_ALPHABET: AlphabetItem[] = [
  { letter: 'A a', nameDe: 'Ah', ipa: '[aː]', banglaSound: 'আ (স্পষ্ট দীর্ঘ আ)', exampleDe: 'Apfel', exampleMeaningBn: 'আপেল' },
  { letter: 'B b', nameDe: 'Beh', ipa: '[beː]', banglaSound: 'ব (শব্দের শেষে প)', exampleDe: 'Buch', exampleMeaningBn: 'বই' },
  { letter: 'C c', nameDe: 'Tseh', ipa: '[tseː]', banglaSound: 'ৎস / ক', exampleDe: 'Café', exampleMeaningBn: 'ক্যাফে' },
  { letter: 'D d', nameDe: 'Deh', ipa: '[deː]', banglaSound: 'দ/ড (শেষে ট)', exampleDe: 'Deutsch', exampleMeaningBn: 'জার্মান' },
  { letter: 'E e', nameDe: 'Eh', ipa: '[eː]', banglaSound: 'এ', exampleDe: 'Essen', exampleMeaningBn: 'খাবার' },
  { letter: 'F f', nameDe: 'Eff', ipa: '[ɛf]', banglaSound: 'ফ (ঠোঁট ও দাঁতে)', exampleDe: 'Freund', exampleMeaningBn: 'বন্ধু' },
  { letter: 'G g', nameDe: 'Geh', ipa: '[ɡeː]', banglaSound: 'গ (শেষে -ig = ইখ্‌)', exampleDe: 'Garten', exampleMeaningBn: 'বাগান' },
  { letter: 'H h', nameDe: 'Ha', ipa: '[haː]', banglaSound: 'হ (মাঝে থাকলে নীরব)', exampleDe: 'Haus', exampleMeaningBn: 'বাড়ি', noteBn: 'স্বরবর্ণের পর h উচ্চারিত হয় না, শুধু টান লম্বা করে (যেমন: gehen = গে-এন)' },
  { letter: 'I i', nameDe: 'Ih', ipa: '[iː]', banglaSound: 'ই / ঈ', exampleDe: 'Insel', exampleMeaningBn: 'দ্বীপ' },
  { letter: 'J j', nameDe: 'Jott', ipa: '[jɔt]', banglaSound: 'ইয় (Y এর মতো!)', exampleDe: 'Ja', exampleMeaningBn: 'হ্যাঁ', noteBn: 'ইংরেজির "জ" নয়! Ja = ইয়া, Jahr = ইয়ার' },
  { letter: 'K k', nameDe: 'Kah', ipa: '[kaː]', banglaSound: 'ক', exampleDe: 'Kaffee', exampleMeaningBn: 'কফি' },
  { letter: 'L l', nameDe: 'Ell', ipa: '[ɛl]', banglaSound: 'ল', exampleDe: 'Lampe', exampleMeaningBn: 'বাতি' },
  { letter: 'M m', nameDe: 'Emm', ipa: '[ɛm]', banglaSound: 'ম', exampleDe: 'Morgen', exampleMeaningBn: 'সকাল' },
  { letter: 'N n', nameDe: 'Enn', ipa: '[ɛn]', banglaSound: 'ন', exampleDe: 'Name', exampleMeaningBn: 'নাম' },
  { letter: 'O o', nameDe: 'Oh', ipa: '[oː]', banglaSound: 'ও', exampleDe: 'Obst', exampleMeaningBn: 'ফলমূল' },
  { letter: 'P p', nameDe: 'Peh', ipa: '[peː]', banglaSound: 'প', exampleDe: 'Papier', exampleMeaningBn: 'কাগজ' },
  { letter: 'Q q', nameDe: 'Kuh', ipa: '[kuː]', banglaSound: 'ক্ভ (সবসময় qu)', exampleDe: 'Quelle', exampleMeaningBn: 'উৎস' },
  { letter: 'R r', nameDe: 'Err', ipa: '[ɛʁ]', banglaSound: 'গলার ভেতর থেকে হালকা ঘর্ষণ', exampleDe: 'Reise', exampleMeaningBn: 'ভ্রমণ', noteBn: 'শব্দের শেষে r হালকা "আ"-এর মতো শোনায় (যেমন: Mutter = মুটার/মুটা)' },
  { letter: 'S s', nameDe: 'Ess', ipa: '[ɛs]', banglaSound: 'জ (শুরুতে) / স (শেষে)', exampleDe: 'Sonne', exampleMeaningBn: 'সূর্য', noteBn: 'স্বরবর্ণের আগে s = জ (Sonne = জনে)' },
  { letter: 'T t', nameDe: 'Teh', ipa: '[teː]', banglaSound: 'ত / ট', exampleDe: 'Tisch', exampleMeaningBn: 'টেবিল' },
  { letter: 'U u', nameDe: 'Uh', ipa: '[uː]', banglaSound: 'উ', exampleDe: 'Uhr', exampleMeaningBn: 'ঘড়ি' },
  { letter: 'V v', nameDe: 'Fau', ipa: '[faʊ]', banglaSound: 'ফ (বেশিরভাগ শব্দে)', exampleDe: 'Vater', exampleMeaningBn: 'বাবা', noteBn: 'ইংরেজির ভ নয়! Vater = ফাটার, Vogel = ফোগেল' },
  { letter: 'W w', nameDe: 'Veh', ipa: '[veː]', banglaSound: 'ভ (দাঁত ও নিচের ঠোঁটে)', exampleDe: 'Wasser', exampleMeaningBn: 'পানি', noteBn: 'Wasser = ভাসার, Wie = ভী' },
  { letter: 'X x', nameDe: 'Iks', ipa: '[ɪks]', banglaSound: 'ক্স', exampleDe: 'Taxi', exampleMeaningBn: 'ট্যাক্সি' },
  { letter: 'Y y', nameDe: 'Ypsilon', ipa: '[ˈʏpsilɔn]', banglaSound: 'ইউ / ই', exampleDe: 'Yoga', exampleMeaningBn: 'যোগব্যায়াম' },
  { letter: 'Z z', nameDe: 'Tsett', ipa: '[tsɛt]', banglaSound: 'ৎস (ত+স একসাথে)', exampleDe: 'Zug', exampleMeaningBn: 'ট্রেন', noteBn: 'Z মানে জ নয়! Zug = ৎসুগ, Zeit = ৎসাইট' },
  { letter: 'Ä ä', nameDe: 'Äh', ipa: '[ɛː]', banglaSound: 'এ্যা', exampleDe: 'Äpfel', exampleMeaningBn: 'আপেলগুলো' },
  { letter: 'Ö ö', nameDe: 'Öh', ipa: '[øː]', banglaSound: 'ঠোঁট "ও" করে ভেতরে "এ" বলুন', exampleDe: 'Öl', exampleMeaningBn: 'তেল' },
  { letter: 'Ü ü', nameDe: 'Üh', ipa: '[yː]', banglaSound: 'ঠোঁট "উ" করে ভেতরে "ই" বলুন', exampleDe: 'Tür', exampleMeaningBn: 'দরজা' },
  { letter: 'ß', nameDe: 'Eszett', ipa: '[s]', banglaSound: 'স্স (শক্ত স)', exampleDe: 'Straße', exampleMeaningBn: 'রাস্তা' },
];

export const SOUND_CLUSTERS: SoundCluster[] = [
  {
    pattern: 'ei / ai',
    ipa: '[aɪ̯]',
    banglaSound: 'আই',
    ruleBn: 'e এবং i একসাথে থাকলে বাংলা "আই" উচ্চারিত হয়।',
    examples: [
      { word: 'eins', phonetic: 'আইন্‌স', meaningBn: 'এক (১)' },
      { word: 'mein', phonetic: 'মাইন', meaningBn: 'আমার' },
      { word: 'Arbeit', phonetic: 'আরবাইট', meaningBn: 'কাজ' },
    ],
  },
  {
    pattern: 'ie',
    ipa: '[iː]',
    banglaSound: 'ঈ (দীর্ঘ ই)',
    ruleBn: 'i এর পর e থাকলে দীর্ঘ "ঈ" হয়—কখনোই "আই" নয়।',
    examples: [
      { word: 'wie', phonetic: 'ভী', meaningBn: 'কীভাবে' },
      { word: 'Liebe', phonetic: 'লীবে', meaningBn: 'ভালোবাসা' },
      { word: 'vier', phonetic: 'ফীয়ার', meaningBn: 'চার (৪)' },
    ],
  },
  {
    pattern: 'eu / äu',
    ipa: '[ɔɪ̯]',
    banglaSound: 'অয়',
    ruleBn: 'eu এবং äu দুটোরই উচ্চারণ বাংলা "অয়" (যেমন: ভয়/জয়)।',
    examples: [
      { word: 'Deutsch', phonetic: 'ডয়চ', meaningBn: 'জার্মান' },
      { word: 'heute', phonetic: 'হয়টে', meaningBn: 'আজ' },
      { word: 'Häuser', phonetic: 'হয়যার', meaningBn: 'বাড়িগুলো' },
    ],
  },
  {
    pattern: 'ch (ich-Laut vs ach-Laut)',
    ipa: '[ç] / [x]',
    banglaSound: 'ইখ্‌ (নরম) / খ্‌ (কণ্ঠ্য)',
    ruleBn: 'a, o, u, au এর পর ch হলে কণ্ঠ্য "খ্‌" (Buch)। অন্য সব ক্ষেত্রে জিহ্বার মাঝখান দিয়ে নরম "শ/খ্‌" (ich)।',
    examples: [
      { word: 'ich / mich', phonetic: 'ইখ্‌ / মিখ্‌', meaningBn: 'আমি / আমাকে' },
      { word: 'Buch / Nacht', phonetic: 'বুখ্‌ / নাখ্‌ট', meaningBn: 'বই / রাত' },
      { word: 'Küche', phonetic: 'ক্যুইখে', meaningBn: 'রান্নাঘর' },
    ],
  },
  {
    pattern: 'sch',
    ipa: '[ʃ]',
    banglaSound: 'শ',
    ruleBn: 's-c-h একসাথে থাকলে সবসময় স্পষ্ট "শ" হয়।',
    examples: [
      { word: 'Schule', phonetic: 'শুলে', meaningBn: 'স্কুল' },
      { word: 'Tisch', phonetic: 'টিশ', meaningBn: 'টেবিল' },
      { word: 'Fisch', phonetic: 'ফিশ', meaningBn: 'মাছ' },
    ],
  },
  {
    pattern: 'sp / st (Start)',
    ipa: '[ʃp] / [ʃt]',
    banglaSound: 'শ্প / শ্ট',
    ruleBn: 'শব্দের শুরুতে sp বা st থাকলে তা "স্প/স্ট" না হয়ে "শ্প/শ্ট" হয়!',
    examples: [
      { word: 'sprechen', phonetic: 'শ্প্রেখেন', meaningBn: 'কথা বলা' },
      { word: 'Stadt', phonetic: 'শ্টাট', meaningBn: 'শহর' },
      { word: 'Student', phonetic: 'শ্টুডেন্ট', meaningBn: 'ছাত্র' },
    ],
  },
];

export const BANGLADESHI_PITFALLS: PitfallItem[] = [
  {
    id: 'pitfall-vw',
    title: 'V vs. W Confusion',
    commonMistakeBn: 'ইংরেজির অভ্যাসে আমরা V-কে "ভ" আর W-কে "উ/ডব্লিউ" বলে ফেলি।',
    correctRuleBn: 'জার্মানে ঠিক উল্টো: V = "ফ" (F) এবং W = "ভ" (V)।',
    contrastPair: {
      wrongText: 'Vater = ভাতার / Wasser = ওয়াসার',
      rightDe: 'Vater / Wasser',
      phonetic: 'ফাটার / ভাসার',
      meaningBn: 'বাবা / পানি',
    },
  },
  {
    id: 'pitfall-sz',
    title: 'Z vs. S Sound',
    commonMistakeBn: 'Z-কে ইংরেজির "জ" এবং শুরুতে S-কে "স" উচ্চারণ করা।',
    correctRuleBn: 'Z মানে "ৎস" (ত+স একসাথে), আর শব্দের শুরুতে S+vowel মানে "জ" (য)।',
    contrastPair: {
      wrongText: 'Zeit = জাইট / Sonne = সনে',
      rightDe: 'Zeit / Sonne',
      phonetic: 'ৎসাইট / জনে',
      meaningBn: 'সময় / সূর্য',
    },
  },
  {
    id: 'pitfall-j',
    title: 'The Letter J',
    commonMistakeBn: 'Ja বা Juni-কে "জা" বা "জুন" বলা।',
    correctRuleBn: 'জার্মানে J সবসময় "ইয়" (English Y) এর মতো উচ্চারিত হয়।',
    contrastPair: {
      wrongText: 'Ja = জা / Jahr = জার',
      rightDe: 'Ja / Jahr',
      phonetic: 'ইয়া / ইয়ার',
      meaningBn: 'হ্যাঁ / বছর',
    },
  },
  {
    id: 'pitfall-stsp',
    title: 'Initial ST & SP',
    commonMistakeBn: 'Student-কে "স্টুডেন্ট" বা Sprache-কে "স্প্রাখে" পড়া।',
    correctRuleBn: 'শব্দের শুরুতে st এবং sp হলে সবসময় "শ্ট" ও "শ্প" বলতে হবে।',
    contrastPair: {
      wrongText: 'Straße = স্ট্রাসে',
      rightDe: 'Straße / Sport',
      phonetic: 'শ্ট্রাসে / শ্পোর্ট',
      meaningBn: 'রাস্তা / খেলাধুলা',
    },
  },
];
