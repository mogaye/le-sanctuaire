import { QuizCategoryId, QuizQuestionItem } from '../data/islamicQuizBank';
import { normalizeQuizQuestion } from './quizVideoUtils';

export interface ParsedQuizQuestionItem {
  question: QuizQuestionItem;
  beforeText?: string;
  beforeShowOnScreen?: boolean;
  afterText?: string;
  afterShowOnScreen?: boolean;
}

export interface ParsedQuizTextResult {
  quizTitle?: string;
  openingText?: string;
  openingShowOnScreen?: boolean;
  closingText?: string;
  closingShowOnScreen?: boolean;
  questionBlocks: ParsedQuizQuestionItem[];
  questions: QuizQuestionItem[];
  warnings: string[];
  answersDetectedCount: number;
  unansweredCount: number;
  narrationBlocksCount: number;
  source?: 'local' | 'gemini';
}

const OPTION_PREFIX_RE =
  /^\s*(?:\*{1,2}|•|-|–|—)?\s*(?:\(([A-Da-d])\)|\[([A-Da-d])\]|([A-Da-d])\s*[)\].:\-–])\s*(.+)$/;

const BULLET_OPTION_RE = /^\s*(?:[-•–—]|[*+]\s+|\u25AA|\u25E6)\s+(.+)$/;

const NUMBERED_ITEM_RE = /^\s*(?:\*{1,2})?(?:Q(?:uestion)?\s*)?(\d{1,3})\s*[).:\-–]\s*(.+)$/i;

const QUESTION_LABEL_RE =
  /^\s*(?:\*{1,2})?(?:Question|Q)\s*(\d{1,3})?\s*[:.\-–)]\s*(.+)$/i;

const ANSWER_LINE_RE =
  /^\s*(?:\*{1,2})?(?:✅|✔️|✔|🎯|👉)?\s*(?:R[eé]ponse(?:\s+correcte|\s+exacte)?|Bonne\s+r[eé]ponse|R[eé]p|Correct(?:e|ion)?|Solution|Answer|Ans|Réponse\s+juste)\s*[:=\-–.]?\s*(.+)$/i;

const EXPLANATION_LINE_RE =
  /^\s*(?:\*{1,2})?(?:💡|📖|ℹ️)?\s*(?:Explication|Justification|Source|R[eé]f[eé]rence|Note|D[eé]tail)\s*[:=\-–]\s*(.+)$/i;

const TRAILING_ANSWER_HEADER_RE =
  /^\s*(?:\*{1,2})?(?:R[eé]ponses|Bonnes\s+r[eé]ponses|Corrig[eé]s?|Corrections?|Solutions?|Answers?)\s*[:\-–]?\s*(?:\*{1,2})?$/i;

const TITLE_LINE_RE =
  /^\s*(?:\*{1,2})?(?:📌|🏷️)?\s*(?:Titre(?:\s+du\s+quiz|\s+vid[eé]o)?|Quiz\s+Title)\s*[:=\-–]\s*(.+)$/i;

const MARKDOWN_TITLE_RE = /^\s*#{1,2}\s+(.+)$/;

const OPENING_LINE_RE =
  /^\s*(?:\*{1,2})?(?:🎙️|🎬|📢)?\s*(?:\[(?:OUVERTURE|INTRO(?:DUCTION)?|ACCROCHE|HOOK|D[EÉ]BUT)\]|(?:Ouverture(?:\s+vid[eé]o)?|Intro(?:duction)?|Accroche|Hook|D[eé]but|Voix\s+d['’]ouverture|Texte\s+d['’]ouverture))\s*[:=\-–]?\s*(.*)$/i;

const CLOSING_LINE_RE =
  /^\s*(?:\*{1,2})?(?:🏁|🎬|🎙️|🙏)?\s*(?:\[(?:FIN|CL[OÔ]TURE|OUTRO|CONCLUSION)\]|(?:Fin(?:\s+de\s+vid[eé]o)?|Cl[oô]ture|Outro|Conclusion|Mot\s+de\s+(?:la\s+)?fin|Voix\s+de\s+fin|Texte\s+de\s+fin|CTA))\s*[:=\-–]?\s*(.*)$/i;

const BEFORE_QUESTION_LINE_RE =
  /^\s*(?:\*{1,2})?(?:🎙️|➡️|👉)?\s*(?:\[(?:AVANT(?:\s+Q(?:UESTION)?\s*\d+)?|TRANSITION)\]|(?:Texte\s+avant(?:\s+(?:la\s+)?question\s*\d*)?|Voix\s+avant(?:\s+(?:la\s+)?question\s*\d*)?|Avant(?:\s+(?:la\s+)?question|\s*Q)?\s*\d*|Transition(?:\s+avant)?(?:\s*Q\d+)?))\s*[:=\-–]?\s*(.*)$/i;

