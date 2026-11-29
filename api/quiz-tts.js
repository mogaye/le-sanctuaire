import { GoogleGenAI } from '@google/genai';

const ttsMemoryCache = new Map();

const POLLY_VOICE_MAP = {
  polly_lea: { voice: 'Lea', fallbackLang: 'fr' },
  polly_remi: { voice: 'Remi', fallbackLang: 'fr' },
  polly_celine: { voice: 'Celine', fallbackLang: 'fr' },
  polly_mathieu: { voice: 'Mathieu', fallbackLang: 'fr' },
  polly_gabrielle: { voice: 'Gabrielle', fallbackLang: 'fr-CA' },
  polly_liam: { voice: 'Liam', fallbackLang: 'fr-CA' },
  polly_chantal: { voice: 'Chantal', fallbackLang: 'fr-CA' },
};

const GEMINI_VOICE_MAP = {
  gemini_kore: { voiceName: 'Kore', style: 'Warm, clear, articulate French quiz narrator' },
  gemini_puck: { voiceName: 'Puck', style: 'Energetic, engaging French short-form video host' },
  gemini_charon: { voiceName: 'Charon', style: 'Calm, deep, authoritative French documentary narrator' },
  gemini_zephyr: { voiceName: 'Zephyr', style: 'Gentle, captivating French storyteller' },
};

const VALID_VOICES = new Set([
  'google_fr',
  'fr_001',
  'fr_002',
  'google_fr_ca',
  ...Object.keys(POLLY_VOICE_MAP),
  ...Object.keys(GEMINI_VOICE_MAP),
]);

