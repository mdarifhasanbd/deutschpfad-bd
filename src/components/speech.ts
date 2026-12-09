import { apiUrl } from '../lib/api';

interface AndroidNativeTTSBridge {
  isReady?: () => boolean;
  speak: (text: string, rate: number, utteranceId: string) => boolean;
  stop?: () => void;
}

declare global {
  interface Window {
    AndroidNativeTTS?: AndroidNativeTTSBridge;
    __onAndroidTTSEnd?: (utteranceId: string, ok: boolean) => void;
  }
}

let activeFallbackAudio: HTMLAudioElement | null = null;
let androidUtteranceSeq = 0;
const pendingAndroidResolvers = new Map<string, (ok: boolean) => void>();

if (typeof window !== 'undefined') {
  window.__onAndroidTTSEnd = (utteranceId: string, ok: boolean) => {
    const resolve = pendingAndroidResolvers.get(utteranceId);
    if (resolve) {
      pendingAndroidResolvers.delete(utteranceId);
      resolve(ok);
    }
  };
}

export function stopGermanSpeech(): void {
  if (typeof window === 'undefined') return;

  try {
    window.AndroidNativeTTS?.stop?.();
  } catch {
    // ignore
  }

  for (const [, resolve] of pendingAndroidResolvers) {
    resolve(false);
  }
  pendingAndroidResolvers.clear();

  if ('speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
  }

  if (activeFallbackAudio) {
    try {
      activeFallbackAudio.pause();
      activeFallbackAudio.currentTime = 0;
    } catch {
      // ignore
    }
    activeFallbackAudio = null;
  }
}

function speakWithAndroidNativeTTS(text: string, rate: number): Promise<boolean> {
  return new Promise((resolve) => {
    const bridge = typeof window !== 'undefined' ? window.AndroidNativeTTS : undefined;
    if (!bridge || typeof bridge.speak !== 'function') {
      resolve(false);
      return;
    }

    const utteranceId = `utt_${Date.now()}_${++androidUtteranceSeq}`;
    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      pendingAndroidResolvers.delete(utteranceId);
      window.clearTimeout(safetyTimer);
      resolve(ok);
    };

    const estimatedMs = Math.max(4000, Math.min(20000, text.length * 140));
    const safetyTimer = window.setTimeout(() => finish(true), estimatedMs);
    pendingAndroidResolvers.set(utteranceId, finish);

    try {
      const queued = bridge.speak(text, rate, utteranceId);
      if (!queued) {
        finish(false);
      }
    } catch {
      finish(false);
    }
  });
}

function speakWithWebSpeech(text: string, rate: number): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      resolve(false);
      return;
    }

    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(startGuardTimer);
      resolve(ok);
    };

    // Guard for Android WebView builds where speechSynthesis exists as a stub and never fires events
    let started = false;
    const startGuardTimer = window.setTimeout(() => {
      if (!started) {
        finish(false);
      }
    }, 900);

    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'de-DE';
      utterance.rate = rate;

      const voices = window.speechSynthesis.getVoices();
      const germanVoice =
        voices.find((v) => v.lang.toLowerCase() === 'de-de') ||
        voices.find((v) => v.lang.toLowerCase().startsWith('de'));

      if (germanVoice) {
        utterance.voice = germanVoice;
      }

      utterance.onstart = () => {
        started = true;
        window.clearTimeout(startGuardTimer);
      };
      utterance.onend = () => finish(true);
      utterance.onerror = () => finish(false);

      window.speechSynthesis.speak(utterance);
    } catch {
      finish(false);
    }
  });
}

async function speakWithStudioAudioFallback(text: string, rate: number): Promise<boolean> {
  try {
    const url = await fetchGermanStudioAudioUrl(text, 'Kore');
    if (activeFallbackAudio) {
      activeFallbackAudio.pause();
      activeFallbackAudio = null;
    }
    return await new Promise<boolean>((resolve) => {
      const audio = new Audio(url);
      audio.playbackRate = rate;
      activeFallbackAudio = audio;
      audio.onended = () => {
        if (activeFallbackAudio === audio) activeFallbackAudio = null;
        resolve(true);
      };
      audio.onerror = () => {
        if (activeFallbackAudio === audio) activeFallbackAudio = null;
        resolve(false);
      };
      audio.play().catch(() => {
        if (activeFallbackAudio === audio) activeFallbackAudio = null;
        resolve(false);
      });
    });
  } catch {
    return false;
  }
}

export async function speakGerman(
  text: string,
  rate: number = 0.95,
  options?: { skipStudioFallback?: boolean }
): Promise<boolean> {
  const cleanText = text.trim();
  if (!cleanText) return false;

  stopGermanSpeech();

  // 1. Native Android TextToSpeech inside Capacitor APK
  const androidOk = await speakWithAndroidNativeTTS(cleanText, rate);
  if (androidOk) return true;

  // 2. Browser Web Speech API (Chrome / Edge / Safari)
  const webOk = await speakWithWebSpeech(cleanText, rate);
  if (webOk) return true;

  if (options?.skipStudioFallback) {
    return false;
  }

  // 3. Studio TTS Backend fallback (/api/tts/speak)
  return await speakWithStudioAudioFallback(cleanText, rate);
}

export function isSpeechSupported(): boolean {
  if (typeof window === 'undefined') return false;
  return Boolean(window.AndroidNativeTTS) || 'speechSynthesis' in window;
}

const clientAudioUrlCache = new Map<string, string>();

export async function fetchGermanStudioAudioUrl(
  text: string,
  voiceName: 'Kore' | 'Puck' | 'Zephyr' | 'Charon' = 'Kore'
): Promise<string> {
  const key = `${voiceName}::${text}`;
  const cachedUrl = clientAudioUrlCache.get(key);
  if (cachedUrl) {
    return cachedUrl;
  }

  const response = await fetch(apiUrl('/api/tts/speak'), {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      text,
      voiceName,
      style: 'Clear, natural native German (Hochdeutsch) speaker at a learner-friendly pace',
    }),
  });

  const contentType = response.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error('Studio audio server is unavailable.');
  }

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data?.error || 'Could not load German audio.');
  }

  const binary = atob(data.audioBase64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const blob = new Blob([bytes], { type: data.mimeType || 'audio/wav' });
  const objectUrl = URL.createObjectURL(blob);
  clientAudioUrlCache.set(key, objectUrl);
  return objectUrl;
}
