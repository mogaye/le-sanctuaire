import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_VOICE_NOTE_CONFIG,
  VOICE_NOTE_THEMES,
  buildVoiceNoteExportFilename,
  buildVoiceNoteTimeline,
  extractWaveformPeaksFromChannelData,
  formatVoiceNoteElapsedTime,
  isSupportedVoiceAudioFile,
  resampleWaveformPeaks,
} from './voiceNoteUtils';
import { renderVoiceNoteCanvasFrame } from './voiceNoteCanvasRenderer';
import {
  MANDATORY_WATERMARK_BRAND,
  VideoCanvasRenderOptions,
} from './canvasVideoRenderer';

function createMockVoiceNoteCanvasContext() {
  const fillTexts: Array<{ text: string; x: number; y: number; fillStyle: string }> = [];
  const fillRects: Array<{ x: number; y: number; w: number; h: number }> = [];

  const ctx: any = {
    font: '',
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 1,
    textAlign: 'left',
    textBaseline: 'alphabetic',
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
    stroke: () => {},
    fill: () => {},
    clip: () => {},
    save: () => {},
    restore: () => {},
    drawImage: () => {},
  };

  return { ctx: ctx as CanvasRenderingContext2D, fillTexts, fillRects };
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

test('renderVoiceNoteCanvasFrame renders cleanly across Portrait (9:16), Landscape (16:9), and Square (1:1)', () => {
  const timeline = buildVoiceNoteTimeline(39, 1);
  const formats = [
    { width: 1080, height: 1920 }, // 9:16 portrait
    { width: 1920, height: 1080 }, // 16:9 landscape
    { width: 1080, height: 1080 }, // 1:1 square
  ];

  for (const theme of VOICE_NOTE_THEMES) {
    for (const fmt of formats) {
      const { ctx, fillTexts } = createMockVoiceNoteCanvasContext();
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