const AFTER_QUESTION_LINE_RE =
  /^\s*(?:\*{1,2})?(?:🎙️|💬|✨)?\s*(?:\[(?:APR[EÈ]S(?:\s+Q(?:UESTION)?\s*\d+)?|COMMENTAIRE|ANECDOTE)\]|(?:Texte\s+apr[eè]s(?:\s+(?:la\s+)?question\s*\d*)?|Voix\s+apr[eè]s(?:\s+(?:la\s+)?question\s*\d*)?|Commentaire\s+apr[eè]s(?:\s+(?:la\s+)?question\s*\d*)?|Apr[eè]s(?:\s+(?:la\s+)?question|\s*Q)?\s*\d*|Anecdote|Commentaire))\s*[:=\-–]?\s*(.*)$/i;

const INLINE_CORRECT_MARKERS_RE =
  /(?:\s*(?:\((?:bonne\s+r[eé]ponse|correcte?|vrai|juste|exacte?)\)|\[(?:bonne\s+r[eé]ponse|correcte?|vrai|x|✓|✔)\]|✅|✔️|✔|✓|\*(?=\s*$))|\s*^\s*(?:✅|✔️|✔|✓|\*(?!\*)))/gi;

function stripMarkdownFormatting(text: string): string {
  return text
    .replace(/\*\*([^*]+)\*\*/g, '$1')
    .replace(/__([^_]+)__/g, '$1')
    .replace(/^\s*[*_]+\s*|\s*[*_]+\s*$/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanInlineCorrectMarker(rawText: string): {
  text: string;
  isMarkedCorrect: boolean;
} {
  let isMarkedCorrect = false;
  let working = rawText.trim();

  if (
    /^\s*(?:✅|✔️|✔|✓|\*(?!\*))/.test(working) ||
    /(?:✅|✔️|✔|✓)\s*$/.test(working) ||
    /\((?:bonne\s+r[eé]ponse|correcte?|vrai|juste|exacte?)\)/i.test(working) ||
    /\[(?:bonne\s+r[eé]ponse|correcte?|vrai|x|✓|✔)\]/i.test(working) ||
    /\s+\*\s*$/.test(working)
  ) {
    isMarkedCorrect = true;
  }

  working = working
    .replace(INLINE_CORRECT_MARKERS_RE, ' ')
    .replace(/^\s*\*\s+/, '')
    .trim();

  return {
    text: stripMarkdownFormatting(working),
    isMarkedCorrect,
  };
}

/**
 * Splits lines that pack multiple lettered options or an answer onto a single line, e.g.:
 * "Quelle sourate ? A) Al-Fatiha B) Al-Baqarah C) Al-Ikhlas D) An-Nas Réponse : A"
 * or "A) Oui | B) Non | C) Peut-être | D) Aucun"
 */
function preprocessQuizText(rawText: string): string[] {
  const normalizedNewlines = rawText
    .replace(/\r\n?/g, '\n')
    .replace(/\u00A0/g, ' ');

  const rawLines = normalizedNewlines.split('\n');
  const expandedLines: string[] = [];

  for (const rawLine of rawLines) {
    const line = rawLine.trim();
    if (!line) {
      expandedLines.push('');
      continue;
    }

    // Do not split narration/title lines with pipe or inline A/B heuristics
    if (
      TITLE_LINE_RE.test(line) ||
      OPENING_LINE_RE.test(line) ||
      CLOSING_LINE_RE.test(line) ||
      BEFORE_QUESTION_LINE_RE.test(line) ||
      AFTER_QUESTION_LINE_RE.test(line)
    ) {
      expandedLines.push(line);
      continue;
    }

    // Step 1: Split pipe-delimited inline segments first if pipe-separated options/answers are present
    const candidateSegments =
      line.includes('|') &&
      /(?:\||^)\s*(?:\(?[A-Da-d]\)|[A-Da-d][).:\-]|(?:Bonne\s+)?R[eé]ponse)/i.test(
        line
      )
        ? line
            .split(/\s*\|\s*/)
            .map((p) => p.trim())
            .filter(Boolean)
        : [line];

    for (const seg of candidateSegments) {
      let splitLine = seg;
      const hasInlineAB =
        /(?:^|[?:.»!\s])(?:\*{1,2})?(?:\([Aa]\)|\[[Aa]\]|[Aa][).])\s+/.test(
          splitLine
        ) &&
        /\s+(?:\*{1,2})?(?:\([Bb]\)|\[[Bb]\]|[Bb][).])\s+/.test(splitLine);

      if (hasInlineAB) {
        splitLine = splitLine
          .replace(
            /([?:.»!\s])((?:\*{1,2})?(?:\([Aa]\)|\[[Aa]\]|[Aa][).]))\s+/g,
            '$1\n$2 '
          )
          .replace(
            /(?:\s{1,}|;\s*)((?:\*{1,2})?(?:\([B-Db-d]\)|\[[B-Db-d]\]|[B-Db-d][).]))\s+/g,
            '\n$1 '
          );
      } else {
        splitLine = splitLine.replace(
          /([?:.»!])\s+((?:\*{1,2})?(?:\([Aa]\)|\[[Aa]\]|[Aa][).]))\s+/g,
          '$1\n$2 '
        );
      }

      if (!ANSWER_LINE_RE.test(splitLine)) {
        splitLine = splitLine.replace(
          /\s+((?:✅\s*)?(?:\*{1,2})?(?:(?:Bonne\s+)?R[eé]ponse(?:\s+correcte|\s+exacte|\s+juste)?|Correct(?:e|ion)?|Solution|Answer)\s*[:=])/gi,
          '\n$1'
        );
      }
      if (!EXPLANATION_LINE_RE.test(splitLine)) {
        splitLine = splitLine.replace(
          /\s+((?:\*{1,2})?(?:Explication|Justification|Source)\s*[:=])/gi,
          '\n$1'
        );
      }

      const subLines = splitLine
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean);
      expandedLines.push(...subLines);
    }
  }

  return expandedLines;
}

