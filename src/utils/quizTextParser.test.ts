import test from 'node:test';
import assert from 'node:assert/strict';
import {
  normalizeGeminiQuizScriptPayload,
  parsePastedQuizText,
  SAMPLE_FULL_SCRIPT_QUIZ_TEXT,
  SAMPLE_PASTE_QUIZ_TEXT,
} from './quizTextParser';

test('parsePastedQuizText parses sample multi-format quiz accurately', () => {
  const result = parsePastedQuizText(SAMPLE_PASTE_QUIZ_TEXT);
  assert.equal(result.questions.length, 3);
  assert.equal(result.answersDetectedCount, 3);
  assert.equal(result.unansweredCount, 0);

  assert.equal(
    result.questions[0].question,
    'Quelle sourate est appelée « le cœur du Coran » selon une tradition répandue ?'
  );
  assert.deepEqual(result.questions[0].options, [
    'Al-Fatiha',
    'Yâ-Sîn',
    'Al-Mulk',
    'Ar-Rahman',
  ]);
  assert.equal(result.questions[0].correctIndex, 1);
  assert.ok(result.questions[0].explanation?.includes('Yâ-Sîn'));

  assert.equal(result.questions[1].correctIndex, 1);
  assert.deepEqual(result.questions[1].options, [
    '3 prières',
    '5 prières',
    '7 prières',
    '2 prières',
  ]);

  assert.equal(result.questions[2].correctIndex, 2);
  assert.deepEqual(result.questions[2].options, [
    'La Mecque',
    'Jérusalem',
    'Médine',
    'Taëf',
  ]);
});

test('parsePastedQuizText supports single-line inline options and Markdown formatting', () => {
  const input = `
**Q1 : Quel prophète a construit l'arche ?** A) Moussa B) Nouh C) Ibrahim D) Issa Réponse : Nouh
2. Quel mois précède Chawwâl ? A) Rajab | B) Cha'ban | C) Ramadan | D) Muharram | Bonne réponse : C
`;
  const result = parsePastedQuizText(input);
  assert.equal(result.questions.length, 2);
  assert.equal(result.questions[0].question, "Quel prophète a construit l'arche ?");
  assert.deepEqual(result.questions[0].options, ['Moussa', 'Nouh', 'Ibrahim', 'Issa']);
  assert.equal(result.questions[0].correctIndex, 1);

  assert.equal(result.questions[1].question, 'Quel mois précède Chawwâl ?');
  assert.deepEqual(result.questions[1].options, [
    'Rajab',
    "Cha'ban",
    'Ramadan',
    'Muharram',
  ]);
  assert.equal(result.questions[1].correctIndex, 2);
});

test('parsePastedQuizText supports trailing answer key section (Corrigé)', () => {
  const input = `
1. Combien de sourates compte le Coran ?
A) 110
B) 114
C) 120
D) 99

2. Quelle est la première sourate du Coran ?
A) Al-Baqarah
B) An-Nas
C) Al-Fatiha
D) Al-Ikhlas

Corrigé :
1. B
2. C
`;
  const result = parsePastedQuizText(input);
  assert.equal(result.questions.length, 2);
  assert.equal(result.answersDetectedCount, 2);
  assert.equal(result.questions[0].correctIndex, 1);
  assert.equal(result.questions[1].correctIndex, 2);
});

test('parsePastedQuizText handles numbered sub-options and inline asterisk marker', () => {
  const input = `
Quel ange a transmis la Révélation au Prophète ﷺ ?
1) Mikail
2) Israfil
3) Jibril *
4) Malik
`;
  const result = parsePastedQuizText(input);
  assert.equal(result.questions.length, 1);
  assert.deepEqual(result.questions[0].options, [
    'Mikail',
    'Israfil',
    'Jibril',
    'Malik',
  ]);
  assert.equal(result.questions[0].correctIndex, 2);
  assert.equal(result.answersDetectedCount, 1);
});

test('parsePastedQuizText parses full script with title, opening, before/after question blocks, and closing', () => {
  const result = parsePastedQuizText(SAMPLE_FULL_SCRIPT_QUIZ_TEXT);
  assert.equal(result.quizTitle, 'Quiz Islam — Défi Express');
  assert.ok(result.openingText?.includes('Assalamou alaykoum'));
  assert.equal(result.openingShowOnScreen, true);
  assert.ok(result.closingText?.includes("Qu'Allah augmente notre science"));
  assert.equal(result.closingShowOnScreen, true);

  assert.equal(result.questionBlocks.length, 3);
  assert.equal(result.questions.length, 3);
  assert.equal(result.narrationBlocksCount, 6);

  assert.ok(result.questionBlocks[0].beforeText?.includes('Noble Coran'));
  assert.ok(result.questionBlocks[0].afterText?.includes('Yâ-Sîn'));
  assert.ok(result.questionBlocks[1].beforeText?.includes('pratique quotidienne'));
  assert.ok(result.questionBlocks[1].afterText?.includes('cinq prières'));
  assert.equal(result.questionBlocks[2].beforeText, undefined);
  assert.equal(result.questionBlocks[2].afterText, undefined);
});

test('normalizeGeminiQuizScriptPayload validates structured AI output and narration blocks', () => {
  const result = normalizeGeminiQuizScriptPayload({
    quizTitle: 'Défi Prophètes',
    openingText: 'Bienvenue dans ce nouveau quiz !',
    openingShowOnScreen: true,
    closingText: 'Partage ton score en commentaire.',
    closingShowOnScreen: false,
    questions: [
      {
        category: 'prophetes',
        beforeText: 'Première étape sur les prophètes.',
        question: 'Quel prophète fut éprouvé par le grand poisson ?',
        options: ['Nouh', 'Younous', 'Moussa', 'Issa'],
        correctIndex: 1,
        explanation: 'Younous (Jonas) invoqua Allah dans les ténèbres.',
        afterText: 'Une invocation célèbre du Coran !',
      },
      {
        question: 'Combien de piliers compte la foi (Îmân) ?',
        options: ['5', '6'],
        correctIndex: 99, // invalid index triggers unanswered fallback
      },
    ],
  });

  assert.equal(result.source, 'gemini');
  assert.equal(result.quizTitle, 'Défi Prophètes');
  assert.equal(result.openingText, 'Bienvenue dans ce nouveau quiz !');
  assert.equal(result.openingShowOnScreen, true);
  assert.equal(result.closingText, 'Partage ton score en commentaire.');
  assert.equal(result.closingShowOnScreen, false);

  assert.equal(result.questionBlocks.length, 2);
  assert.equal(result.narrationBlocksCount, 4);
  assert.equal(result.answersDetectedCount, 1);
  assert.equal(result.unansweredCount, 1);
  assert.equal(result.questionBlocks[0].question.correctIndex, 1);
  assert.equal(result.questionBlocks[0].beforeText, 'Première étape sur les prophètes.');
  assert.equal(result.questionBlocks[0].afterText, 'Une invocation célèbre du Coran !');
  assert.equal(result.questionBlocks[1].question.correctIndex, 0);
  assert.equal(result.warnings.length, 1);
});

test('parsePastedQuizText returns empty result for blank text without crashing', () => {
  const result = parsePastedQuizText('   \n  ');
  assert.equal(result.questions.length, 0);
  assert.equal(result.warnings.length, 0);
});
