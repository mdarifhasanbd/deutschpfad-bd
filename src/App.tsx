import { useEffect, useState } from 'react';
import { BookOpen } from 'lucide-react';
import RoadmapLessons from './components/RoadmapLessons';
import PronunciationLab from './components/PronunciationLab';
import GrammarPractice, { PracticeSubMode } from './components/GrammarPractice';
import ResourcesTips from './components/ResourcesTips';
import AudioStudio from './components/AudioStudio';
import {
  PWAInstallButton,
  OfflineIndicator,
  DownloadProjectZipButton,
} from './components/PWAInstallButton';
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
  const [heroImgFailed, setHeroImgFailed] = useState<boolean>(false);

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

  const openPracticeTab = (mode: PracticeSubMode) => {
    setPracticeMode(mode);
    setActiveTab('practice');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const recordedValues = Object.values(pronunciationScores);
  const avgPronunciationAccuracy =
    recordedValues.length > 0
      ? Math.round(recordedValues.reduce((sum, val) => sum + val, 0) / recordedValues.length)
      : null;

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#0F172A]">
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

        {/* Mobile navigation row */}
        <div className="md:hidden border-t border-slate-200 px-4 py-2 flex items-center gap-2 overflow-x-auto bg-white">
          {(
            [
              { id: 'lessons', label: 'Lessons' },
              { id: 'audio', label: 'Audio' },
              { id: 'pronunciation', label: 'Pronunciation' },
              { id: 'practice', label: 'Practice' },
              { id: 'resources', label: 'Resources' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activeTab === tab.id
                  ? 'bg-slate-900 text-white'
                  : 'text-slate-600 bg-slate-100 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-10">
        {/* Hero Split + 4-Column KPI Strip */}
        <section aria-label="Study Overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Hero Copy */}
            <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col justify-between gap-6">
              <div className="space-y-3">
                <p className="text-xs font-medium text-slate-500">
                  Bangla & English Companion · Goethe A1 to A2 Path
                </p>
                <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight text-slate-900 leading-[1.15] text-balance">
                  German A1 to A2 Guide for Bangladeshi Learners
                </h1>
                <p className="text-base text-slate-600 leading-relaxed max-w-2xl">
                  একদম শূন্য (A1.1) থেকে ইন্টারমিডিয়েট-পূর্ব (A2.2) পর্যন্ত বাংলা ও ইংরেজি সাবটাইটেলসহ জার্মান অডিও লেসন, স্পিচ-টু-অ্যাকুরেসি চেকার, গ্রামার ও ভোকাবুলারি।
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setActiveTab('audio')}
                  className="min-h-[44px] px-5 py-2.5 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Listen to Audio Lessons
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('pronunciation')}
                  className="min-h-[44px] px-5 py-2.5 bg-white text-slate-800 border border-slate-200 text-sm font-medium rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Check Pronunciation
                </button>
                <PWAInstallButton />
                <DownloadProjectZipButton />
              </div>
            </div>

            {/* Hero Editorial Photograph with Zero-Broken-Image Fallback */}
            <div className="lg:col-span-5 rounded-xl overflow-hidden border border-slate-200 bg-slate-100 min-h-[240px]">
              {!heroImgFailed ? (
                <img
                  src="/src/assets/images/hero_german_study_desk_1795962587313.jpg"
                  alt="Minimalist German study desk with grammar notebook beside a sunny window"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="w-full h-full lg:h-full object-cover"
                />
              ) : (
                <div className="w-full h-full min-h-[240px] bg-gradient-to-br from-slate-100 via-slate-50 to-[#EFF6FF] flex flex-col items-center justify-center p-6 text-center gap-3">
                  <BookOpen className="w-10 h-10 text-[#1D4ED8]" aria-hidden="true" />
                  <p className="text-sm font-semibold text-slate-900">
                    Deutsch A1 → A2 Study Workspace
                  </p>
                  <p className="text-xs text-slate-500">
                    Audio Lessons · Bangla & English Subtitles · Pronunciation Accuracy
                  </p>
                </div>
              )}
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
      </main>

      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>DeutschPfad BD · Structured German A1–A2 Learning Guide for Bangladesh</p>
          <div className="flex items-center gap-4">
            <button
              type="button"
              onClick={() => setActiveTab('lessons')}
              className="hover:text-slate-900 cursor-pointer"
            >
              Lessons
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('audio')}
              className="hover:text-slate-900 cursor-pointer"
            >
              Audio
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('pronunciation')}
              className="hover:text-slate-900 cursor-pointer"
            >
              Pronunciation
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('resources')}
              className="hover:text-slate-900 cursor-pointer"
            >
              Official Links
            </button>
            <DownloadProjectZipButton variant="link" />
          </div>
        </div>
      </footer>
      <OfflineIndicator />
    </div>
  );
}
