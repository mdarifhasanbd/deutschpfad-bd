import 'dotenv/config';
import express from 'express';
import fs from 'node:fs';
import { createServer as createHttpServer } from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import JSZip from 'jszip';
import { GoogleGenAI, ThinkingLevel, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// Dedicated v1beta client for Gemini 3.8 TTS (speechMetadata & speechConfig require v1beta)
const ttsAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

// In-memory WAV cache to make repeated audio lessons instant
const ttsCache = new Map<string, string>();
const MAX_TTS_CACHE = 250;

interface EvaluateRequestBody {
  audioBase64?: string;
  mimeType?: string;
  targetText?: string;
  itemType?: 'alphabet' | 'word' | 'phrase';
  banglaPhonetic?: string;
  ipa?: string;
}

interface TtsRequestBody {
  text?: string;
  voiceName?: string;
  style?: string;
}

const BLIND_TRANSCRIBE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    spoken: {
      type: Type.STRING,
      description: 'Exact German words heard, or empty string if silent or noise.',
    },
    clarity: {
      type: Type.STRING,
      enum: ['clear', 'unclear', 'silent'],
    },
  },
  required: ['spoken', 'clarity'],
};

function normalizeGermanText(text: string): string {
  return text
    .toLowerCase()
    .replace(/ß/g, 'ss')
    .replace(/[.,!?;:"'()„“‚‘\-–—]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function stripUmlauts(text: string): string {
  return text
    .replace(/ä/g, 'a')
    .replace(/ö/g, 'o')
    .replace(/ü/g, 'u');
}

function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Array<number>(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

function buildBanglaCoachingTip(targetRaw: string, score: number): string {
  if (score >= 92) return 'উচ্চারণ চমৎকার হয়েছে—এভাবেই চালিয়ে যান!';
  const lower = targetRaw.toLowerCase();
  if (/[äöü]/.test(lower)) {
    return 'উমলাউট (ä, ö, ü) বলার সময় ঠোঁট গোল করে নরমভাবে স্বরধ্বনি টানুন।';
  }
  if (/ch/.test(lower)) {
    return '"ch" (ইখ/আখ) হালকা বাতাস ছেড়ে গলা বা তালু থেকে উচ্চারণ করুন।';
  }
  if (/z/.test(lower)) {
    return 'জার্মান "Z"-এর উচ্চারণ ইংরেজি Z নয়, বরং "ৎস" (ts)-এর মতো তীক্ষ্ণ হবে।';
  }
  if (/\bv/.test(lower) || /v/.test(lower)) {
    return 'জার্মান "V" সাধারণত "ফ" (f) এবং "W" সবসময় "ভ" (v)-এর মতো উচ্চারিত হয়।';
  }
  if (/sch|st|sp/.test(lower)) {
    return '"sch" এবং শব্দের শুরুতে "st/sp" উচ্চারণের সময় "শ" ধ্বনি স্পষ্ট করুন।';
  }
  return 'রেফারেন্স অডিওটি আরেকবার শুনে ধীরে ধীরে প্রতিটি সিলেবল স্পষ্ট করে বলুন।';
}

function gradeGermanSpeech(
  heardRaw: string,
  clarity: 'clear' | 'unclear' | 'silent',
  targetText: string,
  itemType: 'alphabet' | 'word' | 'phrase'
) {
  const cleanedHeard = heardRaw.trim();
  const isSilent =
    clarity === 'silent' ||
    !cleanedHeard ||
    /^(?:\[?\s*silent\s*\]?|\[?\s*noise\s*\]?|none|inaudible)$/i.test(cleanedHeard);

  if (isSilent) {
    return {
      heardTranscript: '(শোনা যায়নি)',
      clarityStatus: 'silent' as const,
      accuracyScore: 0,
      verdict: 'retry' as const,
      matchedSounds: [],
      missedSounds: [targetText],
      feedbackBn: 'অডিওতে কোনো স্পষ্ট জার্মান কথা শোনা যায়নি। মাইক্রোফোনের কাছে এসে বলুন।',
      coachingTipBn: 'আগে শুনুন বাটনে ক্লিক করে শুনে তারপর স্পষ্টভাবে বলুন।',
    };
  }

  // Extract valid target variants (handles alphabet format like "W (Veh)")
  const candidates: string[] = [];
  if (itemType === 'alphabet') {
    const match = targetText.match(/^([^\s(]+)\s*\(([^)]+)\)/);
    if (match) {
      candidates.push(match[1], match[2]);
    } else {
      candidates.push(targetText);
    }
  } else {
    candidates.push(targetText);
  }

  const normHeard = normalizeGermanText(cleanedHeard);
  let bestScore = 0;
  let bestTargetNorm = normalizeGermanText(candidates[0] || targetText);

  for (const cand of candidates) {
    const normTarget = normalizeGermanText(cand);
    if (!normTarget) continue;

    if (normHeard === normTarget) {
      bestScore = 100;
      bestTargetNorm = normTarget;
      break;
    }

    // Umlaut-only softening check (e.g., "schon" vs "schön")
    const heardNoUml = stripUmlauts(normHeard);
    const targetNoUml = stripUmlauts(normTarget);
    if (heardNoUml === targetNoUml) {
      bestScore = Math.max(bestScore, 84);
      bestTargetNorm = normTarget;
      continue;
    }

    const maxLen = Math.max(normHeard.length, normTarget.length, 1);
    const dist = levenshtein(normHeard, normTarget);
    const sim = Math.max(0, Math.round((1 - dist / maxLen) * 100));
    const bonus = clarity === 'clear' && sim >= 60 ? 5 : 0;
    const candidateScore = Math.min(98, sim + bonus);

    if (candidateScore > bestScore) {
      bestScore = candidateScore;
      bestTargetNorm = normTarget;
    }
  }

  if (clarity === 'unclear' && bestScore > 75) {
    bestScore = 72;
  }

  const targetWords = bestTargetNorm.split(' ').filter(Boolean);
  const heardWords = normHeard.split(' ').filter(Boolean);
  const matchedSounds = targetWords.filter((w) =>
    heardWords.some((hw) => hw === w || stripUmlauts(hw) === stripUmlauts(w))
  );
  const missedSounds = targetWords.filter((w) => !matchedSounds.includes(w));

  const verdict: 'excellent' | 'good' | 'needs_practice' | 'retry' =
    bestScore >= 85
      ? 'excellent'
      : bestScore >= 65
        ? 'good'
        : bestScore >= 25
          ? 'needs_practice'
          : 'retry';

  let feedbackBn = '';
  if (bestScore >= 85) {
    feedbackBn = 'চমৎকার! আপনার জার্মান উচ্চারণ বেশ পরিষ্কার ও সঠিক হয়েছে।';
  } else if (bestScore >= 65) {
    feedbackBn = 'ভালো হয়েছে! মূল শব্দটি ধরা গেছে, আরেকটু স্পষ্ট করলে নিখুঁত হবে।';
  } else if (bestScore >= 25) {
    feedbackBn = `আপনার কথায় "${cleanedHeard}" শোনা গেছে—টার্গেট শব্দটির সাথে আরেকটু মিলিয়ে বলুন।`;
  } else {
    feedbackBn = `টার্গেট "${targetText}"-এর সাথে মেলেনি (শোনা গেছে: "${cleanedHeard}")।`;
  }

  return {
    heardTranscript: cleanedHeard,
    clarityStatus: clarity,
    accuracyScore: bestScore,
    verdict,
    matchedSounds: matchedSounds.slice(0, 3),
    missedSounds: (missedSounds.length > 0 ? missedSounds : bestScore < 85 ? [targetText] : []).slice(0, 3),
    feedbackBn,
    coachingTipBn: buildBanglaCoachingTip(targetText, bestScore),
  };
}

const ALLOWED_VOICES = new Set(['Puck', 'Charon', 'Kore', 'Fenrir', 'Zephyr']);

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '10mb' }));

  app.use('/api', (req, res, next) => {
    const origin = req.headers.origin;
    if (
      origin === 'https://localhost' ||
      origin === 'http://localhost' ||
      origin === 'capacitor://localhost' ||
      (typeof origin === 'string' && /^https:\/\/[a-z0-9-]+\.github\.io$/i.test(origin))
    ) {
      res.setHeader('Access-Control-Allow-Origin', origin);
      res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
      res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
    }
    if (req.method === 'OPTIONS') {
      return res.status(204).end();
    }
    return next();
  });

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/export-zip', async (_req, res) => {
    try {
      const zip = new JSZip();

      const rootFiles = [
        'index.html',
        'package.json',
        'tsconfig.json',
        'vite.config.ts',
        'metadata.json',
        'capacitor.config.json',
        'server.ts',
        '.env.example',
        '.gitignore',
      ];

      for (const fileName of rootFiles) {
        const fullPath = path.join(__dirname, fileName);
        if (fs.existsSync(fullPath) && fs.statSync(fullPath).isFile()) {
          zip.file(fileName, fs.readFileSync(fullPath));
        }
      }

      const includeDirs = ['src', 'public', '.github'];
      const walkAndAdd = (dirRel: string) => {
        const absDir = path.join(__dirname, dirRel);
        if (!fs.existsSync(absDir)) return;
        const entries = fs.readdirSync(absDir, { withFileTypes: true });
        for (const entry of entries) {
          const relPath = path.posix.join(dirRel, entry.name);
          if (relPath.startsWith('public/assets/aistudio')) continue;
          if (entry.name === '.DS_Store' || entry.name.startsWith('.env')) continue;
          const absEntry = path.join(__dirname, relPath);
          if (entry.isDirectory()) {
            walkAndAdd(relPath);
          } else if (entry.isFile()) {
            zip.file(relPath, fs.readFileSync(absEntry));
          }
        }
      };

      for (const dir of includeDirs) {
        walkAndAdd(dir);
      }

      const zipBuffer = await zip.generateAsync({
        type: 'nodebuffer',
        compression: 'DEFLATE',
        compressionOptions: { level: 6 },
      });

      res.setHeader('Content-Type', 'application/zip');
      res.setHeader(
        'Content-Disposition',
        'attachment; filename="deutschpfad-bd-project.zip"'
      );
      return res.send(zipBuffer);
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Failed to create project ZIP.';
      console.error('Export ZIP error:', error);
      return res.status(500).json({ error: message });
    }
  });

  app.post('/api/tts/speak', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({
          error:
            'GEMINI_API_KEY is missing on the server. Please configure it in Settings > Secrets.',
        });
      }

      const body = (req.body || {}) as TtsRequestBody;
      const text = typeof body.text === 'string' ? body.text.trim() : '';
      const rawVoice = typeof body.voiceName === 'string' ? body.voiceName.trim() : 'Kore';
      const voiceName = ALLOWED_VOICES.has(rawVoice) ? rawVoice : 'Kore';
      const style =
        typeof body.style === 'string' && body.style.trim()
          ? body.style.trim()
          : 'Clear, natural native German (Hochdeutsch) speaker at a learner-friendly pace';

      if (!text || text.length > 500) {
        return res.status(400).json({ error: 'Invalid text for German audio generation.' });
      }

      const cacheKey = `${voiceName}::${style}::${text}`;
      const cached = ttsCache.get(cacheKey);
      if (cached) {
        return res.json({ audioBase64: cached, mimeType: 'audio/wav', cached: true });
      }

      const response = await ttsAi.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text,
                speechMetadata: {
                  style,
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName },
            },
          },
        },
      });

      const base64Audio =
        response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;

      if (!base64Audio) {
        return res.status(502).json({
          error: 'Could not generate German audio. Please try again.',
        });
      }

      if (ttsCache.size >= MAX_TTS_CACHE) {
        const firstKey = ttsCache.keys().next().value;
        if (firstKey) ttsCache.delete(firstKey);
      }
      ttsCache.set(cacheKey, base64Audio);

      return res.json({
        audioBase64: base64Audio,
        mimeType: 'audio/wav',
        cached: false,
      });
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Failed to generate German audio.';
      console.error('TTS generation error:', error);
      return res.status(500).json({ error: message });
    }
  });

  app.post('/api/pronunciation/evaluate', async (req, res) => {
    try {
      if (!process.env.GEMINI_API_KEY) {
        return res.status(500).json({
          error:
            'GEMINI_API_KEY is missing on the server. Please configure it in Settings > Secrets.',
        });
      }

      const body = (req.body || {}) as EvaluateRequestBody;
      const targetText = typeof body.targetText === 'string' ? body.targetText.trim() : '';
      const audioBase64 = typeof body.audioBase64 === 'string' ? body.audioBase64.trim() : '';
      const rawMime = typeof body.mimeType === 'string' ? body.mimeType.trim() : 'audio/wav';
      const cleanMimeType = rawMime.split(';')[0] || 'audio/wav';
      const itemType = body.itemType || 'word';
      const banglaPhonetic =
        typeof body.banglaPhonetic === 'string' ? body.banglaPhonetic.trim() : '';
      const ipa = typeof body.ipa === 'string' ? body.ipa.trim() : '';

      if (!targetText || targetText.length > 300) {
        return res.status(400).json({
          error: 'Invalid target German text.',
        });
      }

      if (!audioBase64 || audioBase64.length > 9_000_000) {
        return res.status(400).json({
          error: 'Audio recording is missing or too large.',
        });
      }

      // Blind transcription without revealing targetText prevents hallucinated guesses on quiet/noisy clips
      const response = await ai.models.generateContent({
        model: 'gemini-3.5-flash-lite',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: cleanMimeType,
                data: audioBase64,
              },
            },
            {
              text: 'Transcribe ONLY the real human speech you hear in German. If silent, hum, or non-speech noise, set spoken="" and clarity="silent".',
            },
          ],
        },
        config: {
          responseMimeType: 'application/json',
          responseSchema: BLIND_TRANSCRIBE_SCHEMA,
          thinkingConfig: { thinkingLevel: ThinkingLevel.MINIMAL },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        return res.status(502).json({
          error: 'Empty response from pronunciation evaluator. Please try again.',
        });
      }

      const parsed = JSON.parse(rawText) as {
        spoken?: string;
        clarity?: 'clear' | 'unclear' | 'silent';
      };

      const graded = gradeGermanSpeech(
        String(parsed.spoken || ''),
        parsed.clarity || 'clear',
        targetText,
        itemType
      );

      return res.json(graded);
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Failed to evaluate pronunciation.';
      const statusCode = /429|RESOURCE_EXHAUSTED|quota/i.test(message) ? 429 : 500;
      console.error('Pronunciation evaluation error:', error);
      return res.status(statusCode).json({
        error:
          statusCode === 429
            ? 'AI সার্ভার এখন ব্যস্ত বা দৈনিক সীমা পূর্ণ হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন অথবা নিজের ভয়েস শুনুন ব্যবহার করুন।'
            : message,
      });
    }
  });

  const httpServer = createHttpServer(app);

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
        ws: { server: httpServer },
        allowedHosts: true,
        watch: null,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`DeutschPfad BD server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
