import { GoogleGenAI, Type } from '@google/genai';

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

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  if (req.method !== 'POST') {
    return res.status(405).json({ ok: false, error: 'Méthode non autorisée.' });
  }

  try {
    const rawText = String(req.body?.text ?? req.body?.rawText ?? '').trim();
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

    const apiKey = (process.env.GEMINI_API_KEY || '').trim();
    if (!apiKey) {
      return res.status(503).json({
        ok: false,
        errorCode: 'GEMINI_KEY_MISSING',
        error:
          'Aucune clé GEMINI_API_KEY détectée côté serveur. Ajoutez votre clé dans Settings > Secrets pour activer l’analyse Gemini IA (ou utilisez « Remplir tout (Local) » sans clé).',
      });
    }

    const ai = new GoogleGenAI({
      apiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

    const response = await ai.models.generateContent({
      model: 'gemini-4-hydrogen',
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
    if (status === 403 || status === 400 || /API_KEY|PERMISSION_DENIED/i.test(msg)) {
      return res.status(status === 403 ? 403 : 400).json({
        ok: false,
        errorCode: 'GEMINI_KEY_INVALID',
        error: 'Clé GEMINI_API_KEY invalide ou refusée. Vérifiez votre clé dans Settings > Secrets.',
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
