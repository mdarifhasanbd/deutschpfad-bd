import { useState } from 'react';
import { Volume2, CheckCircle2, Circle, ChevronRight, Mic } from 'lucide-react';
import { LESSONS, Lesson, LessonPhase } from '../data/lessons';
import { speakGerman } from './speech';
import PronunciationChecker from './PronunciationChecker';

interface RoadmapLessonsProps {
  completedLessons: string[];
  onToggleComplete: (lessonId: string) => void;
  speechRate: number;
  onSpeechRateChange: (rate: number) => void;
  onJumpToPractice: () => void;
  pronunciationScores: Record<string, number>;
  onScoreRecorded: (itemKey: string, score: number) => void;
}

const PHASES: { id: 'ALL' | LessonPhase; label: string }[] = [
  { id: 'ALL', label: 'All (12)' },
  { id: 'A1.1', label: 'A1.1' },
  { id: 'A1.2', label: 'A1.2' },
  { id: 'A2.1', label: 'A2.1' },
  { id: 'A2.2', label: 'A2.2' },
];

export default function RoadmapLessons({
  completedLessons,
  onToggleComplete,
  speechRate,
  onSpeechRateChange,
  onJumpToPractice,
  pronunciationScores,
  onScoreRecorded,
}: RoadmapLessonsProps) {
  const [phaseFilter, setPhaseFilter] = useState<'ALL' | LessonPhase>('ALL');
  const [selectedLessonId, setSelectedLessonId] = useState<string>(LESSONS[0].id);
  const [speakingText, setSpeakingText] = useState<string | null>(null);
  const [openPhraseCheckerIdx, setOpenPhraseCheckerIdx] = useState<number | null>(null);

  const filteredLessons =
    phaseFilter === 'ALL'
      ? LESSONS
      : LESSONS.filter((lesson) => lesson.phase === phaseFilter);

  const activeLesson: Lesson =
    LESSONS.find((l) => l.id === selectedLessonId) || filteredLessons[0] || LESSONS[0];

  const isCompleted = completedLessons.includes(activeLesson.id);

  const handleSpeak = async (text: string) => {
    setSpeakingText(text);
    await speakGerman(text, speechRate);
    setSpeakingText(null);
  };

  return (
    <section aria-labelledby="roadmap-heading" className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-slate-200 pb-6">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-xs font-medium text-slate-500">
            Curriculum Roadmap · A1 to A2 (20 Weeks)
          </p>
          <h2 id="roadmap-heading" className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 text-balance">
            Structured Lessons from First Sound to A2 Exam
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            বর্ণমালা থেকে শুরু করে Goethe A2 পরীক্ষার উপযোগী ১২টি ধাপে সাজানো সম্পূর্ণ গাইড। প্রতিটি বাক্যে ক্লিক করে উচ্চারণ শুনুন এবং Speak বাটনে আপনার Accuracy যাচাই করুন।
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg border border-slate-200">
            <button
              type="button"
              onClick={() => onSpeechRateChange(0.72)}
              className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                speechRate < 0.85
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              0.7x Slow
            </button>
            <button
              type="button"
              onClick={() => onSpeechRateChange(0.96)}
              className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                speechRate >= 0.85
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              1.0x Normal
            </button>
          </div>
        </div>
      </div>

      {/* Two-zone interactive lesson workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Zone: Phase filter + Lesson List */}
        <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="p-4 border-b border-slate-200 bg-slate-50/70">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-slate-900">Select Module</span>
              <span className="text-xs font-mono-tabular text-slate-500">
                {completedLessons.length}/{LESSONS.length} done
              </span>
            </div>
            <div className="flex flex-wrap gap-1 p-1 bg-slate-100 rounded-lg">
              {PHASES.map((phase) => (
                <button
                  key={phase.id}
                  type="button"
                  onClick={() => {
                    setPhaseFilter(phase.id);
                    const nextList =
                      phase.id === 'ALL'
                        ? LESSONS
                        : LESSONS.filter((l) => l.phase === phase.id);
                    if (nextList.length > 0 && !nextList.some((l) => l.id === selectedLessonId)) {
                      setSelectedLessonId(nextList[0].id);
                      setOpenPhraseCheckerIdx(null);
                    }
                  }}
                  className={`flex-1 min-h-[34px] px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    phaseFilter === phase.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {phase.label}
                </button>
              ))}
            </div>
          </div>

          <div className="divide-y divide-slate-200 max-h-[680px] overflow-y-auto">
            {filteredLessons.map((lesson) => {
              const active = lesson.id === activeLesson.id;
              const done = completedLessons.includes(lesson.id);
              return (
                <button
                  key={lesson.id}
                  type="button"
                  onClick={() => {
                    setSelectedLessonId(lesson.id);
                    setOpenPhraseCheckerIdx(null);
                  }}
                  className={`w-full text-left p-4 transition-colors cursor-pointer flex items-start gap-3 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#1D4ED8] ${
                    active ? 'bg-[#EFF6FF]' : 'bg-white hover:bg-slate-50'
                  }`}
                >
                  <span
                    className={`font-mono-tabular text-xs font-medium mt-0.5 shrink-0 ${
                      active ? 'text-[#1D4ED8]' : 'text-slate-400'
                    }`}
                  >
                    {lesson.number}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 text-xs text-slate-500 mb-0.5">
                      <span className={active ? 'text-[#1D4ED8] font-medium' : ''}>
                        {lesson.phase}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{lesson.weekRange}</span>
                      {done && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-emerald-700 font-medium">Completed</span>
                        </>
                      )}
                    </div>
                    <p
                      className={`text-sm font-semibold truncate ${
                        active ? 'text-slate-900' : 'text-slate-800'
                      }`}
                    >
                      {lesson.titleDe}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                      {lesson.titleBn}
                    </p>
                  </div>
                  <ChevronRight
                    className={`w-4 h-4 mt-1 shrink-0 transition-transform ${
                      active ? 'text-[#1D4ED8] translate-x-0.5' : 'text-slate-300'
                    }`}
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>
        </aside>

        {/* Right Zone: Active Lesson Content Stage */}
        <article className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-8">
          {/* Header */}
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between border-b border-slate-200 pb-6">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                <span className="font-mono-tabular font-medium text-[#1D4ED8]">
                  Lesson {activeLesson.number}
                </span>
                <span aria-hidden="true">·</span>
                <span>Level {activeLesson.phase}</span>
                <span aria-hidden="true">·</span>
                <span>{activeLesson.weekRange}</span>
                <span aria-hidden="true">·</span>
                <span>Est. {activeLesson.durationHours}</span>
              </div>
              <h3 className="text-2xl font-semibold text-slate-900 text-balance">
                {activeLesson.titleDe}
              </h3>
              <p className="text-sm font-medium text-slate-700">{activeLesson.titleBn}</p>
              <p className="text-sm text-slate-600 leading-relaxed pt-1">
                {activeLesson.overviewBn}
              </p>
            </div>

            <button
              type="button"
              onClick={() => onToggleComplete(activeLesson.id)}
              className={`min-h-[40px] px-4 py-2 rounded-lg text-xs font-medium inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer border ${
                isCompleted
                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                  : 'bg-slate-900 text-white border-slate-900 hover:bg-slate-800'
              }`}
            >
              {isCompleted ? (
                <>
                  <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                  Completed
                </>
              ) : (
                <>
                  <Circle className="w-4 h-4" aria-hidden="true" />
                  Mark Complete
                </>
              )}
            </button>
          </div>

          {/* Learning Objectives */}
          <div className="space-y-3">
            <h4 className="text-sm font-semibold text-slate-900">
              এই লেসন থেকে যা শিখবেন (Learning Goals)
            </h4>
            <ul className="space-y-2">
              {activeLesson.objectivesBn.map((obj, idx) => (
                <li key={idx} className="flex items-start gap-3 text-sm text-slate-700 leading-relaxed">
                  <span className="font-mono-tabular text-xs font-medium text-slate-400 mt-1 shrink-0">
                    0{idx + 1}.
                  </span>
                  <span>{obj}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Grammar Breakdown */}
          <div className="space-y-4 border-t border-slate-200 pt-6">
            <h4 className="text-sm font-semibold text-slate-900">
              Core Grammar & Patterns
            </h4>
            <div className="space-y-6">
              {activeLesson.grammarPoints.map((gp, index) => (
                <div key={index} className="space-y-3">
                  <div>
                    <h5 className="text-base font-semibold text-slate-900">{gp.title}</h5>
                    <p className="text-sm text-slate-600 mt-1 leading-relaxed">
                      {gp.explanationBn}
                    </p>
                  </div>
                  <div className="bg-slate-50 border border-slate-200 rounded-lg px-4 py-2.5 text-xs font-mono-tabular text-slate-800 overflow-x-auto">
                    {gp.formula}
                  </div>
                  <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg overflow-hidden">
                    {gp.examples.map((ex, exIdx) => (
                      <div
                        key={exIdx}
                        className="p-3.5 bg-white flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                      >
                        <div className="space-y-0.5">
                          <p className="text-sm font-semibold text-slate-900">{ex.german}</p>
                          <p className="text-xs text-slate-500">
                            উচ্চারণ: {ex.phonetic} · অর্থ: {ex.banglaMeaning}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleSpeak(ex.german)}
                          aria-label={`Listen to ${ex.german}`}
                          className={`min-h-[36px] px-3 py-1.5 rounded-md text-xs font-medium inline-flex items-center gap-1.5 border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            speakingText === ex.german
                              ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                              : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                          Listen
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Essential Spoken Phrases + Inline Pronunciation Check */}
          <div className="space-y-4 border-t border-slate-200 pt-6">
            <h4 className="text-sm font-semibold text-slate-900">
              Key Phrases & Pronunciation Practice
            </h4>
            <div className="divide-y divide-slate-200 border border-slate-200 rounded-lg overflow-hidden">
              {activeLesson.phrases.map((phrase, idx) => {
                const phraseKey = `phrase-${activeLesson.id}-${idx}`;
                const savedScore = pronunciationScores[phraseKey];
                const isOpen = openPhraseCheckerIdx === idx;
                return (
                  <div key={idx} className="p-4 bg-white space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      <div className="space-y-1">
                        <p className="text-base font-semibold text-slate-900">{phrase.german}</p>
                        <p className="text-xs text-[#1D4ED8] font-medium">
                          উচ্চারণ: {phrase.banglaPhonetic}
                        </p>
                        <p className="text-xs text-slate-600">
                          {phrase.banglaMeaning} · {phrase.englishMeaning}
                          {savedScore !== undefined && (
                            <>
                              <span aria-hidden="true"> · </span>
                              <span className="font-mono-tabular font-semibold text-emerald-700">
                                Best: {savedScore}%
                              </span>
                            </>
                          )}
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            setOpenPhraseCheckerIdx(isOpen ? null : idx)
                          }
                          className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            isOpen
                              ? 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]'
                              : 'bg-white text-slate-800 border-slate-200 hover:bg-slate-50'
                          }`}
                        >
                          <Mic className="w-4 h-4" aria-hidden="true" />
                          {isOpen ? 'Hide Checker' : 'Check Speech'}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleSpeak(phrase.german)}
                          aria-label={`Pronounce ${phrase.german}`}
                          className={`min-h-[40px] px-3.5 py-2 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            speakingText === phrase.german
                              ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                              : 'bg-slate-50 text-slate-800 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          <Volume2 className="w-4 h-4" aria-hidden="true" />
                          Listen
                        </button>
                      </div>
                    </div>

                    {isOpen && (
                      <PronunciationChecker
                        itemKey={phraseKey}
                        targetText={phrase.german}
                        itemType="phrase"
                        banglaPhonetic={phrase.banglaPhonetic}
                        speechRate={speechRate}
                        savedBestScore={savedScore}
                        compact
                        onScoreRecorded={onScoreRecorded}
                      />
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Bangladeshi Learner Note */}
          <div className="bg-slate-50 border border-slate-200 rounded-lg p-5 space-y-2">
            <p className="text-xs font-semibold text-slate-900">
              Bangladeshi Learner Note
            </p>
            <p className="text-sm text-slate-700 leading-relaxed">
              {activeLesson.bangladeshiTipBn}
            </p>
          </div>

          {/* Footer Navigation inside Lesson */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-slate-200 pt-5">
            <div className="flex items-center gap-2">
              {LESSONS.findIndex((l) => l.id === activeLesson.id) > 0 && (
                <button
                  type="button"
                  onClick={() => {
                    const idx = LESSONS.findIndex((l) => l.id === activeLesson.id);
                    setSelectedLessonId(LESSONS[idx - 1].id);
                    setOpenPhraseCheckerIdx(null);
                  }}
                  className="min-h-[40px] px-4 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Previous Lesson
                </button>
              )}
              {LESSONS.findIndex((l) => l.id === activeLesson.id) < LESSONS.length - 1 && (
                <button
                  type="button"
                  onClick={() => {
                    const idx = LESSONS.findIndex((l) => l.id === activeLesson.id);
                    setSelectedLessonId(LESSONS[idx + 1].id);
                    setOpenPhraseCheckerIdx(null);
                  }}
                  className="min-h-[40px] px-4 py-2 text-xs font-medium text-white bg-[#1D4ED8] rounded-lg hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Next Lesson
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={onJumpToPractice}
              className="min-h-[40px] px-4 py-2 text-xs font-medium text-[#1D4ED8] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
            >
              Practice Vocabulary & Quiz →
            </button>
          </div>
        </article>
      </div>
    </section>
  );
}