function normalizeForTts(raw) {
  return String(raw || '')
    .replace(/ﷺ/g, ' salla Allahou alayhi wa sallam ')
    .replace(/[‘’`]/g, "'")
    .replace(/[“”«»]/g, ' ')
    .replace(/(\d+(?:[.,]\d+)?)\s*%/g, '$1 pour cent')
    .replace(/[✓✔•·★☆✨🌙🕌📖❓]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 1200);
}

function splitChunks(clean, maxChars) {
  if (!clean) return [];
  if (clean.length <= maxChars) return [clean];
  const chunks = [];
  let rem = clean;
  while (rem.length > 0) {
    if (rem.length <= maxChars) {
      chunks.push(rem);
      break;
    }
    const slice = rem.slice(0, maxChars + 1);
    let cut = -1;
    for (let i = slice.length - 1; i >= Math.floor(maxChars * 0.45); i--) {
      if ('.!?;'.includes(slice[i])) {
        cut = i + 1;
        break;
      }
    }
    if (cut === -1) {
      for (let i = slice.length - 1; i >= Math.floor(maxChars * 0.45); i--) {
        if (',:'.includes(slice[i])) {
          cut = i + 1;
          break;
        }
      }
    }
    if (cut === -1) {
      const sp = slice.lastIndexOf(' ');
      cut = sp > Math.floor(maxChars * 0.35) ? sp : maxChars;
    }
    const part = rem.slice(0, cut).trim();
    if (part) chunks.push(part);
    rem = rem.slice(cut).trim();
  }
  return chunks;
}

async function synthesizeChunkTikTok(text, voice) {
  const res = await fetch('https://tiktok-tts.weilnet.workers.dev/api/generation', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ text, voice }),
  });
  if (!res.ok) return null;
  const json = await res.json().catch(() => null);
  if (json?.success && typeof json?.data === 'string' && json.data.length > 64) {
    return json.data;
  }
  return null;
}

async function synthesizeChunkPolly(text, pollyVoice) {
  const res = await fetch('https://lazypy.ro/tts/request_tts.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: `service=Streamlabs&voice=${encodeURIComponent(pollyVoice)}&text=${encodeURIComponent(text)}`,
  });
  if (!res.ok) return null;
  const json = await res.json().catch(() => null);
  if (!json?.success || typeof json?.audio_url !== 'string') return null;
  const mp3 = await fetch(json.audio_url);
  if (!mp3.ok) return null;
  const arr = await mp3.arrayBuffer();
  if (arr.byteLength < 128) return null;
  return Buffer.from(arr).toString('base64');
}

async function synthesizeChunkGoogle(text, lang = 'fr') {
  const url = `https://translate.googleapis.com/translate_tts?ie=UTF-8&client=gtx&tl=${encodeURIComponent(lang)}&q=${encodeURIComponent(text)}`;
  const res = await fetch(url, {
    headers: {
      'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
    },
  });
  if (!res.ok) return null;
  const arr = await res.arrayBuffer();
  if (arr.byteLength < 128) return null;
  return Buffer.from(arr).toString('base64');
}

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  try {
    const body = req.method === 'POST' ? req.body || {} : req.query || {};
    const text = normalizeForTts(body.text);
    const rawVoice = String(body.voiceId || 'google_fr').trim();
    const voiceId = VALID_VOICES.has(rawVoice) ? rawVoice : 'google_fr';

    if (!text) {
      return res.status(400).json({ ok: false, error: 'Texte manquant.' });
    }

    const cacheKey = `${voiceId}::${text}`;
    const cached = ttsMemoryCache.get(cacheKey);
    if (cached) {
      return res.status(200).json({
        ok: true,
        voiceId,
        mimeType: cached.mimeType,
        chunks: cached.chunks,
        cached: true,
      });
    }

    const geminiSpec = GEMINI_VOICE_MAP[voiceId];
    if (geminiSpec) {
      const apiKey = (process.env.GEMINI_API_KEY || '').trim();
      if (!apiKey) {
        return res.status(503).json({
          ok: false,
          errorCode: 'GEMINI_KEY_MISSING',
          error:
            'Ajoutez votre clé GEMINI_API_KEY dans Settings > Secrets pour utiliser les voix Gemini IA.',
        });
      }
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
      });
      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash-lite-tts',
        contents: [
          {
            role: 'user',
            parts: [{ text, speechMetadata: { style: geminiSpec.style } }],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: geminiSpec.voiceName },
            },
          },
        },
      });
      const wavB64 = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!wavB64) {
        return res.status(502).json({ ok: false, error: 'Gemini TTS n’a retourné aucun audio.' });
      }
      const payload = { chunks: [wavB64], mimeType: 'audio/wav' };
      ttsMemoryCache.set(cacheKey, payload);
      return res.status(200).json({ ok: true, voiceId, ...payload });
    }

    const maxLen = voiceId === 'google_fr' || voiceId === 'google_fr_ca' ? 175 : 210;
    const parts = splitChunks(text, maxLen);
    const audioChunks = [];

    for (const part of parts) {
      let b64 = null;
      if (voiceId === 'fr_001' || voiceId === 'fr_002') {
        b64 = await synthesizeChunkTikTok(part, voiceId);
      } else if (POLLY_VOICE_MAP[voiceId]) {
        b64 = await synthesizeChunkPolly(part, POLLY_VOICE_MAP[voiceId].voice);
      } else if (voiceId === 'google_fr_ca') {
        b64 = await synthesizeChunkGoogle(part, 'fr-CA');
      }
      if (!b64) {
        const lang = POLLY_VOICE_MAP[voiceId]?.fallbackLang || (voiceId === 'google_fr_ca' ? 'fr-CA' : 'fr');
        b64 = await synthesizeChunkGoogle(part, lang);
      }
      if (!b64) {
        return res.status(502).json({ ok: false, error: 'Synthèse vocale temporairement indisponible.' });
      }
      audioChunks.push(b64);
    }

    if (ttsMemoryCache.size > 150) {
      const oldest = ttsMemoryCache.keys().next().value;
      if (oldest) ttsMemoryCache.delete(oldest);
    }
    ttsMemoryCache.set(cacheKey, { chunks: audioChunks, mimeType: 'audio/mpeg' });

    return res.status(200).json({ ok: true, voiceId, mimeType: 'audio/mpeg', chunks: audioChunks });
  } catch (err) {
    return res.status(500).json({ ok: false, error: err?.message || 'Erreur synthèse vocale.' });
  }
}
