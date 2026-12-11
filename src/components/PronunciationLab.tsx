import { useRef, useState } from 'react';
import { Volume2, Play } from 'lucide-react';
import {
  GERMAN_ALPHABET,
  SOUND_CLUSTERS,
  BANGLADESHI_PITFALLS,
} from '../data/pronunciation';
import { speakGerman } from './speech';
import PronunciationChecker from './PronunciationChecker';

interface PronunciationLabProps {
  speechRate: number;
  onSpeechRateChange: (rate: number) => void;
  pronunciationScores: Record<string, number>;
  onScoreRecorded: (itemKey: string, score: number) => void;
}

const SAMPLE_SENTENCES = [
  'Guten Tag, ich komme aus Bangladesch und lerne Deutsch.',
  'Können Sie mir bitte helfen? Ich suche den Bahnhof.',
  'Zwölf große Züge fahren über die Brücke.',
  'Ich möchte am Wochenende meine Freunde besuchen.',
];

export default function PronunciationLab({
  speechRate,
  onSpeechRateChange,
  pronunciationScores,
  onScoreRecorded,
}: PronunciationLabProps) {
  const [selectedLetter, setSelectedLetter] = useState(GERMAN_ALPHABET[26]); // Ä default highlight
  const [letterPracticeMode, setLetterPracticeMode] = useState<'letter' | 'word'>('word');
  const [customPhrase, setCustomPhrase] = useState(SAMPLE_SENTENCES[0]);
  const [activeAudioKey, setActiveAudioKey] = useState<string | null>(null);
  const studioRef = useRef<HTMLDivElement | null>(null);
  const inspectorRef = useRef<HTMLDivElement | null>(null);

  const playSound = async (text: string, key: string) => {
    setActiveAudioKey(key);
    await speakGerman(text, speechRate);
    setActiveAudioKey(null);
  };

  const letterTargetKey =
    letterPracticeMode === 'letter'
      ? `alpha-letter-${selectedLetter.letter}`
      : `alpha-word-${selectedLetter.letter}`;

  const letterTargetText =
    letterPracticeMode === 'letter'
      ? `${selectedLetter.letter.split(' ')[0]} (${selectedLetter.nameDe})`
      : selectedLetter.exampleDe;

  const jumpToStudioWithWord = (word: string) => {
    setCustomPhrase(word);
    studioRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  return (
    <section aria-labelledby="pronunciation-heading" className="space-y-8">
      {/* Section Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between border-b border-slate-200 pb-6">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-xs font-medium text-slate-500">
            Phonetik & Aussprache · Bangla Pronunciation & Accuracy Check
          </p>
          <h2
            id="pronunciation-heading"
            className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 text-balance"
          >
            German Soundboard & Pronunciation Accuracy Lab
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            প্রতিটি বর্ণ, উমলাউট (ä, ö, ü, ß) এবং যুক্তবর্ণের বাংলা উচ্চারণ শুনে নিজে বলুন এবং মাইক্রোফোনে আপনার উচ্চারণের সঠিকতা (%) যাচাই করুন।
          </p>
        </div>

        <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg border border-slate-200 self-start sm:self-auto">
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

      {/* Interactive Soundboard + Inspector (2-Zone) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Alphabet Grid */}
        <div className="lg:col-span-7 bg-white border border-slate-200 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-base font-semibold text-slate-900">
              01. Complete Alphabet & Special Characters (30)
            </h3>
            <span className="text-xs text-slate-500">Click any letter to hear & practice</span>
          </div>
          <div className="grid grid-cols-4 sm:grid-cols-6 gap-2">
            {GERMAN_ALPHABET.map((item) => {
              const isSelected = selectedLetter.letter === item.letter;
              const isSpecial = ['Ä ä', 'Ö ö', 'Ü ü', 'ß'].includes(item.letter);
              const bestLetter = pronunciationScores[`alpha-letter-${item.letter}`];
              const bestWord = pronunciationScores[`alpha-word-${item.letter}`];
              const bestScore =
                bestLetter !== undefined && bestWord !== undefined
                  ? Math.max(bestLetter, bestWord)
                  : bestLetter ?? bestWord;

              return (
                <button
                  key={item.letter}
                  type="button"
                  onClick={() => {
                    setSelectedLetter(item);
                    playSound(`${item.exampleDe}`, `alpha-${item.letter}`);
                    if (window.innerWidth < 1024) {
                      inspectorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                    }
                  }}
                  className={`min-h-[68px] p-2 rounded-lg border text-center transition-colors cursor-pointer flex flex-col items-center justify-center gap-0.5 ${
                    isSelected
                      ? 'bg-[#EFF6FF] border-[#1D4ED8] text-[#1D4ED8]'
                      : isSpecial
                      ? 'bg-slate-50 border-slate-300 text-slate-900 hover:bg-slate-100'
                      : 'bg-white border-slate-200 text-slate-900 hover:bg-slate-50'
                  }`}
                >
                  <span className="text-sm font-semibold whitespace-nowrap">{item.letter}</span>
                  <span className="text-[11px] font-mono-tabular text-slate-500 truncate max-w-full">
                    {item.nameDe}
                  </span>
                  {bestScore !== undefined && (
                    <span
                      className={`text-[10px] font-mono-tabular font-semibold ${
                        bestScore >= 85
                          ? 'text-emerald-700'
                          : bestScore >= 65
                          ? 'text-[#1D4ED8]'
                          : 'text-amber-700'
                      }`}
                    >
                      {bestScore}%
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* Letter Detail Inspector + Accuracy Checker */}
        <div
          ref={inspectorRef}
          className="lg:col-span-5 bg-white border border-slate-200 rounded-xl p-6 space-y-5 scroll-mt-20"
        >
          <div className="flex items-start justify-between gap-4 border-b border-slate-200 pb-4">
            <div>
              <p className="text-xs text-slate-500">Selected Sound</p>
              <div className="flex items-baseline gap-3 mt-1">
                <span className="text-3xl font-semibold text-slate-900">
                  {selectedLetter.letter}
                </span>
                <span className="text-sm font-mono-tabular text-slate-500">
                  {selectedLetter.nameDe} · {selectedLetter.ipa}
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                playSound(
                  `${selectedLetter.letter.split(' ')[0]}. ${selectedLetter.exampleDe}`,
                  `detail-${selectedLetter.letter}`
                )
              }
              className="min-h-[40px] px-4 py-2 bg-[#1D4ED8] text-white text-xs font-medium rounded-lg hover:bg-[#1E40AF] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Volume2 className="w-4 h-4" aria-hidden="true" />
              Play Sound
            </button>
          </div>

          <div className="space-y-3 text-sm">
            <div>
              <p className="text-xs font-medium text-slate-500">বাংলায় উচ্চারণ (Bangla Sound)</p>
              <p className="text-base font-semibold text-slate-900 mt-0.5">
                {selectedLetter.banglaSound}
              </p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-lg p-3.5 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs text-slate-500">Example Word</p>
                <p className="text-base font-semibold text-slate-900">
                  {selectedLetter.exampleDe}{' '}
                  <span className="text-sm font-normal text-slate-600">
                    — {selectedLetter.exampleMeaningBn}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => playSound(selectedLetter.exampleDe, 'detail-ex')}
                className="min-h-[36px] px-3 py-1.5 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
              >
                Hear Word
              </button>
            </div>

            {selectedLetter.noteBn && (
              <div className="text-xs text-slate-700 bg-amber-50/70 border border-amber-200 rounded-lg p-3.5 leading-relaxed">
                <span className="font-semibold text-amber-900">Tip: </span>
                {selectedLetter.noteBn}
              </div>
            )}
          </div>

          {/* Toggle between practicing the Letter Name or the Example Word */}
          <div className="border-t border-slate-200 pt-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-medium text-slate-600">Practice Target</span>
              <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg border border-slate-200">
                <button
                  type="button"
                  onClick={() => setLetterPracticeMode('word')}
                  className={`min-h-[30px] px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    letterPracticeMode === 'word'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Word ({selectedLetter.exampleDe})
                </button>
                <button
                  type="button"
                  onClick={() => setLetterPracticeMode('letter')}
                  className={`min-h-[30px] px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    letterPracticeMode === 'letter'
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  Letter ({selectedLetter.nameDe})
                </button>
              </div>
            </div>

            <PronunciationChecker
              itemKey={letterTargetKey}
              targetText={letterTargetText}
              itemType={letterPracticeMode === 'letter' ? 'alphabet' : 'word'}
              banglaPhonetic={selectedLetter.banglaSound}
              ipa={selectedLetter.ipa}
              speechRate={speechRate}
              savedBestScore={pronunciationScores[letterTargetKey]}
              compact
              onScoreRecorded={onScoreRecorded}
            />
          </div>
        </div>
      </div>

      {/* Special Consonant & Vowel Clusters */}
      <div className="space-y-4">
        <div className="space-y-1">
          <h3 className="text-lg font-semibold text-slate-900">
            02. Essential Diphthongs & Consonant Clusters
          </h3>
          <p className="text-sm text-slate-600">
            জার্মান পড়ার সময় যে অক্ষর জোড়াগুলোর উচ্চারণ ইংরেজির চেয়ে সম্পূর্ণ আলাদা।
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {SOUND_CLUSTERS.map((cluster) => (
            <div
              key={cluster.pattern}
              className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2">
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-lg font-semibold text-slate-900">{cluster.pattern}</span>
                  <span className="text-xs font-mono-tabular text-slate-500">{cluster.ipa}</span>
                </div>
                <p className="text-sm font-semibold text-[#1D4ED8]">{cluster.banglaSound}</p>
                <p className="text-xs text-slate-600 leading-relaxed">{cluster.ruleBn}</p>
              </div>

              <div className="divide-y divide-slate-200 border-t border-slate-200 pt-2">
                {cluster.examples.map((ex) => {
                  const firstWord = ex.word.split('/')[0].trim();
                  return (
                    <div key={ex.word} className="py-2 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-slate-900 truncate">{ex.word}</p>
                        <p className="text-xs text-slate-500 truncate">
                          {ex.phonetic} · {ex.meaningBn}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => jumpToStudioWithWord(firstWord)}
                          className="min-h-[34px] px-2.5 py-1 text-xs font-medium rounded-md border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          Practice
                        </button>
                        <button
                          type="button"
                          onClick={() => playSound(ex.word, `cluster-${ex.word}`)}
                          aria-label={`Play ${ex.word}`}
                          className={`min-h-[34px] px-2.5 py-1 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                            activeAudioKey === `cluster-${ex.word}`
                              ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                              : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Bangladeshi Pronunciation Pitfalls */}
      <div className="bg-white border border-slate-200 rounded-xl p-6 space-y-5">
        <div className="space-y-1">
          <h3 className="text-lg font-semibold text-slate-900">
            03. Common Mistakes Bangladeshi Learners Make
          </h3>
          <p className="text-sm text-slate-600">
            বাংলা ও ইংরেজি অভ্যাসের কারণে যে ৪টি উচ্চারণ ভুল সবচেয়ে বেশি হয় এবং তার সঠিক সমাধান।
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {BANGLADESHI_PITFALLS.map((pitfall) => (
            <div
              key={pitfall.id}
              className="border border-slate-200 rounded-lg p-4 space-y-3 bg-slate-50/50"
            >
              <h4 className="text-sm font-semibold text-slate-900">{pitfall.title}</h4>
              <div className="space-y-1.5 text-xs leading-relaxed">
                <p className="text-red-700">
                  <span className="font-semibold">সাধারণ ভুল: </span>
                  {pitfall.commonMistakeBn}
                </p>
                <p className="text-emerald-800">
                  <span className="font-semibold">সঠিক নিয়ম: </span>
                  {pitfall.correctRuleBn}
                </p>
              </div>
              <div className="bg-white border border-slate-200 rounded-md p-3 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-xs text-slate-400 line-through truncate">
                    {pitfall.contrastPair.wrongText}
                  </p>
                  <p className="text-sm font-semibold text-slate-900">
                    {pitfall.contrastPair.rightDe}{' '}
                    <span className="text-xs font-normal text-[#1D4ED8]">
                      ({pitfall.contrastPair.phonetic})
                    </span>
                  </p>
                  <p className="text-xs text-slate-500">{pitfall.contrastPair.meaningBn}</p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      jumpToStudioWithWord(pitfall.contrastPair.rightDe.split('/')[0].trim())
                    }
                    className="min-h-[36px] px-2.5 py-1.5 bg-white text-slate-700 border border-slate-200 text-xs font-medium rounded-md hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Test
                  </button>
                  <button
                    type="button"
                    onClick={() => playSound(pitfall.contrastPair.rightDe, pitfall.id)}
                    className="min-h-[36px] px-3 py-1.5 bg-slate-900 text-white text-xs font-medium rounded-md hover:bg-slate-800 whitespace-nowrap shrink-0 cursor-pointer inline-flex items-center gap-1.5"
                  >
                    <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Hear
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Live Pronunciation & Accuracy Studio */}
      <div
        ref={studioRef}
        className="bg-white border border-slate-200 rounded-xl p-6 space-y-5"
      >
        <div className="space-y-1">
          <h3 className="text-lg font-semibold text-slate-900">
            04. Live German Pronunciation & Accuracy Studio
          </h3>
          <p className="text-sm text-slate-600">
            যেকোনো জার্মান শব্দ বা বাক্য নিচে লিখে বা নমুনা বেছে নিয়ে প্রথমে শুনুন, তারপর নিজে বলে আপনার Accuracy (%) দেখুন।
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-3">
          <label htmlFor="custom-german-input" className="sr-only">
            German phrase to pronounce
          </label>
          <input
            id="custom-german-input"
            type="text"
            value={customPhrase}
            onChange={(e) => setCustomPhrase(e.target.value)}
            placeholder="Type any German word or sentence..."
            className="flex-1 min-h-[44px] px-4 py-2.5 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-[#1D4ED8] focus:bg-white"
          />
          <button
            type="button"
            onClick={() => playSound(customPhrase, 'custom-tester')}
            disabled={!customPhrase.trim()}
            className="min-h-[44px] px-5 py-2.5 bg-slate-900 text-white text-sm font-medium rounded-lg hover:bg-slate-800 disabled:opacity-50 transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Play className="w-4 h-4" aria-hidden="true" />
            Hear German
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {SAMPLE_SENTENCES.map((sentence, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => {
                setCustomPhrase(sentence);
                playSound(sentence, `sample-${idx}`);
              }}
              className="px-3 py-1.5 text-xs text-slate-700 bg-slate-50 border border-slate-200 rounded-md hover:bg-slate-100 transition-colors text-left cursor-pointer"
            >
              {sentence}
            </button>
          ))}
        </div>

        {customPhrase.trim() && (
          <PronunciationChecker
            itemKey={`custom-${customPhrase.trim().toLowerCase()}`}
            targetText={customPhrase.trim()}
            itemType={customPhrase.trim().includes(' ') ? 'phrase' : 'word'}
            speechRate={speechRate}
            savedBestScore={
              pronunciationScores[`custom-${customPhrase.trim().toLowerCase()}`]
            }
            onScoreRecorded={onScoreRecorded}
          />
        )}
      </div>
    </section>
  );
}
