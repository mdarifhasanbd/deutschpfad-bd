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

const EVALUATION_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    heardTranscript: {
      type: Type.STRING,
      description:
        'What the speaker actually pronounced (transcribed faithfully in German/phonetic text, or "(silent / unclear)" if inaudible).',
    },
    clarityStatus: {
      type: Type.STRING,
      description: 'One of: clear, unclear, silent',
    },
    accuracyScore: {
      type: Type.INTEGER,
      description: 'Pronunciation accuracy score from 0 to 100.',
    },
    verdict: {
      type: Type.STRING,
      description: 'One of: excellent, good, needs_practice, retry',
    },
    matchedSounds: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Specific German sounds or syllables pronounced accurately.',
    },
    missedSounds: {
      type: Type.ARRAY,
      items: { type: Type.STRING },
      description: 'Specific sounds, vowels, umlauts, or consonants that need correction.',
    },
    feedbackBn: {
      type: Type.STRING,
      description:
        'Short, clear 1-2 sentence evaluation in Bengali (বাংলা) explaining how accurate the pronunciation was and which part differed.',
    },
    coachingTipBn: {
      type: Type.STRING,
      description:
        'One practical mouth/tongue/accent tip in Bengali (বাংলা) tailored for a Bangladeshi learner.',
    },
  },
  required: [
    'heardTranscript',
    'clarityStatus',
    'accuracyScore',
    'verdict',
    'matchedSounds',
    'missedSounds',
    'feedbackBn',
    'coachingTipBn',
  ],
};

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

      const promptText = [
        `Target German (${itemType}): "${targetText}"`,
        ipa ? `Reference IPA: ${ipa}` : '',
        banglaPhonetic ? `Reference Bangla phonetic guide: ${banglaPhonetic}` : '',
        '',
        'Instructions:',
        '1. Listen carefully to the uploaded audio clip. Do NOT assume the speaker said the target correctly.',
        '2. If the clip is silent, contains only background noise, or no recognizable speech, set clarityStatus="silent" (or "unclear"), accuracyScore=0, verdict="retry", and explain in Bengali to speak closer to the mic.',
        '3. If itemType is "alphabet", the learner may say the German letter name (e.g., "Veh" for W, "Fau" for V, "Tsett" for Z, "Äh" for Ä) OR its clear phonetic sound OR the target example word shown; accept either if pronounced with accurate German phonetics.',
        '4. Score accuracyScore strictly from 0 to 100 based on German vowel quality (especially ä, ö, ü, ei, ie, eu), consonant accuracy (especially V=[f], W=[v], Z=[ts], J=[j], ch=[ç/x], initial st/sp=[ʃt/ʃp], final devoicing), and stress.',
        '5. Set verdict: >=85 -> "excellent", 65-84 -> "good", 1-64 -> "needs_practice", 0 -> "retry".',
        '6. Write feedbackBn and coachingTipBn in natural, helpful Bengali (বাংলা) specifically considering common Bangladeshi learner habits.',
      ]
        .filter(Boolean)
        .join('\n');

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: {
          parts: [
            {
              inlineData: {
                mimeType: cleanMimeType,
                data: audioBase64,
              },
            },
            {
              text: promptText,
            },
          ],
        },
        config: {
          systemInstruction:
            'You are a strict, accurate German (Hochdeutsch) phonetics examiner helping Bangladeshi Bengali-speaking learners master A1-A2 pronunciation. Always evaluate the real audio honestly and return valid JSON.',
          responseMimeType: 'application/json',
          responseSchema: EVALUATION_SCHEMA,
          thinkingConfig: { thinkingLevel: ThinkingLevel.LOW },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        return res.status(502).json({
          error: 'Empty response from pronunciation evaluator. Please try again.',
        });
      }

      const parsed = JSON.parse(rawText);
      const score = Math.max(0, Math.min(100, Math.round(Number(parsed.accuracyScore) || 0)));

      return res.json({
        heardTranscript: String(parsed.heardTranscript || ''),
        clarityStatus: parsed.clarityStatus || 'clear',
        accuracyScore: score,
        verdict: parsed.verdict || (score >= 85 ? 'excellent' : score >= 65 ? 'good' : 'needs_practice'),
        matchedSounds: Array.isArray(parsed.matchedSounds) ? parsed.matchedSounds.slice(0, 6) : [],
        missedSounds: Array.isArray(parsed.missedSounds) ? parsed.missedSounds.slice(0, 6) : [],
        feedbackBn: String(parsed.feedbackBn || ''),
        coachingTipBn: String(parsed.coachingTipBn || ''),
      });
    } catch (error: unknown) {
      const message =
        error instanceof Error ? error.message : 'Failed to evaluate pronunciation.';
      console.error('Pronunciation evaluation error:', error);
      return res.status(500).json({ error: message });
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
