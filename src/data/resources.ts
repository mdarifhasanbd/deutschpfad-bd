export interface ExternalResource {
  id: string;
  name: string;
  category: 'Course' | 'Exam & Official' | 'Listening' | 'Dictionary & SRS' | 'Bangladesh Info';
  cost: 'Free' | 'Official / Paid Exam';
  url: string;
  descriptionBn: string;
  howToUseBn: string;
}

export interface DailyRoutineBlock {
  slot: string;
  duration: string;
  activity: string;
  detailsBn: string;
}

export const EXTERNAL_RESOURCES: ExternalResource[] = [
  {
    id: 'dw-nicos-weg',
    name: 'DW Learn German — Nicos Weg (A1 & A2)',
    category: 'Course',
    cost: 'Free',
    url: 'https://learngerman.dw.com/en/overview',
    descriptionBn:
      'সম্পূর্ণ ফ্রি ও সবচেয়ে সেরা ভিডিও-ভিত্তিক কোর্স। একজন স্প্যানিশ তরুণের জার্মানি যাওয়ার গল্পের মাধ্যমে ধাপে ধাপে A1 ও A2 গ্রামার, শোনা এবং শব্দভান্ডার শেখানো হয়।',
    howToUseBn: 'প্রতিদিন ১টি এপিসোড দেখুন এবং এর নিচের ইন্টারঅ্যাক্টিভ অনুশীলনগুলো শেষ করুন।',
  },
  {
    id: 'vhs-lernportal',
    name: 'vhs-Lernportal (A1 & A2 Deutsch)',
    category: 'Course',
    cost: 'Free',
    url: 'https://www.vhs-lernportal.de/',
    descriptionBn:
      'জার্মান সরকারি অ্যাডাল্ট এডুকেশন অ্যাসোসিয়েশনের (DVV) ফ্রি পোর্টাল। এতে Goethe পরীক্ষার উপযোগী প্রচুর Lesen, Hören ও Schreiben অনুশীলন রয়েছে।',
    howToUseBn: 'ফ্রি অ্যাকাউন্ট খুলে A1-Deutsch এবং A2-Deutsch মডিউল অনুসরণ করুন।',
  },
  {
    id: 'goethe-practice',
    name: 'Goethe-Institut A1 & A2 Practice Exams',
    category: 'Exam & Official',
    cost: 'Free',
    url: 'https://www.goethe.de/en/spr/ueb.html',
    descriptionBn:
      'Goethe-Zertifikat A1 (Start Deutsch 1) এবং A2 পরীক্ষার অফিশিয়াল মডেল টেস্ট, অডিও ফাইল এবং অফিশিয়াল ওয়ার্ডলিস্ট (Wortliste PDF) পাওয়া যায় এখানে।',
    howToUseBn: 'A1-এ প্রায় ৬৫০টি এবং A2-তে প্রায় ১৩০০টি অফিশিয়াল শব্দ আছে—সেগুলোর PDF ডাউনলোড করে পড়ুন।',
  },
  {
    id: 'goethe-dhaka',
    name: 'Goethe-Institut Bangladesch (Dhaka)',
    category: 'Bangladesh Info',
    cost: 'Official / Paid Exam',
    url: 'https://www.goethe.de/ins/bd/en/index.html',
    descriptionBn:
      'ঢাকার ধানমন্ডিতে অবস্থিত জার্মান কালচারাল সেন্টার। জার্মান ভিসা (Student/Family Reunion/Ausbildung) বা বিশ্ববিদ্যালয়ের জন্য স্বীকৃত A1/A2 সার্টিফিকেট পরীক্ষার রেজিস্ট্রেশন এখানেই হয়।',
    howToUseBn: 'পরীক্ষার তারিখ সাধারণত আসন পূর্ণ হওয়ার আগেই বুক হয়ে যায়—তাই ২ মাস আগেই রেজিস্ট্রেশনের খবর রাখুন।',
  },
  {
    id: 'easy-german',
    name: 'Easy German (YouTube Channel)',
    category: 'Listening',
    cost: 'Free',
    url: 'https://www.youtube.com/@EasyGerman',
    descriptionBn:
      'বার্লিনের রাস্তায় সাধারণ মানুষের সাক্ষাৎকার নিয়ে তৈরি ভিডিও, যেখানে জার্মান ও ইংরেজি—দুই ভাষার সাবটাইটেল একসাথে থাকে।',
    howToUseBn: '"Super Easy German" প্লেলিস্ট দিয়ে শুরু করুন; এতে কথাগুলো অনেক ধীরগতিতে বলা হয়।',
  },
  {
    id: 'leo-dict',
    name: 'LEO Dictionary (Deutsch ↔ Englisch)',
    category: 'Dictionary & SRS',
    cost: 'Free',
    url: 'https://dict.leo.org/englisch-deutsch/',
    descriptionBn:
      'যেকোনো শব্দের আর্টিকেল (der/die/das), বহুবচন এবং প্রতিটি ভার্বের সম্পূর্ণ কনজুগেশন টেবিল ও বাস্তব উচ্চারণ শোনার জন্য সেরা।',
    howToUseBn: 'নতুন কোনো Noun দেখলেই LEO-তে তার Plural এবং Audio শুনে খাতায় নোট করুন।',
  },
  {
    id: 'anki-web',
    name: 'Anki (Spaced Repetition Flashcards)',
    category: 'Dictionary & SRS',
    cost: 'Free',
    url: 'https://apps.ankiweb.net/',
    descriptionBn:
      'বৈজ্ঞানিক Spaced Repetition পদ্ধতিতে শব্দ দীর্ঘদিন মনে রাখার অ্যাপ। অনলাইনে "Goethe A1 Wordlist" ও "Goethe A2 Wordlist" ডেক ফ্রি পাওয়া যায়।',
    howToUseBn: 'প্রতিদিন সকালে মাত্র ১৫ মিনিট Anki রিভিউ করলে ৪ মাসে ১৩০০+ শব্দ মুখস্থ থাকবে।',
  },
  {
    id: 'daad-bd',
    name: 'DAAD Bangladesh (Study & Scholarships)',
    category: 'Bangladesh Info',
    cost: 'Free',
    url: 'https://www.daad-bangladesh.org/en/',
    descriptionBn:
      'বাংলাদেশি শিক্ষার্থীদের জন্য জার্মানিতে উচ্চশিক্ষা, টিউশন-ফি মুক্ত বিশ্ববিদ্যালয়, ব্লকড অ্যাকাউন্ট এবং DAAD স্কলারশিপের নির্ভরযোগ্য তথ্য।',
    howToUseBn: 'জার্মানিতে Bachelor/Master বা Ausbildung-এর জন্য কোন লেভেলের ভাষা লাগবে তা যাচাই করুন।',
  },
];

