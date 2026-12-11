import { useEffect, useRef, useState } from 'react';
import {
  Play,
  Square,
  Volume2,
  Captions,
  Check,
  Loader2,
  ExternalLink,
  SkipBack,
  SkipForward,
  Mic,
  AlertCircle,
} from 'lucide-react';
import {
  AUDIO_LESSON_TRACKS,
  ONLINE_AUDIO_CHANNELS,
  AudioLessonTrack,
} from '../data/audioLessons';
import { GenderType } from '../data/practice';
import { fetchGermanStudioAudioUrl, speakGerman, stopGermanSpeech } from './speech';
import PronunciationChecker from './PronunciationChecker';

type SubtitleMode = 'both' | 'bn' | 'en' | 'off';

interface AudioStudioProps {
  knownVocab: string[];
  onToggleKnownVocab: (id: string) => void;
  speechRate: number;
  onSpeechRateChange: (rate: number) => void;
  pronunciationScores: Record<string, number>;
  onScoreRecorded: (itemKey: string, score: number) => void;
}

function getArticleTone(article: GenderType): string {
  switch (article) {
    case 'der':
      return 'text-[#1D4ED8] bg-[#EFF6FF] border-[#BFDBFE]';
    case 'die':
      return 'text-red-700 bg-red-50 border-red-200';
    case 'das':
      return 'text-emerald-800 bg-emerald-50 border-emerald-200';
    default:
      return 'text-slate-700 bg-slate-100 border-slate-200';
  }
}