function resolveAnswerIndex(
  answerRaw: string,
  options: string[]
): 0 | 1 | 2 | 3 | null {
  const cleaned = stripMarkdownFormatting(answerRaw)
    .replace(/^(?:est|is)\s+/i, '')
    .trim();
  if (!cleaned) return null;

  const lower = cleaned.toLowerCase();
  const exactIdx = options.findIndex(
    (opt) => opt.trim().toLowerCase() === lower
  );
  if (exactIdx >= 0) return exactIdx as 0 | 1 | 2 | 3;

  const letterMatch = cleaned.match(
    /^(?:option|choix|lettre)?\s*[([]?([A-Da-d])[)\].:\-–\s]*/i
  );
  if (letterMatch) {
    const ch = letterMatch[1].toUpperCase();
    const idx = ch.charCodeAt(0) - 65;
    if (idx >= 0 && idx <= 3) {
      const rest = cleaned.slice(letterMatch[0].length).trim();
      const firstTokenIsExplicitLetter =
        /^(?:option|choix|lettre)?\s*[([]?[A-Da-d](?:[)\].:\-–]|\s|$)/i.test(
          cleaned
        );
      if (firstTokenIsExplicitLetter || !rest) {
        return idx as 0 | 1 | 2 | 3;
      }
    }
  }

  const numMatch = cleaned.match(
    /^(?:option|choix|num[eé]ro)?\s*([1-4])(?:[).:\-\s]|$)/i
  );
  if (numMatch) {
    const num = Number(numMatch[1]);
    if (num >= 1 && num <= 4) {
      return (num - 1) as 0 | 1 | 2 | 3;
    }
  }

  const partialIdx = options.findIndex((opt) => {
    const optLower = opt.trim().toLowerCase();
    return (
      optLower.length >= 2 &&
      (lower.includes(optLower) || optLower.includes(lower))
    );
  });
  if (partialIdx >= 0) return partialIdx as 0 | 1 | 2 | 3;

  return null;
}

function parseTrailingAnswerKey(lines: string[]): Map<number, string> {
  const map = new Map<number, string>();
  const joined = lines.join('\n');

  const pairRegex =
    /(?:^|[\s,;|])(?:Q(?:uestion)?\s*)?(\d{1,3})\s*[).:\-–=]\s*([A-Da-d1-4]|[^\n,;|]+)/gi;
  let match: RegExpExecArray | null;
  while ((match = pairRegex.exec(joined)) !== null) {
    const qNum = Number(match[1]);
    const val = match[2].trim();
    if (qNum >= 1 && val) {
      map.set(qNum, val);
    }
  }
  return map;
}

interface DraftQuestionBlock {
  numberHint: number | null;
  question: string;
  options: Array<{ text: string; isMarkedCorrect: boolean }>;
  answerRaw: string | null;
  explanation: string | null;
  beforeText: string | null;
  afterText: string | null;
}

