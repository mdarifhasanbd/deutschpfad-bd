export interface RecordedAudio {
  base64: string;
  mimeType: string;
  playbackUrl: string;
  durationSec: number;
  rmsLevel?: number;
  peakAmplitude?: number;
}

export interface LiveAudioMetrics {
  rmsLevel: number;
  peakAmplitude: number;
}

const DIRECT_GEMINI_AUDIO_MIME_PREFIXES = [
  'audio/webm',
  'audio/ogg',
  'audio/mp4',
  'audio/mpeg',
  'audio/aac',
  'audio/wav',
];

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  const chunkSize = 0x8000;
  let binary = '';
  for (let i = 0; i < bytes.length; i += chunkSize) {
    const slice = bytes.subarray(i, i + chunkSize);
    binary += String.fromCharCode(...slice);
  }
  return btoa(binary);
}

function encodeWav16kMono(samples: Float32Array, sourceSampleRate: number): ArrayBuffer {
  const targetRate = 16000;
  let resampled = samples;

  if (sourceSampleRate !== targetRate && sourceSampleRate > targetRate) {
    const ratio = sourceSampleRate / targetRate;
    const newLength = Math.max(1, Math.floor(samples.length / ratio));
    resampled = new Float32Array(newLength);
    for (let i = 0; i < newLength; i++) {
      const start = Math.floor(i * ratio);
      const end = Math.min(samples.length, Math.floor((i + 1) * ratio));
      let sum = 0;
      for (let j = start; j < end; j++) {
        sum += samples[j];
      }
      resampled[i] = end > start ? sum / (end - start) : samples[start] || 0;
    }
  } else if (sourceSampleRate < targetRate) {
    const ratio = sourceSampleRate / targetRate;
    const newLength = Math.max(1, Math.floor(samples.length / ratio));
    resampled = new Float32Array(newLength);
    for (let i = 0; i < newLength; i++) {
      const pos = i * ratio;
      const idx = Math.floor(pos);
      const frac = pos - idx;
      const s0 = samples[idx] ?? 0;
      const s1 = samples[idx + 1] ?? s0;
      resampled[i] = s0 + (s1 - s0) * frac;
    }
  }

  const dataLength = resampled.length * 2;
  const buffer = new ArrayBuffer(44 + dataLength);
  const view = new DataView(buffer);

  const writeStr = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataLength, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, targetRate, true);
  view.setUint32(28, targetRate * 2, true); // byte rate
  view.setUint16(32, 2, true); // block align
  view.setUint16(34, 16, true); // bits per sample
  writeStr(36, 'data');
  view.setUint32(40, dataLength, true);

  let offset = 44;
  for (let i = 0; i < resampled.length; i++) {
    const clamped = Math.max(-1, Math.min(1, resampled[i]));
    view.setInt16(offset, clamped < 0 ? clamped * 0x8000 : clamped * 0x7fff, true);
    offset += 2;
  }

  return buffer;
}

export async function convertBlobToWavOrFallback(
  blob: Blob,
  durationSec: number,
  liveMetrics?: LiveAudioMetrics
): Promise<RecordedAudio> {
  const playbackUrl = URL.createObjectURL(blob);
  const cleanMime = (blob.type || '').split(';')[0].trim().toLowerCase();
  const isDirectSupported = DIRECT_GEMINI_AUDIO_MIME_PREFIXES.some((prefix) =>
    cleanMime.startsWith(prefix)
  );

  // Fast path: send compact compressed recording (e.g. audio/webm opus or audio/mp4) directly
  if (isDirectSupported && blob.size <= 1_500_000) {
    const rawBuffer = await blob.arrayBuffer();
    return {
      base64: arrayBufferToBase64(rawBuffer),
      mimeType: cleanMime,
      playbackUrl,
      durationSec,
      rmsLevel: liveMetrics?.rmsLevel,
      peakAmplitude: liveMetrics?.peakAmplitude,
    };
  }

  try {
    const rawBuffer = await blob.arrayBuffer();
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;

    if (AudioCtx) {
      const ctx = new AudioCtx();
      try {
        const decoded = await ctx.decodeAudioData(rawBuffer.slice(0));
        const channelCount = decoded.numberOfChannels;
        const length = decoded.length;
        const mono = new Float32Array(length);

        for (let ch = 0; ch < channelCount; ch++) {
          const data = decoded.getChannelData(ch);
          for (let i = 0; i < length; i++) {
            mono[i] += data[i] / channelCount;
          }
        }

        let sumSq = 0;
        let peakAmplitude = 0;
        for (let i = 0; i < length; i++) {
          const sample = mono[i];
          const abs = Math.abs(sample);
          if (abs > peakAmplitude) peakAmplitude = abs;
          sumSq += sample * sample;
        }
        const rmsLevel = length > 0 ? Math.sqrt(sumSq / length) : 0;

        const wavBuffer = encodeWav16kMono(mono, decoded.sampleRate);
        return {
          base64: arrayBufferToBase64(wavBuffer),
          mimeType: 'audio/wav',
          playbackUrl,
          durationSec,
          rmsLevel,
          peakAmplitude,
        };
      } finally {
        await ctx.close().catch(() => {});
      }
    }
  } catch {
    // Fall back to original recorded MIME type if browser decode fails
  }

  const rawBuffer = await blob.arrayBuffer();
  return {
    base64: arrayBufferToBase64(rawBuffer),
    mimeType: cleanMime || 'audio/webm',
    playbackUrl,
    durationSec,
    rmsLevel: liveMetrics?.rmsLevel,
    peakAmplitude: liveMetrics?.peakAmplitude,
  };
}
