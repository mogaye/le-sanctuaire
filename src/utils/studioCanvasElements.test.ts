import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_STUDIO_CANVAS_ELEMENTS,
  clampCanvasOffsetPct,
  getStudioCanvasElementDescriptors,
  hasModifiedCanvasElements,
  normalizeCanvasElementsConfig,
  resetCanvasElementsConfig,
  resolveElementTranslationPx,
  serializeCanvasElementsConfig,
} from './studioCanvasElements';
import {
  MANDATORY_WATERMARK_BRAND,
  VideoCanvasRenderOptions,
  precomputeVideoCanvasLayout,
  renderVideoCanvasFrame,
} from './canvasVideoRenderer';
import { renderVoiceNoteCanvasFrame } from './voiceNoteCanvasRenderer';
import { DEFAULT_VOICE_NOTE_CONFIG, buildVoiceNoteTimeline } from './voiceNoteUtils';
import { renderQuizCanvasFrame } from './quizCanvasRenderer';
import { buildQuizTimeline } from './quizVideoUtils';
import { DEFAULT_QUIZ_DESIGN } from './quizDesignPresets';
import { buildContinuousTimeline, StudioAyahItem } from './mobileVideoStudioUtils';
import { normalizeSubtitleStyle, renderSubtitleOverlayOnCanvas } from './subtitleUtils';

function createTrackedCanvasContext() {
  const fillTexts: Array<{ text: string; x: number; y: number }> = [];
  const translates: Array<{ dx: number; dy: number }> = [];
  const fillRects: Array<{ x: number; y: number; w: number; h: number }> = [];

  const ctx: any = {
    font: '',
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    lineCap: 'butt',
    lineJoin: 'miter',
    textAlign: 'left',
    textBaseline: 'alphabetic',
    direction: 'ltr',
    globalAlpha: 1,
    shadowColor: '',
    shadowBlur: 0,
    shadowOffsetX: 0,
    shadowOffsetY: 0,
    imageSmoothingEnabled: true,
    imageSmoothingQuality: 'high',
    measureText: (txt: string) => ({ width: (txt || '').length * 10 }),
    fillText: (text: string, x: number, y: number) => {
      fillTexts.push({ text, x, y });
    },
    strokeText: () => {},
    fillRect: (x: number, y: number, w: number, h: number) => {
      fillRects.push({ x, y, w, h });
    },
    strokeRect: () => {},
    clearRect: () => {},
    createLinearGradient: () => ({ addColorStop: () => {} }),
    createRadialGradient: () => ({ addColorStop: () => {} }),
    beginPath: () => {},
    closePath: () => {},
    rect: () => {},
    roundRect: () => {},
    arc: () => {},
    ellipse: () => {},
    moveTo: () => {},
    lineTo: () => {},
    quadraticCurveTo: () => {},
    bezierCurveTo: () => {},
    translate: (dx: number, dy: number) => {
      translates.push({ dx, dy });
    },
    scale: () => {},
    rotate: () => {},
    stroke: () => {},
    fill: () => {},
    clip: () => {},
    save: () => {},
    restore: () => {},
    drawImage: () => {},
  };

  return {
    ctx: ctx as CanvasRenderingContext2D,
    fillTexts,
    translates,
    fillRects,
  };
}

test('studioCanvasElements clamps offsets, normalizes transforms, detects modifications, and resets cleanly', () => {
  assert.equal(clampCanvasOffsetPct(-110), -92);
  assert.equal(clampCanvasOffsetPct(115), 92);
  assert.equal(clampCanvasOffsetPct(12.36), 12.4);
  assert.equal(clampCanvasOffsetPct(NaN), 0);

  const normalized = normalizeCanvasElementsConfig({
    sound_bar: { visible: false, offsetX: 80, offsetY: -60 },
    main_text: { offsetY: 15 },
  });
  assert.equal(normalized.sound_bar.visible, false);
  assert.equal(normalized.sound_bar.offsetX, 80);
  assert.equal(normalized.sound_bar.offsetY, -60);
  assert.equal(normalized.main_text.visible, true);
  assert.equal(normalized.main_text.offsetY, 15);
  assert.equal(hasModifiedCanvasElements(normalized), true);
  assert.equal(hasModifiedCanvasElements(DEFAULT_STUDIO_CANVAS_ELEMENTS), false);

  const px = resolveElementTranslationPx(normalized.sound_bar, 1080, 1920);
  assert.equal(px.visible, false);
  assert.equal(px.dx, Math.round(0.8 * 1080));
  assert.equal(px.dy, Math.round(-0.6 * 1920));

  const reset = resetCanvasElementsConfig();
  assert.equal(hasModifiedCanvasElements(reset), false);
  assert.notEqual(
    serializeCanvasElementsConfig(normalized),
    serializeCanvasElementsConfig(reset)
  );
});

