import { GoogleGenAI, Type } from '@google/genai';
import { parseRequestBody } from './_supabase.js';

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

function getGeminiApiKey() {
  return (
    process.env.GEMINI_API_KEY ||
    process.env.GOOGLE_API_KEY ||
    process.env.GOOGLE_GENAI_API_KEY ||
    ''
  ).trim();
}

function inferQuizCategoryFromText(text) {
  const lower = String(text || '').toLowerCase();
  if (/sourate|verset|coran|ayat|juz|hizb|mecquoise|m[eé]dinoise|fatiha|baqarah|y[aâ]-?s[iî]n|ikhlas/.test(lower)) {
    return 'coran';
  }
  if (/proph[eè]te|mouhammad|muhammad|m[eé]dine|mecque|h[eé]gire|badr|uhud|compagnon|abou bakr|khadija|a[iï]cha|grotte/.test(lower)) {
    return 'sira';
  }
  if (/ibrahim|moussa|issa|nouh|youssouf|adam|souleymane|daoud|younous/.test(lower)) {
    return 'prophetes';
  }
  if (/pilier|salat|pri[eè]re|zakat|ramadan|je[uû]ne|hajj|shahada|ablution|wudu/.test(lower)) {
    return 'piliers';
  }
  return 'histoire';
}

function normalizeGeminiPayload(rawPayload) {
  const idPrefix = `gemini_${Date.now().toString(36)}`;
  const rawQuestions = Array.isArray(rawPayload?.questions) ? rawPayload.questions : [];
  const validCategories = new Set(['piliers', 'sira', 'prophetes', 'coran', 'histoire']);
  const warnings = [];
  let answersDetectedCount = 0;
  let unansweredCount = 0;

  const questionBlocks = rawQuestions
    .filter((item) => item && typeof item.question === 'string' && item.question.trim())
    .map((item, idx) => {
      const rawOpts = Array.isArray(item.options)
        ? item.options.map((o) => String(o || '').trim()).filter(Boolean)
        : [];
      const paddedOptions = [
        rawOpts[0] || 'Option A',
        rawOpts[1] || 'Option B',
        rawOpts[2] || (rawOpts.length >= 2 ? '—' : 'Option C'),
        rawOpts[3] || (rawOpts.length >= 2 ? '—' : 'Option D'),
      ];
      if (rawOpts.length < 4) {
        warnings.push(`Question ${idx + 1} : ${rawOpts.length} proposition(s) fournie(s).`);
      }

      const rawCorrectIdx = Number(item.correctIndex);
      let correctIndex = 0;
      if (Number.isInteger(rawCorrectIdx) && rawCorrectIdx >= 0 && rawCorrectIdx <= 3) {
        correctIndex = rawCorrectIdx;
        answersDetectedCount += 1;
      } else {
        unansweredCount += 1;
      }

      const rawCat = String(item.category || '').toLowerCase();
      const category = validCategories.has(rawCat)
        ? rawCat
        : inferQuizCategoryFromText(`${item.question} ${paddedOptions.join(' ')}`);

      const question = {
        id: `${idPrefix}_${idx + 1}`,
        category,
        question: String(item.question).trim(),
        options: paddedOptions,
        correctIndex,
        explanation:
          typeof item.explanation === 'string' && item.explanation.trim()
            ? item.explanation.trim()
            : undefined,
      };

      const beforeText =
        typeof item.beforeText === 'string' && item.beforeText.trim()
          ? item.beforeText.trim()
          : undefined;
      const afterText =
        typeof item.afterText === 'string' && item.afterText.trim()
          ? item.afterText.trim()
          : undefined;

      return {
        question,
        beforeText,
        beforeShowOnScreen: beforeText !== undefined ? item.beforeShowOnScreen !== false : undefined,
        afterText,
        afterShowOnScreen: afterText !== undefined ? item.afterShowOnScreen !== false : undefined,
      };
    });

  const quizTitle =
    typeof rawPayload?.quizTitle === 'string' && rawPayload.quizTitle.trim()
      ? rawPayload.quizTitle.trim().slice(0, 44)
      : undefined;
  const openingText =
    typeof rawPayload?.openingText === 'string' && rawPayload.openingText.trim()
      ? rawPayload.openingText.trim()
      : undefined;
  const closingText =
    typeof rawPayload?.closingText === 'string' && rawPayload.closingText.trim()
      ? rawPayload.closingText.trim()
      : undefined;

  let narrationBlocksCount = 0;
  if (openingText) narrationBlocksCount += 1;
  for (const qb of questionBlocks) {
    if (qb.beforeText) narrationBlocksCount += 1;
    if (qb.afterText) narrationBlocksCount += 1;
  }
  if (closingText) narrationBlocksCount += 1;

  return {
    quizTitle,
    openingText,
    openingShowOnScreen: openingText !== undefined ? rawPayload?.openingShowOnScreen !== false : undefined,
    closingText,
    closingShowOnScreen: closingText !== undefined ? rawPayload?.closingShowOnScreen !== false : undefined,
    questionBlocks,
    questions: questionBlocks.map((qb) => qb.question),
    warnings,
    answersDetectedCount,
    unansweredCount,
    narrationBlocksCount,
    source: 'gemini',
  };
}