export default function AudioStudio({
  knownVocab,
  onToggleKnownVocab,
  speechRate,
  onSpeechRateChange,
  pronunciationScores,
  onScoreRecorded,
}: AudioStudioProps) {
  const [levelFilter, setLevelFilter] = useState<'ALL' | 'A1' | 'A2'>('ALL');
  const [selectedTrackId, setSelectedTrackId] = useState<string>(AUDIO_LESSON_TRACKS[0].id);
  const [activeLineIdx, setActiveLineIdx] = useState<number>(0);
  const [subtitleMode, setSubtitleMode] = useState<SubtitleMode>('both');
  const [showPhonetics, setShowPhonetics] = useState<boolean>(true);
  const [isPlayingAll, setIsPlayingAll] = useState<boolean>(false);
  const [isLoadingAudio, setIsLoadingAudio] = useState<boolean>(false);
  const [isAudioPlaying, setIsAudioPlaying] = useState<boolean>(false);
  const [audioError, setAudioError] = useState<string | null>(null);
  const [showShadowChecker, setShowShadowChecker] = useState<boolean>(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const playAllRef = useRef<boolean>(false);
  const stoppedByUserRef = useRef<boolean>(false);
  const speechRateRef = useRef<number>(speechRate);
  const trackRef = useRef<AudioLessonTrack>(AUDIO_LESSON_TRACKS[0]);

  const filteredTracks =
    levelFilter === 'ALL'
      ? AUDIO_LESSON_TRACKS
      : AUDIO_LESSON_TRACKS.filter((t) => t.level === levelFilter);

  const activeTrack =
    AUDIO_LESSON_TRACKS.find((t) => t.id === selectedTrackId) ||
    filteredTracks[0] ||
    AUDIO_LESSON_TRACKS[0];

  const activeLine = activeTrack.lines[activeLineIdx] || activeTrack.lines[0];

  useEffect(() => {
    speechRateRef.current = speechRate;
    if (audioRef.current) {
      audioRef.current.playbackRate = speechRate;
    }
  }, [speechRate]);

  useEffect(() => {
    trackRef.current = activeTrack;
  }, [activeTrack]);

  const stopPlayback = () => {
    stoppedByUserRef.current = true;
    playAllRef.current = false;
    setIsPlayingAll(false);
    setIsAudioPlaying(false);
    setIsLoadingAudio(false);
    stopGermanSpeech();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current = null;
    }
  };

  useEffect(() => {
    return () => {
      stopPlayback();
    };
  }, []);

  const prefetchNextLine = (track: AudioLessonTrack, nextIdx: number) => {
    if (nextIdx >= track.lines.length) return;
    const nextLine = track.lines[nextIdx];
    const nextVoice = track.speakers[nextLine.speaker].voice;
    fetchGermanStudioAudioUrl(nextLine.german, nextVoice).catch(() => {});
  };

  const playLineAtIndex = async (
    track: AudioLessonTrack,
    lineIndex: number,
    continueSequence: boolean
  ) => {
    if (lineIndex < 0 || lineIndex >= track.lines.length) {
      stopPlayback();
      return;
    }

    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current = null;
    }

    setAudioError(null);
    stoppedByUserRef.current = false;
    setActiveLineIdx(lineIndex);
    playAllRef.current = continueSequence;
    setIsPlayingAll(continueSequence);
    setIsLoadingAudio(true);

    const line = track.lines[lineIndex];
    const voice = track.speakers[line.speaker].voice;

    try {
      const url = await fetchGermanStudioAudioUrl(line.german, voice);
      // Guard if user switched track or stopped while loading
      if (trackRef.current.id !== track.id || (continueSequence && !playAllRef.current)) {
        setIsLoadingAudio(false);
        return;
      }

      const audio = new Audio(url);
      audio.playbackRate = speechRateRef.current;
      audioRef.current = audio;

      if (continueSequence) {
        prefetchNextLine(track, lineIndex + 1);
      }

      audio.onended = () => {
        setIsAudioPlaying(false);
        if (playAllRef.current && lineIndex + 1 < track.lines.length) {
          playLineAtIndex(track, lineIndex + 1, true);
        } else {
          playAllRef.current = false;
          setIsPlayingAll(false);
        }
      };

      audio.onerror = () => {
        setIsAudioPlaying(false);
        setIsLoadingAudio(false);
        playAllRef.current = false;
        setIsPlayingAll(false);
        setAudioError('অডিও প্লে করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।');
      };

      setIsLoadingAudio(false);
      setIsAudioPlaying(true);
      await audio.play();
    } catch {
      // Fallback to native Android TextToSpeech (in APK) or browser Web Speech API
      // when Studio audio backend is unreachable (e.g. GitHub Pages / offline APK).
      setIsLoadingAudio(false);
      if (trackRef.current.id !== track.id || (continueSequence && !playAllRef.current)) {
        stopPlayback();
        return;
      }

      setIsAudioPlaying(true);
      const spokenOk = await speakGerman(line.german, speechRateRef.current, {
        skipStudioFallback: true,
      });
      setIsAudioPlaying(false);

      if (!spokenOk) {
        playAllRef.current = false;
        setIsPlayingAll(false);
        if (!stoppedByUserRef.current) {
          setAudioError(
            'ফোনে German ভয়েস চালু না থাকায় অডিও বাজেনি। Settings → Text-to-speech থেকে Google Speech (German) চালু করুন।'
          );
        }
        return;
      }

      if (playAllRef.current && lineIndex + 1 < track.lines.length) {
        playLineAtIndex(track, lineIndex + 1, true);
      } else {
        playAllRef.current = false;
        setIsPlayingAll(false);
      }
    }
  };

  const handleTogglePlayAll = () => {
    if (isPlayingAll || isAudioPlaying || isLoadingAudio) {
      stopPlayback();
    } else {
      playLineAtIndex(activeTrack, activeLineIdx, true);
    }
  };

  const handleSelectTrack = (track: AudioLessonTrack) => {
    stopPlayback();
    setSelectedTrackId(track.id);
    setActiveLineIdx(0);
    setAudioError(null);
    setShowShadowChecker(false);
  };

  const toggleSubtitlesQuickButton = () => {
    setSubtitleMode((prev) => (prev === 'off' ? 'both' : 'off'));
  };

  return (
    <section aria-labelledby="audio-studio-heading" className="space-y-8">
      {/* Section Header */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between border-b border-slate-200 pb-6">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-xs font-medium text-slate-500">
            Hörverstehen · Interactive German Audio Lessons
          </p>
          <h2
            id="audio-studio-heading"
            className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 text-balance"
          >
            Listen & Learn with Bangla & English Subtitles
          </h2>
          <p className="text-sm text-slate-600 leading-relaxed">
            বাস্তব জীবনের জার্মান কথোপকথন শুনে শুনে শিখুন—সাথে থাকছে বাংলা ও ইংরেজি সাবটাইটেল, বাংলা উচ্চারণ এবং প্রতিটি অডিওর মূল শব্দভান্ডার।
          </p>
        </div>

        {/* Speed + Quick Subtitle Toggle Button */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={toggleSubtitlesQuickButton}
            className={`min-h-[40px] px-4 py-2 text-xs font-medium rounded-lg border inline-flex items-center gap-2 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              subtitleMode !== 'off'
                ? 'bg-[#1D4ED8] text-white border-[#1D4ED8] hover:bg-[#1E40AF]'
                : 'bg-white text-slate-800 border-slate-200 hover:bg-slate-50'
            }`}
          >
            <Captions className="w-4 h-4" aria-hidden="true" />
            {subtitleMode !== 'off'
              ? 'Subtitles: BN + EN (ON)'
              : 'Show Bangla & English Subtitles'}
          </button>

          <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg border border-slate-200">
            <button
              type="button"
              onClick={() => onSpeechRateChange(0.8)}
              className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                speechRate < 0.88
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              0.8x Slow
            </button>
            <button
              type="button"
              onClick={() => onSpeechRateChange(1.0)}
              className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                speechRate >= 0.88
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              1.0x Normal
            </button>
          </div>
        </div>
      </div>

      {/* Main 2-Zone Audio Player & Episode Selector */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Zone: Episode List & Online Channels */}
        <aside className="order-2 lg:order-1 lg:col-span-4 space-y-6">
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
            <div className="p-4 border-b border-slate-200 bg-slate-50/70 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-900">Audio Episodes</span>
                <span className="text-xs font-mono-tabular text-slate-500">
                  {filteredTracks.length} dialogues
                </span>
              </div>
              <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg">
                {(['ALL', 'A1', 'A2'] as const).map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => {
                      setLevelFilter(lvl);
                      const next =
                        lvl === 'ALL'
                          ? AUDIO_LESSON_TRACKS
                          : AUDIO_LESSON_TRACKS.filter((t) => t.level === lvl);
                      if (next.length > 0 && !next.some((t) => t.id === selectedTrackId)) {
                        handleSelectTrack(next[0]);
                      }
                    }}
                    className={`flex-1 min-h-[32px] px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      levelFilter === lvl
                        ? 'bg-white text-slate-900 shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    {lvl === 'ALL' ? 'All' : lvl}
                  </button>
                ))}
              </div>
            </div>

            <div className="divide-y divide-slate-200">
              {filteredTracks.map((track) => {
                const isSelected = track.id === activeTrack.id;
                return (
                  <button
                    key={track.id}
                    type="button"
                    onClick={() => handleSelectTrack(track)}
                    className={`w-full text-left p-4 transition-colors cursor-pointer flex items-start gap-3 ${
                      isSelected ? 'bg-[#EFF6FF]' : 'bg-white hover:bg-slate-50'
                    }`}
                  >
                    <span
                      className={`font-mono-tabular text-xs font-medium mt-0.5 shrink-0 ${
                        isSelected ? 'text-[#1D4ED8]' : 'text-slate-400'
                      }`}
                    >
                      {track.number}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-xs text-slate-500 mb-0.5">
                        <span className={isSelected ? 'text-[#1D4ED8] font-medium' : ''}>
                          {track.phase}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{track.lines.length} lines</span>
                        <span aria-hidden="true">·</span>
                        <span>{track.vocabulary.length} words</span>
                      </div>
                      <p className="text-sm font-semibold text-slate-900 truncate">
                        {track.titleDe}
                      </p>
                      <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">
                        {track.titleBn}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Curated Online Audio Sources */}
          <div className="bg-white border border-slate-200 rounded-xl p-5 space-y-3">
            <div className="space-y-0.5">
              <h3 className="text-sm font-semibold text-slate-900">
                Online German Audio Libraries
              </h3>
              <p className="text-xs text-slate-500">
                অতিরিক্ত শোনার অনুশীলনের জন্য সেরা ফ্রি অনলাইন অডিও ও পডকাস্ট।
              </p>
            </div>
            <div className="divide-y divide-slate-200">
              {ONLINE_AUDIO_CHANNELS.map((ch) => (
                <a
                  key={ch.id}
                  href={ch.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-3 first:pt-1 last:pb-1 block group"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-900 group-hover:text-[#1D4ED8] transition-colors">
                      {ch.name}
                    </span>
                    <ExternalLink
                      className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#1D4ED8] shrink-0"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="text-[11px] font-mono-tabular text-slate-500 mt-0.5">
                    {ch.level}
                  </p>
                  <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                    {ch.descriptionBn}
                  </p>
                </a>
              ))}
            </div>
          </div>
        </aside>

        {/* Right Zone: Active Audio Player, Synced Subtitles & Vocabulary */}
        <div className="order-1 lg:order-2 lg:col-span-8 space-y-6">
          {/* Quick Mobile Episode Switcher so user doesn't have to scroll down */}
          <div className="lg:hidden flex items-center gap-2 overflow-x-auto pb-1">
            {filteredTracks.map((track) => {
              const active = track.id === activeTrack.id;
              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => handleSelectTrack(track)}
                  className={`min-h-[36px] px-3 py-1.5 rounded-lg border text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    active
                      ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  {track.number}. {track.titleDe}
                </button>
              );
            })}
          </div>
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-6">
            {/* Episode Title + Subtitle Mode Controls */}
            <div className="flex flex-col gap-4 border-b border-slate-200 pb-6">
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                  <span className="font-mono-tabular font-medium text-[#1D4ED8]">
                    Episode {activeTrack.number}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>Level {activeTrack.phase}</span>
                  <span aria-hidden="true">·</span>
                  <span>
                    Speakers: {activeTrack.speakers.A.name} & {activeTrack.speakers.B.name}
                  </span>
                </div>
                <h3 className="text-2xl font-semibold text-slate-900 text-balance">
                  {activeTrack.titleDe}
                </h3>
                <p className="text-sm font-medium text-slate-700">
                  {activeTrack.titleBn} · {activeTrack.titleEn}
                </p>
                <p className="text-xs text-slate-600 leading-relaxed">
                  {activeTrack.scenarioBn}
                </p>
              </div>

              {/* Audio Transport + Subtitle Display Mode */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handleTogglePlayAll}
                    className="min-h-[42px] px-5 py-2 bg-[#1D4ED8] text-white text-xs font-medium rounded-lg hover:bg-[#1E40AF] transition-colors inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {isLoadingAudio ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                        Loading Audio...
                      </>
                    ) : isPlayingAll || isAudioPlaying ? (
                      <>
                        <Square className="w-3.5 h-3.5" aria-hidden="true" />
                        Stop Audio
                      </>
                    ) : (
                      <>
                        <Play className="w-4 h-4" aria-hidden="true" />
                        Play Full Dialogue
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={activeLineIdx === 0}
                    onClick={() =>
                      playLineAtIndex(activeTrack, activeLineIdx - 1, isPlayingAll)
                    }
                    aria-label="Previous line"
                    className="min-h-[42px] px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                  >
                    <SkipBack className="w-4 h-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    disabled={activeLineIdx >= activeTrack.lines.length - 1}
                    onClick={() =>
                      playLineAtIndex(activeTrack, activeLineIdx + 1, isPlayingAll)
                    }
                    aria-label="Next line"
                    className="min-h-[42px] px-3 py-2 bg-white border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-50 disabled:opacity-40 cursor-pointer"
                  >
                    <SkipForward className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                {/* Subtitle Language Switcher */}
                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex items-center p-1 bg-slate-100 rounded-lg border border-slate-200">
                    {(
                      [
                        { id: 'both', label: 'BN + EN' },
                        { id: 'bn', label: 'বাংলা' },
                        { id: 'en', label: 'English' },
                        { id: 'off', label: 'Hide' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSubtitleMode(opt.id)}
                        className={`min-h-[32px] px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          subtitleMode === opt.id
                            ? 'bg-white text-slate-900 shadow-xs'
                            : 'text-slate-600 hover:text-slate-900'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => setShowPhonetics((v) => !v)}
                    className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      showPhonetics
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    {showPhonetics ? 'Phonetics: ON' : 'Phonetics: OFF'}
                  </button>
                </div>
              </div>
            </div>

            {/* Error alert if TTS fails */}
            {audioError && (
              <div className="bg-red-50 border border-red-200 rounded-lg p-3.5 flex items-start gap-2.5 text-xs text-red-800">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                <span>{audioError}</span>
              </div>
            )}

            {/* Active Synced Subtitle Stage */}
            <div className="bg-slate-900 text-white rounded-xl p-6 space-y-4">
              <div className="flex items-center justify-between gap-2 text-xs text-slate-300">
                <span>
                  {activeLine.speakerLabel} · Line{' '}
                  <span className="font-mono-tabular">
                    {activeLineIdx + 1}/{activeTrack.lines.length}
                  </span>
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowShadowChecker((v) => !v)}
                    className="min-h-[32px] px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-100 rounded-md text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Mic className="w-3.5 h-3.5" aria-hidden="true" />
                    {showShadowChecker ? 'Close Mic' : 'Repeat & Check'}
                  </button>
                  <button
                    type="button"
                    onClick={() => playLineAtIndex(activeTrack, activeLineIdx, false)}
                    className="min-h-[32px] px-3 py-1 bg-[#1D4ED8] hover:bg-[#1E40AF] text-white rounded-md text-xs font-medium inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                    Replay Line
                  </button>
                </div>
              </div>

              <div className="space-y-2.5 py-1">
                <p className="text-xl sm:text-2xl font-semibold leading-snug tracking-wide">
                  {activeLine.german}
                </p>

                {showPhonetics && (
                  <p className="text-sm text-sky-300 font-medium">
                    উচ্চারণ: {activeLine.phoneticBn}
                  </p>
                )}

                {subtitleMode !== 'off' ? (
                  <div className="border-t border-slate-700/80 pt-3 space-y-1.5">
                    {(subtitleMode === 'both' || subtitleMode === 'bn') && (
                      <p className="text-base text-slate-100 leading-relaxed">
                        <span className="text-xs font-mono-tabular text-slate-400 mr-2">
                          BN
                        </span>
                        {activeLine.subtitleBn}
                      </p>
                    )}
                    {(subtitleMode === 'both' || subtitleMode === 'en') && (
                      <p className="text-sm text-slate-300 leading-relaxed">
                        <span className="text-xs font-mono-tabular text-slate-400 mr-2">
                          EN
                        </span>
                        {activeLine.subtitleEn}
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="border-t border-slate-700/80 pt-3 flex items-center justify-between gap-3">
                    <p className="text-xs text-slate-400">
                      Subtitles hidden for listening practice.
                    </p>
                    <button
                      type="button"
                      onClick={() => setSubtitleMode('both')}
                      className="text-xs font-medium text-sky-300 hover:underline cursor-pointer"
                    >
                      Show Bangla & English Subtitles
                    </button>
                  </div>
                )}
              </div>
            </div>

            {showShadowChecker && (
              <PronunciationChecker
                itemKey={`audio-line-${activeLine.id}`}
                targetText={activeLine.german}
                itemType="phrase"
                banglaPhonetic={activeLine.phoneticBn}
                speechRate={speechRate}
                savedBestScore={pronunciationScores[`audio-line-${activeLine.id}`]}
                compact
                onScoreRecorded={onScoreRecorded}
              />
            )}

            {/* Full Dialogue Transcript */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-semibold text-slate-900">
                  Full Dialogue Transcript (Click any line to listen)
                </h4>
                <span className="text-xs text-slate-500">
                  Synced with subtitles
                </span>
              </div>

              <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden">
                {activeTrack.lines.map((line, idx) => {
                  const isCurrent = idx === activeLineIdx;
                  return (
                    <button
                      key={line.id}
                      type="button"
                      onClick={() => playLineAtIndex(activeTrack, idx, false)}
                      className={`w-full text-left p-4 transition-colors cursor-pointer flex items-start justify-between gap-4 ${
                        isCurrent ? 'bg-[#EFF6FF]' : 'bg-white hover:bg-slate-50'
                      }`}
                    >
                      <div className="space-y-1 min-w-0 flex-1">
                        <div className="flex items-center gap-2 text-xs text-slate-500">
                          <span className="font-mono-tabular font-medium text-slate-400">
                            0{idx + 1}
                          </span>
                          <span aria-hidden="true">·</span>
                          <span
                            className={`font-semibold ${
                              isCurrent ? 'text-[#1D4ED8]' : 'text-slate-700'
                            }`}
                          >
                            {line.speakerLabel}
                          </span>
                        </div>
                        <p className="text-sm sm:text-base font-semibold text-slate-900">
                          {line.german}
                        </p>
                        {showPhonetics && (
                          <p className="text-xs text-[#1D4ED8]">{line.phoneticBn}</p>
                        )}
                        {(subtitleMode === 'both' || subtitleMode === 'bn') && (
                          <p className="text-xs text-slate-700">{line.subtitleBn}</p>
                        )}
                        {(subtitleMode === 'both' || subtitleMode === 'en') && (
                          <p className="text-xs text-slate-500">{line.subtitleEn}</p>
                        )}
                      </div>
                      <span
                        className={`min-h-[34px] px-2.5 py-1 rounded-md border text-xs font-medium inline-flex items-center gap-1 shrink-0 ${
                          isCurrent && (isAudioPlaying || isLoadingAudio)
                            ? 'bg-[#1D4ED8] text-white border-[#1D4ED8]'
                            : 'bg-white text-slate-700 border-slate-200'
                        }`}
                      >
                        <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                        {isCurrent && isAudioPlaying ? 'Playing' : 'Play'}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Vocabulary From This Audio Episode */}
          <div className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-4">
              <div>
                <h3 className="text-lg font-semibold text-slate-900">
                  Key Vocabulary from This Audio ({activeTrack.vocabulary.length})
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  অডিওটি শোনার আগে বা পরে এই শব্দগুলো আর্টিকেল ও উচ্চারণসহ শিখে নিন।
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {activeTrack.vocabulary.map((vocab) => {
                const spokenText =
                  vocab.article !== 'none'
                    ? `${vocab.article} ${vocab.word.split('(')[0].trim()}`
                    : vocab.word.split('(')[0].trim();
                const isKnown = knownVocab.includes(vocab.id);
                return (
                  <div
                    key={vocab.id}
                    className="border border-slate-200 rounded-lg p-4 flex flex-col justify-between gap-3 bg-slate-50/40"
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-block px-2 py-0.5 text-[11px] font-medium rounded border ${getArticleTone(
                            vocab.article
                          )}`}
                        >
                          {vocab.article !== 'none' ? vocab.article : 'Verb / Phrase'}
                        </span>
                        {vocab.plural && (
                          <span className="text-[11px] font-mono-tabular text-slate-500">
                            Pl: {vocab.plural}
                          </span>
                        )}
                      </div>
                      <p className="text-base font-semibold text-slate-900">
                        {vocab.article !== 'none' ? `${vocab.article} ` : ''}
                        {vocab.word}
                      </p>
                      <p className="text-xs text-[#1D4ED8] font-medium">
                        উচ্চারণ: {vocab.phoneticBn}
                      </p>
                      <p className="text-xs text-slate-700">
                        {vocab.meaningBn} · {vocab.meaningEn}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 border-t border-slate-200 pt-2.5">
                      <button
                        type="button"
                        onClick={() => speakGerman(spokenText, speechRate)}
                        className="min-h-[34px] px-3 py-1 bg-white border border-slate-200 rounded-md text-xs font-medium text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                        Listen
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleKnownVocab(vocab.id)}
                        className={`min-h-[34px] px-3 py-1 rounded-md text-xs font-medium inline-flex items-center gap-1 border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          isKnown
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        {isKnown ? 'Known' : 'Save Word'}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
