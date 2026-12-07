import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_VOICE_NOTE_CONFIG,
  VOICE_NOTE_CARD_STYLES,
  VOICE_NOTE_FONT_STYLES,
  VOICE_NOTE_LAYOUT_STYLES,
  VOICE_NOTE_THEMES,
  VOICE_NOTE_WAVE_STYLES,
  buildVoiceNoteExportFilename,
  buildVoiceNoteTimeline,
  extractWaveformPeaksFromChannelData,
  extractWaveformPeaksFromVerseBuffers,
  formatVoiceNoteElapsedTime,
  isSupportedVoiceAudioFile,
  isVoiceNotePhotoTheme,
  normalizeVoiceNoteConfig,
  resampleWaveformPeaks,
  resolveActiveQuranVoiceVerse,
} from './voiceNoteUtils';
import { renderVoiceNoteCanvasFrame } from './voiceNoteCanvasRenderer';
import {
  MANDATORY_WATERMARK_BRAND,
  VideoCanvasRenderOptions,
} from './canvasVideoRenderer';
import { buildContinuousTimeline, StudioAyahItem } from './mobileVideoStudioUtils';

function createMockVoiceNoteCanvasContext() {
  const fillTexts: Array<{ text: string; x: number; y: number; fillStyle: string }> = [];
  const fillRects: Array<{ x: number; y: number; w: number; h: number }> = [];
  let strokeCount = 0;

  const ctx: any = {
    font: '',
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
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
      fillTexts.push({ text, x, y, fillStyle: String(ctx.fillStyle) });
    },
    fillRect: (x: number, y: number, w: number, h: number) => {
      fillRects.push({ x, y, w, h });
    },
    createLinearGradient: () => ({ addColorStop: () => {} }),
    createRadialGradient: () => ({ addColorStop: () => {} }),
    beginPath: () => {},
    closePath: () => {},
    rect: () => {},
    arc: () => {},
    moveTo: () => {},
    lineTo: () => {},
    quadraticCurveTo: () => {},
    stroke: () => {
      strokeCount++;
    },
    fill: () => {},
    clip: () => {},
    save: () => {},
    restore: () => {},
    drawImage: () => {},
  };

  return {
    ctx: ctx as CanvasRenderingContext2D,
    fillTexts,
    fillRects,
    getStrokeCount: () => strokeCount,
  };
}

test('extractWaveformPeaksFromChannelData produces normalized peaks matching dynamic energy', () => {
  const silent = new Float32Array(0);
  const fallback = extractWaveformPeaksFromChannelData(silent, 24);
  assert.equal(fallback.length, 24);
  assert.ok(fallback.every((v) => v >= 0.14 && v <= 1));

  // First half quiet, second half loud
  const samples = new Float32Array(4000);
  for (let i = 0; i < 2000; i++) samples[i] = 0.05 * Math.sin(i * 0.2);
  for (let i = 2000; i < 4000; i++) samples[i] = 0.9 * Math.sin(i * 0.2);

  const peaks = extractWaveformPeaksFromChannelData(samples, 40);
  assert.equal(peaks.length, 40);
  const firstQuarterAvg = peaks.slice(0, 10).reduce((a, b) => a + b, 0) / 10;
  const lastQuarterAvg = peaks.slice(30, 40).reduce((a, b) => a + b, 0) / 10;
  assert.ok(lastQuarterAvg > firstQuarterAvg, 'Louder region should yield taller waveform peaks');
  assert.ok(peaks.every((p) => p >= 0.14 && p <= 1.0));
});

test('extractWaveformPeaksFromVerseBuffers extracts unified waveform across multi-verse audio buffers', () => {
  const makeFakeBuf = (amp: number) =>
    ({
      sampleRate: 1000,
      duration: 2,
      length: 2000,
      numberOfChannels: 1,
      getChannelData: () => Float32Array.from({ length: 2000 }, (_, i) => amp * Math.sin(i * 0.3)),
    } as unknown as AudioBuffer);

  const ayahs: StudioAyahItem[] = [
    { num: 1, ar: 'A1', tr: 'T1', fr: 'F1' },
    { num: 2, ar: 'A2', tr: 'T2', fr: 'F2' },
  ];
  const tl = buildContinuousTimeline(ayahs, [2, 2], 1);
  const peaks = extractWaveformPeaksFromVerseBuffers(
    [
      { buffer: makeFakeBuf(0.2), trimStartSec: 0, effectiveDurationSec: 2 },
      { buffer: makeFakeBuf(0.8), trimStartSec: 0, effectiveDurationSec: 2 },
    ],
    tl,
    40
  );
  assert.equal(peaks.length, 40);
  assert.ok(peaks.every((p) => p >= 0.12 && p <= 1));
});