test('getStudioCanvasElementDescriptors lists all removable/movable elements for quran, voice_note, and quiz modes', () => {
  const voiceItems = getStudioCanvasElementDescriptors({
    mode: 'voice_note',
    hasVoiceHeader: true,
    hasVoiceMessage: true,
    hasVoiceFooter: true,
    hasWatermarkOrLogo: true,
  });
  assert.deepEqual(
    voiceItems.map((d) => d.id),
    ['header', 'main_text', 'sound_bar', 'footer', 'watermark']
  );

  const quranItems = getStudioCanvasElementDescriptors({
    mode: 'quran',
    showSurahHeader: true,
    hasCustomOverlayText: true,
    hasWatermarkOrLogo: true,
  });
  assert.deepEqual(
    quranItems.map((d) => d.id),
    ['header', 'main_text', 'custom_overlay', 'watermark']
  );

  const quizItems = getStudioCanvasElementDescriptors({
    mode: 'quiz',
    showSurahHeader: true,
    hasWatermarkOrLogo: true,
  });
  assert.deepEqual(
    quizItems.map((d) => d.id),
    ['header', 'main_text', 'watermark']
  );
});

test('renderVideoCanvasFrame (Quran) hides and translates header, center main_text, custom_overlay, and watermark', () => {
  const ayahs: StudioAyahItem[] = [
    {
      num: 1,
      ar: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
      tr: 'Bismi Allahi alrrahmani alrraheemi',
      fr: 'Au nom d’Allah, le Tout Miséricordieux',
    },
  ];
  const timeline = buildContinuousTimeline(ayahs, [4], 1);
  const baseOpts: VideoCanvasRenderOptions = {
    width: 1080,
    height: 1920,
    surahName: 'Al-Fatiha',
    surahNumber: 1,
    startAyah: 1,
    endAyah: 1,
    isLightSurface: false,
    bgImage: null,
    showArabic: true,
    useTajweed: false,
    showPhonetics: false,
    showFrench: true,
    showSurahHeader: true,
    textScale: 'standard',
    flowMode: 'teleprompter',
    reciterName: 'Al-Afasy',
    showWatermark: true,
    customOverlayText: 'Rappel du jour',
  };

  const layoutHelper = createTrackedCanvasContext();
  const layout = precomputeVideoCanvasLayout(layoutHelper.ctx, ayahs, baseOpts);

  // 1) All elements hidden
  const hiddenRun = createTrackedCanvasContext();
  renderVideoCanvasFrame(hiddenRun.ctx, layout, timeline, 1.0, {
    ...baseOpts,
    canvasElements: normalizeCanvasElementsConfig({
      header: { visible: false },
      main_text: { visible: false },
      custom_overlay: { visible: false },
      watermark: { visible: false },
    }),
  });
  assert.equal(hiddenRun.fillTexts.some((t) => t.text.includes('Al-Fatiha')), false);
  assert.equal(hiddenRun.fillTexts.some((t) => t.text.includes('Au nom')), false);
  assert.equal(hiddenRun.fillTexts.some((t) => t.text.includes('Rappel du jour')), false);
  assert.equal(hiddenRun.fillTexts.some((t) => t.text === MANDATORY_WATERMARK_BRAND), false);

  // 2) Translated center verses, header, overlay, and watermark
  const movedRun = createTrackedCanvasContext();
  renderVideoCanvasFrame(movedRun.ctx, layout, timeline, 1.0, {
    ...baseOpts,
    canvasElements: normalizeCanvasElementsConfig({
      header: { offsetX: 10, offsetY: 5 },
      main_text: { offsetX: -15, offsetY: 20 },
      custom_overlay: { offsetX: 12, offsetY: -18 },
      watermark: { offsetX: -20, offsetY: -10 },
    }),
  });
  assert.ok(movedRun.fillTexts.some((t) => t.text.includes('Al-Fatiha')));
  assert.ok(movedRun.fillTexts.some((t) => t.text.includes('Au nom')));
  assert.ok(movedRun.fillTexts.some((t) => t.text.includes('Rappel du jour')));
  assert.ok(movedRun.fillTexts.some((t) => t.text === MANDATORY_WATERMARK_BRAND));
  assert.ok(movedRun.translates.some((t) => t.dx === 108 && t.dy === 96));
  assert.ok(movedRun.translates.some((t) => t.dx === -162 && t.dy === 384));
  assert.ok(movedRun.translates.some((t) => t.dx === 130 && t.dy === -346));
  assert.ok(movedRun.translates.some((t) => t.dx === -216 && t.dy === -192));
});

