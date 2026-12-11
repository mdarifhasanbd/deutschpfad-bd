import { useEffect, useRef, useState } from 'react';
import { BookOpen, Headphones, Mic, Layers, Compass } from 'lucide-react';
import RoadmapLessons from './components/RoadmapLessons';
import PronunciationLab from './components/PronunciationLab';
import GrammarPractice, { PracticeSubMode } from './components/GrammarPractice';
import ResourcesTips from './components/ResourcesTips';
import AudioStudio from './components/AudioStudio';
import { OfflineIndicator } from './components/PWAInstallButton';
import { LESSONS } from './data/lessons';
import { VOCABULARY_BANK, QUIZ_QUESTIONS } from './data/practice';

type ActiveTab = 'lessons' | 'audio' | 'pronunciation' | 'practice' | 'resources';

const STORAGE_KEY_LESSONS = 'deutschpfad_completed_lessons_v1';
const STORAGE_KEY_VOCAB = 'deutschpfad_known_vocab_v1';
const STORAGE_KEY_SCORE = 'deutschpfad_best_quiz_v1';
const STORAGE_KEY_PRONUNCIATION = 'deutschpfad_pronunciation_scores_v1';

export default function App() {
  const [activeTab, setActiveTab] = useState<ActiveTab>('audio');
  const [practiceMode, setPracticeMode] = useState<PracticeSubMode>('vocab');
  const [speechRate, setSpeechRate] = useState<number>(0.92);
  const workspaceRef = useRef<HTMLDivElement | null>(null);

  const [completedLessons, setCompletedLessons] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_LESSONS);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [knownVocab, setKnownVocab] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_VOCAB);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });

  const [bestQuizScore, setBestQuizScore] = useState<number>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_SCORE);
      return raw ? Number(raw) || 0 : 0;
    } catch {
      return 0;
    }
  });

  const [pronunciationScores, setPronunciationScores] = useState<Record<string, number>>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY_PRONUNCIATION);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_LESSONS, JSON.stringify(completedLessons));
    } catch {
      // Ignore storage quota errors
    }
  }, [completedLessons]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_VOCAB, JSON.stringify(knownVocab));
    } catch {
      // Ignore storage quota errors
    }
  }, [knownVocab]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_SCORE, String(bestQuizScore));
    } catch {
      // Ignore storage quota errors
    }
  }, [bestQuizScore]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY_PRONUNCIATION, JSON.stringify(pronunciationScores));
    } catch {
      // Ignore storage quota errors
    }
  }, [pronunciationScores]);

  const toggleLessonComplete = (lessonId: string) => {
    setCompletedLessons((prev) =>
      prev.includes(lessonId)
        ? prev.filter((id) => id !== lessonId)
        : [...prev, lessonId]
    );
  };

  const toggleKnownVocab = (vocabId: string) => {
    setKnownVocab((prev) =>
      prev.includes(vocabId)
        ? prev.filter((id) => id !== vocabId)
        : [...prev, vocabId]
    );
  };

  const handleScoreRecorded = (itemKey: string, score: number) => {
    setPronunciationScores((prev) => {
      const currentBest = prev[itemKey] ?? -1;
      if (score <= currentBest) return prev;
      return { ...prev, [itemKey]: score };
    });
  };

  const jumpToWorkspace = () => {
    window.requestAnimationFrame(() => {
      workspaceRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  const selectTab = (tab: ActiveTab, shouldScroll = true) => {
    setActiveTab(tab);
    if (shouldScroll) {
      jumpToWorkspace();
    }
  };

  const openPracticeTab = (mode: PracticeSubMode) => {
    setPracticeMode(mode);
    setActiveTab('practice');
    jumpToWorkspace();
  };

  const recordedValues = Object.values(pronunciationScores);
  const avgPronunciationAccuracy =
    recordedValues.length > 0
      ? Math.round(recordedValues.reduce((sum, val) => sum + val, 0) / recordedValues.length)
      : null;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A] pb-16 md:pb-0">
      {/* Top Bar Contract: 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text element wordmark */}
          <button
            type="button"
            onClick={() => setActiveTab('lessons')}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0 cursor-pointer"
          >
            DeutschPfad BD
          </button>

          {/* Zone 2: 5 concise single-line text nav links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-medium"
          >
            <button
              type="button"
              onClick={() => setActiveTab('lessons')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'lessons'
                  ? 'border-[#1D4ED8] text-slate-900'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Lessons
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('audio')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'audio'
                  ? 'border-[#1D4ED8] text-slate-900'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Audio
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('pronunciation')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'pronunciation'
                  ? 'border-[#1D4ED8] text-slate-900'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Pronunciation
            </button>
            <button
              type="button"
              onClick={() => openPracticeTab('vocab')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'practice'
                  ? 'border-[#1D4ED8] text-slate-900'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Practice
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('resources')}
              className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === 'resources'
                  ? 'border-[#1D4ED8] text-slate-900'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              Resources
            </button>
          </nav>

          {/* Zone 3: 1 primary CTA */}
          <div className="shrink-0">
            <button
              type="button"
              onClick={() => openPracticeTab('quiz')}
              className="min-h-[40px] px-4 py-2 text-xs font-medium text-white bg-[#1D4ED8] rounded-lg hover:bg-[#1E40AF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Daily Quiz
            </button>
          </div>
        </div>

        {/* Mobile quick header strip removed in favor of fixed bottom tab bar */}
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-10 space-y-8 sm:space-y-10">
        {/* Hero Intro + 4-Column KPI Strip */}
        <section aria-label="Study Overview" className="space-y-5">
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col gap-5">
            <div className="space-y-2.5">
              <p className="text-xs font-medium text-slate-500">
                Bangla & English Companion · Goethe A1 to A2 Path
              </p>
              <h1 className="text-2xl sm:text-4xl font-semibold tracking-tight text-slate-900 leading-[1.15] text-balance">
                German A1 to A2 Guide for Bangladeshi Learners
              </h1>
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-3xl">
                একদম শূন্য (A1.1) থেকে ইন্টারমিডিয়েট-পূর্ব (A2.2) পর্যন্ত বাংলা ও ইংরেজি সাবটাইটেলসহ জার্মান অডিও লেসন, স্পিচ-টু-অ্যাকুরেসি চেকার, গ্রামার ও ভোকাবুলারি।
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => selectTab('audio', true)}
                className="min-h-[44px] px-5 py-2.5 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800 transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Headphones className="w-4 h-4" aria-hidden="true" />
                অডিও লেসন শুনুন
              </button>
              <button
                type="button"
                onClick={() => selectTab('pronunciation', true)}
                className="min-h-[44px] px-5 py-2.5 bg-[#EFF6FF] text-[#1D4ED8] border border-[#BFDBFE] text-sm font-medium rounded-lg hover:bg-blue-100/70 transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Mic className="w-4 h-4" aria-hidden="true" />
                উচ্চারণ চেক করুন
              </button>
              <button
                type="button"
                onClick={() => selectTab('lessons', true)}
                className="min-h-[44px] px-4 py-2.5 bg-white text-slate-800 border border-slate-200 text-sm font-medium rounded-lg hover:bg-slate-50 transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <BookOpen className="w-4 h-4" aria-hidden="true" />
                ধাপে ধাপে লেসন
              </button>
            </div>
          </div>

          {/* 4-Column Full-Width Progress Strip Below Hero Split */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <p className="text-xs text-slate-500">Lessons Completed</p>
              <p className="text-2xl font-semibold text-slate-900 font-mono-tabular mt-1">
                {completedLessons.length} / {LESSONS.length}
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <p className="text-xs text-slate-500">Saved Vocabulary</p>
              <p className="text-2xl font-semibold text-slate-900 font-mono-tabular mt-1">
                {knownVocab.length} words
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <p className="text-xs text-slate-500">
                Speech Accuracy ({recordedValues.length} checked)
              </p>
              <p className="text-2xl font-semibold text-slate-900 font-mono-tabular mt-1">
                {avgPronunciationAccuracy !== null ? `${avgPronunciationAccuracy}%` : '—'}
              </p>
            </div>
            <div className="bg-white border border-slate-200 rounded-xl p-4">
              <p className="text-xs text-slate-500">Best Quiz Score</p>
              <p className="text-2xl font-semibold text-slate-900 font-mono-tabular mt-1">
                {bestQuizScore} / {QUIZ_QUESTIONS.length}
              </p>
            </div>
          </div>
        </section>

        {/* Active Study Module */}
        <div ref={workspaceRef} className="scroll-mt-20">
        {activeTab === 'lessons' && (
          <RoadmapLessons
            completedLessons={completedLessons}
            onToggleComplete={toggleLessonComplete}
            speechRate={speechRate}
            onSpeechRateChange={setSpeechRate}
            onJumpToPractice={() => openPracticeTab('vocab')}
            pronunciationScores={pronunciationScores}
            onScoreRecorded={handleScoreRecorded}
          />
        )}

        {activeTab === 'audio' && (
          <AudioStudio
            knownVocab={knownVocab}
            onToggleKnownVocab={toggleKnownVocab}
            speechRate={speechRate}
            onSpeechRateChange={setSpeechRate}
            pronunciationScores={pronunciationScores}
            onScoreRecorded={handleScoreRecorded}
          />
        )}

        {activeTab === 'pronunciation' && (
          <PronunciationLab
            speechRate={speechRate}
            onSpeechRateChange={setSpeechRate}
            pronunciationScores={pronunciationScores}
            onScoreRecorded={handleScoreRecorded}
          />
        )}

        {activeTab === 'practice' && (
          <GrammarPractice
            key={practiceMode}
            knownVocab={knownVocab}
            onToggleKnownVocab={toggleKnownVocab}
            bestQuizScore={bestQuizScore}
            onUpdateBestScore={setBestQuizScore}
            speechRate={speechRate}
            initialMode={practiceMode}
            pronunciationScores={pronunciationScores}
            onScoreRecorded={handleScoreRecorded}
          />
        )}

        {activeTab === 'resources' && <ResourcesTips />}
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>DeutschPfad BD · Structured German A1–A2 Learning Guide for Bangladesh</p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => selectTab('lessons', true)}
              className="hover:text-slate-900 cursor-pointer"
            >
              Lessons
            </button>
            <button
              type="button"
              onClick={() => selectTab('audio', true)}
              className="hover:text-slate-900 cursor-pointer"
            >
              Audio
            </button>
            <button
              type="button"
              onClick={() => selectTab('pronunciation', true)}
              className="hover:text-slate-900 cursor-pointer"
            >
              Pronunciation
            </button>
            <button
              type="button"
              onClick={() => selectTab('resources', true)}
              className="hover:text-slate-900 cursor-pointer"
            >
              Official Links
            </button>
          </div>
        </div>
      </footer>

      {/* Ergonomic Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 backdrop-blur-xs border-t border-slate-200 px-1 py-1 grid grid-cols-5 gap-1"
      >
        {(
          [
            { id: 'audio', label: 'Audio', icon: Headphones },
            { id: 'pronunciation', label: 'Speak', icon: Mic },
            { id: 'lessons', label: 'Lessons', icon: BookOpen },
            { id: 'practice', label: 'Practice', icon: Layers },
            { id: 'resources', label: 'Guide', icon: Compass },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => selectTab(item.id, true)}
              className={`min-h-[48px] py-1 px-1 rounded-lg flex flex-col items-center justify-center gap-0.5 text-[11px] font-medium transition-colors cursor-pointer ${
                isActive
                  ? 'text-[#1D4ED8] bg-[#EFF6FF]'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="truncate max-w-full">{item.label}</span>
            </button>
          );
        })}
      </nav>
      <OfflineIndicator />
    </div>
  );
}
