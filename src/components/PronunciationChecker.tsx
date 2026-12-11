import { useEffect, useRef, useState } from 'react';
import { Mic, Square, Play, RotateCcw, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { convertBlobToWavOrFallback } from './audioRecorder';
import { speakGerman } from './speech';
import { apiUrl } from '../lib/api';

export interface PronunciationEvaluation {
  heardTranscript: string;
  clarityStatus: 'clear' | 'unclear' | 'silent';
  accuracyScore: number;
  verdict: 'excellent' | 'good' | 'needs_practice' | 'retry';
  matchedSounds: string[];
  missedSounds: string[];
  feedbackBn: string;
  coachingTipBn: string;
}

interface PronunciationCheckerProps {
  itemKey: string;
  targetText: string;
  itemType: 'alphabet' | 'word' | 'phrase';
  banglaPhonetic?: string;
  ipa?: string;
  speechRate?: number;
  savedBestScore?: number;
  compact?: boolean;
  onScoreRecorded?: (itemKey: string, score: number) => void;
}

const MAX_RECORD_MS = 8000;

function getVerdictMeta(verdict: PronunciationEvaluation['verdict'], score: number) {
  if (verdict === 'excellent' || score >= 85) {
    return {
      label: 'Excellent · চমৎকার উচ্চারণ',
      textClass: 'text-emerald-800',
      barClass: 'bg-emerald-600',
      boxClass: 'bg-emerald-50/70 border-emerald-200',
    };
  }
  if (verdict === 'good' || score >= 65) {
    return {
      label: 'Good · ভালো হয়েছে',
      textClass: 'text-[#1D4ED8]',
      barClass: 'bg-[#1D4ED8]',
      boxClass: 'bg-[#EFF6FF] border-[#BFDBFE]',
    };
  }
  if (verdict === 'needs_practice' || score > 0) {
    return {
      label: 'Needs Practice · আরেকটু অনুশীলন করুন',
      textClass: 'text-amber-900',
      barClass: 'bg-amber-500',
      boxClass: 'bg-amber-50/70 border-amber-200',
    };
  }
  return {
    label: 'Try Again · স্পষ্ট করে আবার বলুন',
    textClass: 'text-red-800',
    barClass: 'bg-red-600',
    boxClass: 'bg-red-50/70 border-red-200',
  };
}

export default function PronunciationChecker({
  itemKey,
  targetText,
  itemType,
  banglaPhonetic,
  ipa,
  speechRate = 0.92,
  savedBestScore,
  compact = false,
  onScoreRecorded,
}: PronunciationCheckerProps) {
  const [status, setStatus] = useState<'idle' | 'recording' | 'evaluating' | 'done' | 'self_check' | 'error'>('idle');
  const [micLevel, setMicLevel] = useState(0);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [playbackUrl, setPlaybackUrl] = useState<string | null>(null);
  const [result, setResult] = useState<PronunciationEvaluation | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [selfCheckInfo, setSelfCheckInfo] = useState<{ clearVoice: boolean; durationSec: number } | null>(null);
  const [isHearingRef, setIsHearingRef] = useState(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const rafRef = useRef<number | null>(null);
  const timerRef = useRef<number | null>(null);
  const autoStopRef = useRef<number | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const startTimeRef = useRef<number>(0);

  const cleanupRecordingHandles = () => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (autoStopRef.current !== null) {
      window.clearTimeout(autoStopRef.current);
      autoStopRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setMicLevel(0);
  };

  // Reset UI when target item changes
  useEffect(() => {
    cleanupRecordingHandles();
    if (playbackUrl) {
      URL.revokeObjectURL(playbackUrl);
    }
    setStatus('idle');
    setResult(null);
    setErrorMsg(null);
    setSelfCheckInfo(null);
    setPlaybackUrl(null);
    setElapsedSec(0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemKey, targetText]);

  useEffect(() => {
    return () => {
      cleanupRecordingHandles();
    };
  }, []);

  const stopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
  };

  const startRecording = async () => {
    setErrorMsg(null);
    setResult(null);
    setSelfCheckInfo(null);

    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setStatus('error');
      setErrorMsg(
        'আপনার ব্রাউজার মাইক্রোফোন রেকর্ডিং সাপোর্ট করছে না। অনুগ্রহ করে আধুনিক Chrome বা Edge ব্রাউজার ব্যবহার করুন।'
      );
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
        },
      });
      streamRef.current = stream;

      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        audioCtxRef.current = ctx;
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 256;
        source.connect(analyser);
        const data = new Uint8Array(analyser.frequencyBinCount);

        const updateMeter = () => {
          analyser.getByteTimeDomainData(data);
          let sum = 0;
          for (let i = 0; i < data.length; i++) {
            const normalized = (data[i] - 128) / 128;
            sum += normalized * normalized;
          }
          const rms = Math.sqrt(sum / data.length);
          setMicLevel(Math.min(1, rms * 3.5));
          rafRef.current = requestAnimationFrame(updateMeter);
        };
        rafRef.current = requestAnimationFrame(updateMeter);
      }

      const preferredTypes = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg'];
      const supportedType = preferredTypes.find(
        (t) => typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(t)
      );

      const recorder = supportedType
        ? new MediaRecorder(stream, { mimeType: supportedType })
        : new MediaRecorder(stream);

      mediaRecorderRef.current = recorder;
      chunksRef.current = [];
      startTimeRef.current = Date.now();
      setElapsedSec(0);
      setStatus('recording');

      timerRef.current = window.setInterval(() => {
        setElapsedSec(Math.round((Date.now() - startTimeRef.current) / 100) / 10);
      }, 100);

      autoStopRef.current = window.setTimeout(() => {
        stopRecording();
      }, MAX_RECORD_MS);

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) {
          chunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = async () => {
        const durationSec = Math.max(0.2, (Date.now() - startTimeRef.current) / 1000);
        cleanupRecordingHandles();

        const recordedBlob = new Blob(chunksRef.current, {
          type: recorder.mimeType || 'audio/webm',
        });

        if (recordedBlob.size < 400) {
          setStatus('error');
          setErrorMsg('কোনো শব্দ রেকর্ড হয়নি। মাইক্রোফোনের কাছে গিয়ে স্পষ্টভাবে উচ্চারণ করুন।');
          return;
        }

        setStatus('evaluating');

        try {
          const prepared = await convertBlobToWavOrFallback(recordedBlob, durationSec);
          if (playbackUrl) {
            URL.revokeObjectURL(playbackUrl);
          }
          setPlaybackUrl(prepared.playbackUrl);

          const response = await fetch(apiUrl('/api/pronunciation/evaluate'), {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              audioBase64: prepared.base64,
              mimeType: prepared.mimeType,
              targetText,
              itemType,
              banglaPhonetic,
              ipa,
            }),
          });

          const contentType = response.headers.get('content-type') || '';
          if (!contentType.includes('application/json')) {
            const clearVoice =
              (prepared.peakAmplitude ?? 0.05) >= 0.015 && (prepared.rmsLevel ?? 0.01) >= 0.002;
            setSelfCheckInfo({
              clearVoice,
              durationSec: prepared.durationSec,
            });
            setStatus('self_check');
            return;
          }

          const data = await response.json();
          if (!response.ok) {
            throw new Error(data?.error || 'Evaluation failed.');
          }

          setResult(data as PronunciationEvaluation);
          setStatus('done');
          if (onScoreRecorded) {
            onScoreRecorded(itemKey, Number(data.accuracyScore) || 0);
          }
        } catch (err: unknown) {
          // Network/offline error reaching backend -> still let user play back and compare their voice
          if (err instanceof TypeError || (err instanceof Error && /fetch|network/i.test(err.message))) {
            setSelfCheckInfo({
              clearVoice: true,
              durationSec,
            });
            setStatus('self_check');
            return;
          }
          setStatus('error');
          setErrorMsg(
            err instanceof Error
              ? err.message
              : 'উচ্চারণ যাচাই করতে সমস্যা হয়েছে। আবার চেষ্টা করুন।'
          );
        }
      };

      recorder.start();
    } catch {
      cleanupRecordingHandles();
      setStatus('error');
      setErrorMsg(
        'মাইক্রোফোন অনুমতি পাওয়া যায়নি। ব্রাউজারের অ্যাড্রেস বার থেকে Microphone Allow করে আবার চেষ্টা করুন।'
      );
    }
  };

  const playUserAudio = () => {
    if (!playbackUrl) return;
    const audio = new Audio(playbackUrl);
    audio.play().catch(() => {});
  };

  const handleHearReference = async () => {
    if (isHearingRef) return;
    setErrorMsg(null);
    setIsHearingRef(true);
    const ok = await speakGerman(targetText, speechRate);
    setIsHearingRef(false);
    if (!ok) {
      setStatus('error');
      setErrorMsg(
        'ফোনে German ভয়েস পাওয়া যায়নি। ফোনের Settings → Text-to-speech থেকে Google Speech (German) চালু করুন।'
      );
    }
  };

  const verdictMeta = result ? getVerdictMeta(result.verdict, result.accuracyScore) : null;

  return (
    <div
      className={`border border-slate-200 rounded-xl bg-slate-50/70 ${
        compact ? 'p-4 space-y-3' : 'p-5 space-y-4'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <p className="text-xs font-semibold text-slate-900">
            Speak & Check Pronunciation Accuracy
          </p>
          <p className="text-xs text-slate-500">
            Target: <span className="font-medium text-slate-800">{targetText}</span>
            {savedBestScore !== undefined && (
              <>
                <span aria-hidden="true"> · </span>
                <span className="font-mono-tabular text-slate-700">
                  Best: {savedBestScore}%
                </span>
              </>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleHearReference}
            disabled={isHearingRef}
            className={`min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60 ${
              isHearingRef
                ? 'bg-[#EFF6FF] text-[#1D4ED8] border-[#BFDBFE]'
                : 'text-slate-700 bg-white border-slate-200 hover:bg-slate-50'
            }`}
          >
            {isHearingRef ? 'Speaking...' : 'Hear Reference'}
          </button>

          {status === 'recording' ? (
            <button
              type="button"
              onClick={stopRecording}
              className="min-h-[36px] px-3.5 py-1.5 text-xs font-medium text-white bg-red-600 rounded-lg hover:bg-red-700 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Square className="w-3.5 h-3.5" aria-hidden="true" />
              Stop & Check ({elapsedSec.toFixed(1)}s)
            </button>
          ) : (
            <button
              type="button"
              onClick={startRecording}
              disabled={status === 'evaluating'}
              className="min-h-[36px] px-3.5 py-1.5 text-xs font-medium text-white bg-[#1D4ED8] rounded-lg hover:bg-[#1E40AF] disabled:opacity-60 transition-colors inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
            >
              {status === 'evaluating' ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                  Checking...
                </>
              ) : (
                <>
                  <Mic className="w-3.5 h-3.5" aria-hidden="true" />
                  {result ? 'Try Again' : 'Record & Check'}
                </>
              )}
            </button>
          )}
        </div>
      </div>

      {/* Real-time Microphone Input Level Meter while Recording */}
      {status === 'recording' && (
        <div className="bg-white border border-slate-200 rounded-lg p-3 space-y-2">
          <div className="flex items-center justify-between text-xs text-slate-600">
            <span>Listening to your German pronunciation...</span>
            <span className="font-mono-tabular text-slate-500">Max 8.0s</span>
          </div>
          <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
            <div
              className="h-full bg-[#1D4ED8] transition-all duration-75"
              style={{ width: `${Math.max(4, Math.round(micLevel * 100))}%` }}
            />
          </div>
        </div>
      )}

      {/* Self-Check Playback Mode when static hosting / offline APK has no AI backend */}
      {status === 'self_check' && selfCheckInfo && (
        <div className="border border-[#BFDBFE] rounded-lg p-4 space-y-3 bg-[#EFF6FF]/60">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-slate-900">
                {selfCheckInfo.clearVoice
                  ? `Voice Recorded (${selfCheckInfo.durationSec.toFixed(1)}s) · Self-Check Ready`
                  : 'মাইক্রোফোনে শব্দ খুব হালকা ছিল — আবার স্পষ্টভাবে বলুন'}
              </p>
              {banglaPhonetic && (
                <p className="text-xs text-[#1D4ED8] font-medium mt-0.5">
                  সঠিক উচ্চারণ: {banglaPhonetic}
                </p>
              )}
            </div>

            {playbackUrl && (
              <button
                type="button"
                onClick={playUserAudio}
                className="min-h-[34px] px-3 py-1.5 text-xs font-medium text-white bg-[#1D4ED8] rounded-md hover:bg-[#1E40AF] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="w-3.5 h-3.5" aria-hidden="true" />
                Play My Voice
              </button>
            )}
          </div>

          <p className="text-xs text-slate-700 leading-relaxed">
            আপনার নিজের কণ্ঠ শুনতে <strong>Play My Voice</strong> চাপুন এবং <strong>Hear Reference</strong>-এর সাথে মিলিয়ে নিন। (AI অটো-স্কোর % পেতে হলে Published ব্যাকএন্ড URL যুক্ত থাকতে হয়।)
          </p>
        </div>
      )}

      {/* Error State */}
      {status === 'error' && errorMsg && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-start gap-2.5 text-xs text-red-800">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
          <div className="space-y-1">
            <p className="font-medium">{errorMsg}</p>
            <button
              type="button"
              onClick={startRecording}
              className="inline-flex items-center gap-1 font-semibold underline cursor-pointer"
            >
              <RotateCcw className="w-3 h-3" aria-hidden="true" />
              Retry Recording
            </button>
          </div>
        </div>
      )}

      {/* Accuracy Result Breakdown */}
      {status === 'done' && result && verdictMeta && (
        <div className={`border rounded-lg p-4 space-y-3 bg-white ${verdictMeta.boxClass}`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <span className={`text-2xl font-semibold font-mono-tabular ${verdictMeta.textClass}`}>
                {result.accuracyScore}%
              </span>
              <span className={`text-xs font-semibold inline-flex items-center gap-1 ${verdictMeta.textClass}`}>
                <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                {verdictMeta.label}
              </span>
            </div>

            {playbackUrl && (
              <button
                type="button"
                onClick={playUserAudio}
                className="min-h-[32px] px-2.5 py-1 text-xs font-medium text-slate-700 bg-white border border-slate-200 rounded-md hover:bg-slate-50 inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Play className="w-3 h-3" aria-hidden="true" />
                Play My Voice
              </button>
            )}
          </div>

          <div className="h-2 w-full bg-slate-200/80 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-300 ${verdictMeta.barClass}`}
              style={{ width: `${result.accuracyScore}%` }}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs pt-1">
            <div className="bg-white/90 border border-slate-200 rounded-md p-2.5">
              <p className="text-slate-500">Heard from Mic (যা শোনা গেছে)</p>
              <p className="font-semibold text-slate-900 mt-0.5">
                {result.heardTranscript || '(unclear)'}
              </p>
            </div>
            <div className="bg-white/90 border border-slate-200 rounded-md p-2.5">
              <p className="text-slate-500">Sounds Analysis</p>
              <p className="text-slate-800 mt-0.5">
                {result.matchedSounds.length > 0 && (
                  <span className="text-emerald-800 font-medium">
                    Accurate: {result.matchedSounds.join(', ')}
                  </span>
                )}
                {result.matchedSounds.length > 0 && result.missedSounds.length > 0 && (
                  <span aria-hidden="true"> · </span>
                )}
                {result.missedSounds.length > 0 && (
                  <span className="text-amber-900 font-medium">
                    Improve: {result.missedSounds.join(', ')}
                  </span>
                )}
                {result.matchedSounds.length === 0 && result.missedSounds.length === 0 && (
                  <span>{result.clarityStatus}</span>
                )}
              </p>
            </div>
          </div>

          <div className="space-y-1 text-xs leading-relaxed text-slate-800 bg-white/90 border border-slate-200 rounded-md p-3">
            <p>{result.feedbackBn}</p>
            {result.coachingTipBn && (
              <p className="text-[#1D4ED8] font-medium pt-0.5">
                Tip: {result.coachingTipBn}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