test('resampleWaveformPeaks cleanly resizes peak arrays to target bar count', () => {
  const resampled = resampleWaveformPeaks([0.2, 0.9, 0.4, 0.7], 16);
  assert.equal(resampled.length, 16);
  assert.ok(resampled.every((p) => p >= 0.12 && p <= 1.0));

  const fallback = resampleWaveformPeaks([], 20);
  assert.equal(fallback.length, 20);
});

test('formatVoiceNoteElapsedTime formats voice memo timestamps as M:SS and H:MM:SS', () => {
  assert.equal(formatVoiceNoteElapsedTime(0), '0:00');
  assert.equal(formatVoiceNoteElapsedTime(1.8), '0:01');
  assert.equal(formatVoiceNoteElapsedTime(39), '0:39');
  assert.equal(formatVoiceNoteElapsedTime(65), '1:05');
  assert.equal(formatVoiceNoteElapsedTime(3665), '1:01:05');
  assert.equal(formatVoiceNoteElapsedTime(-3), '0:00');
});

test('buildVoiceNoteTimeline adjusts totalDurationSec by paceMultiplier', () => {
  const normal = buildVoiceNoteTimeline(30, 1);
  assert.equal(normal.segments.length, 1);
  assert.equal(normal.totalDurationSec, 30);

  const faster = buildVoiceNoteTimeline(30, 1.5);
  assert.equal(faster.totalDurationSec, 20);
});

test('buildVoiceNoteExportFilename sanitizes title and preserves aspect + extension', () => {
  const filename = buildVoiceNoteExportFilename({
    title: 'Rappel Coran (Émouvant).m4a',
    aspectLabel: '16:9',
    extension: 'mp4',
    qualityId: '1080p',
  });
  assert.equal(filename, 'rappel-coran-emouvant-16x9-1080p.mp4');
});

test('isSupportedVoiceAudioFile accepts phone voice note mime types and extensions', () => {
  assert.equal(isSupportedVoiceAudioFile('Vocal_001.m4a', 'audio/mp4'), true);
  assert.equal(isSupportedVoiceAudioFile('WhatsApp Audio.opus', ''), true);
  assert.equal(isSupportedVoiceAudioFile('record.caf', 'application/octet-stream'), true);
  assert.equal(isSupportedVoiceAudioFile('recitation.mp3', 'audio/mpeg'), true);
  assert.equal(isSupportedVoiceAudioFile('document.pdf', 'application/pdf'), false);
});

test('normalizeVoiceNoteConfig defaults to borderless (sans contour) across photo themes', () => {
  const cfg = normalizeVoiceNoteConfig({ themeId: 'transparent_glass' });
  assert.equal(cfg.cardStyle, 'none');
  assert.equal(isVoiceNotePhotoTheme('sur_photo_clair'), true);
  assert.equal(isVoiceNotePhotoTheme('sur_photo_noir'), true);
  assert.equal(isVoiceNotePhotoTheme('transparent_glass'), true);
  assert.equal(isVoiceNotePhotoTheme('chat_light'), false);
});