test('renderVoiceNoteCanvasFrame hides and translates sound_bar, main_text, header, footer, and watermark', () => {
  const timeline = buildVoiceNoteTimeline(20, 1);
  const baseOpts: VideoCanvasRenderOptions = {
    width: 1080,
    height: 1920,
    surahName: 'Note Audio',
    surahNumber: 1,
    startAyah: 1,
    endAyah: 1,
    isLightSurface: false,
    bgImage: null,
    showArabic: false,
    useTajweed: false,
    showPhonetics: false,
    showFrench: false,
    showSurahHeader: false,
    textScale: 'standard',
    flowMode: 'teleprompter',
    reciterName: '',
    showWatermark: true,
  };
  const cfg = {
    voiceNote: {
      ...DEFAULT_VOICE_NOTE_CONFIG,
      headerLabel: 'RAPPEL DU SOIR',
      messageText: 'Patience et prière',
      footerLabel: '@moncompte',
      waveStyle: 'mystery_aura' as const,
    },
    peaks: [0.3, 0.8, 0.5, 0.9],
    durationSec: 20,
    paceMultiplier: 1,
  };

  // 1) All elements hidden
  const hiddenRun = createTrackedCanvasContext();
  renderVoiceNoteCanvasFrame(hiddenRun.ctx, cfg, timeline, 5.0, {
    ...baseOpts,
    canvasElements: normalizeCanvasElementsConfig({
      header: { visible: false },
      main_text: { visible: false },
      sound_bar: { visible: false },
      footer: { visible: false },
      watermark: { visible: false },
    }),
  });
  assert.equal(hiddenRun.fillTexts.some((t) => t.text === 'RAPPEL DU SOIR'), false);
  assert.equal(hiddenRun.fillTexts.some((t) => t.text.includes('Patience')), false);
  assert.equal(hiddenRun.fillTexts.some((t) => t.text === '1x'), false);
  assert.equal(hiddenRun.fillTexts.some((t) => t.text === '0:05'), false);
  assert.equal(hiddenRun.fillTexts.some((t) => t.text === '@moncompte'), false);
  assert.equal(hiddenRun.fillTexts.some((t) => t.text === MANDATORY_WATERMARK_BRAND), false);

  // 2) Translated sound bar & centered text
  const movedRun = createTrackedCanvasContext();
  renderVoiceNoteCanvasFrame(movedRun.ctx, cfg, timeline, 5.0, {
    ...baseOpts,
    canvasElements: normalizeCanvasElementsConfig({
      sound_bar: { offsetX: 20, offsetY: -15 },
      main_text: { offsetX: -10, offsetY: 12 },
    }),
  });
  assert.ok(movedRun.fillTexts.some((t) => t.text === '0:05'));
  assert.ok(movedRun.fillTexts.some((t) => t.text.includes('Patience')));
  assert.ok(movedRun.translates.some((t) => t.dx === 216 && t.dy === -288));
  assert.ok(movedRun.translates.some((t) => t.dx === -108 && t.dy === 230));

  // 3) Extreme cross-canvas repositioning of header and footer (up to ±92%)
  const crossMovedRun = createTrackedCanvasContext();
  renderVoiceNoteCanvasFrame(crossMovedRun.ctx, cfg, timeline, 5.0, {
    ...baseOpts,
    canvasElements: normalizeCanvasElementsConfig({
      header: { offsetX: -35, offsetY: 65 },
      footer: { offsetX: 35, offsetY: -65 },
    }),
  });
  assert.ok(crossMovedRun.fillTexts.some((t) => t.text === 'RAPPEL DU SOIR'));
  assert.ok(crossMovedRun.fillTexts.some((t) => t.text === '@moncompte'));
  assert.ok(crossMovedRun.translates.some((t) => t.dx === -378 && t.dy === 1248));
  assert.ok(crossMovedRun.translates.some((t) => t.dx === 378 && t.dy === -1248));
});

