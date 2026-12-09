import { useState } from 'react';
import { ExternalLink } from 'lucide-react';
import {
  EXTERNAL_RESOURCES,
  DAILY_ROUTINE,
  BANGLADESHI_TIPS,
  ExternalResource,
} from '../data/resources';

const CATEGORIES: ('All' | ExternalResource['category'])[] = [
  'All',
  'Course',
  'Exam & Official',
  'Listening',
  'Dictionary & SRS',
  'Bangladesh Info',
];

export default function ResourcesTips() {
  const [categoryFilter, setCategoryFilter] =
    useState<'All' | ExternalResource['category']>('All');

  const filteredResources =
    categoryFilter === 'All'
      ? EXTERNAL_RESOURCES
      : EXTERNAL_RESOURCES.filter((r) => r.category === categoryFilter);

  return (
    <section aria-labelledby="resources-heading" className="space-y-10">
      {/* Header */}
      <div className="space-y-1.5 border-b border-slate-200 pb-6 max-w-3xl">
        <p className="text-xs font-medium text-slate-500">
          Curated Links, Study Plan & Exam Tips
        </p>
        <h2 id="resources-heading" className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 text-balance">
          Free Resources & 60-Minute Daily Study Routine
        </h2>
        <p className="text-sm text-slate-600 leading-relaxed">
          জার্মান A1 থেকে A2 সেল্ফ-স্টাডি এবং Goethe-Institut Dhaka পরীক্ষার জন্য সবচেয়ে নির্ভরযোগ্য ফ্রি ওয়েবসাইট, ডিকশনারি এবং কার্যকর স্টাডি রুটিন।
        </p>
      </div>

      {/* External Resources Directory */}
      <div className="space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <h3 className="text-lg font-semibold text-slate-900">
            01. Essential Free Links & Official Portals
          </h3>

          <div className="flex flex-wrap gap-1 p-1 bg-slate-100 rounded-lg border border-slate-200">
            {CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`min-h-[34px] px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  categoryFilter === cat
                    ? 'bg-white text-slate-900 shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredResources.map((res) => (
            <a
              key={res.id}
              href={res.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group bg-white border border-slate-200 rounded-xl p-5 hover:border-[#1D4ED8] transition-colors flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                  <span>
                    {res.category} · {res.cost}
                  </span>
                  <ExternalLink
                    className="w-4 h-4 text-slate-400 group-hover:text-[#1D4ED8] transition-colors shrink-0"
                    aria-hidden="true"
                  />
                </div>
                <h4 className="text-base font-semibold text-slate-900 group-hover:text-[#1D4ED8] transition-colors">
                  {res.name}
                </h4>
                <p className="text-sm text-slate-600 leading-relaxed">{res.descriptionBn}</p>
              </div>
              <p className="text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-lg p-3 leading-relaxed">
                <span className="font-semibold text-slate-900">ব্যবহারের উপায়: </span>
                {res.howToUseBn}
              </p>
            </a>
          ))}
        </div>
      </div>

      {/* Daily 60-Min Routine + Bangladeshi Tips */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Daily Routine */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="space-y-1 border-b border-slate-200 pb-4">
            <h3 className="text-lg font-semibold text-slate-900">
              02. Daily 60-Minute Routine (A1→A2 in 4–5 Months)
            </h3>
            <p className="text-xs text-slate-500">
              সপ্তাহে অন্তত ৫–৬ দিন এই ১ ঘণ্টার রুটিন মেনে চললে নিয়মিত অগ্রগতি নিশ্চিত হবে।
            </p>
          </div>

          <div className="divide-y divide-slate-200">
            {DAILY_ROUTINE.map((item) => (
              <div key={item.slot} className="py-3.5 first:pt-0 last:pb-0 space-y-1">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-semibold text-slate-900">{item.slot}</p>
                  <span className="text-xs font-mono-tabular font-medium text-[#1D4ED8]">
                    {item.duration}
                  </span>
                </div>
                <p className="text-xs font-medium text-slate-700">{item.activity}</p>
                <p className="text-xs text-slate-600 leading-relaxed">{item.detailsBn}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Bangladeshi Learner Practical Tips */}
        <div className="lg:col-span-6 bg-white border border-slate-200 rounded-xl p-6 space-y-5">
          <div className="space-y-1 border-b border-slate-200 pb-4">
            <h3 className="text-lg font-semibold text-slate-900">
              03. Key Advice for Bangladeshi Learners
            </h3>
            <p className="text-xs text-slate-500">
              বাংলাদেশ থেকে নিজে নিজে বা কোচিংয়ে শেখার সময় যে বিষয়গুলোতে সবচেয়ে বেশি মনোযোগ দেবেন।
            </p>
          </div>

          <div className="divide-y divide-slate-200">
            {BANGLADESHI_TIPS.map((tip, idx) => (
              <div key={idx} className="py-3.5 first:pt-0 last:pb-0 space-y-1">
                <p className="text-sm font-semibold text-slate-900">
                  0{idx + 1}. {tip.title}
                </p>
                <p className="text-xs text-slate-600 leading-relaxed">{tip.bodyBn}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Goethe A1 & A2 Exam Snapshot */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-4">
        <div className="space-y-1">
          <h3 className="text-lg font-semibold text-slate-900">
            04. Goethe-Zertifikat A1 & A2 Exam Structure
          </h3>
          <p className="text-sm text-slate-600">
            উভয় পরীক্ষায় মোট ১০০ নম্বরের মধ্যে পাস করতে ন্যূনতম ৬০% (৬০/১০০) নম্বর পেতে হয়।
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="border border-slate-200 rounded-lg p-4 space-y-1 bg-slate-50/50">
            <p className="text-xs font-mono-tabular text-slate-500">25% · ~20–30 min</p>
            <h4 className="text-sm font-semibold text-slate-900">Hören (Listening)</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              ছোট কথোপকথন, স্টেশনের ঘোষণা ও ফোনের মেসেজ শুনে সঠিক উত্তর নির্বাচন।
            </p>
          </div>
          <div className="border border-slate-200 rounded-lg p-4 space-y-1 bg-slate-50/50">
            <p className="text-xs font-mono-tabular text-slate-500">25% · ~25–30 min</p>
            <h4 className="text-sm font-semibold text-slate-900">Lesen (Reading)</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              ইমেইল, বিজ্ঞাপন, সাইনবোর্ড ও ছোট সংবাদ পড়ে তথ্য যাচাই (Richtig/Falsch)।
            </p>
          </div>
          <div className="border border-slate-200 rounded-lg p-4 space-y-1 bg-slate-50/50">
            <p className="text-xs font-mono-tabular text-slate-500">25% · ~20–30 min</p>
            <h4 className="text-sm font-semibold text-slate-900">Schreiben (Writing)</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              ফর্ম পূরণ (A1), ছোট SMS এবং ফরমাল/ইনফরমাল চিঠি বা ইমেইল লেখা।
            </p>
          </div>
          <div className="border border-slate-200 rounded-lg p-4 space-y-1 bg-slate-50/50">
            <p className="text-xs font-mono-tabular text-slate-500">25% · ~15 min</p>
            <h4 className="text-sm font-semibold text-slate-900">Sprechen (Speaking)</h4>
            <p className="text-xs text-slate-600 leading-relaxed">
              নিজের পরিচয় দেওয়া, প্রশ্নোত্তর এবং আরেকজন পরীক্ষার্থীর সাথে সময়/কাজ প্ল্যান করা।
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