export function inferQuizCategoryFromText(text: string): QuizCategoryId {
  const lower = text.toLowerCase();
  if (
    /sourate|verset|coran|ayat|juz|hizb|mecquoise|m[eé]dinoise|fatiha|baqarah|y[aâ]-?s[iî]n|ikhlas/.test(
      lower
    )
  ) {
    return 'coran';
  }
  if (
    /proph[eè]te|mouhammad|muhammad|m[eé]dine|mecque|h[eé]gire|badr|uhud|compagnon|abou bakr|khadija|a[iï]cha|grotte/.test(
      lower
    )
  ) {
    return 'sira';
  }
  if (
    /ibrahim|moussa|issa|nouh|youssouf|adam|souleymane|daoud|younous/.test(
      lower
    )
  ) {
    return 'prophetes';
  }
  if (
    /pilier|salat|pri[eè]re|zakat|ramadan|je[uû]ne|hajj|shahada|ablution|wudu/.test(
      lower
    )
  ) {
    return 'piliers';
  }
  return 'histoire';
}

function appendTextSegment(existing: string | null | undefined, addition: string): string {
  const cleanAdd = stripMarkdownFormatting(addition);
  if (!cleanAdd) return existing || '';
  if (!existing || !existing.trim()) return cleanAdd;
  return `${existing.trim()} ${cleanAdd}`;
}

function countNarrationBlocks(res: {
  openingText?: string;
  closingText?: string;
  questionBlocks: ParsedQuizQuestionItem[];
}): number {
  let count = 0;
  if (res.openingText?.trim()) count += 1;
  for (const qb of res.questionBlocks) {
    if (qb.beforeText?.trim()) count += 1;
    if (qb.afterText?.trim()) count += 1;
  }
  if (res.closingText?.trim()) count += 1;
  return count;
}

