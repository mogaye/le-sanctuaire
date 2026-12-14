import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_VOICE_NOTE_CONFIG,
  VOICE_NOTE_CARD_STYLES,
  VOICE_NOTE_FONT_STYLES,
  VOICE_NOTE_LAYOUT_STYLES,
  VOICE_NOTE_PLAYER_BUTTON_STYLES,
  VOICE_NOTE_THEMES,
  VOICE_NOTE_WAVE_STYLES,
  buildVoiceNoteExportFilename,
  buildVoiceNoteTimeline,
  extractLiveAudioEnvelopeFromVerseBuffers,
  extractWaveformPeaksFromChannelData,
  extractWaveformPeaksFromVerseBuffers,
  formatVoiceNoteElapsedTime,
  isFullAudioIntervalSelection,
  isSupportedVoiceAudioFile,
  isVoiceNotePhotoTheme,
  normalizeVoiceAudioIntervals,
  normalizeVoiceNoteConfig,
  parseTimeInputToSeconds,
  resampleWaveformPeaks,
  resolveActiveQuranVoiceVerse,
  resolvePagedTextFrame,
  sampleLiveAudioEnvelope,
  sliceDecodedSequenceByTimeIntervals,
  splitLongTextIntoTimedPages,
  suggestNextVoiceAudioInterval,
  wrapUnlimitedVideoTextLines,
} from './voiceNoteUtils';
import { renderVoiceNoteCanvasFrame } from './voiceNoteCanvasRenderer';
import {
  MANDATORY_WATERMARK_BRAND,
  VideoCanvasRenderOptions,
  precomputeVideoCanvasLayout,
  renderVideoCanvasFrame,
} from './canvasVideoRenderer';
import { buildContinuousTimeline, StudioAyahItem } from './mobileVideoStudioUtils';

