import { useState } from 'react';
import { Volume2, RotateCcw, Check, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  VOCABULARY_BANK,
  QUIZ_QUESTIONS,
  CASE_MATRIX,
  VERB_CONJUGATION_CORE,
  GenderType,
} from '../data/practice';
import { speakGerman } from './speech';
import PronunciationChecker from './PronunciationChecker';

export type PracticeSubMode = 'vocab' | 'quiz' | 'tables';

interface GrammarPracticeProps {
  knownVocab: string[];
  onToggleKnownVocab: (id: string) => void;
  bestQuizScore: number;
  onUpdateBestScore: (score: number) => void;
  speechRate: number;
  initialMode?: PracticeSubMode;
  pronunciationScores: Record<string, number>;
  onScoreRecorded: (itemKey: string, score: number) => void;
}

function getGenderLabel(article: GenderType): { text: string; toneClass: string } {
  switch (article) {
    case 'der':
      return { text: 'Masculine · der', toneClass: 'text-[#1D4ED8] bg-[#EFF6FF] border-[#BFDBFE]' };
    case 'die':
      return { text: 'Feminine · die', toneClass: 'text-red-700 bg-red-50 border-red-200' };
    case 'das':
      return { text: 'Neuter · das', toneClass: 'text-emerald-800 bg-emerald-50 border-emerald-200' };
    default:
      return { text: 'Verb / Phrase', toneClass: 'text-slate-700 bg-slate-100 border-slate-200' };
  }
}