export const DAILY_ROUTINE: DailyRoutineBlock[] = [
  {
    slot: '01. Vocabulary Review',
    duration: '15 min',
    activity: 'Anki / Flashcards with Articles',
    detailsBn: 'পুরনো ২০টি শব্দ রিভিউ এবং নতুন ১০টি শব্দ আর্টিকেলসহ (der/die/das) জোরে উচ্চারণ করে পড়া।',
  },
  {
    slot: '02. Core Lesson & Grammar',
    duration: '25 min',
    activity: 'DW Nicos Weg বা এই অ্যাপের লেসন',
    detailsBn: 'একটি নির্দিষ্ট গ্রামার নিয়ম (যেমন: Akkusativ বা Perfekt) পড়া এবং নিজে খাতায় ৫টি উদাহরণ বাক্য লেখা।',
  },
  {
    slot: '03. Listening & Shadowing',
    duration: '15 min',
    activity: 'Super Easy German / Audio Shadowing',
    detailsBn: 'জার্মান অডিও শুনে সাথে সাথে মুখে উচ্চারণ করা (Shadowing) — এতে জড়তা কাটে এবং উচ্চারণ নিখুঁত হয়।',
  },
  {
    slot: '04. Quick Self-Test',
    duration: '5 min',
    activity: 'Quiz & Speak Out Loud',
    detailsBn: 'দিনে যা শিখলেন তা দিয়ে নিজের সম্পর্কে ৩টি বাক্য জার্মানে বলা এবং ২টি কুইজ সমাধান করা।',
  },
];

export const BANGLADESHI_TIPS: { title: string; bodyBn: string }[] = [
  {
    title: 'শব্দ সবসময় আর্টিকেল ও প্লুরালসহ শিখুন',
    bodyBn:
      'বাংলা ভাষায় Grammatical Gender নেই, তাই বাংলাদেশিদের কাছে der/die/das সবচেয়ে কঠিন মনে হয়। কখনোই শুধু "Haus" না পড়ে সবসময় "das Haus, die Häuser" হিসেবে মুখস্থ করুন।',
  },
  {
    title: 'চোখে দেখা আর কানে শোনার সংযোগ করুন',
    bodyBn:
      'জার্মানিতে শুধু গ্রামার বই পড়ে পরীক্ষা পাস করা কঠিন, কারণ Hören (শোনা) অংশে গতি অনেক বেশি থাকে। প্রথম দিন থেকেই অডিও শুনে জোরে জোরে উচ্চারণ করুন।',
  },
  {
    title: 'ইংরেজি থেকে শব্দ-বাই-শব্দ অনুবাদ বন্ধ করুন',
    bodyBn:
      'বাংলা ও ইংরেজির বাক্য কাঠামো জার্মানের চেয়ে ভিন্ন। বিশেষ করে V2 নিয়ম (Heute lerne ich) এবং Nebensatz (..., weil ich Zeit habe) সরাসরি জার্মান প্যাটার্ন হিসেবেই অভ্যাস করুন।',
  },
  {
    title: 'A1 শেষে ২ সপ্তাহ, A2 শেষে ১ মাস পরীক্ষা প্রস্তুতি',
    bodyBn:
      'প্রতিদিন ১ ঘণ্টা করে পড়লে A1 শেষ করতে ২–২.৫ মাস এবং A2 শেষ করতে আরও ২.৫–৩ মাস লাগে। শেষে Goethe-র অফিশিয়াল মডেল টেস্ট ঘড়ি ধরে অনুশীলন করলে পাস করা অনেক সহজ হয়।',
  },
];