async function handleQuizParse(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Méthode non autorisée.' });
  }

  try {
    const parsedBody = await parseRequestBody(req);
    const rawText = String(parsedBody?.text ?? parsedBody?.rawText ?? '').trim();
    if (!rawText) {
      return res.status(400).json({
        ok: false,
        error: 'Collez d’abord votre texte ou script de quiz à analyser.',
      });
    }
    if (rawText.length > 25000) {
      return res.status(400).json({
        ok: false,
        error: 'Le texte dépasse la limite de 25 000 caractères.',
      });
    }

    const apiKey = getGeminiApiKey();
    if (!apiKey) {
      return res.status(503).json({
        ok: false,
        errorCode: 'GEMINI_KEY_MISSING',
        error:
          'Aucune clé GEMINI_API_KEY détectée côté serveur. Ajoutez GEMINI_API_KEY dans vos variables d’environnement Vercel (ou Settings > Secrets) pour activer Gemini IA.',
      });
    }

    const attempts = [
      { vertexai: false, model: 'gemini-4-hydrogen' },
      { vertexai: false, model: 'gemini-3.1-flash-lite' },
    ];
    if (apiKey.startsWith('AQ.')) {
      attempts.push(
        { vertexai: true, model: 'gemini-4-hydrogen' },
        { vertexai: true, model: 'gemini-3.1-flash-lite' }
      );
    }

    let response;
    let lastErr;
    for (const attempt of attempts) {
      try {
        const ai = new GoogleGenAI({
          apiKey,
          ...(attempt.vertexai ? { vertexai: true } : {}),
          httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
        });
        response = await ai.models.generateContent({
          model: attempt.model,
          contents: `Analyse ce script de quiz vidéo islamique en français et extrais sa structure exacte :\n\n${rawText}`,
          config: {
            systemInstruction:
              "Tu es un assistant expert en structuration de scripts vidéo de quiz islamiques en français. Extrais fidèlement : 1) le titre éventuel (quizTitle, max 44 caractères), 2) le texte d'ouverture/accroche vidéo avant la première question (openingText), 3) chaque question avec exactement 4 choix de réponse (options), l'index de la bonne réponse 0..3 (correctIndex), la catégorie ('piliers'|'sira'|'prophetes'|'coran'|'histoire'), l'explication courte éventuelle (explanation), le texte narratif éventuel placé AVANT cette question (beforeText) et le texte narratif éventuel placé APRÈS cette question (afterText), 4) le texte de clôture/fin de vidéo après la dernière question (closingText). Si un script indique 'voix seule' ou 'hors écran', mets showOnScreen à false, sinon true. Ne supprime aucune question présente dans le texte et garde les formulations fidèles au script.",
            responseMimeType: 'application/json',
            responseSchema: {
              type: Type.OBJECT,
              properties: {
                quizTitle: { type: Type.STRING },
                openingText: { type: Type.STRING },
                openingShowOnScreen: { type: Type.BOOLEAN },
                closingText: { type: Type.STRING },
                closingShowOnScreen: { type: Type.BOOLEAN },
                questions: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.OBJECT,
                    properties: {
                      category: { type: Type.STRING },
                      question: { type: Type.STRING },
                      options: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING },
                      },
                      correctIndex: { type: Type.INTEGER },
                      explanation: { type: Type.STRING },
                      beforeText: { type: Type.STRING },
                      beforeShowOnScreen: { type: Type.BOOLEAN },
                      afterText: { type: Type.STRING },
                      afterShowOnScreen: { type: Type.BOOLEAN },
                    },
                    required: ['question', 'options', 'correctIndex'],
                  },
                },
              },
              required: ['questions'],
            },
          },
        });
        break;
      } catch (attemptErr) {
        lastErr = attemptErr;
        const st = Number(attemptErr?.status || attemptErr?.code) || 0;
        const msg = String(attemptErr?.message || '');
        const retryable =
          st === 400 ||
          st === 401 ||
          st === 403 ||
          st === 404 ||
          /API_KEY|PERMISSION_DENIED|UNAUTHENTICATED|NOT_FOUND|not found|unsupported/i.test(msg);
        if (!retryable) throw attemptErr;
      }
    }

    if (!response) {
      throw lastErr || new Error('Échec de connexion à Gemini IA.');
    }

    const rawJsonText = (response.text || '').trim();
    if (!rawJsonText) {
      return res.status(502).json({
        ok: false,
        error: 'Réponse vide de Gemini IA lors de l’analyse du script.',
      });
    }

    const parsedJson = JSON.parse(rawJsonText);
    const result = normalizeGeminiPayload(parsedJson);

    if (result.questions.length === 0) {
      return res.status(422).json({
        ok: false,
        error: 'Gemini IA n’a détecté aucune question exploitable dans ce texte.',
      });
    }

    return res.json({ ok: true, result });
  } catch (err) {
    const status = Number(err?.status || err?.code) || 500;
    const msg = String(err?.message || 'Erreur lors de l’analyse Gemini IA.');
    if (
      status === 401 ||
      status === 403 ||
      status === 400 ||
      /API_KEY|PERMISSION_DENIED|UNAUTHENTICATED/i.test(msg)
    ) {
      return res.status(status === 403 || status === 401 ? status : 400).json({
        ok: false,
        errorCode: 'GEMINI_KEY_INVALID',
        error:
          'Clé GEMINI_API_KEY refusée ou invalide. Vérifiez GEMINI_API_KEY dans Vercel Environment Variables (ou Settings > Secrets).',
      });
    }
    if (status === 429 || /RESOURCE_EXHAUSTED|quota/i.test(msg)) {
      return res.status(429).json({
        ok: false,
        errorCode: 'GEMINI_QUOTA',
        error: 'Quota Gemini temporairement atteint. Réessayez dans un instant.',
      });
    }
    return res.status(500).json({ ok: false, error: msg });
  }
}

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

  const action = String(req.query?.action || '').trim().toLowerCase();
  if (action === 'parse' || String(req.url || '').includes('quiz-parse')) {
    return handleQuizParse(req, res);
  }

  try {
    const body = req.method === 'POST' ? await parseRequestBody(req) : req.query || {};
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
      const apiKey = getGeminiApiKey();
      if (!apiKey) {
        return res.status(503).json({
          ok: false,
          errorCode: 'GEMINI_KEY_MISSING',
          error:
            'Ajoutez GEMINI_API_KEY dans vos variables d’environnement Vercel (ou Settings > Secrets) pour utiliser les voix Gemini IA.',
        });
      }
      const attempts = apiKey.startsWith('AQ.') ? [false, true] : [false];
      let response;
      let lastErr;
      for (const useVertex of attempts) {
        try {
          const ai = new GoogleGenAI({
            apiKey,
            ...(useVertex ? { vertexai: true } : {}),
            httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
          });
          response = await ai.models.generateContent({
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
          break;
        } catch (attemptErr) {
          lastErr = attemptErr;
          const st = Number(attemptErr?.status || attemptErr?.code) || 0;
          const msg = String(attemptErr?.message || '');
          if (
            !(
              st === 400 ||
              st === 401 ||
              st === 403 ||
              st === 404 ||
              /API_KEY|PERMISSION_DENIED|UNAUTHENTICATED|NOT_FOUND/i.test(msg)
            )
          ) {
            throw attemptErr;
          }
        }
      }
      if (!response) throw lastErr || new Error('Gemini TTS indisponible.');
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