export function parsePastedQuizText(
  rawText: string,
  options?: {
    defaultCategory?: QuizCategoryId;
    idPrefix?: string;
  }
): ParsedQuizTextResult {
  const trimmed = (rawText || '').trim();
  if (!trimmed) {
    return {
      questionBlocks: [],
      questions: [],
      warnings: [],
      answersDetectedCount: 0,
      unansweredCount: 0,
      narrationBlocksCount: 0,
      source: 'local',
    };
  }

  const lines = preprocessQuizText(trimmed);

  // Separate optional trailing Answer Key section ("Réponses :", "Corrigé :", etc.)
  let mainLines = lines;
  let trailingKey = new Map<number, string>();
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (TRAILING_ANSWER_HEADER_RE.test(line)) {
      const rest = lines.slice(i + 1).filter(Boolean);
      if (rest.length > 0) {
        trailingKey = parseTrailingAnswerKey(rest);
        mainLines = lines.slice(0, i);
        break;
      }
    }
    const inlineKeyHeader = line.match(
      /^(?:\*{1,2})?(?:R[eé]ponses|Bonnes\s+r[eé]ponses|Corrig[eé]s?|Corrections?|Solutions?)\s*[:\-–]\s*(.+)$/i
    );
    if (
      inlineKeyHeader &&
      /\d{1,3}\s*[).:\-–=]\s*[A-Da-d1-4]/i.test(inlineKeyHeader[1])
    ) {
      trailingKey = parseTrailingAnswerKey([
        inlineKeyHeader[1],
        ...lines.slice(i + 1).filter(Boolean),
      ]);
      mainLines = lines.slice(0, i);
      break;
    }
  }

  let quizTitle: string | undefined;
  let openingText: string | undefined;
  let closingText: string | undefined;
  let pendingBeforeText: string | null = null;
  let activeNarrationMode:
    | 'opening'
    | 'before'
    | 'after'
    | 'closing'
    | null = null;

  const blocks: DraftQuestionBlock[] = [];
  let current: DraftQuestionBlock | null = null;

  const commitCurrent = () => {
    if (!current) return;
    if (current.question.trim() && current.options.length > 0) {
      blocks.push(current);
      current = null;
    } else if (
      blocks.length === 0 &&
      current.options.length === 0 &&
      current.question.trim() &&
      !current.question.trim().endsWith('?')
    ) {
      // Leading prose block before Question 1 (separated by blank line) -> treat as video opening
      openingText = appendTextSegment(openingText, current.question);
      current = null;
    } else {
      current = null;
    }
  };

  for (let i = 0; i < mainLines.length; i++) {
    const line = mainLines[i];
    if (!line) {
      activeNarrationMode = null;
      if (current && current.options.length >= 2) {
        commitCurrent();
      } else if (
        current &&
        blocks.length === 0 &&
        current.options.length === 0 &&
        !current.question.trim().endsWith('?')
      ) {
        commitCurrent();
      }
      continue;
    }

    // 0A. Explicit Title ("Titre : ..." or "# ...") before questions
    if (!quizTitle && blocks.length === 0 && !current) {
      const titleMatch = line.match(TITLE_LINE_RE);
      if (titleMatch && titleMatch[1].trim()) {
        quizTitle = stripMarkdownFormatting(titleMatch[1]).slice(0, 44);
        activeNarrationMode = null;
        continue;
      }
      const mdTitleMatch = line.match(MARKDOWN_TITLE_RE);
      if (mdTitleMatch && mdTitleMatch[1].trim()) {
        quizTitle = stripMarkdownFormatting(mdTitleMatch[1]).slice(0, 44);
        activeNarrationMode = null;
        continue;
      }
    }

    // 0B. Opening narration tag ("Ouverture :", "Intro :", "[OUVERTURE]", "Hook :", etc.)
    const openMatch = line.match(OPENING_LINE_RE);
    if (openMatch && blocks.length === 0 && !current) {
      const content = openMatch[1]?.trim() || '';
      if (content) {
        openingText = appendTextSegment(openingText, content);
      }
      activeNarrationMode = 'opening';
      continue;
    }

    // 0C. Closing narration tag ("Clôture :", "Fin :", "[FIN]", "Outro :", etc.)
    const closeMatch = line.match(CLOSING_LINE_RE);
    if (closeMatch) {
      commitCurrent();
      const content = closeMatch[1]?.trim() || '';
      if (content) {
        closingText = appendTextSegment(closingText, content);
      }
      activeNarrationMode = 'closing';
      continue;
    }

    // 0D. Before-question tag ("Avant Q1 :", "Transition :", "[AVANT]", etc.)
    const beforeMatch = line.match(BEFORE_QUESTION_LINE_RE);
    if (beforeMatch) {
      commitCurrent();
      const content = beforeMatch[1]?.trim() || '';
      if (content) {
        pendingBeforeText = appendTextSegment(pendingBeforeText, content);
      }
      activeNarrationMode = 'before';
      continue;
    }

    // 0E. After-question tag ("Après Q1 :", "Anecdote :", "[APRÈS]", etc.)
    const afterMatch = line.match(AFTER_QUESTION_LINE_RE);
    if (afterMatch) {
      const content = afterMatch[1]?.trim() || '';
      if (current && current.options.length > 0) {
        if (content) {
          current.afterText = appendTextSegment(current.afterText, content);
        }
        activeNarrationMode = 'after';
        continue;
      }
      if (blocks.length > 0) {
        const last = blocks[blocks.length - 1];
        if (content) {
          last.afterText = appendTextSegment(last.afterText, content);
        }
        activeNarrationMode = 'after';
        continue;
      }
    }

    // 1. Answer line ("Réponse : B", "Bonne réponse : ...")
    const ansMatch = line.match(ANSWER_LINE_RE);
    if (ansMatch && current && current.options.length > 0) {
      current.answerRaw = ansMatch[1].trim();
      activeNarrationMode = null;
      continue;
    }

    // 2. Explanation line ("Explication : ...", "Source : ...")
    const expMatch = line.match(EXPLANATION_LINE_RE);
    if (expMatch && current) {
      current.explanation = stripMarkdownFormatting(expMatch[1]);
      activeNarrationMode = null;
      continue;
    }

    // 3. Explicit lettered option ("A) ...", "B. ...", "(C) ...")
    const optMatch = line.match(OPTION_PREFIX_RE);
    if (optMatch && current) {
      const cleanedOpt = cleanInlineCorrectMarker(optMatch[4]);
      if (current.options.length < 4 && cleanedOpt.text) {
        current.options.push(cleanedOpt);
        activeNarrationMode = null;
        continue;
      }
    }

    // 4. Bulleted or numbered sub-option
    const bulletMatch = line.match(BULLET_OPTION_RE);
    if (
      bulletMatch &&
      current &&
      current.question &&
      current.options.length < 4 &&
      !current.answerRaw
    ) {
      const cleanedOpt = cleanInlineCorrectMarker(bulletMatch[1]);
      if (cleanedOpt.text) {
        current.options.push(cleanedOpt);
        activeNarrationMode = null;
        continue;
      }
    }

    const numMatch = line.match(NUMBERED_ITEM_RE);
    if (
      numMatch &&
      current &&
      current.question &&
      !current.answerRaw &&
      current.options.length < 4 &&
      Number(numMatch[1]) === current.options.length + 1 &&
      !numMatch[2].trim().endsWith('?')
    ) {
      const nextLineIsLetteredOption =
        i + 1 < mainLines.length && OPTION_PREFIX_RE.test(mainLines[i + 1] || '');
      if (!nextLineIsLetteredOption) {
        const cleanedOpt = cleanInlineCorrectMarker(numMatch[2]);
        if (cleanedOpt.text) {
          current.options.push(cleanedOpt);
          activeNarrationMode = null;
          continue;
        }
      }
    }

    // 5. Explicit Question label ("Question 1 : ...", "Q2. ...") or Numbered Question ("1. ...")
    const qLabelMatch = line.match(QUESTION_LABEL_RE);
    if (qLabelMatch) {
      commitCurrent();
      activeNarrationMode = null;
      current = {
        numberHint: qLabelMatch[1] ? Number(qLabelMatch[1]) : null,
        question: stripMarkdownFormatting(qLabelMatch[2]),
        options: [],
        answerRaw: null,
        explanation: null,
        beforeText: pendingBeforeText,
        afterText: null,
      };
      pendingBeforeText = null;
      continue;
    }

    if (numMatch) {
      commitCurrent();
      activeNarrationMode = null;
      current = {
        numberHint: Number(numMatch[1]),
        question: stripMarkdownFormatting(numMatch[2]),
        options: [],
        answerRaw: null,
        explanation: null,
        beforeText: pendingBeforeText,
        afterText: null,
      };
      pendingBeforeText = null;
      continue;
    }

    // 6. Multi-line continuation of an active narration section (opening / before / after / closing)
    if (activeNarrationMode === 'opening' && !current) {
      openingText = appendTextSegment(openingText, line);
      continue;
    }
    if (activeNarrationMode === 'before' && !current) {
      pendingBeforeText = appendTextSegment(pendingBeforeText, line);
      continue;
    }
    if (activeNarrationMode === 'after') {
      const target =
        current && current.options.length > 0
          ? current
          : blocks[blocks.length - 1];
      if (target) {
        target.afterText = appendTextSegment(target.afterText, line);
        continue;
      }
    }
    if (activeNarrationMode === 'closing') {
      closingText = appendTextSegment(closingText, line);
      continue;
    }

    // 7. Plain question line (or continuation of question text before options appear)
    if (current && current.options.length === 0 && !current.answerRaw) {
      current.question = `${current.question} ${stripMarkdownFormatting(line)}`.trim();
      continue;
    }

    // 8. Check if trailing line(s) after >= 1 complete question have NO options following -> closing remarks
    if (blocks.length > 0 && !current) {
      const remainingChunk: string[] = [];
      let j = i;
      let looksLikeQuestionWithOptions = false;
      while (j < mainLines.length && mainLines[j]) {
        const probe = mainLines[j];
        if (
          OPTION_PREFIX_RE.test(probe) ||
          BULLET_OPTION_RE.test(probe) ||
          QUESTION_LABEL_RE.test(probe) ||
          NUMBERED_ITEM_RE.test(probe) ||
          BEFORE_QUESTION_LINE_RE.test(probe) ||
          AFTER_QUESTION_LINE_RE.test(probe)
        ) {
          looksLikeQuestionWithOptions = true;
          break;
        }
        remainingChunk.push(probe);
        j++;
      }
      if (!looksLikeQuestionWithOptions && remainingChunk.length > 0) {
        // Also ensure later lines after a blank don't turn out to be options for this chunk
        const nextNonBlank = mainLines.slice(j).find(Boolean) || '';
        const nextIsOption =
          OPTION_PREFIX_RE.test(nextNonBlank) || BULLET_OPTION_RE.test(nextNonBlank);
        if (!nextIsOption && !remainingChunk.join(' ').trim().endsWith('?')) {
          closingText = appendTextSegment(closingText, remainingChunk.join(' '));
          i = j - 1;
          activeNarrationMode = 'closing';
          continue;
        }
      }
    }

    // Otherwise start a fresh question block
    commitCurrent();
    activeNarrationMode = null;
    current = {
      numberHint: null,
      question: stripMarkdownFormatting(line),
      options: [],
      answerRaw: null,
      explanation: null,
      beforeText: pendingBeforeText,
      afterText: null,
    };
    pendingBeforeText = null;
  }

  commitCurrent();

  // If a pending beforeText remained with no subsequent question and there are existing questions, ignore or attach safely
  const warnings: string[] = [];
  let answersDetectedCount = 0;
  let unansweredCount = 0;
  const idPrefix = options?.idPrefix || `pasted_${Date.now().toString(36)}`;

  const questionBlocks: ParsedQuizQuestionItem[] = blocks.map((block, idx) => {
    const optionTexts = block.options.map((o) => o.text).slice(0, 4);
    const paddedOptions: [string, string, string, string] = [
      optionTexts[0] || 'Option A',
      optionTexts[1] || 'Option B',
      optionTexts[2] || (optionTexts.length >= 2 ? '—' : 'Option C'),
      optionTexts[3] || (optionTexts.length >= 2 ? '—' : 'Option D'),
    ];

    if (block.options.length < 4) {
      warnings.push(
        `Question ${idx + 1} : ${block.options.length} proposition(s) détectée(s) sur 4.`
      );
    }

    let resolvedCorrect: 0 | 1 | 2 | 3 | null = null;

    const inlineIdx = block.options.findIndex((o) => o.isMarkedCorrect);
    if (inlineIdx >= 0 && inlineIdx <= 3) {
      resolvedCorrect = inlineIdx as 0 | 1 | 2 | 3;
    }

    if (resolvedCorrect === null && block.answerRaw) {
      resolvedCorrect = resolveAnswerIndex(block.answerRaw, optionTexts);
    }

    if (resolvedCorrect === null) {
      const keyLookupNum = block.numberHint ?? idx + 1;
      const keyVal = trailingKey.get(keyLookupNum);
      if (keyVal) {
        resolvedCorrect = resolveAnswerIndex(keyVal, optionTexts);
      }
    }

    if (resolvedCorrect !== null) {
      answersDetectedCount += 1;
    } else {
      unansweredCount += 1;
      resolvedCorrect = 0;
    }

    const category =
      options?.defaultCategory ||
      inferQuizCategoryFromText(`${block.question} ${optionTexts.join(' ')}`);

    const normalizedQuestion = normalizeQuizQuestion(
      {
        id: `${idPrefix}_${idx + 1}`,
        category,
        question: block.question,
        options: paddedOptions,
        correctIndex: resolvedCorrect,
        explanation: block.explanation || undefined,
      },
      idx
    );

    return {
      question: normalizedQuestion,
      beforeText: block.beforeText?.trim() || undefined,
      beforeShowOnScreen: block.beforeText?.trim() ? true : undefined,
      afterText: block.afterText?.trim() || undefined,
      afterShowOnScreen: block.afterText?.trim() ? true : undefined,
    };
  });

  const questions = questionBlocks.map((qb) => qb.question);
  const narrationBlocksCount = countNarrationBlocks({
    openingText,
    closingText,
    questionBlocks,
  });

  return {
    quizTitle: quizTitle?.trim() || undefined,
    openingText: openingText?.trim() || undefined,
    openingShowOnScreen: openingText?.trim() ? true : undefined,
    closingText: closingText?.trim() || undefined,
    closingShowOnScreen: closingText?.trim() ? true : undefined,
    questionBlocks,
    questions,
    warnings,
    answersDetectedCount,
    unansweredCount,
    narrationBlocksCount,
    source: 'local',
  };
}