test('renderQuizCanvasFrame hides and translates quiz header, center main_text block, and watermark', () => {
  const questions = [
    {
      id: 'q1',
      category: 'coran' as const,
      difficulty: 'facile' as const,
      question: 'Combien de sourates compte le Saint Coran ?',
      options: ['110', '114', '120', '99'] as [string, string, string, string],
      correctIndex: 1 as const,
      explanation: 'Le Saint Coran compte 114 sourates.',
    },
  ];
  const timeline = buildQuizTimeline(questions, 8, 4, 1);
  const baseOpts: VideoCanvasRenderOptions = {
    width: 1080,
    height: 1920,
    surahName: 'Quiz Islam',
    surahNumber: 1,
    startAyah: 1,
    endAyah: 1,
    isLightSurface: false,
    bgImage: null,
    showArabic: false,
    useTajweed: false,
    showPhonetics: false,
    showFrench: false,
    showSurahHeader: true,
    textScale: 'standard',
    flowMode: 'teleprompter',
    reciterName: '',
    showWatermark: true,
  };
  const classicQuizCfg = {
    questions,
    quizTitle: 'MON QUIZ',
    thinkSec: 8,
    revealSec: 4,
    showExplanation: true,
    design: { ...DEFAULT_QUIZ_DESIGN, templateStyle: 'classic' as const },
  };

  const hiddenRun = createTrackedCanvasContext();
  renderQuizCanvasFrame(hiddenRun.ctx, classicQuizCfg, timeline, 2.0, {
    ...baseOpts,
    canvasElements: normalizeCanvasElementsConfig({
      header: { visible: false },
      main_text: { visible: false },
      watermark: { visible: false },
    }),
  });
  assert.equal(hiddenRun.fillTexts.some((t) => t.text.includes('MON QUIZ')), false);
  assert.equal(hiddenRun.fillTexts.some((t) => t.text.includes('114')), false);
  assert.equal(hiddenRun.fillTexts.some((t) => t.text === MANDATORY_WATERMARK_BRAND), false);

  const movedRun = createTrackedCanvasContext();
  renderQuizCanvasFrame(movedRun.ctx, classicQuizCfg, timeline, 2.0, {
    ...baseOpts,
    canvasElements: normalizeCanvasElementsConfig({
      header: { offsetX: 8, offsetY: 6 },
      main_text: { offsetX: -12, offsetY: 14 },
    }),
  });
  assert.ok(movedRun.fillTexts.some((t) => t.text.includes('114')));
  assert.ok(movedRun.translates.some((t) => t.dx === 86 && t.dy === 115));
  assert.ok(movedRun.translates.some((t) => t.dx === -130 && t.dy === 269));
});

test('subtitleUtils clamps offsetX and verticalOffsetPct and shifts rendered subtitle X coordinate', () => {
  const norm = normalizeSubtitleStyle({
    enabled: true,
    offsetX: 60,
    verticalOffsetPct: 45,
  });
  assert.equal(norm.offsetX, 45);
  assert.equal(norm.verticalOffsetPct, 45);

  const baseCtx = createTrackedCanvasContext();
  const movedCtx = createTrackedCanvasContext();
  const cues = [{ id: 's1', startSec: 0, endSec: 5, text: 'Bismillah' }];

  renderSubtitleOverlayOnCanvas(
    baseCtx.ctx,
    cues,
    2,
    normalizeSubtitleStyle({ enabled: true, offsetX: 0 }),
    1080,
    1920
  );
  renderSubtitleOverlayOnCanvas(
    movedCtx.ctx,
    cues,
    2,
    normalizeSubtitleStyle({ enabled: true, offsetX: 25 }),
    1080,
    1920
  );

  const baseText = baseCtx.fillTexts.find((t) => t.text.includes('Bismillah'));
  const movedText = movedCtx.fillTexts.find((t) => t.text.includes('Bismillah'));
  assert.ok(baseText && movedText);
  assert.equal(Math.round(movedText.x - baseText.x), Math.round(0.25 * 1080));
});