test('renderVoiceNoteCanvasFrame draws borderless (zero contour strokes) across all 14 themes and 3 aspect ratios', () => {
  assert.ok(VOICE_NOTE_THEMES.length >= 14);
  const timeline = buildVoiceNoteTimeline(39, 1);
  const formats = [
    { width: 1080, height: 1920 }, // 9:16 portrait
    { width: 1920, height: 1080 }, // 16:9 landscape
    { width: 1080, height: 1080 }, // 1:1 square
  ];

  for (const theme of VOICE_NOTE_THEMES) {
    for (const fmt of formats) {
      const { ctx, fillTexts, getStrokeCount } = createMockVoiceNoteCanvasContext();
      const opts: VideoCanvasRenderOptions = {
        width: fmt.width,
        height: fmt.height,
        surahName: 'Note Audio',
        surahNumber: 1,
        startAyah: 1,
        endAyah: 1,
        isLightSurface: !theme.isDark,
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

      renderVoiceNoteCanvasFrame(
        ctx,
        {
          voiceNote: {
            ...DEFAULT_VOICE_NOTE_CONFIG,
            themeId: theme.id,
            cardStyle: 'none',
            footerLabel: '@lesanctuaire',
          },
          peaks: [0.3, 0.7, 0.9, 0.5, 0.8, 0.4, 0.6, 0.75],
          durationSec: 39,
          paceMultiplier: 1,
        },
        timeline,
        12.4,
        opts
      );

      assert.equal(getStrokeCount(), 0, `Theme ${theme.id} should never draw a box contour stroke`);
      assert.ok(fillTexts.some((t) => t.text === 'TODAY'), 'Header TODAY should be rendered');
      assert.ok(fillTexts.some((t) => t.text === '0:12'), 'Elapsed timer 0:12 should be rendered');
      assert.ok(fillTexts.some((t) => t.text === '1x'), 'Speed badge 1x should be rendered');
      assert.ok(
        fillTexts.some((t) => t.text === 'Show transcript'),
        'Transcript label should be rendered'
      );
      assert.ok(
        fillTexts.some((t) => t.text === MANDATORY_WATERMARK_BRAND),
        'Watermark brand should be rendered'
      );
    }
  }
});

test('renderVoiceNoteCanvasFrame renders all wave styles, layouts, fonts, and synchronized Quran verses', () => {
  const ayahs: StudioAyahItem[] = [
    {
      num: 1,
      ar: 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ',
      tr: 'Bismillaahir Rahmaanir Raheem',
      fr: 'Au nom d Allah, le Tout Misericordieux.',
    },
    {
      num: 2,
      ar: 'ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَالَمِينَ',
      tr: 'Alhamdu lillaahi Rabbil aalameen',
      fr: 'Louange a Allah, Seigneur de l univers.',
    },
  ];
  const quranTl = buildContinuousTimeline(ayahs, [4.5, 4.5], 1);
  assert.equal(resolveActiveQuranVoiceVerse(ayahs, quranTl, 5.2).ayah?.num, 2);

  for (const waveStyle of VOICE_NOTE_WAVE_STYLES.map((w) => w.id)) {
    for (const layoutStyle of VOICE_NOTE_LAYOUT_STYLES.map((l) => l.id)) {
      for (const fontStyle of VOICE_NOTE_FONT_STYLES.map((f) => f.id)) {
        for (const cardStyle of VOICE_NOTE_CARD_STYLES.map((c) => c.id)) {
          const { ctx, fillTexts } = createMockVoiceNoteCanvasContext();
          renderVoiceNoteCanvasFrame(
            ctx,
            {
              voiceNote: {
                ...DEFAULT_VOICE_NOTE_CONFIG,
                audioSource: 'quran',
                quranDisplayMode: 'verses',
                waveStyle,
                layoutStyle,
                fontStyle,
                cardStyle,
              },
              peaks: [0.35, 0.8, 0.55, 0.9, 0.45, 0.7],
              durationSec: quranTl.totalDurationSec,
              paceMultiplier: 1,
              quranAyahs: ayahs,
              surahName: 'Al-Fatiha',
            },
            quranTl,
            5.2,
            {
              width: 1080,
              height: 1920,
              surahName: 'Al-Fatiha',
              surahNumber: 1,
              startAyah: 1,
              endAyah: 2,
              isLightSurface: false,
              bgImage: null,
              showArabic: true,
              useTajweed: false,
              showPhonetics: true,
              showFrench: true,
              showSurahHeader: true,
              textScale: 'standard',
              flowMode: 'teleprompter',
              reciterName: 'Alafasy',
              showWatermark: true,
            }
          );

          assert.ok(
            fillTexts.some((t) => t.text.includes('AL-FATIHA') && t.text.includes('VERSET 2')),
            'Quran header should synchronize to current verse 2'
          );
          assert.ok(
            fillTexts.some((t) => t.text.includes('Alhamdu')),
            'Synchronized Quran phonetic text should render for verse 2'
          );
        }
      }
    }
  }
});