function createMockVoiceNoteCanvasContext() {
  const fillTexts: Array<{ text: string; x: number; y: number; fillStyle: string }> = [];
  const fillRects: Array<{ x: number; y: number; w: number; h: number }> = [];
  let strokeCount = 0;
  let drawImageCount = 0;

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
    translate: () => {},
    stroke: () => {
      strokeCount++;
    },
    fill: () => {},
    clip: () => {},
    save: () => {},
    restore: () => {},
    drawImage: () => {
      drawImageCount++;
    },
  };

  return {
    ctx: ctx as CanvasRenderingContext2D,
    fillTexts,
    fillRects,
    getStrokeCount: () => strokeCount,
    getDrawImageCount: () => drawImageCount,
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

test('parseTimeInputToSeconds parses raw seconds, M:SS, and H:MM:SS cleanly', () => {
  assert.equal(parseTimeInputToSeconds('42'), 42);
  assert.equal(parseTimeInputToSeconds('1:30'), 90);
  assert.equal(parseTimeInputToSeconds('02:08'), 128);
  assert.equal(parseTimeInputToSeconds('1:02:05'), 3725);
  assert.equal(parseTimeInputToSeconds(''), null);
  assert.equal(parseTimeInputToSeconds('abc'), null);
  assert.equal(parseTimeInputToSeconds('-5'), null);
});

test('normalizeVoiceAudioIntervals, isFullAudioIntervalSelection, and suggestNextVoiceAudioInterval enforce valid spans', () => {
  const full = normalizeVoiceAudioIntervals(undefined, 45);
  assert.deepEqual(full, [{ id: 'iv_full', startSec: 0, endSec: 45 }]);
  assert.equal(isFullAudioIntervalSelection(full, 45), true);
  assert.equal(isFullAudioIntervalSelection([], 45), true);

  const clamped = normalizeVoiceAudioIntervals(
    [{ id: 'a', startSec: -4, endSec: 60 }, { id: 'b', startSec: 20, endSec: 20.1 }],
    45
  );
  assert.equal(clamped[0].startSec, 0);
  assert.equal(clamped[0].endSec, 45);
  assert.ok(clamped[1].endSec - clamped[1].startSec >= 0.5);
  assert.equal(isFullAudioIntervalSelection(clamped, 45), false);

  const suggested = suggestNextVoiceAudioInterval(
    [{ id: 's1', startSec: 2, endSec: 12 }],
    45
  );
  assert.equal(suggested.startSec, 12);
  assert.equal(suggested.endSec, 32);
});

test('sliceDecodedSequenceByTimeIntervals slices single phone audio across multiple intervals and pace', () => {
  const fakeBuffer = {
    sampleRate: 1000,
    duration: 40,
    length: 40000,
    numberOfChannels: 1,
    getChannelData: () => new Float32Array(40000),
  } as unknown as AudioBuffer;

  const decoded = [
    { ayahNum: 1, buffer: fakeBuffer, trimStartSec: 0, effectiveDurationSec: 40 },
  ];

  const single = sliceDecodedSequenceByTimeIntervals(
    decoded,
    undefined,
    [{ id: 'iv1', startSec: 10, endSec: 25 }],
    1
  );
  assert.equal(single.decodedItems.length, 1);
  assert.equal(single.decodedItems[0].trimStartSec, 10);
  assert.equal(single.decodedItems[0].effectiveDurationSec, 15);
  assert.equal(single.timeline.totalDurationSec, 15);

  const multi = sliceDecodedSequenceByTimeIntervals(
    decoded,
    undefined,
    [
      { id: 'iv1', startSec: 5, endSec: 13 },
      { id: 'iv2', startSec: 20, endSec: 28 },
    ],
    1.25
  );
  assert.equal(multi.decodedItems.length, 2);
  assert.equal(multi.decodedItems[0].trimStartSec, 5);
  assert.equal(multi.decodedItems[0].effectiveDurationSec, 8);
  assert.equal(multi.decodedItems[1].trimStartSec, 20);
  assert.equal(multi.decodedItems[1].effectiveDurationSec, 8);
  assert.equal(multi.timeline.segments.length, 2);
  assert.equal(multi.timeline.totalDurationSec, 12.8);
});

test('sliceDecodedSequenceByTimeIntervals maps multi-verse Quran buffers and synchronized ayahs across interval boundaries', () => {
  const makeBuf = (dur: number) =>
    ({
      sampleRate: 1000,
      duration: dur,
      length: dur * 1000,
      numberOfChannels: 1,
      getChannelData: () => new Float32Array(dur * 1000),
    } as unknown as AudioBuffer);

  const ayahs: StudioAyahItem[] = [
    { num: 1, ar: 'A1', tr: 'T1', fr: 'F1' },
    { num: 2, ar: 'A2', tr: 'T2', fr: 'F2' },
    { num: 3, ar: 'A3', tr: 'T3', fr: 'F3' },
  ];
  const decoded = [
    { ayahNum: 1, buffer: makeBuf(4), trimStartSec: 0, effectiveDurationSec: 4 },
    { ayahNum: 2, buffer: makeBuf(6), trimStartSec: 0, effectiveDurationSec: 6 },
    { ayahNum: 3, buffer: makeBuf(5), trimStartSec: 0, effectiveDurationSec: 5 },
  ];

  // Interval 1: 2s -> 8s (2s of verse 1 + 4s of verse 2)
  // Interval 2: 11s -> 14s (3s of verse 3)
  const res = sliceDecodedSequenceByTimeIntervals(
    decoded,
    ayahs,
    [
      { id: 'q1', startSec: 2, endSec: 8 },
      { id: 'q2', startSec: 11, endSec: 14 },
    ],
    1
  );

  assert.equal(res.decodedItems.length, 3);
  assert.equal(res.decodedItems[0].ayahNum, 1);
  assert.equal(res.decodedItems[0].trimStartSec, 2);
  assert.equal(res.decodedItems[0].effectiveDurationSec, 2);

  assert.equal(res.decodedItems[1].ayahNum, 2);
  assert.equal(res.decodedItems[1].trimStartSec, 0);
  assert.equal(res.decodedItems[1].effectiveDurationSec, 4);

  assert.equal(res.decodedItems[2].ayahNum, 3);
  assert.equal(res.decodedItems[2].trimStartSec, 1);
  assert.equal(res.decodedItems[2].effectiveDurationSec, 3);

  assert.deepEqual(
    res.ayahs.map((a) => a.num),
    [1, 2, 3]
  );
  assert.equal(res.timeline.totalDurationSec, 9);
  assert.equal(res.timeline.segments[2].startSec, 6);
  assert.equal(res.timeline.segments[2].endSec, 9);
});

test('renderVoiceNoteCanvasFrame renders imported background image across any design theme unless backdropMode is theme', () => {
  const timeline = buildVoiceNoteTimeline(20, 1);
  const fakeImg = { width: 1080, height: 1920 } as unknown as HTMLImageElement;
  const baseOpts: VideoCanvasRenderOptions = {
    width: 1080,
    height: 1920,
    surahName: 'Note Audio',
    surahNumber: 1,
    startAyah: 1,
    endAyah: 1,
    isLightSurface: false,
    bgImage: fakeImg,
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

  // Even on midnight_gold (Nuit Dorée), imported bgImage should be drawn when backdropMode is auto or media
  const autoMock = createMockVoiceNoteCanvasContext();
  renderVoiceNoteCanvasFrame(
    autoMock.ctx,
    {
      voiceNote: {
        ...DEFAULT_VOICE_NOTE_CONFIG,
        themeId: 'midnight_gold',
        backdropMode: 'auto',
      },
      peaks: [0.4, 0.8, 0.5, 0.9],
      durationSec: 20,
      paceMultiplier: 1,
    },
    timeline,
    3,
    baseOpts
  );
  assert.ok(autoMock.getDrawImageCount() > 0, 'Imported image should render behind midnight_gold');

  // When backdropMode is explicitly 'theme', solid theme gradient renders instead of bgImage
  const themeOnlyMock = createMockVoiceNoteCanvasContext();
  renderVoiceNoteCanvasFrame(
    themeOnlyMock.ctx,
    {
      voiceNote: {
        ...DEFAULT_VOICE_NOTE_CONFIG,
        themeId: 'midnight_gold',
        backdropMode: 'theme',
      },
      peaks: [0.4, 0.8, 0.5, 0.9],
      durationSec: 20,
      paceMultiplier: 1,
    },
    timeline,
    3,
    baseOpts
  );
  assert.equal(themeOnlyMock.getDrawImageCount(), 0, 'Theme-only mode should skip bgImage');
});

test('extractWaveformPeaksFromChannelData preserves expressive peaks and low valleys for dynamic sound relief', () => {
  const len = 8000;
  const samples = new Float32Array(len);
  // Alternating quiet pauses (0.15) and strong vocal peaks (0.95)
  for (let i = 0; i < len; i++) {
    const bucket = Math.floor(i / 500);
    const amp = bucket % 2 === 0 ? 0.16 : 0.95;
    samples[i] = amp * Math.sin(i * 0.25);
  }
  const peaks = extractWaveformPeaksFromChannelData(samples, 64);
  const minPeak = Math.min(...peaks);
  const maxPeak = Math.max(...peaks);
  assert.ok(minPeak <= 0.22, `Quiet valleys should dip low (got min=${minPeak})`);
  assert.ok(maxPeak >= 0.92, `Loud peaks should reach high (got max=${maxPeak})`);
  assert.ok(maxPeak - minPeak >= 0.7, 'Dynamic contrast between valleys and peaks should be expressive');
});

test('renderVoiceNoteCanvasFrame varies bar relief dynamically with audio peaks (rises and falls with sound)', () => {
  const timeline = buildVoiceNoteTimeline(20, 1);
  // First half quiet (0.15), second half loud (0.98)
  const dynamicPeaks = [
    ...Array.from({ length: 24 }, () => 0.15),
    ...Array.from({ length: 24 }, () => 0.98),
  ];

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

  // Track rounded rect bar heights drawn in waveform region
  const captureWaveBarHeights = (atSec: number) => {
    const heights: number[] = [];
    const { ctx } = createMockVoiceNoteCanvasContext();
    const origQuadratic = ctx.quadraticCurveTo;
    let minY = Infinity;
    let maxY = -Infinity;
    let inBar = false;
    let lastX = 0;
    const ys: number[] = [];

    ctx.moveTo = (x: number, y: number) => {
      inBar = true;
      lastX = x;
      minY = y;
      maxY = y;
      ys.length = 0;
      ys.push(y);
    };
    ctx.lineTo = (_x: number, y: number) => {
      if (!inBar) return;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
      ys.push(y);
    };
    ctx.quadraticCurveTo = (cx: number, cy: number, x: number, y: number) => {
      if (inBar) {
        minY = Math.min(minY, cy, y);
        maxY = Math.max(maxY, cy, y);
      }
      origQuadratic(cx, cy, x, y);
    };
    ctx.closePath = () => {
      if (inBar && lastX > 150) {
        const h = maxY - minY;
        if (h > 3 && h < 120) {
          heights.push(h);
        }
      }
      inBar = false;
    };

    renderVoiceNoteCanvasFrame(
      ctx,
      {
        voiceNote: {
          ...DEFAULT_VOICE_NOTE_CONFIG,
          waveStyle: 'bars',
          showSpeedBadge: true,
        },
        peaks: dynamicPeaks,
        durationSec: 20,
        paceMultiplier: 1,
      },
      timeline,
      atSec,
      baseOpts
    );
    return heights;
  };

  const heights = captureWaveBarHeights(10);
  assert.ok(heights.length >= 16, 'Should draw individual waveform bars');
  const firstHalfAvg =
    heights.slice(0, Math.floor(heights.length / 2)).reduce((a, b) => a + b, 0) /
    Math.floor(heights.length / 2);
  const secondHalfAvg =
    heights.slice(Math.floor(heights.length / 2)).reduce((a, b) => a + b, 0) /
    (heights.length - Math.floor(heights.length / 2));

  assert.ok(
    secondHalfAvg > firstHalfAvg * 1.8,
    `Loud section bars (${secondHalfAvg.toFixed(1)}) should be clearly taller than quiet section bars (${firstHalfAvg.toFixed(1)})`
  );
});

test('unlimited-length video text splits cleanly into timed pages and renders unobtrusively without pushing player off-screen', () => {
  const veryLongText = Array.from(
    { length: 22 },
    (_, i) =>
      `Phrase numéro ${i + 1} : Prends un instant pour méditer avec sérénité sur les bienfaits quotidiens et la patience du cœur.`
  ).join(' ');
  assert.ok(veryLongText.length > 2000);

  const measure = (s: string) => s.length * 10;
  const wrapped = wrapUnlimitedVideoTextLines(veryLongText, 600, measure);
  assert.ok(wrapped.length >= 30);

  const pages = splitLongTextIntoTimedPages(veryLongText, 600, measure, 3, 30);
  assert.ok(pages.length >= 8, 'Long text should split across multiple timed pages');
  assert.equal(pages[0].startSec, 0);
  assert.ok(Math.abs(pages[pages.length - 1].endSec - 30) < 0.05);

  const early = resolvePagedTextFrame(pages, 1.5);
  const late = resolvePagedTextFrame(pages, 27.5);
  assert.ok(early.activePage && late.activePage);
  assert.notEqual(early.activePage.pageIndex, late.activePage.pageIndex);

  const timeline = buildVoiceNoteTimeline(30, 1);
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

  for (const longTextMode of ['auto_pages', 'scroll', 'static'] as const) {
    for (const textPosition of ['center', 'top', 'bottom'] as const) {
      const { ctx, fillTexts, getStrokeCount } = createMockVoiceNoteCanvasContext();
      renderVoiceNoteCanvasFrame(
        ctx,
        {
          voiceNote: {
            ...DEFAULT_VOICE_NOTE_CONFIG,
            messageText: veryLongText,
            longTextMode,
            textPosition,
            textDiscretion: 'discreet',
          },
          peaks: [0.2, 0.8, 0.4, 0.9, 0.3],
          durationSec: 30,
          paceMultiplier: 1,
        },
        timeline,
        14.2,
        baseOpts
      );

      assert.equal(getStrokeCount(), 0);
      const timerEntry = fillTexts.find((t) => t.text === '0:14');
      assert.ok(timerEntry, `Player timer should remain visible for ${longTextMode}/${textPosition}`);
      assert.ok(
        timerEntry.y > 100 && timerEntry.y < 1800,
        `Player timer Y (${timerEntry.y}) must stay safely inside canvas bounds for ${longTextMode}/${textPosition}`
      );
      if (longTextMode === 'auto_pages') {
        const messageLinesCount = fillTexts.filter((t) => t.text.includes('Phrase') || t.text.includes('sérénité') || t.text.includes('bienfaits')).length;
        assert.ok(messageLinesCount <= 4, `Auto pages should stay compact (rendered ${messageLinesCount} lines)`);
      }
    }
  }

  // Also verify Coran mode optional customOverlayText renders cleanly without errors
  const ayahs: StudioAyahItem[] = [
    { num: 1, ar: 'بِسْمِ ٱللَّهِ', tr: 'Bismillah', fr: 'Au nom d Allah.' },
  ];
  const coranTl = buildContinuousTimeline(ayahs, [15], 1);
  const { ctx: coranCtx, fillTexts: coranTexts } = createMockVoiceNoteCanvasContext();
  const coranOpts: VideoCanvasRenderOptions = {
    ...baseOpts,
    surahName: 'Al-Fatiha',
    showArabic: true,
    showPhonetics: true,
    showFrench: true,
    showSurahHeader: true,
    customOverlayText: veryLongText,
    customOverlayMode: 'auto_pages',
    customOverlayPosition: 'bottom',
    customOverlayDiscretion: 'discreet',
  };
  const layout = precomputeVideoCanvasLayout(coranCtx, ayahs, coranOpts);
  renderVideoCanvasFrame(coranCtx, layout, coranTl, 5, coranOpts);
  assert.ok(
    coranTexts.some((t) => t.text.includes('Phrase') || t.text.includes('méditer')),
    'Coran mode should render optional unlimited custom overlay text cleanly'
  );
});

test('extractLiveAudioEnvelopeFromVerseBuffers tracks raw sound transients and 6 spectral bands in real time', () => {
  const sr = 8000;
  const dur = 6;
  const samples = new Float32Array(sr * dur);
  for (let i = 0; i < samples.length; i++) {
    const t = i / sr;
    if (t >= 2.0 && t < 4.0) {
      // Strong multi-tone vocal burst in the middle
      samples[i] =
        0.55 * Math.sin(2 * Math.PI * 220 * t) +
        0.35 * Math.sin(2 * Math.PI * 1100 * t);
    } else {
      // Very quiet pause
      samples[i] = 0.01 * Math.sin(2 * Math.PI * 100 * t);
    }
  }
  const fakeBuffer = {
    sampleRate: sr,
    duration: dur,
    length: samples.length,
    numberOfChannels: 1,
    getChannelData: () => samples,
  } as unknown as AudioBuffer;

  const tl = buildVoiceNoteTimeline(dur, 1);
  const envelope = extractLiveAudioEnvelopeFromVerseBuffers(
    [{ buffer: fakeBuffer, trimStartSec: 0, effectiveDurationSec: dur }],
    tl,
    1,
    40
  );

  assert.ok(envelope.frameCount >= 200);
  const quietFrame = sampleLiveAudioEnvelope(envelope, 0.8);
  const burstFrame = sampleLiveAudioEnvelope(envelope, 2.5);
  const endQuietFrame = sampleLiveAudioEnvelope(envelope, 5.4);
  assert.ok(quietFrame && burstFrame && endQuietFrame);
  assert.ok(
    burstFrame.energy > quietFrame.energy * 3 && burstFrame.energy > 0.65,
    `Loud burst energy (${burstFrame.energy}) should surge cleanly above quiet pause (${quietFrame.energy})`
  );
  assert.ok(
    endQuietFrame.energy < burstFrame.energy * 0.4,
    `Trailing pause (${endQuietFrame.energy}) should drop back down cleanly`
  );
  assert.ok(
    burstFrame.bands.some((b) => b > 0.5),
    'Spectral bands should light up during active sound'
  );
});

test('renderVoiceNoteCanvasFrame reacts live to raw sound envelope (bars surge during loud noise and settle in silence)', () => {
  const sr = 8000;
  const dur = 6;
  const samples = new Float32Array(sr * dur);
  for (let i = 0; i < samples.length; i++) {
    const t = i / sr;
    if (t >= 2.2 && t < 3.8) {
      samples[i] =
        0.5 * Math.sin(2 * Math.PI * 240 * t) +
        0.4 * Math.sin(2 * Math.PI * 1800 * t);
    } else {
      samples[i] = 0.015 * Math.sin(2 * Math.PI * 120 * t);
    }
  }
  const fakeBuffer = {
    sampleRate: sr,
    duration: dur,
    length: samples.length,
    numberOfChannels: 1,
    getChannelData: () => samples,
  } as unknown as AudioBuffer;

  const tl = buildVoiceNoteTimeline(dur, 1);
  const envelope = extractLiveAudioEnvelopeFromVerseBuffers(
    [{ buffer: fakeBuffer, trimStartSec: 0, effectiveDurationSec: dur }],
    tl,
    1,
    40
  );
  const peaks = extractWaveformPeaksFromChannelData(samples, 64);

  const measureMeanBarHeight = (atSec: number) => {
    const heights: number[] = [];
    const { ctx } = createMockVoiceNoteCanvasContext();
    const origQuadratic = ctx.quadraticCurveTo;
    let minY = Infinity;
    let maxY = -Infinity;
    let inBar = false;
    let lastX = 0;

    ctx.moveTo = (x: number, y: number) => {
      inBar = true;
      lastX = x;
      minY = y;
      maxY = y;
    };
    ctx.lineTo = (_x: number, y: number) => {
      if (!inBar) return;
      if (y < minY) minY = y;
      if (y > maxY) maxY = y;
    };
    ctx.quadraticCurveTo = (cx: number, cy: number, x: number, y: number) => {
      if (inBar) {
        minY = Math.min(minY, cy, y);
        maxY = Math.max(maxY, cy, y);
      }
      origQuadratic(cx, cy, x, y);
    };
    ctx.closePath = () => {
      if (inBar && lastX > 150) {
        const h = maxY - minY;
        if (h > 2 && h < 140) heights.push(h);
      }
      inBar = false;
    };

    renderVoiceNoteCanvasFrame(
      ctx,
      {
        voiceNote: { ...DEFAULT_VOICE_NOTE_CONFIG, waveStyle: 'bars' },
        peaks,
        durationSec: dur,
        paceMultiplier: 1,
        liveEnvelope: envelope,
      },
      tl,
      atSec,
      {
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
      }
    );
    return heights.reduce((a, b) => a + b, 0) / Math.max(1, heights.length);
  };

  const quietMean = measureMeanBarHeight(0.8);
  const loudMean = measureMeanBarHeight(3.0);
  assert.ok(
    loudMean > quietMean * 1.45,
    `Active loud sound (${loudMean.toFixed(1)}px) should visibly animate bars higher than quiet pause (${quietMean.toFixed(1)}px)`
  );
});

test('VOICE_NOTE_WAVE_STYLES exposes 18 models (Studio & Mystérieux) and renders cleanly across all aspect ratios', () => {
  assert.equal(VOICE_NOTE_WAVE_STYLES.length, 18);
  const mysteriousStyles = VOICE_NOTE_WAVE_STYLES.filter((s) => s.tag === 'Mystérieux');
  assert.equal(mysteriousStyles.length, 9);
  assert.deepEqual(
    mysteriousStyles.map((s) => s.id),
    [
      'mystery_aura',
      'ethereal_silk',
      'crimson_spectrum',
      'sound_horizon',
      'lunar_constellation',
      'mystic_pendulum',
      'sacred_peaks',
      'heartbeat_ecg',
      'orbital_rings',
    ]
  );
  const studioStyles = VOICE_NOTE_WAVE_STYLES.filter((s) => s.tag === 'Studio');
  assert.deepEqual(
    studioStyles.map((s) => s.id),
    ['velvet_bars', 'led_vu_meter']
  );

  const timeline = buildVoiceNoteTimeline(20, 1);
  const formats = [
    { width: 1080, height: 1920 },
    { width: 1920, height: 1080 },
    { width: 1080, height: 1080 },
  ];

  for (const style of VOICE_NOTE_WAVE_STYLES) {
    assert.equal(
      normalizeVoiceNoteConfig({ waveStyle: style.id }).waveStyle,
      style.id,
      `normalizeVoiceNoteConfig should preserve ${style.id}`
    );
    for (const fmt of formats) {
      const { ctx, fillTexts } = createMockVoiceNoteCanvasContext();
      renderVoiceNoteCanvasFrame(
        ctx,
        {
          voiceNote: {
            ...DEFAULT_VOICE_NOTE_CONFIG,
            waveStyle: style.id,
            messageText: 'Rappel mystérieux',
          },
          peaks: [0.3, 0.7, 0.9, 0.5, 0.8, 0.4, 0.6, 0.75],
          durationSec: 20,
          paceMultiplier: 1,
        },
        timeline,
        5.5,
        {
          width: fmt.width,
          height: fmt.height,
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
          showWatermark: false,
        }
      );
      assert.ok(fillTexts.some((t) => t.text.includes('Rappel')));
    }
  }
});

test('showPlayerChrome=false ("Onde seule") hides pause icon, 1x badge, timer, and transcript label while preserving waveform and message', () => {
  const timeline = buildVoiceNoteTimeline(25, 1);
  const { ctx, fillTexts, fillRects } = createMockVoiceNoteCanvasContext();

  renderVoiceNoteCanvasFrame(
    ctx,
    {
      voiceNote: {
        ...DEFAULT_VOICE_NOTE_CONFIG,
        waveStyle: 'mystery_aura',
        showPlayerChrome: false,
        showSpeedBadge: true,
        showTranscriptLabel: true,
        messageText: 'Seule la vague demeure',
      },
      peaks: [0.4, 0.85, 0.5, 0.9, 0.6],
      durationSec: 25,
      paceMultiplier: 1,
    },
    timeline,
    12.0,
    {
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
      showWatermark: false,
    }
  );

  assert.ok(fillTexts.some((t) => t.text.includes('Seule la vague')));
  assert.equal(fillTexts.some((t) => t.text === '0:12'), false);
  assert.equal(fillTexts.some((t) => t.text === '1x'), false);
  assert.equal(fillTexts.some((t) => t.text === 'Show transcript'), false);
  assert.ok(fillRects.length > 0, 'Waveform bars should still render in Onde seule mode');
});

test('VOICE_NOTE_PLAYER_BUTTON_STYLES normalizes and renders sleek zero-stroke circular controls', () => {
  assert.equal(VOICE_NOTE_PLAYER_BUTTON_STYLES.length, 3);
  assert.equal(normalizeVoiceNoteConfig({}).playerButtonStyle, 'glass_circle');
  assert.equal(normalizeVoiceNoteConfig({ playerButtonStyle: 'accent_orb' }).playerButtonStyle, 'accent_orb');

  const timeline = buildVoiceNoteTimeline(20, 1);
  for (const pb of VOICE_NOTE_PLAYER_BUTTON_STYLES) {
    const { ctx, getStrokeCount } = createMockVoiceNoteCanvasContext();
    renderVoiceNoteCanvasFrame(
      ctx,
      {
        voiceNote: {
          ...DEFAULT_VOICE_NOTE_CONFIG,
          cardStyle: 'none',
          waveStyle: 'velvet_bars',
          playerButtonStyle: pb.id,
        },
        peaks: [0.3, 0.7, 0.9, 0.5, 0.8, 0.4, 0.6, 0.75],
        durationSec: 20,
        paceMultiplier: 1,
      },
      timeline,
      4.5,
      {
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
        showWatermark: false,
      }
    );
    assert.equal(
      getStrokeCount(),
      0,
      `velvet_bars + playerButtonStyle=${pb.id} should not draw crude strokes`
    );
  }
});