/**
 * Normalizes and validates structured JSON returned by Gemini AI (/api/quiz-parse)
 * into a safe ParsedQuizTextResult ready to populate quiz questions + narration blocks.
 */
export function normalizeGeminiQuizScriptPayload(
  rawPayload: any,
  options?: {
    defaultCategory?: QuizCategoryId;
    idPrefix?: string;
  }
): ParsedQuizTextResult {
  const idPrefix = options?.idPrefix || `gemini_${Date.now().toString(36)}`;
  const rawQuestions = Array.isArray(rawPayload?.questions)
    ? rawPayload.questions
    : [];

  const warnings: string[] = [];
  let answersDetectedCount = 0;
  let unansweredCount = 0;

  const questionBlocks: ParsedQuizQuestionItem[] = rawQuestions
    .filter((item: any) => item && typeof item.question === 'string' && item.question.trim())
    .map((item: any, idx: number) => {
      const rawOpts = Array.isArray(item.options)
        ? item.options.map((o: any) => String(o || '').trim()).filter(Boolean)
        : [];
      const paddedOptions: [string, string, string, string] = [
        rawOpts[0] || 'Option A',
        rawOpts[1] || 'Option B',
        rawOpts[2] || (rawOpts.length >= 2 ? '—' : 'Option C'),
        rawOpts[3] || (rawOpts.length >= 2 ? '—' : 'Option D'),
      ];
      if (rawOpts.length < 4) {
        warnings.push(
          `Question ${idx + 1} : ${rawOpts.length} proposition(s) fournie(s).`
        );
      }

      const rawCorrectIdx = Number(item.correctIndex);
      let correctIndex: 0 | 1 | 2 | 3 = 0;
      if (
        Number.isInteger(rawCorrectIdx) &&
        rawCorrectIdx >= 0 &&
        rawCorrectIdx <= 3
      ) {
        correctIndex = rawCorrectIdx as 0 | 1 | 2 | 3;
        answersDetectedCount += 1;
      } else {
        unansweredCount += 1;
      }

      const validCategories: QuizCategoryId[] = [
        'piliers',
        'sira',
        'prophetes',
        'coran',
        'histoire',
      ];
      const rawCat = String(item.category || '').toLowerCase() as QuizCategoryId;
      const category = validCategories.includes(rawCat)
        ? rawCat
        : options?.defaultCategory ||
          inferQuizCategoryFromText(
            `${item.question} ${paddedOptions.join(' ')}`
          );

      const normalizedQuestion = normalizeQuizQuestion(
        {
          id: `${idPrefix}_${idx + 1}`,
          category,
          question: String(item.question).trim(),
          options: paddedOptions,
          correctIndex,
          explanation:
            typeof item.explanation === 'string' && item.explanation.trim()
              ? item.explanation.trim()
              : undefined,
        },
        idx
      );

      const beforeText =
        typeof item.beforeText === 'string' && item.beforeText.trim()
          ? item.beforeText.trim()
          : undefined;
      const afterText =
        typeof item.afterText === 'string' && item.afterText.trim()
          ? item.afterText.trim()
          : undefined;

      return {
        question: normalizedQuestion,
        beforeText,
        beforeShowOnScreen:
          beforeText !== undefined ? item.beforeShowOnScreen !== false : undefined,
        afterText,
        afterShowOnScreen:
          afterText !== undefined ? item.afterShowOnScreen !== false : undefined,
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

  const narrationBlocksCount = countNarrationBlocks({
    openingText,
    closingText,
    questionBlocks,
  });

  return {
    quizTitle,
    openingText,
    openingShowOnScreen:
      openingText !== undefined
        ? rawPayload?.openingShowOnScreen !== false
        : undefined,
    closingText,
    closingShowOnScreen:
      closingText !== undefined
        ? rawPayload?.closingShowOnScreen !== false
        : undefined,
    questionBlocks,
    questions: questionBlocks.map((qb) => qb.question),
    warnings,
    answersDetectedCount,
    unansweredCount,
    narrationBlocksCount,
    source: 'gemini',
  };
}

export const SAMPLE_PASTE_QUIZ_TEXT = `1. Quelle sourate est appelée « le cœur du Coran » selon une tradition répandue ?
A) Al-Fatiha
B) Yâ-Sîn
C) Al-Mulk
D) Ar-Rahman
Réponse : B
Explication : De nombreux savants rappellent l'importance de méditer la sourate Yâ-Sîn.

2. Combien de prières quotidiennes sont obligatoires pour le musulman ?
A) 3 prières
B) 5 prières ✅
C) 7 prières
D) 2 prières

3. Dans quelle ville se trouve la mosquée du Prophète ﷺ (Al-Masjid An-Nabawi) ?
- La Mecque
- Jérusalem
- Médine (Bonne réponse)
- Taëf`;

export const SAMPLE_FULL_SCRIPT_QUIZ_TEXT = `Titre : Quiz Islam — Défi Express
Ouverture : Assalamou alaykoum ! Es-tu prêt à réussir ce défi de 3 questions sur l'Islam ?

Avant Q1 : Première question, on commence avec le Noble Coran.
1. Quelle sourate est appelée « le cœur du Coran » ?
A) Al-Fatiha
B) Yâ-Sîn
C) Al-Mulk
D) Ar-Rahman
Réponse : B
Explication : De nombreux savants rappellent l'importance de méditer la sourate Yâ-Sîn.
Après Q1 : Ma sha Allah si tu as trouvé Yâ-Sîn dès le début !

Avant Q2 : Deuxième question, sur les piliers de la pratique quotidienne.
2. Combien de prières quotidiennes sont obligatoires pour le musulman ?
A) 3 prières
B) 5 prières ✅
C) 7 prières
D) 2 prières
Après Q2 : Bravo ! Les cinq prières sont le socle de la journée du croyant.

3. Dans quelle ville se trouve la mosquée du Prophète ﷺ (Al-Masjid An-Nabawi) ?
- La Mecque
- Jérusalem
- Médine (Bonne réponse)
- Taëf

Clôture : Qu'Allah augmente notre science ! Dis ton score sur 3 en commentaire.`;
