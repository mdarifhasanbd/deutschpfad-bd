export type LessonPhase = 'A1.1' | 'A1.2' | 'A2.1' | 'A2.2';

export interface LessonPhrase {
  german: string;
  banglaPhonetic: string;
  banglaMeaning: string;
  englishMeaning: string;
}

export interface GrammarPoint {
  title: string;
  explanationBn: string;
  formula: string;
  examples: {
    german: string;
    banglaMeaning: string;
    phonetic: string;
  }[];
}

export interface Lesson {
  id: string;
  number: string;
  phase: LessonPhase;
  cefr: 'A1' | 'A2';
  weekRange: string;
  titleDe: string;
  titleEn: string;
  titleBn: string;
  durationHours: string;
  overviewBn: string;
  objectivesBn: string[];
  grammarPoints: GrammarPoint[];
  phrases: LessonPhrase[];
  bangladeshiTipBn: string;
}

export const LESSONS: Lesson[] = [
  {
    id: 'lesson-01',
    number: '01',
    phase: 'A1.1',
    cefr: 'A1',
    weekRange: 'Week 1',
    titleDe: 'Alphabet, Umlaute & Phonetik',
    titleEn: 'Alphabet, Umlauts & Core Sounds',
    titleBn: 'বর্ণমালা, উমলাউট (ä, ö, ü, ß) এবং সঠিক উচ্চারণ',
    durationHours: '4–5 hrs',
    overviewBn:
      'জার্মান শেখার প্রথম ধাপ হলো উচ্চারণ নিখুঁত করা। ইংরেজির মতো জার্মানে অক্ষরের উচ্চারণ এলোমেলো নয়—একবার নিয়ম শিখলে যেকোনো নতুন শব্দ পড়া যায়।',
    objectivesBn: [
      'A থেকে Z এবং অতিরিক্ত ৪টি বর্ণ (Ä, Ö, Ü, ß) চেনা ও উচ্চারণ করা',
      'ei (আই), ie (ঈ), eu/äu (অয়), sch (শ), ch (খ/ইখ্‌) এর পার্থক্য বোঝা',
      'বাংলাদেশি শিক্ষার্থীরা যে W/V এবং S/Z ভুল করে, তা শুরুতেই ঠিক করা',
    ],
    grammarPoints: [
      {
        title: 'Umlaute (ä, ö, ü) & Eszett (ß)',
        explanationBn:
          'তিনটি স্বরবর্ণের ওপর দুটি ফোঁটা থাকলে তাকে Umlaut বলে। আর ß (Eszett) মানে ডাবল s (স্স)।',
        formula: 'ä = এ্যা · ö = ও-গোল ঠোঁটে এ · ü = উ-গোল ঠোঁটে ই · ß = ss',
        examples: [
          {
            german: 'der Apfel → die Äpfel',
            banglaMeaning: 'আপেল → অনেকগুলো আপেল',
            phonetic: 'ডের আপ্‌ফেল → ডী এ্যাপ্‌ফেল',
          },
          {
            german: 'schön und groß',
            banglaMeaning: 'সুন্দর এবং বড়',
            phonetic: 'শোয়েন উন্ড গ্রোস্‌',
          },
          {
            german: 'fünf Bücher',
            banglaMeaning: 'পাঁচটি বই',
            phonetic: 'ফ্যুনফ ব্যুইখের',
          },
        ],
      },
      {
        title: 'Golden Diphthong Rule: ei vs. ie',
        explanationBn:
          'বাংলাদেশিরা প্রায়ই "ei" আর "ie" গুলিয়ে ফেলে। মনে রাখার সহজ উপায়: দ্বিতীয় বর্ণটি উচ্চারণে প্রাধান্য পায় (ei → আই, ie → দীর্ঘ ঈ)।',
        formula: 'ei = আই (mein) · ie = ঈ (Wien)',
        examples: [
          {
            german: 'mein Name (ei = আই)',
            banglaMeaning: 'আমার নাম',
            phonetic: 'মাইন নামে',
          },
          {
            german: 'wie geht es? (ie = ঈ)',
            banglaMeaning: 'কেমন চলছে?',
            phonetic: 'ভী গেট এস?',
          },
        ],
      },
    ],
    phrases: [
      {
        german: 'Guten Tag!',
        banglaPhonetic: 'গুটেন টাগ!',
        banglaMeaning: 'শুভ দিন! (ফরমাল অভিবাদন)',
        englishMeaning: 'Good day / Hello',
      },
      {
        german: 'Ich spreche ein bisschen Deutsch.',
        banglaPhonetic: 'ইখ্‌ শ্প্রেখে আইন বিস্‌খেন ডয়চ।',
        banglaMeaning: 'আমি একটু একটু জার্মান বলি।',
        englishMeaning: 'I speak a little German.',
      },
      {
        german: 'Wie schreibt man das?',
        banglaPhonetic: 'ভী শ্রাইব্‌ট মান দাস?',
        banglaMeaning: 'এটা কীভাবে বানান করে?',
        englishMeaning: 'How do you spell that?',
      },
    ],
    bangladeshiTipBn:
      'বাংলায় আমরা "W" কে "ডব্লিউ/উ" বলি, কিন্তু জার্মানে W উচ্চারিত হয় "ভ" (v এর মতো) আর V উচ্চারিত হয় "ফ" (f এর মতো)। যেমন: Wasser = ভাসার (Vasser), Vater = ফাটার (Fater)।',
  },
  {
    id: 'lesson-02',
    number: '02',
    phase: 'A1.1',
    cefr: 'A1',
    weekRange: 'Week 2',
    titleDe: 'Begrüßung, Vorstellung & Zahlen',
    titleEn: 'Greetings, Self-Introduction & Numbers',
    titleBn: 'পরিচয় পর্ব, সংখ্যা (০–১০০০) এবং প্রশ্ন করা',
    durationHours: '5 hrs',
    overviewBn:
      'কারো সাথে দেখা হলে কীভাবে কথা শুরু করবেন (Sie বনাম du), নিজের দেশ, পেশা ও ফোন নম্বর বলা শিখবেন এই লেসনে।',
    objectivesBn: [
      'Formal (Sie) এবং Informal (du) ব্যবহারের সঠিক ক্ষেত্র বোঝা',
      '০ থেকে ১০০০ পর্যন্ত সংখ্যা বলা ও শোনা (বিশেষ করে ২১ = einundzwanzig উল্টো নিয়ম)',
      'W-Fragen (Wer, Wie, Wo, Woher, Was) দিয়ে প্রশ্ন করা',
    ],
    grammarPoints: [
      {
        title: 'Sie (আপনি) vs. du (তুমি)',
        explanationBn:
          'অফিস, শিক্ষক, অপরিচিত বড় মানুষ বা ব্যাংকের কাজে সবসময় Sie (বড় হাতের S) ব্যবহার হয়। বন্ধু বা শিশুদের সাথে du।',
        formula: 'Wie heißen Sie? (আপনার নাম কী?) · Wie heißt du? (তোমার নাম কী?)',
        examples: [
          {
            german: 'Ich komme aus Bangladesch.',
            banglaMeaning: 'আমি বাংলাদেশ থেকে এসেছি।',
            phonetic: 'ইখ্‌ কমে আউস বাংলাডেশ।',
          },
          {
            german: 'Ich wohne in Dhaka.',
            banglaMeaning: 'আমি ঢাকায় থাকি।',
            phonetic: 'ইখ্‌ ভোনে ইন ঢাকা।',
          },
        ],
      },
      {
        title: 'German Numbers Reversal (21–99)',
        explanationBn:
          'ইংরেজিতে আমরা বলি Twenty-one, কিন্তু জার্মানে এককের ঘর আগে আসে: ১ এবং ২০ (ein-und-zwanzig)।',
        formula: '21 = einundzwanzig · 35 = fünfunddreißig',
        examples: [
          {
            german: 'Ich bin vierundzwanzig Jahre alt.',
            banglaMeaning: 'আমার বয়স ২৪ বছর।',
            phonetic: 'ইখ্‌ বিন ফীয়ার-উন্ড-ত্সভানৎসিখ্‌ ইয়ারে আল্ট।',
          },
        ],
      },
    ],
    phrases: [
      {
        german: 'Guten Morgen / Guten Abend / Gute Nacht',
        banglaPhonetic: 'গুটেন মর্গেন / গুটেন আবেন্ড / গুটে নাখ্‌ট',
        banglaMeaning: 'শুভ সকাল / শুভ সন্ধ্যা / শুভ রাত্রি',
        englishMeaning: 'Good morning / Good evening / Good night',
      },
      {
        german: 'Freut mich, Sie kennenzulernen.',
        banglaPhonetic: 'ফ্রয়ট মিখ্‌, জী কেনেন-ৎসু-লেরনেন।',
        banglaMeaning: 'আপনার সাথে পরিচিত হয়ে ভালো লাগলো।',
        englishMeaning: 'Nice to meet you.',
      },
      {
        german: 'Wie geht es Ihnen? — Danke, gut.',
        banglaPhonetic: 'ভী গেট এস ইনেন? — ডাঙ্কে, গুট।',
        banglaMeaning: 'আপনি কেমন আছেন? — ধন্যবাদ, ভালো।',
        englishMeaning: 'How are you? — Thanks, good.',
      },
    ],
    bangladeshiTipBn:
      'জার্মানে কথা বলার সময় "Sie" বললে ভার্বের শেষে -en বসে (Sie kommen), কিন্তু "du" বললে -st বসে (du kommst)। এই কনজুগেশন শুরু থেকেই জোরে পড়ে অভ্যাস করুন।',
  },
  {
    id: 'lesson-03',
    number: '03',
    phase: 'A1.1',
    cefr: 'A1',
    weekRange: 'Week 3–4',
    titleDe: 'Verben, Konjugation & Satzbau (V2)',
    titleEn: 'Verb Conjugation & V2 Word Order',
    titleBn: 'ক্রিয়ার রূপান্তর এবং বাক্য গঠনের V2 নিয়ম',
    durationHours: '6 hrs',
    overviewBn:
      'জার্মান বাক্য গঠনের প্রাণ হলো Verb-Second (V2) নিয়ম। বাংলা বা ইংরেজির চেয়ে এখানে শব্দের ক্রম আলাদা কিন্তু অত্যন্ত যুক্তিযুক্ত।',
    objectivesBn: [
      'Regular verbs (machen, lernen, arbeiten) এবং Irregular verbs (sein, haben) মুখস্থ করা',
      'সাধারণ বিবৃতিমূলক বাক্যে (Hauptsatz) ক্রিয়াকে সবসময় ২য় অবস্থানে রাখা',
      'হ্যাঁ/না প্রশ্ন (Ja/Nein-Frage) তৈরির সময় ক্রিয়াকে ১ম অবস্থানে আনা',
    ],
    grammarPoints: [
      {
        title: 'The Golden V2 Rule (Verb Position 2)',
        explanationBn:
          'বাক্যের শুরুতে সময় বা স্থান থাকলেও, কনজুগেটেড ভার্বকে ২য় পজিশনেই থাকতে হবে। সাবজেক্ট তখন ৩য় পজিশনে চলে যাবে।',
        formula: '[Position 1: Subject/Time] + [Position 2: Verb] + [Rest]',
        examples: [
          {
            german: 'Ich lerne heute Deutsch.',
            banglaMeaning: 'আমি আজ জার্মান শিখছি।',
            phonetic: 'ইখ্‌ লেরনে হয়টে ডয়চ।',
          },
          {
            german: 'Heute lerne ich Deutsch.',
            banglaMeaning: 'আজ আমি জার্মান শিখছি। (Heute ১ম, lerne ২য়)',
            phonetic: 'হয়টে লেরনে ইখ্‌ ডয়চ।',
          },
        ],
      },
      {
        title: 'Core Verbs: sein (হওয়া) & haben (থাকা)',
        explanationBn:
          'ইংরেজির be এবং have এর মতো এই দুটি ভার্ব সবচেয়ে বেশি ব্যবহৃত হয়, এবং ভবিষ্যতে A2-তে Past Tense বানাতেও লাগবে।',
        formula: 'ich bin / habe · du bist / hast · er/sie/es ist / hat',
        examples: [
          {
            german: 'Ich bin Student und habe viel Zeit.',
            banglaMeaning: 'আমি ছাত্র এবং আমার অনেক সময় আছে।',
            phonetic: 'ইখ্‌ বিন শ্টুডেন্ট উন্ড হাবে ফীল ৎসাইট।',
          },
        ],
      },
    ],
    phrases: [
      {
        german: 'Haben Sie heute Zeit?',
        banglaPhonetic: 'হাবেন জী হয়টে ৎসাইট?',
        banglaMeaning: 'আপনার কি আজ সময় আছে?',
        englishMeaning: 'Do you have time today?',
      },
      {
        german: 'Ich verstehe das nicht.',
        banglaPhonetic: 'ইখ্‌ ফের-শ্টে-এ দাস নিখ্‌ট।',
        banglaMeaning: 'আমি এটা বুঝতে পারছি না।',
        englishMeaning: 'I do not understand that.',
      },
      {
        german: 'Können Sie das bitte wiederholen?',
        banglaPhonetic: 'ক্যোনেন জী দাস বিটে ভীডার-হোলেন?',
        banglaMeaning: 'আপনি কি দয়া করে এটা আবার বলবেন?',
        englishMeaning: 'Could you please repeat that?',
      },
    ],
    bangladeshiTipBn:
      'বাংলায় আমরা বলি "আমি ভাত খাই" (Verb শেষে), ইংরেজিতে "I eat rice" (Verb ২য়)। জার্মানেও মূল বাক্যে Verb ২য় পজিশনে, তাই ইংরেজির কাছাকাছি—শুধু সময় সামনে আনলে "Heute esse ich Reis" হবে (Heute ich esse নয়!)।',
  },
  {
    id: 'lesson-04',
    number: '04',
    phase: 'A1.2',
    cefr: 'A1',
    weekRange: 'Week 5',
    titleDe: 'Artikel (der, die, das) & Plural',
    titleEn: 'Nouns, Grammatical Gender & Plurals',
    titleBn: 'আর্টিকেল (der, die, das), বহুবচন ও নেতিবাচক বাক্য (kein)',
    durationHours: '6 hrs',
    overviewBn:
      'জার্মান ভাষায় প্রতিটি বিশেষ্যের (Noun) একটি ব্যাকরণগত লিঙ্গ থাকে এবং প্রতিটি Noun বড় হাতের অক্ষরে (Capital letter) লেখা হয়।',
    objectivesBn: [
      'der (পুংলিঙ্গ), die (স্ত্রীলিঙ্গ), das (ক্লীবলিঙ্গ) এবং die (বহুবচন) বোঝা',
      'Unbestimmter Artikel (ein, eine, ein) ও Negation (kein, keine) ব্যবহার',
      'শব্দের শেষ অক্ষর দেখে লিঙ্গ চেনার শর্টকাট নিয়ম জানা',
    ],
    grammarPoints: [
      {
        title: 'Gender Suffix Patterns (শব্দের শেষে লিঙ্গ চেনার উপায়)',
        explanationBn:
          'সব শব্দের লিঙ্গ মুখস্থ করতে হয়, তবে কিছু suffix দেখলে ১০০% নিশ্চিত হওয়া যায়।',
        formula: 'der: -er, -ling, দিন/মাস · die: -ung, -heit, -keit, -tion, -ie · das: -chen, -lein, -ment, -um',
        examples: [
          {
            german: 'die Wohnung, die Freiheit, die Information',
            banglaMeaning: 'বাসা, স্বাধীনতা, তথ্য (সবগুলো die)',
            phonetic: 'ডী ভোনুং, ডী ফ্রাইহাইট, ডী ইনফরমাত্সিওন',
          },
          {
            german: 'das Mädchen, das Zentrum',
            banglaMeaning: 'মেয়েটি, কেন্দ্র (-chen থাকলে মেয়ে বোঝালেও das হয়!)',
            phonetic: 'দাস ম্যাডখেন, দাস ৎসেনট্রুম',
          },
        ],
      },
      {
        title: 'nicht vs. kein',
        explanationBn:
          'কোনো Noun (বিশেষ্য) না-বোধক করতে kein/keine বসে। আর Verb, Adjective বা নির্দিষ্ট Noun না-বোধক করতে nicht বসে।',
        formula: 'Ich habe kein Geld. · Ich arbeite heute nicht.',
        examples: [
          {
            german: 'Das ist kein Problem.',
            banglaMeaning: 'এটা কোনো সমস্যা নয়।',
            phonetic: 'দাস ইস্ট কাইন প্রবলেম।',
          },
        ],
      },
    ],
    phrases: [
      {
        german: 'Was ist das auf Deutsch?',
        banglaPhonetic: 'ভাস ইস্ট দাস আউফ ডয়চ?',
        banglaMeaning: 'জার্মানে এটাকে কী বলে?',
        englishMeaning: 'What is this in German?',
      },
      {
        german: 'Ich habe eine Frage.',
        banglaPhonetic: 'ইখ্‌ হাবে আইনে ফ্রাগে।',
        banglaMeaning: 'আমার একটি প্রশ্ন আছে।',
        englishMeaning: 'I have a question.',
      },
      {
        german: 'Leider habe ich keine Zeit.',
        banglaPhonetic: 'লাইডার হাবে ইখ্‌ কাইনে ৎসাইট।',
        banglaMeaning: 'দুঃখিত, আমার কোনো সময় নেই।',
        englishMeaning: 'Unfortunately, I have no time.',
      },
    ],
    bangladeshiTipBn:
      'কখনোই শুধু "Tisch = টেবিল" শিখবেন না। সবসময় আর্টিকেল ও বহুবচনসহ শিখুন: "der Tisch, die Tische"। বাংলায় লিঙ্গ না থাকায় এটাই সবচেয়ে বড় চ্যালেঞ্জ, তাই শুরু থেকে রং দিয়ে (নীল=der, লাল=die, সবুজ=das) মনে রাখুন।',
  },
  {
    id: 'lesson-05',
    number: '05',
    phase: 'A1.2',
    cefr: 'A1',
    weekRange: 'Week 6–7',
    titleDe: 'Akkusativ, Essen & Einkaufen',
    titleEn: 'The Accusative Case, Food & Shopping',
    titleBn: 'কর্মকারক (Akkusativ), বাজার করা এবং রেস্তোরাঁয় কথা বলা',
    durationHours: '6 hrs',
    overviewBn:
      'বাক্যে কোনো কিছুর ওপর কাজ করা হলে (Direct Object) তা Akkusativ Case হয়। সুখবর হলো, এখানে শুধু পুংলিঙ্গ (der) বদলে den হয়!',
    objectivesBn: [
      'Nominativ থেকে Akkusativ পরিবর্তনের নিয়ম (der → den, ein → einen)',
      'haben, brauchen, suchen, kaufen, essen, trinken ভার্বের পর Akkusativ বসানো',
      'দোকানে দাম জিজ্ঞেস করা, অর্ডার দেওয়া ও বিল পরিশোধ করা',
    ],
    grammarPoints: [
      {
        title: 'Only Masculine Changes in Akkusativ!',
        explanationBn:
          'Akkusativ-এ Feminine (die), Neuter (das) এবং Plural (die) একদম অপরিবর্তিত থাকে। শুধু Masculine (der → den, ein → einen, kein → keinen) বদলায়।',
        formula: 'der → den · ein → einen · kein → keinen (die/das unchanged)',
        examples: [
          {
            german: 'Ich trinke einen Kaffee. (der Kaffee)',
            banglaMeaning: 'আমি একটি কফি পান করছি।',
            phonetic: 'ইখ্‌ ট্রিঙ্কে আইনেন কাফে।',
          },
          {
            german: 'Wir kaufen das Brot und die Äpfel.',
            banglaMeaning: 'আমরা রুটি এবং আপেল কিনছি।',
            phonetic: 'ভীর কাউফেন দাস ব্রোট উন্ড ডী এ্যাপ্‌ফেল।',
          },
        ],
      },
    ],
    phrases: [
      {
        german: 'Ich hätte gern einen Tee ohne Zucker.',
        banglaPhonetic: 'ইখ্‌ হেটে গের্ন আইনেন টে ওনে ৎসুকার।',
        banglaMeaning: 'আমি চিনি ছাড়া এক কাপ চা নিতে চাই।',
        englishMeaning: 'I would like a tea without sugar.',
      },
      {
        german: 'Was kostet das zusammen?',
        banglaPhonetic: 'ভাস কস্টেট দাস ৎসুজামেন?',
        banglaMeaning: 'সব মিলিয়ে দাম কত হলো?',
        englishMeaning: 'How much does that cost altogether?',
      },
      {
        german: 'Die Rechnung, bitte. Mit Karte.',
        banglaPhonetic: 'ডী রেখ্‌নুং, বিটে। মিট কার্টে।',
        banglaMeaning: 'বিলটা দিন, দয়া করে। কার্ডে দেব।',
        englishMeaning: 'The bill, please. By card.',
      },
    ],
    bangladeshiTipBn:
      'হোটেল বা ক্যাফেতে "Ich will" (আমি চাই) না বলে সবসময় "Ich möchte" বা "Ich hätte gern" বলুন। জার্মানিতে ভদ্রতা হিসেবে এটা অনেক বেশি শালীন শোনায়।',
  },
  {
    id: 'lesson-06',
    number: '06',
    phase: 'A1.2',
    cefr: 'A1',
    weekRange: 'Week 8',
    titleDe: 'Modalverben, Uhrzeit & Trennbare Verben',
    titleEn: 'Modal Verbs, Telling Time & Separable Verbs',
    titleBn: 'মোডাল ভার্ব, সময় বলা এবং বিভাজ্য ক্রিয়া (Separable Verbs)',
    durationHours: '6 hrs',
    overviewBn:
      'দৈনন্দিন রুটিন বর্ণনা করতে এবং নিজের সক্ষমতা, ইচ্ছা ও প্রয়োজন বোঝাতে Modalverben এবং Trennbare Verben অপরিহার্য।',
    objectivesBn: [
      'können (পারা), müssen (বাধ্য), wollen (চাওয়া), dürfen (অনুমতি), sollen (উচিত) ব্যবহার',
      'Modal verb ২য় অবস্থানে রেখে মূল Verb-কে বাক্যের একদম শেষে পাঠানো (Satzklammer)',
      'aufstehen, einkaufen, anrufen এর মতো আলাদা হয়ে যাওয়া ভার্ব শেখা',
    ],
    grammarPoints: [
      {
        title: 'Satzklammer (Sentence Bracket)',
        explanationBn:
          'বাক্যে Modal verb থাকলে সেটি ২য় অবস্থানে বসে এবং মূল verb-টি অপরিবর্তিত (Infinitiv) অবস্থায় বাক্যের একদম শেষে চলে যায়।',
        formula: '[Subject] + [Modal Verb (Pos 2)] + [Time/Object] + [Main Verb (End)]',
        examples: [
          {
            german: 'Ich muss morgen um sieben Uhr aufstehen.',
            banglaMeaning: 'আমাকে কাল সকাল ৭টায় ঘুম থেকে উঠতে হবে।',
            phonetic: 'ইখ্‌ মুস মর্গেন উম জীবেন উর আউফ-শ্টে-এন।',
          },
          {
            german: 'Ich kaufe am Nachmittag im Supermarkt ein.',
            banglaMeaning: 'আমি বিকেলে সুপারমার্কেটে বাজার করি। (einkaufen → kaufe ... ein)',
            phonetic: 'ইখ্‌ কাউফে আম নাখ্‌মিটাগ ইম জুপারমার্কট আইন।',
          },
        ],
      },
    ],
    phrases: [
      {
        german: 'Wie spät ist es? — Es ist halb acht.',
        banglaPhonetic: 'ভী শ্পেট ইস্ট এস? — এস ইস্ট হাল্ব আখ্‌ট।',
        banglaMeaning: 'কয়টা বাজে? — সাড়ে সাতটা বাজে। (সতর্কতা: halb acht মানে ৭:৩০, ৮:৩০ নয়!)',
        englishMeaning: 'What time is it? — It is 7:30.',
      },
      {
        german: 'Kannst du mir bitte helfen?',
        banglaPhonetic: 'কান্‌স্ট ডু মীর বিটে হেল্‌ফেন?',
        banglaMeaning: 'তুমি কি আমাকে একটু সাহায্য করতে পারবে?',
        englishMeaning: 'Can you please help me?',
      },
    ],
    bangladeshiTipBn:
      'সময় বলার সময় সাবধান! জার্মানে "halb acht" মানে ৭:৩০ (আটটা বাজতে অর্ধেক বাকি)। ইংরেজির half past eight (৮:৩০) ভেবে ভুল করবেন না।',
  },
  {
    id: 'lesson-07',
    number: '07',
    phase: 'A2.1',
    cefr: 'A2',
    weekRange: 'Week 9–10',
    titleDe: 'Dativ & Wechselpräpositionen',
    titleEn: 'The Dative Case & Two-Way Prepositions',
    titleBn: 'সম্প্রদান কারক (Dativ) এবং অবস্থান ও গতির Prepositions',
    durationHours: '7 hrs',
    overviewBn:
      'A2 লেভেলের মূল ভিত্তি হলো Dativ। কে পাচ্ছে বা কোথায় অবস্থান করছে তা বোঝাতে Dativ এবং Prepositions (in, an, auf, mit, zu, bei) ব্যবহৃত হয়।',
    objectivesBn: [
      'Dativ আর্টিকেল পরিবর্তন: der/das → dem, die → der, Plural → den (+n)',
      'Always Dativ Prepositions: aus, bei, mit, nach, seit, von, zu (ABMN SVZ সূত্র)',
      'Wechselpräpositionen: স্থির অবস্থান (Wo? → Dativ) বনাম গতি/দিক (Wohin? → Akkusativ)',
    ],
    grammarPoints: [
      {
        title: 'Wo? (Dativ) vs. Wohin? (Akkusativ)',
        explanationBn:
          'in, an, auf, unter, über, vor, hinter, neben, zwischen — এই ৯টি preposition স্থির অবস্থান বোঝালে Dativ, আর এক জায়গা থেকে অন্য জায়গায় যাওয়া বোঝালে Akkusativ নেয়।',
        formula: 'Wo? (কোথায় / স্থির) = Dativ · Wohin? (কোথায় যাচ্ছে / গতি) = Akkusativ',
        examples: [
          {
            german: 'Das Buch liegt auf dem Tisch. (Wo? → Dativ)',
            banglaMeaning: 'বইটি টেবিলের ওপর রাখা আছে।',
            phonetic: 'দাস বুখ্‌ লীগ্‌ট আউফ ডেম টিশ।',
          },
          {
            german: 'Ich lege das Buch auf den Tisch. (Wohin? → Akkusativ)',
            banglaMeaning: 'আমি বইটি টেবিলের ওপর রাখছি।',
            phonetic: 'ইখ্‌ লেগে দাস বুখ্‌ আউফ ডেন টিশ।',
          },
        ],
      },
    ],
    phrases: [
      {
        german: 'Ich fahre mit dem Bus zur Arbeit.',
        banglaPhonetic: 'ইখ্‌ ফারে মিট ডেম বুস ৎসুর আরবাইট।',
        banglaMeaning: 'আমি বাসে করে কাজে যাই। (mit + Dativ)',
        englishMeaning: 'I go to work by bus.',
      },
      {
        german: 'Es geht mir heute viel besser.',
        banglaPhonetic: 'এস গেট মীর হয়টে ফীল বেসার।',
        banglaMeaning: 'আমি আজ অনেক ভালো বোধ করছি।',
        englishMeaning: 'I feel much better today.',
      },
    ],
    bangladeshiTipBn:
      'বাংলায় আমরা বলি "আমি ভালো আছি", ইংরেজিতে "I am good"। কিন্তু জার্মানে কখনোই "Ich bin gut" বলবেন না (এর মানে দাঁড়ায় আমি মানুষ হিসেবে ভালো)! বলতে হবে "Mir geht es gut" (Dativ pronoun mir)।',
  },
  {
    id: 'lesson-08',
    number: '08',
    phase: 'A2.1',
    cefr: 'A2',
    weekRange: 'Week 11–12',
    titleDe: 'Perfekt (Vergangenheit im Alltag)',
    titleEn: 'Conversational Past Tense (Perfekt)',
    titleBn: 'অতীত কাল (Perfekt) — কথোপকথনে অতীতের ঘটনা বলা',
    durationHours: '7 hrs',
    overviewBn:
      'জার্মানরা দৈনন্দিন কথায় অতীত বোঝাতে Präteritum নয়, বরং Perfekt ব্যবহার করে। এর জন্য ২য় অবস্থানে haben বা sein এবং শেষে Partizip II বসে।',
    objectivesBn: [
      'Regular Partizip II গঠন: ge- + stem + -t (যেমন: gemacht, gelernt, gekauft)',
      'Irregular Partizip II চেনা: ge- + ... + -en (যেমন: gegessen, getrunken, geschrieben)',
      'কখন haben আর কখন sein (গতি বা অবস্থার পরিবর্তন: gehen, fahren, fliegen, aufstehen) বসবে তা শেখা',
    ],
    grammarPoints: [
      {
        title: 'Perfekt Formula: haben/sein + Partizip II',
        explanationBn:
          'এক জায়গা থেকে অন্য জায়গায় যাওয়া বা অবস্থার পরিবর্তন (ঘুম থেকে ওঠা, জন্ম) হলে "sein" বসে। বাকি বেশিরভাগ কাজে "haben" বসে।',
        formula: '[Subject] + [haben/sein (Pos 2)] + [...] + [Partizip II (End)]',
        examples: [
          {
            german: 'Gestern habe ich Deutsch gelernt.',
            banglaMeaning: 'গতকাল আমি জার্মান শিখেছি।',
            phonetic: 'গেস্টার্ন হাবে ইখ্‌ ডয়চ গেলের্নট।',
          },
          {
            german: 'Am Wochenende bin ich nach Chittagong gefahren.',
            banglaMeaning: 'সপ্তাহান্তে আমি চট্টগ্রাম গিয়েছিলাম। (যাওয়া = sein)',
            phonetic: 'আম ভখেন-এন্ডে বিন ইখ্‌ নাখ্‌ চিটাগং গেফারেন।',
          },
        ],
      },
    ],
    phrases: [
      {
        german: 'Was hast du gestern gemacht?',
        banglaPhonetic: 'ভাস হাস্ট ডু গেস্টার্ন গেমাখ্‌ট?',
        banglaMeaning: 'তুমি গতকাল কী করেছো?',
        englishMeaning: 'What did you do yesterday?',
      },
      {
        german: 'Ich habe den Film schon gesehen.',
        banglaPhonetic: 'ইখ্‌ হাবে ডেন ফিল্ম শোন গেযে-এন।',
        banglaMeaning: 'আমি সিনেমাটা আগেই দেখেছি।',
        englishMeaning: 'I have already seen the movie.',
      },
    ],
    bangladeshiTipBn:
      'যেসব ভার্বের শুরুতে be-, ver-, er-, ent- থাকে অথবা শেষে -ieren থাকে (যেমন: besuchen, verstehen, telefonieren), তাদের Partizip II-তে শুরুতে "ge-" বসে না! যেমন: Ich habe telefoniert (getelefoniert নয়)।',
  },
  {
    id: 'lesson-09',
    number: '09',
    phase: 'A2.1',
    cefr: 'A2',
    weekRange: 'Week 13–14',
    titleDe: 'Nebensätze (weil, dass, wenn, obwohl)',
    titleEn: 'Subordinate Clauses & Verb-End Rule',
    titleBn: 'যৌগিক ও জটিল বাক্য (weil, dass, wenn, obwohl)',
    durationHours: '6 hrs',
    overviewBn:
      'A1 থেকে A2-তে উত্তীর্ণ হওয়ার সবচেয়ে বড় চিহ্ন হলো কারণ (weil), শর্ত (wenn) বা মতামত (dass) দিয়ে বড় বাক্য বলতে পারা।',
    objectivesBn: [
      'weil (কারণ), dass (যে), wenn (যদি/যখন), obwohl (যদিও) এর ব্যবহার',
      'Nebensatz-এ কনজুগেটেড ভার্বকে বাক্যের একদম শেষে পাঠানোর নিয়ম (Verb-End)',
      'দুটো ভার্ব থাকলে কীভাবে শেষ অংশ সাজাবেন (যেমন: ... lernen möchte)',
    ],
    grammarPoints: [
      {
        title: 'Verb Kick-to-the-End Rule',
        explanationBn:
          'কমা (,) দিয়ে যখন weil, dass বা wenn যুক্ত হয়, তখন সেই অংশের মূল কনজুগেটেড ভার্বটি ২য় অবস্থান ছেড়ে একদম শেষে চলে যায়।',
        formula: '[Hauptsatz], + [weil / dass / wenn] + [Subject] + [...] + [Conjugated Verb]',
        examples: [
          {
            german: 'Ich lerne Deutsch, weil ich in Deutschland studieren möchte.',
            banglaMeaning: 'আমি জার্মান শিখছি, কারণ আমি জার্মানিতে পড়াশোনা করতে চাই।',
            phonetic: 'ইখ্‌ লেরনে ডয়চ, ভাইল ইখ্‌ ইন ডয়চলান্ড শ্টুডীরেন ম্যেখ্‌টে।',
          },
          {
            german: 'Ich glaube, dass diese Übung sehr hilfreich ist.',
            banglaMeaning: 'আমি মনে করি যে এই অনুশীলনটি খুব সহায়ক।',
            phonetic: 'ইখ্‌ গ্লাউবে, দাস ডীযে উইবুং যেয়ার হিল্‌ফ্রাইখ্‌ ইস্ট।',
          },
        ],
      },
    ],
    phrases: [
      {
        german: 'Wenn ich Zeit habe, lese ich ein Buch.',
        banglaPhonetic: 'ভেন ইখ্‌ ৎসাইট হাবে, লেযে ইখ্‌ আইন বুখ্‌।',
        banglaMeaning: 'যখন আমার সময় থাকে, আমি একটি বই পড়ি।',
        englishMeaning: 'When I have time, I read a book.',
      },
      {
        german: 'Obwohl es regnet, gehe ich spazieren.',
        banglaPhonetic: 'অব্‌ভোল এস রেগ্‌নেট, গে-এ ইখ্‌ শ্পাৎসীরেন।',
        banglaMeaning: 'যদিও বৃষ্টি হচ্ছে, আমি হাঁটতে যাচ্ছি।',
        englishMeaning: 'Although it is raining, I am going for a walk.',
      },
    ],
    bangladeshiTipBn:
      'Nebensatz দিয়ে বাক্য শুরু করলে (যেমন: Wenn ich Zeit habe,) পরের মূল বাক্যে কমার ঠিক পরেই Verb বসবে (Verb-Comma-Verb নিয়ম): "Wenn ich Zeit habe, *gehe* ich..."।',
  },
  {
    id: 'lesson-10',
    number: '10',
    phase: 'A2.2',
    cefr: 'A2',
    weekRange: 'Week 15–16',
    titleDe: 'Reflexive Verben & Gesundheit',
    titleEn: 'Reflexive Verbs, Health & Body',
    titleBn: 'রিফ্লেক্সিভ ভার্ব (sich) এবং ডাক্তারের সাথে কথা বলা',
    durationHours: '5 hrs',
    overviewBn:
      'নিজের অনুভূতি, প্রস্তুতি এবং অসুস্থতা বোঝাতে জার্মানে প্রচুর Reflexive verbs (sich freuen, sich beeilen, sich fühlen) ব্যবহৃত হয়।',
    objectivesBn: [
      'Reflexivpronomen (mich, dich, sich, uns, euch, sich) চেনা ও বসানো',
      'ডাক্তারের অ্যাপয়েন্টমেন্ট নেওয়া (Termin vereinbaren) ও শারীরিক সমস্যা বলা',
      'প্রয়োজনীয় A2 স্বাস্থ্য ও দৈনন্দিন শব্দভান্ডার আয়ত্ত করা',
    ],
    grammarPoints: [
      {
        title: 'Reflexive Pronouns (mich / sich)',
        explanationBn:
          'যখন কাজের ফল কর্তার নিজের ওপরেই পড়ে, তখন mich/dich/sich বসাতে হয় (ইংরেজির myself/yourself এর মতো, কিন্তু জার্মানে অনেক বেশি কমন)।',
        formula: 'ich → mich · du → dich · er/sie/es → sich · wir → uns',
        examples: [
          {
            german: 'Ich freue mich auf das Wochenende.',
            banglaMeaning: 'আমি সপ্তাহান্তের জন্য খুব আনন্দিত/অপেক্ষায় আছি।',
            phonetic: 'ইখ্‌ ফ্রয়ে মিখ্‌ আউফ দাস ভখেন-এন্ডে।',
          },
          {
            german: 'Ich fühle mich heute nicht wohl.',
            banglaMeaning: 'আমার আজ শরীরটা ভালো লাগছে না।',
            phonetic: 'ইখ্‌ ফ্যুইলে মিখ্‌ হয়টে নিখ্‌ট ভোল।',
          },
        ],
      },
    ],
    phrases: [
      {
        german: 'Ich habe Kopfschmerzen und Fieber.',
        banglaPhonetic: 'ইখ্‌ হাবে কপ্‌ফ-শ্মেরৎসেন উন্ড ফীবার।',
        banglaMeaning: 'আমার মাথাব্যথা এবং জ্বর আছে।',
        englishMeaning: 'I have a headache and fever.',
      },
      {
        german: 'Ich möchte einen Termin beim Arzt vereinbaren.',
        banglaPhonetic: 'ইখ্‌ ম্যেখ্‌টে আইনেন টের্মীন বাইম আর্ট্‌স্ট ফেরআইনবারেন।',
        banglaMeaning: 'আমি ডাক্তারের কাছে একটি অ্যাপয়েন্টমেন্ট নিতে চাই।',
        englishMeaning: 'I would like to make an appointment with the doctor.',
      },
    ],
    bangladeshiTipBn:
      '"sich interessieren für" (কোনো বিষয়ে আগ্রহী হওয়া) সবসময় Akkusativ preposition "für" নেয়। যেমন: Ich interessiere mich für Informatik (আমি কম্পিউটার সায়েন্সে আগ্রহী)।',
  },
  {
    id: 'lesson-11',
    number: '11',
    phase: 'A2.2',
    cefr: 'A2',
    weekRange: 'Week 17–18',
    titleDe: 'Adjektivdeklination & Komparativ',
    titleEn: 'Adjective Endings & Comparisons',
    titleBn: 'বিশেষণের বিভক্তি এবং তুলনা (Komparativ ও Superlativ)',
    durationHours: '6 hrs',
    overviewBn:
      'কোনো বিশেষ্যের আগে বিশেষণ (Adjective) বসালে তার শেষে -e বা -en বা -er/-es যুক্ত হয়। আর দুটো জিনিসের তুলনা করতে Komparativ শেখা জরুরি।',
    objectivesBn: [
      'der/die/das এবং ein/eine এর পর Adjective ending (-e বনাম -en) এর সহজ প্যাটার্ন',
      'Komparativ (schneller als = চেয়ে দ্রুত) এবং সমতা (so schnell wie = মতো দ্রুত)',
      'Superlativ (am schnellsten = সবচেয়ে দ্রুত) এবং ব্যতিক্রম (gut → besser → am besten)',
    ],
    grammarPoints: [
      {
        title: 'Adjective Endings Simplified (A2 Core)',
        explanationBn:
          'Nominativ একবচনে নির্দিষ্ট আর্টিকেল (der/die/das) থাকলে Adjective-এর শেষে সবসময় -e বসে! Plural আর Akkusativ পুংলিঙ্গে -en বসে।',
        formula: 'der neue Laptop · die neue Tasche · das neue Handy · die neuen Bücher',
        examples: [
          {
            german: 'Ich kaufe den blauen Rucksack.',
            banglaMeaning: 'আমি নীল ব্যাকপ্যাকটি কিনছি। (Akk. Masc → -en)',
            phonetic: 'ইখ্‌ কাউফে ডেন ব্লাউএন রুক্‌জাক।',
          },
          {
            german: 'Berlin ist größer als München, aber Dhaka ist am größten.',
            banglaMeaning: 'বার্লিন মিউনিখের চেয়ে বড়, কিন্তু ঢাকা সবচেয়ে বড়।',
            phonetic: 'বের্লীন ইস্ট গ্রোয়েসার আল্‌স ম্যুইনখেন, আবার ঢাকা ইস্ট আম গ্রোয়েসটেন।',
          },
        ],
      },
    ],
    phrases: [
      {
        german: 'Der Zug ist schneller als der Bus.',
        banglaPhonetic: 'ডের ৎসুগ ইস্ট শ্নেলার আল্‌স ডের বুস।',
        banglaMeaning: 'ট্রেন বাসের চেয়ে দ্রুতগতির।',
        englishMeaning: 'The train is faster than the bus.',
      },
      {
        german: 'Welches Hemd gefällt dir besser?',
        banglaPhonetic: 'ভেল্‌খেস হেম্‌ড গেফেল্ট ডীর বেসার?',
        banglaMeaning: 'কোন শার্টটা তোমার বেশি পছন্দ হয়েছে?',
        englishMeaning: 'Which shirt do you like better?',
      },
    ],
    bangladeshiTipBn:
      'তুলনা করার সময় "als" (than) আর সমান বোঝাতে "wie" (as) বসে। মনে রাখার উপায়: আলাদা জিনিস = als, একই সমান = wie। যেমন: "schneller als" কিন্তু "so schnell wie"।',
  },
  {
    id: 'lesson-12',
    number: '12',
    phase: 'A2.2',
    cefr: 'A2',
    weekRange: 'Week 19–20',
    titleDe: 'Goethe-Zertifikat A1 & A2 Prüfungstraining',
    titleEn: 'Goethe Exam Strategy, Letters & Speaking',
    titleBn: 'Goethe A1/A2 পরীক্ষার প্রস্তুতি: Lesen, Hören, Schreiben ও Sprechen',
    durationHours: '6 hrs',
    overviewBn:
      'Goethe-Institut Dhaka-য় পরীক্ষা দিতে হলে ৪টি মডিউলের ফরম্যাট, সময় বণ্টন এবং ফর্মাল/ইনফর্মাল ইমেইল লেখার টেমপ্লেট জানা থাকা চাই।',
    objectivesBn: [
      'A1 (Start Deutsch 1) এবং A2 পরীক্ষার ৬০%+ পাস নম্বর তোলার কৌশল',
      'Schreiben (চিঠি/ইমেইল): সম্বোধন (Sehr geehrte / Liebe) এবং বিদায় (Mit freundlichen Grüßen)',
      'Sprechen (মৌখিক): নিজের পরিচয়, কার্ড তুলে প্রশ্ন করা এবং একসাথে প্ল্যান করা',
    ],
    grammarPoints: [
      {
        title: 'Email / Brief Template (Schreiben)',
        explanationBn:
          'পরীক্ষায় প্রতিটি বুলেট পয়েন্টের জন্য ১–২টি পরিষ্কার বাক্য লিখুন এবং Formal (Sie) না Informal (du) তা প্রশ্নের ধরন দেখে ঠিক করুন।',
        formula: 'Formal: Sehr geehrte Damen und Herren, ... Mit freundlichen Grüßen · Informal: Liebe/r ..., ... Viele Grüße',
        examples: [
          {
            german: 'Vielen Dank für Ihre Einladung. Ich komme sehr gern.',
            banglaMeaning: 'আপনার আমন্ত্রণের জন্য অনেক ধন্যবাদ। আমি সানন্দে আসবো।',
            phonetic: 'ফীলেন ডাঙ্ক ফ্যুইর ইরে আইনলাডুং। ইখ্‌ কমে যেয়ার গের্ন।',
          },
        ],
      },
    ],
    phrases: [
      {
        german: 'Wann treffen wir uns? Hast du am Samstag Zeit?',
        banglaPhonetic: 'ভান ট্রেফেন ভীর উন্‌স? হাস্ট ডু আম জামস্‌টাগ ৎসাইট?',
        banglaMeaning: 'আমরা কখন দেখা করছি? শনিবার কি তোমার সময় আছে?',
        englishMeaning: 'When are we meeting? Do you have time on Saturday?',
      },
      {
        german: 'Das ist eine gute Idee! Einverstanden.',
        banglaPhonetic: 'দাস ইস্ট আইনে গুটে ইডে! আইন-ফের-শ্টান্ডেন।',
        banglaMeaning: 'এটা দারুণ আইডিয়া! রাজি আছি।',
        englishMeaning: 'That is a good idea! Agreed.',
      },
    ],
    bangladeshiTipBn:
      'Goethe পরীক্ষার Sprechen-এ "Wort-Karten" বা পার্টনারের সাথে আলোচনার সময় চুপ থাকবেন না। কিছু না বুঝলে বলুন: "Entschuldigung, kannst du das bitte wiederholen?" — এতে নম্বর কাটে না, বরং যোগাযোগের দক্ষতা বাড়ে।',
  },
];
