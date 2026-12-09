import { apiUrl } from '../lib/api';

export function speakGerman(text: string, rate: number = 0.95): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      resolve(false);
      return;
    }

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

      utterance.onend = () => resolve(true);
      utterance.onerror = () => resolve(false);

      window.speechSynthesis.speak(utterance);
    } catch {
      resolve(false);
    }
  });
}

export function isSpeechSupported(): boolean {
  return typeof window !== 'undefined' && 'speechSynthesis' in window;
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