export default function GrammarPractice({
  knownVocab,
  onToggleKnownVocab,
  bestQuizScore,
  onUpdateBestScore,
  speechRate,
  initialMode = 'vocab',
  pronunciationScores,
  onScoreRecorded,
}: GrammarPracticeProps) {
  const [mode, setMode] = useState<PracticeSubMode>(initialMode);
  const [levelFilter, setLevelFilter] = useState<'ALL' | 'A1' | 'A2'>('ALL');
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  // Quiz State
  const [quizLevel, setQuizLevel] = useState<'ALL' | 'A1' | 'A2'>('ALL');
  const [questionIdx, setQuestionIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);
  const [quizFinished, setQuizFinished] = useState(false);

  const filteredVocab =
    levelFilter === 'ALL'
      ? VOCABULARY_BANK
      : VOCABULARY_BANK.filter((v) => v.level === levelFilter);

  const safeCardIdx = cardIndex >= filteredVocab.length ? 0 : cardIndex;
  const activeCard = filteredVocab[safeCardIdx];

  const filteredQuestions =
    quizLevel === 'ALL'
      ? QUIZ_QUESTIONS
      : QUIZ_QUESTIONS.filter((q) => q.level === quizLevel);

  const activeQuestion = filteredQuestions[questionIdx] || filteredQuestions[0];

  const handleSelectOption = (idx: number) => {
    if (selectedOption !== null) return;
    setSelectedOption(idx);
    const nextAnswered = answeredCount + 1;
    setAnsweredCount(nextAnswered);
    if (idx === activeQuestion.correctIndex) {
      const nextCorrect = correctCount + 1;
      setCorrectCount(nextCorrect);
      if (nextCorrect > bestQuizScore) {
        onUpdateBestScore(nextCorrect);
      }
    }
  };

  const handleNextQuestion = () => {
    if (questionIdx + 1 < filteredQuestions.length) {
      setQuestionIdx(questionIdx + 1);
      setSelectedOption(null);
    } else {
      setQuizFinished(true);
    }
  };

  const resetQuiz = (nextLevel: 'ALL' | 'A1' | 'A2' = quizLevel) => {
    setQuizLevel(nextLevel);
    setQuestionIdx(0);
    setSelectedOption(null);
    setCorrectCount(0);
    setAnsweredCount(0);
    setQuizFinished(false);
  };

  const genderMeta = activeCard ? getGenderLabel(activeCard.article) : null;
  const isCardKnown = activeCard ? knownVocab.includes(activeCard.id) : false;

  const activeSpokenTarget = activeCard
    ? activeCard.article !== 'none'
      ? `${activeCard.article} ${activeCard.word}`
      : activeCard.word.split('(')[0].trim()
    : '';
  const activeVocabScoreKey = activeCard ? `vocab-${activeCard.id}` : '';

  return (
    <section aria-labelledby="practice-heading" className="space-y-8">
      {/* Header & Mode Switcher */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between border-b border-slate-200 pb-6">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-xs font-medium text-slate-500">
            Grammatik & Wortschatz · Interactive Training
          </p>
          <h2 id="practice-heading" className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 text-balance">
            Vocabulary Trainer, Pronunciation Check & Quiz
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            আর্টিকেলসহ শব্দ মুখস্থ করুন, প্রতিটি শব্দের উচ্চারণ বলে আপনার Accuracy (%) দেখুন এবং বাংলা ব্যাখ্যাসহ গ্রামার কুইজ অনুশীলন করুন।
          </p>
        </div>

        <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg border border-slate-200 self-start md:self-auto">
          <button
            type="button"
            onClick={() => setMode('vocab')}
            className={`min-h-[38px] px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'vocab'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Flashcards ({VOCABULARY_BANK.length})
          </button>
          <button
            type="button"
            onClick={() => setMode('quiz')}
            className={`min-h-[38px] px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'quiz'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Grammar Quiz
          </button>
          <button
            type="button"
            onClick={() => setMode('tables')}
            className={`min-h-[38px] px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              mode === 'tables'
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Grammar Tables
          </button>
        </div>
      </div>

      {/* MODE 1: VOCABULARY FLASHCARDS + PRONUNCIATION CHECKER */}
      {mode === 'vocab' && activeCard && genderMeta && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Interactive Flashcard Stage */}
          <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg">
                {(['ALL', 'A1', 'A2'] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => {
                      setLevelFilter(lvl);
                      setCardIndex(0);
                      setFlipped(false);
                    }}
                    className={`min-h-[32px] px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      levelFilter === lvl
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {lvl === 'ALL' ? 'All Levels' : lvl}
                  </button>
                ))}
              </div>

              <span className="text-xs font-mono-tabular text-slate-500">
                Card {safeCardIdx + 1} / {filteredVocab.length} · {activeCard.level} · {activeCard.topic}
              </span>
            </div>

            {/* Card Body */}
            <div className="border border-slate-200 rounded-xl bg-slate-50/60 p-6 sm:p-8 min-h-[250px] flex flex-col justify-between gap-6">
              <div className="flex items-center justify-between gap-3">
                <span
                  className={`inline-block px-2.5 py-1 text-xs font-medium rounded-md border ${genderMeta.toneClass}`}
                >
                  {genderMeta.text}
                </span>
                <button
                  type="button"
                  onClick={() => speakGerman(activeSpokenTarget, speechRate)}
                  className="min-h-[38px] px-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs font-medium text-slate-800 hover:bg-slate-50 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <Volume2 className="w-4 h-4" aria-hidden="true" />
                  Listen
                </button>
              </div>

              <div className="space-y-2 text-center py-2">
                <p className="text-3xl sm:text-4xl font-semibold text-slate-900 tracking-tight">
                  {activeCard.article !== 'none' ? `${activeCard.article} ` : ''}
                  {activeCard.word}
                </p>
                {activeCard.plural && activeCard.plural !== '—' && (
                  <p className="text-xs font-mono-tabular text-slate-500">
                    Plural: {activeCard.plural}
                  </p>
                )}
                <p className="text-sm font-medium text-[#1D4ED8] pt-1">
                  উচ্চারণ: {activeCard.phoneticBn}
                </p>
              </div>

              {flipped ? (
                <div className="border-t border-slate-200 pt-4 space-y-2 text-center">
                  <p className="text-lg font-semibold text-slate-900">
                    {activeCard.meaningBn}{' '}
                    <span className="text-sm font-normal text-slate-500">
                      ({activeCard.meaningEn})
                    </span>
                  </p>
                  <div className="flex flex-col sm:flex-row items-center justify-center gap-2 text-xs text-slate-600">
                    <span className="font-medium text-slate-800">{activeCard.exampleDe}</span>
                    <span aria-hidden="true" className="hidden sm:inline">·</span>
                    <span>{activeCard.exampleBn}</span>
                    <button
                      type="button"
                      onClick={() => speakGerman(activeCard.exampleDe, speechRate)}
                      className="text-[#1D4ED8] font-medium hover:underline cursor-pointer whitespace-nowrap"
                    >
                      Hear sentence
                    </button>
                  </div>
                </div>
              ) : (
                <div className="border-t border-slate-200 pt-4 text-center">
                  <button
                    type="button"
                    onClick={() => setFlipped(true)}
                    className="min-h-[40px] px-5 py-2 bg-slate-900 text-white text-xs font-medium rounded-lg hover:bg-slate-800 transition-colors cursor-pointer"
                  >
                    Reveal Meaning & Example
                  </button>
                </div>
              )}
            </div>

            {/* Speak & Check Pronunciation Accuracy for this Word */}
            <PronunciationChecker
              itemKey={activeVocabScoreKey}
              targetText={activeSpokenTarget}
              itemType="word"
              banglaPhonetic={activeCard.phoneticBn}
              speechRate={speechRate}
              savedBestScore={pronunciationScores[activeVocabScoreKey]}
              compact
              onScoreRecorded={onScoreRecorded}
            />

            {/* Card Controls */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setCardIndex((prev) =>
                      prev === 0 ? filteredVocab.length - 1 : prev - 1
                    );
                    setFlipped(false);
                  }}
                  className="min-h-[40px] px-3.5 py-2 border border-slate-200 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setCardIndex((prev) => (prev + 1) % filteredVocab.length);
                    setFlipped(false);
                  }}
                  className="min-h-[40px] px-3.5 py-2 border border-slate-200 rounded-lg text-xs font-medium text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  Next
                  <ChevronRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <button
                type="button"
                onClick={() => onToggleKnownVocab(activeCard.id)}
                className={`min-h-[40px] px-4 py-2 rounded-lg text-xs font-medium inline-flex items-center gap-1.5 border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  isCardKnown
                    ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                    : 'bg-white text-slate-800 border-slate-200 hover:bg-slate-50'
                }`}
              >
                <Check className="w-4 h-4" aria-hidden="true" />
                {isCardKnown ? 'Mastered' : 'Mark as Known'}
              </button>
            </div>
          </div>

          {/* Right Zone: Quick Word List Navigator */}
          <aside className="lg:col-span-5 bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="p-4 border-b border-slate-200 bg-slate-50/70 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-900">Vocabulary Index</span>
              <span className="text-xs font-mono-tabular text-slate-500">
                {knownVocab.length}/{VOCABULARY_BANK.length} known
              </span>
            </div>
            <div className="divide-y divide-slate-200 max-h-[580px] overflow-y-auto">
              {filteredVocab.map((item, idx) => {
                const active = idx === safeCardIdx;
                const known = knownVocab.includes(item.id);
                const wordScore = pronunciationScores[`vocab-${item.id}`];
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      setCardIndex(idx);
                      setFlipped(false);
                    }}
                    className={`w-full text-left px-4 py-3 flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                      active ? 'bg-[#EFF6FF]' : 'hover:bg-slate-50'
                    }`}
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-900 truncate">
                        {item.article !== 'none' ? `${item.article} ` : ''}
                        {item.word}
                      </p>
                      <p className="text-xs text-slate-500 truncate">{item.meaningBn}</p>
                    </div>
                    <div className="flex items-center gap-2 text-xs shrink-0">
                      {wordScore !== undefined && (
                        <span
                          className={`font-mono-tabular font-semibold ${
                            wordScore >= 85
                              ? 'text-emerald-700'
                              : wordScore >= 65
                              ? 'text-[#1D4ED8]'
                              : 'text-amber-700'
                          }`}
                        >
                          {wordScore}%
                        </span>
                      )}
                      <span className="font-mono-tabular text-slate-400">{item.level}</span>
                      {known && <span className="text-emerald-700 font-medium">Known</span>}
                    </div>
                  </button>
                );
              })}
            </div>
          </aside>
        </div>
      )}

      {/* MODE 2: INTERACTIVE GRAMMAR & ARTICLE QUIZ */}
      {mode === 'quiz' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-4">
              <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg">
                {(['ALL', 'A1', 'A2'] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => resetQuiz(lvl)}
                    className={`min-h-[32px] px-3 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      quizLevel === lvl
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {lvl === 'ALL' ? 'All Questions' : `${lvl} Only`}
                  </button>
                ))}
              </div>
              <span className="text-xs font-mono-tabular text-slate-600">
                Score: {correctCount}/{answeredCount} · Best: {bestQuizScore}/{QUIZ_QUESTIONS.length}
              </span>
            </div>

            {quizFinished ? (
              <div className="py-8 text-center space-y-4">
                <p className="text-xs font-medium text-slate-500">Quiz Completed</p>
                <h3 className="text-3xl font-semibold text-slate-900 font-mono-tabular">
                  {correctCount} / {filteredQuestions.length} Correct
                </h3>
                <p className="text-sm text-slate-600 max-w-md mx-auto leading-relaxed">
                  {correctCount >= Math.ceil(filteredQuestions.length * 0.7)
                    ? 'দারুণ! আপনার A1–A2 গ্রামার ও আর্টিকেলের ভিত্তি বেশ মজবুত হচ্ছে।'
                    : 'ভালো চেষ্টা! ভুল হওয়া প্রশ্নগুলোর লেসন আরেকবার রিভিশন দিয়ে আবার চেষ্টা করুন।'}
                </p>
                <button
                  type="button"
                  onClick={() => resetQuiz(quizLevel)}
                  className="min-h-[42px] px-5 py-2.5 bg-[#1D4ED8] text-white text-sm font-medium rounded-lg hover:bg-[#1E40AF] inline-flex items-center gap-2 cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                  Try Again
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <span className="font-mono-tabular text-[#1D4ED8] font-medium">
                      Question {questionIdx + 1} / {filteredQuestions.length}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{activeQuestion.level}</span>
                    <span aria-hidden="true">·</span>
                    <span>{activeQuestion.category}</span>
                  </div>
                  <h3 className="text-lg sm:text-xl font-semibold text-slate-900">
                    {activeQuestion.prompt}
                  </h3>
                  <p className="text-sm text-slate-600">{activeQuestion.promptBn}</p>
                </div>

                <div className="space-y-2.5">
                  {activeQuestion.options.map((opt, idx) => {
                    const isPicked = selectedOption === idx;
                    const isCorrect = idx === activeQuestion.correctIndex;
                    const showResult = selectedOption !== null;

                    let optionStyle =
                      'bg-white border-slate-200 text-slate-800 hover:bg-slate-50';
                    let statusTag = '';

                    if (showResult) {
                      if (isCorrect) {
                        optionStyle = 'bg-emerald-50 border-emerald-300 text-emerald-900';
                        statusTag = 'Correct';
                      } else if (isPicked) {
                        optionStyle = 'bg-red-50 border-red-300 text-red-900';
                        statusTag = 'Incorrect';
                      } else {
                        optionStyle = 'bg-slate-50 border-slate-200 text-slate-400';
                      }
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        disabled={showResult}
                        onClick={() => handleSelectOption(idx)}
                        className={`w-full min-h-[48px] px-4 py-3 rounded-lg border text-left text-sm font-medium transition-colors flex items-center justify-between gap-3 cursor-pointer disabled:cursor-default ${optionStyle}`}
                      >
                        <span>{opt}</span>
                        {statusTag && (
                          <span className="text-xs font-semibold shrink-0">{statusTag}</span>
                        )}
                      </button>
                    );
                  })}
                </div>

                {selectedOption !== null && (
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-3">
                    <p className="text-xs font-semibold text-slate-900">
                      Explanation (ব্যাখ্যা)
                    </p>
                    <p className="text-sm text-slate-700 leading-relaxed">
                      {activeQuestion.explanationBn}
                    </p>
                    <div className="pt-1 flex justify-end">
                      <button
                        type="button"
                        onClick={handleNextQuestion}
                        className="min-h-[40px] px-5 py-2 bg-[#1D4ED8] text-white text-xs font-medium rounded-lg hover:bg-[#1E40AF] cursor-pointer"
                      >
                        {questionIdx + 1 < filteredQuestions.length
                          ? 'Next Question'
                          : 'See Final Score'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Quiz Tip Sidebar */}
          <aside className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
            <h3 className="text-base font-semibold text-slate-900">Quick Grammar Reminders</h3>
            <div className="space-y-3 text-xs text-slate-600 leading-relaxed divide-y divide-slate-200">
              <div className="pt-1">
                <p className="font-semibold text-slate-900">1. Akkusativ Trigger Verbs</p>
                <p className="mt-0.5">haben, brauchen, suchen, kaufen, essen, trinken, lesen, sehen → শুধু der বদলে den হয়।</p>
              </div>
              <div className="pt-3">
                <p className="font-semibold text-slate-900">2. Always Dativ Prepositions</p>
                <p className="mt-0.5">aus, bei, mit, nach, seit, von, zu → এদের পর der/das = dem, die = der।</p>
              </div>
              <div className="pt-3">
                <p className="font-semibold text-slate-900">3. Perfekt Auxiliary</p>
                <p className="mt-0.5">গতি/স্থান পরিবর্তন (gehen, fahren, fliegen, kommen) = sein। বাকি বেশিরভাগ = haben।</p>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* MODE 3: GRAMMAR REFERENCE TABLES */}
      {mode === 'tables' && (
        <div className="space-y-6">
          {/* Case Matrix */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="p-6 border-b border-slate-200 space-y-1">
              <h3 className="text-lg font-semibold text-slate-900">
                01. German Case Matrix (Nominativ · Akkusativ · Dativ)
              </h3>
              <p className="text-sm text-slate-600">
                A1 ও A2 লেভেলের সবচেয়ে গুরুত্বপূর্ণ আর্টিকেল পরিবর্তনের সম্পূর্ণ চার্ট।
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-700">
                    <th className="py-3.5 px-4">Case</th>
                    <th className="py-3.5 px-4">Masculine (der)</th>
                    <th className="py-3.5 px-4">Feminine (die)</th>
                    <th className="py-3.5 px-4">Neuter (das)</th>
                    <th className="py-3.5 px-4">Plural (die)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {CASE_MATRIX.map((row) => (
                    <tr key={row.caseName} className="hover:bg-slate-50/70">
                      <td className="py-3.5 px-4 align-top">
                        <p className="font-semibold text-slate-900">{row.caseName}</p>
                        <p className="text-xs text-slate-500">{row.question}</p>
                        <p className="text-xs text-[#1D4ED8] mt-0.5">{row.roleBn}</p>
                      </td>
                      <td className="py-3.5 px-4 font-mono-tabular text-xs font-medium text-slate-800">
                        {row.masc}
                      </td>
                      <td className="py-3.5 px-4 font-mono-tabular text-xs text-slate-700">
                        {row.fem}
                      </td>
                      <td className="py-3.5 px-4 font-mono-tabular text-xs text-slate-700">
                        {row.neut}
                      </td>
                      <td className="py-3.5 px-4 font-mono-tabular text-xs text-slate-700">
                        {row.plural}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Core Verb Conjugation */}
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="p-6 border-b border-slate-200 space-y-1">
              <h3 className="text-lg font-semibold text-slate-900">
                02. Essential Verb Conjugation (Präsens)
              </h3>
              <p className="text-sm text-slate-600">
                সর্বনাম অনুযায়ী ক্রিয়ার রূপান্তর: sein, haben, werden এবং নিয়মিত ক্রিয়া (lernen)।
              </p>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold text-slate-700">
                    <th className="py-3.5 px-4">Pronoun</th>
                    <th className="py-3.5 px-4">sein (to be)</th>
                    <th className="py-3.5 px-4">haben (to have)</th>
                    <th className="py-3.5 px-4">werden (to become)</th>
                    <th className="py-3.5 px-4">lernen (regular)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 font-mono-tabular text-xs">
                  {VERB_CONJUGATION_CORE.map((row) => (
                    <tr key={row.pronoun} className="hover:bg-slate-50/70">
                      <td className="py-3 px-4 font-sans text-sm font-medium text-slate-900">
                        {row.pronoun}
                      </td>
                      <td className="py-3 px-4 text-slate-800">{row.sein}</td>
                      <td className="py-3 px-4 text-slate-800">{row.haben}</td>
                      <td className="py-3 px-4 text-slate-800">{row.werden}</td>
                      <td className="py-3 px-4 text-[#1D4ED8] font-medium">{row.regular}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
