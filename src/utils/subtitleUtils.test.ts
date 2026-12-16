import test from 'node:test';
import assert from 'node:assert/strict';
import {
  alignScriptToRecognizedWords,
  alignScriptToSpeechSegments,
  applySubtitleDesignTemplate,
  applySubtitleTimeOffset,
  buildSpeechRecognitionWindows,
  DEFAULT_SUBTITLE_STYLE,
  detectEnergyValleysFromPcm,
  detectSpeechSegmentsFromPcm,
  extractRecognizedWordsFromCues,
  findActiveSubtitleCues,
  formatSubtitleTimestampSrt,
  formatSubtitleTimestampVtt,
  getSubtitleCueWordStates,
  groupWhisperWordChunksIntoSubtitleCues,
  isLikelyWhisperSilenceHallucination,
  mergeSubtitleCueWithNext,
  normalizeSubtitleStyle,
  parseSubtitleFileContent,
  parseSubtitleTimestamp,
  refineSubtitleCuesWithVad,
  renderSubtitleOverlayOnCanvas,
  resampleChannelArraysToMono16k,
  sanitizeSubtitleScriptText,
  serializeSubtitlesToSrt,
  serializeSubtitlesToVtt,
  splitScriptIntoReadableChunks,
  splitSubtitleCueAtMidpoint,
  splitWordStatesIntoBalancedCharLines,
  SUBTITLE_DESIGN_TEMPLATES,
  wrapWordStatesToMeasuredLines,
} from './subtitleUtils';

test('SRT and VTT timestamp formatting & parsing roundtrip', () => {
  assert.equal(formatSubtitleTimestampSrt(65.432), '00:01:05,432');
  assert.equal(formatSubtitleTimestampVtt(65.432), '00:01:05.432');
  assert.equal(parseSubtitleTimestamp('00:01:05,432'), 65.432);
  assert.equal(parseSubtitleTimestamp('01:05.432'), 65.432);
  assert.equal(parseSubtitleTimestamp('invalid'), null);
});

test('SRT & VTT serialization and parsing preserves multi-line cues cleanly', () => {
  const cues = [
    { id: 'c1', startSec: 0.5, endSec: 2.8, text: 'Assalamou alaykoum\nBienvenue' },
    { id: 'c2', startSec: 3.1, endSec: 5.9, text: 'Peace and blessings upon you.' },
  ];

  const srt = serializeSubtitlesToSrt(cues);
  const parsedSrt = parseSubtitleFileContent(srt);
  assert.equal(parsedSrt.format, 'srt');
  assert.equal(parsedSrt.cues.length, 2);
  assert.equal(parsedSrt.cues[0].text, 'Assalamou alaykoum\nBienvenue');
  assert.equal(parsedSrt.cues[1].startSec, 3.1);

  const vtt = serializeSubtitlesToVtt(cues);
  assert.ok(vtt.startsWith('WEBVTT'));
  const parsedVtt = parseSubtitleFileContent(
    `${vtt}\nNOTE comment block\n`
  );
  assert.equal(parsedVtt.format, 'vtt');
  assert.equal(parsedVtt.cues.length, 2);
  assert.equal(parsedVtt.cues[1].text, 'Peace and blessings upon you.');
});

test('Global time offset, active cue lookup, and cue splitting', () => {
  const cues = [
    { id: 'a', startSec: 1.0, endSec: 4.0, text: 'Premier segment audio complet' },
    { id: 'b', startSec: 5.0, endSec: 7.0, text: 'Second segment' },
  ];

  assert.equal(findActiveSubtitleCues(cues, 2.5)[0]?.id, 'a');
  assert.equal(findActiveSubtitleCues(cues, 4.5).length, 0);

  const shifted = applySubtitleTimeOffset(cues, -0.5);
  assert.equal(shifted[0].startSec, 0.5);
  assert.equal(shifted[0].endSec, 3.5);
  assert.equal(shifted[1].startSec, 4.5);

  const split = splitSubtitleCueAtMidpoint(cues, 'a');
  assert.equal(split.length, 3);
  assert.equal(split[0].startSec, 1.0);
  assert.equal(split[0].endSec, 2.5);
  assert.equal(split[1].startSec, 2.5);
  assert.equal(split[1].endSec, 4.0);
  assert.ok(split[0].text.length > 0 && split[1].text.length > 0);
});

test('Web Audio VAD detects speech zones separated by silence', () => {
  const sampleRate = 8000;
  const totalSec = 6;
  const samples = new Float32Array(sampleRate * totalSec);

  // Burst 1: 0.5s to 2.0s (440 Hz tone, amplitude 0.25)
  for (let i = Math.floor(0.5 * sampleRate); i < Math.floor(2.0 * sampleRate); i++) {
    samples[i] = 0.25 * Math.sin((2 * Math.PI * 440 * i) / sampleRate);
  }

  // Burst 2: 3.5s to 5.2s (440 Hz tone, amplitude 0.30)
  for (let i = Math.floor(3.5 * sampleRate); i < Math.floor(5.2 * sampleRate); i++) {
    samples[i] = 0.3 * Math.sin((2 * Math.PI * 440 * i) / sampleRate);
  }

  const segments = detectSpeechSegmentsFromPcm(samples, sampleRate, {
    threshold: 0.05,
    minSpeechSec: 0.25,
    minSilenceSec: 0.25,
    mergeGapSec: 0.2,
  });

  assert.equal(segments.length, 2);
  assert.ok(Math.abs(segments[0].startSec - 0.5) < 0.08);
  assert.ok(Math.abs(segments[0].endSec - 2.0) < 0.08);
  assert.ok(Math.abs(segments[1].startSec - 3.5) < 0.08);
  assert.ok(Math.abs(segments[1].endSec - 5.2) < 0.08);

  // Quiet phone voice recording (amplitude 0.02 -> RMS ~0.014) should still be detected
  const quietSamples = new Float32Array(sampleRate * 4);
  for (let i = Math.floor(0.4 * sampleRate); i < Math.floor(1.6 * sampleRate); i++) {
    quietSamples[i] = 0.02 * Math.sin((2 * Math.PI * 300 * i) / sampleRate);
  }
  for (let i = Math.floor(2.3 * sampleRate); i < Math.floor(3.4 * sampleRate); i++) {
    quietSamples[i] = 0.022 * Math.sin((2 * Math.PI * 300 * i) / sampleRate);
  }
  const quietSegs = detectSpeechSegmentsFromPcm(quietSamples, sampleRate, {
    threshold: 0.035,
    minSpeechSec: 0.25,
    minSilenceSec: 0.25,
  });
  assert.equal(quietSegs.length, 2);

  // Pure digital silence should return 0 speech segments
  const silentSamples = new Float32Array(sampleRate * 2);
  assert.equal(detectSpeechSegmentsFromPcm(silentSamples, sampleRate).length, 0);
});

test('Script splitting and automatic VAD alignment supports French & English scripts and empty templates', () => {
  const script =
    "Bonjour à tous. Aujourd'hui nous méditons ce rappel précieux! Peace and serenity always accompany gratitude.";
  const chunks = splitScriptIntoReadableChunks(script, 55);
  assert.ok(chunks.length >= 3);

  const aligned = alignScriptToSpeechSegments(
    script,
    [
      { startSec: 0.4, endSec: 2.2 },
      { startSec: 3.0, endSec: 5.8 },
    ],
    6.5,
    55
  );
  assert.equal(aligned.length, chunks.length);
  assert.ok(aligned[0].startSec >= 0.4);
  assert.ok(aligned[aligned.length - 1].endSec <= 5.81);

  const emptyTemplate = alignScriptToSpeechSegments(
    '',
    [
      { startSec: 0.5, endSec: 2.0 },
      { startSec: 3.2, endSec: 4.9 },
    ],
    6.0
  );
  assert.equal(emptyTemplate.length, 2);
  assert.equal(emptyTemplate[0].text, 'Segment 1');
  assert.equal(emptyTemplate[1].startSec, 3.2);
});

test('16kHz mono resampling, speech recognition windowing, and Whisper word grouping', () => {
  // Stereo 48kHz -> mono 16kHz downsampling
  const sr = 48000;
  const dur = 4;
  const left = new Float32Array(sr * dur);
  const right = new Float32Array(sr * dur);
  for (let i = Math.floor(0.6 * sr); i < Math.floor(2.4 * sr); i++) {
    const val = 0.25 * Math.sin((2 * Math.PI * 350 * i) / sr);
    left[i] = val;
    right[i] = val;
  }
  const mono16k = resampleChannelArraysToMono16k([left, right], sr, 0, dur);
  assert.equal(mono16k.length, 16000 * dur);

  const windows = buildSpeechRecognitionWindows([
    {
      samples16k: mono16k,
      timelineStartSec: 1.5,
      paceMultiplier: 1,
      maxDurationSec: dur,
    },
  ]);
  assert.equal(windows.length, 1);
  assert.ok(windows[0].offsetTimelineSec >= 1.5);
  assert.ok(windows[0].samples16k.length > 16000 * 1.5);

  // Word-level chunks grouped naturally on sentence ending & pause
  const cues = groupWhisperWordChunksIntoSubtitleCues(
    [
      { text: ' Bonjour', timestamp: [0.4, 0.7] },
      { text: ' et', timestamp: [0.7, 0.85] },
      { text: ' bienvenue', timestamp: [0.85, 1.3] },
      { text: ' ici.', timestamp: [1.3, 1.8] },
      { text: ' Peace', timestamp: [2.4, 2.7] },
      { text: ' be', timestamp: [2.7, 2.9] },
      { text: ' upon', timestamp: [2.9, 3.2] },
      { text: ' you.', timestamp: [3.2, 3.8] },
      { text: '...', timestamp: [4.0, 4.5] },
    ],
    { offsetSec: 1.0, maxEndSec: 5.5 }
  );

  assert.equal(cues.length, 2);
  assert.equal(cues[0].text, 'Bonjour et bienvenue ici.');
  assert.equal(cues[0].startSec, 1.4);
  assert.equal(cues[0].endSec, 2.8);
  assert.equal(cues[1].text, 'Peace be upon you.');
  assert.equal(cues[1].startSec, 3.4);
  assert.equal(cues[1].endSec, 4.8);

  assert.equal(isLikelyWhisperSilenceHallucination("Merci d'avoir regardé !"), true);
  assert.equal(isLikelyWhisperSilenceHallucination('Que la paix soit sur vous.'), false);
});

test('Subtitle design templates catalog, normalization, and template switching', () => {
  assert.ok(SUBTITLE_DESIGN_TEMPLATES.length >= 13);
  const ids = new Set(SUBTITLE_DESIGN_TEMPLATES.map((t) => t.id));
  assert.equal(ids.size, SUBTITLE_DESIGN_TEMPLATES.length);
  for (const tpl of SUBTITLE_DESIGN_TEMPLATES) {
    assert.ok(tpl.name.trim().length > 0);
    assert.ok(tpl.description.trim().length > 0);
  }

  const normalized = normalizeSubtitleStyle({ verticalOffsetPct: 99, language: 'fr-FR' });
  assert.equal(normalized.verticalOffsetPct, 46);
  assert.equal(normalized.templateId, 'classic_cinema');

  const applied = applySubtitleDesignTemplate(
    { ...DEFAULT_SUBTITLE_STYLE, language: 'en-US', burnIntoExport: false },
    'tiktok_bold_yellow'
  );
  assert.equal(applied.templateId, 'tiktok_bold_yellow');
  assert.equal(applied.accentColor, '#FACC15');
  assert.equal(applied.uppercase, true);
  assert.equal(applied.animationStyle, 'pop');
  assert.equal(applied.language, 'en-US');
  assert.equal(applied.burnIntoExport, false);
});

test('Word-level cue states, VAD boundary snapping, and cue merging', () => {
  const cueWithWords = {
    id: 'w1',
    startSec: 1.0,
    endSec: 3.0,
    text: 'Louange à Allah',
    words: [
      { text: 'Louange', startSec: 1.0, endSec: 1.6 },
      { text: 'à', startSec: 1.6, endSec: 1.9 },
      { text: 'Allah', startSec: 1.9, endSec: 3.0 },
    ],
  };

  const midStates = getSubtitleCueWordStates(cueWithWords, 1.75);
  assert.equal(midStates.length, 3);
  assert.equal(midStates[0].isPast, true);
  assert.equal(midStates[1].isActive, true);
  assert.equal(midStates[2].isPast, false);
  assert.equal(midStates[2].progress, 0);

  const unaligned = [
    { id: 'c1', startSec: 0.72, endSec: 2.15, text: 'Premier' },
    { id: 'c2', startSec: 2.95, endSec: 4.5, text: 'Second' },
  ];
  const vadSnapped = refineSubtitleCuesWithVad(
    unaligned,
    [
      { startSec: 0.55, endSec: 2.0 },
      { startSec: 3.1, endSec: 4.35 },
    ],
    0.35
  );
  assert.equal(vadSnapped[0].startSec, 0.55);
  assert.equal(vadSnapped[0].endSec, 2.0);
  assert.equal(vadSnapped[1].startSec, 3.1);
  assert.equal(vadSnapped[1].endSec, 4.35);

  const merged = mergeSubtitleCueWithNext(vadSnapped, 'c1');
  assert.equal(merged.length, 1);
  assert.equal(merged[0].startSec, 0.55);
  assert.equal(merged[0].endSec, 4.35);
  assert.equal(merged[0].text, 'Premier Second');
});

test('Energy valley detection locates micro-pauses inside continuous speech and snaps alignment boundaries', () => {
  const sampleRate = 8000;
  const totalSec = 5;
  const samples = new Float32Array(sampleRate * totalSec);

  // Continuous speech from 0.3s to 4.7s with a brief breath dip centered around 2.45s (150ms low energy)
  for (let i = Math.floor(0.3 * sampleRate); i < Math.floor(4.7 * sampleRate); i++) {
    const t = i / sampleRate;
    const inBreathDip = t >= 2.38 && t <= 2.52;
    const amp = inBreathDip ? 0.02 : 0.28;
    samples[i] = amp * Math.sin(2 * Math.PI * 340 * t);
  }

  const valleys = detectEnergyValleysFromPcm(samples, sampleRate);
  assert.ok(valleys.length >= 1);
  assert.ok(
    valleys.some((v) => Math.abs(v - 2.45) <= 0.12),
    `Expected energy valley near 2.45s, got: ${JSON.stringify(valleys)}`
  );

  const aligned = alignScriptToSpeechSegments(
    'Première phrase importante du rappel. Deuxième phrase complète du discours.',
    [{ startSec: 0.3, endSec: 4.7 }],
    totalSec,
    55,
    { energyValleysSec: [2.45] }
  );

  assert.equal(aligned.length, 2);
  assert.ok(Math.abs(aligned[0].endSec - 2.45) < 0.05);
  assert.ok(Math.abs(aligned[1].startSec - 2.45) < 0.05);
  assert.ok((aligned[0].words?.length ?? 0) >= 4);
  assert.ok((aligned[1].words?.length ?? 0) >= 4);
});

test('Forced alignment matches exact pasted script to recognized Whisper words with French phonetics and apostrophes', () => {
  const whisperCues = [
    {
      id: 'w_cue_1',
      startSec: 1.0,
      endSec: 6.0,
      text: "La patience dans l islam est une lumiere precieuse.",
      words: [
        { text: 'La', startSec: 1.05, endSec: 1.2 },
        { text: 'pacience', startSec: 1.22, endSec: 1.78 }, // misspelled phonetic ASR
        { text: 'dans', startSec: 1.82, endSec: 2.05 },
        { text: 'l', startSec: 2.06, endSec: 2.15 },
        { text: 'islam', startSec: 2.16, endSec: 2.68 },
        { text: 'est', startSec: 2.75, endSec: 2.95 },
        { text: 'une', startSec: 2.98, endSec: 3.2 },
        { text: 'lumiere', startSec: 3.25, endSec: 3.85 },
        { text: 'precieuse', startSec: 3.9, endSec: 4.6 },
      ],
    },
    {
      id: 'w_cue_2',
      startSec: 6.2,
      endSec: 9.8,
      text: 'Gardez espoir toujours.',
      words: [
        { text: 'Gardez', startSec: 6.3, endSec: 6.85 },
        { text: 'espoir', startSec: 6.95, endSec: 7.7 },
        { text: 'toujours', startSec: 7.8, endSec: 8.6 },
      ],
    },
  ];

  const recWords = extractRecognizedWordsFromCues(whisperCues);
  assert.equal(recWords.length, 12);

  const pastedScript =
    "La patience dans l'islam est une lumière précieuse !\nGardez espoir toujours.";

  const aligned = alignScriptToRecognizedWords(pastedScript, recWords, {
    speechSegments: [
      { startSec: 1.0, endSec: 4.7 },
      { startSec: 6.2, endSec: 8.7 },
    ],
    totalDurationSec: 10.0,
    maxCharsPerCue: 58,
  });

  assert.equal(aligned.length, 2);
  // Preserves 100% of user's exact spelling, accentuation, apostrophes, and punctuation
  assert.equal(aligned[0].text, "La patience dans l'islam est une lumière précieuse !");
  assert.equal(aligned[1].text, 'Gardez espoir toujours.');

  // Timestamps match exact audio moments
  assert.ok(Math.abs(aligned[0].startSec - 1.05) <= 0.25);
  assert.ok(Math.abs(aligned[0].endSec - 4.6) <= 0.25);
  assert.ok(Math.abs(aligned[1].startSec - 6.3) <= 0.25);
  assert.ok(Math.abs(aligned[1].endSec - 8.6) <= 0.25);

  // Non-overlapping & monotonic word tokens
  assert.ok(aligned[0].endSec <= aligned[1].startSec);
  assert.equal(aligned[0].words?.length ?? 0, 9);
  const islamWord = aligned[0].words?.find((w) => w.text === "l'islam");
  assert.ok(islamWord);
  assert.ok(islamWord!.startSec >= 2.0 && islamWord!.endSec <= 2.75);

  // Fallback when zero recognized words match
  const unmatchedFallback = alignScriptToRecognizedWords(
    'Un texte complètement différent sans aucun mot commun.',
    [{ text: 'xyzalpha', startSec: 2.0, endSec: 3.5 }],
    {
      speechSegments: [{ startSec: 1.5, endSec: 5.0 }],
      totalDurationSec: 6.0,
    }
  );
  assert.equal(unmatchedFallback.length, 1);
  assert.equal(
    unmatchedFallback[0].text,
    'Un texte complètement différent sans aucun mot commun.'
  );
  assert.ok(unmatchedFallback[0].startSec >= 1.4 && unmatchedFallback[0].endSec <= 5.1);
});

test('Balanced subtitle splitting avoids 1-word orphans and balances multi-line rows & VAD weights', () => {
  // 1. Long single clause should split near the middle rather than [maxChars] + [tiny trailing word]
  const longClause =
    'Nous rappelons toujours la patience et la gratitude envers notre Createur chaque matin.';
  const chunks = splitScriptIntoReadableChunks(longClause, 48);
  assert.equal(chunks.length, 2);
  assert.ok(chunks[0].length <= 48 && chunks[1].length <= 48);
  assert.ok(
    Math.abs(chunks[0].length - chunks[1].length) <= 18,
    `Expected balanced chunk split, got: ${JSON.stringify(chunks)}`
  );

  // 2. Weight-aware VAD alignment matches dense script chunks to longer speech segments
  const weightedScript =
    'Premiere tres longue phrase remplie de mots importants et profonds pour mediter longuement. Court mot.';
  const weightedAligned = alignScriptToSpeechSegments(
    weightedScript,
    [
      { startSec: 0.2, endSec: 6.2 }, // 6.0s speech segment
      { startSec: 6.8, endSec: 8.2 }, // 1.4s speech segment
    ],
    8.5,
    48
  );
  assert.ok(weightedAligned.length >= 3);
  const lastCue = weightedAligned[weightedAligned.length - 1];
  assert.equal(lastCue.text, 'Court mot.');
  assert.ok(lastCue.startSec >= 6.75 && lastCue.endSec <= 8.25);

  // 3. Whisper grouping eliminates 1-word orphan trailing cues inside a single sentence
  const nineWordTokens = [
    'La',
    'patience',
    'eclaire',
    'toujours',
    'le',
    'coeur',
    'des',
    'croyants',
    'sinceres.',
  ].map((text, idx) => ({
    text: ` ${text}`,
    timestamp: [idx * 0.4, idx * 0.4 + 0.35] as [number, number],
  }));
  const whisperCues = groupWhisperWordChunksIntoSubtitleCues(nineWordTokens, {
    maxWordsPerCue: 8,
    maxCharsPerCue: 46,
    maxCueDurationSec: 3.0,
  });
  assert.equal(whisperCues.length, 2);
  assert.ok((whisperCues[0].words?.length ?? 0) >= 3);
  assert.ok((whisperCues[1].words?.length ?? 0) >= 2);

  // 4. Balanced char rows keep two-line display visually even
  const wordStates = getSubtitleCueWordStates(
    {
      id: 'bal_1',
      startSec: 0,
      endSec: 4,
      text: 'Gardez espoir car la lumiere arrive',
    },
    1.0
  );
  const rows = splitWordStatesIntoBalancedCharLines(wordStates, 24);
  assert.equal(rows.length, 2);
  assert.ok(rows[0].length >= 2 && rows[1].length >= 2);
});

test('renderSubtitleOverlayOnCanvas burns visible cues onto dirty canvas contexts and honors default burnIntoExport', () => {
  const drawnTexts: string[] = [];
  let fillCalls = 0;
  let saveDepth = 0;
  const mockCtx = {
    globalAlpha: 0.05,
    globalCompositeOperation: 'multiply',
    filter: 'blur(8px)',
    shadowColor: '#ff0000',
    shadowBlur: 20,
    shadowOffsetX: 5,
    shadowOffsetY: 5,
    font: '',
    textBaseline: 'alphabetic',
    textAlign: 'start',
    fillStyle: '#000',
    strokeStyle: '#000',
    lineWidth: 1,
    lineJoin: 'miter',
    miterLimit: 10,
    save() {
      saveDepth++;
    },
    restore() {
      saveDepth--;
    },
    beginPath() {},
    rect() {},
    roundRect() {},
    fill() {
      fillCalls++;
    },
    stroke() {},
    clip() {},
    translate() {},
    scale() {},
    setLineDash() {},
    createLinearGradient() {
      return { addColorStop() {} };
    },
    measureText(txt: string) {
      return { width: txt.length * 10 };
    },
    strokeText() {},
    fillText(txt: string) {
      drawnTexts.push(txt);
    },
  } as unknown as CanvasRenderingContext2D;

  const partialStyle = normalizeSubtitleStyle({
    enabled: true,
    templateId: 'classic_cinema',
  });
  assert.equal(partialStyle.burnIntoExport, true);

  renderSubtitleOverlayOnCanvas(
    mockCtx,
    [{ id: 'c1', startSec: 1.0, endSec: 3.5, text: 'Rappel précieux sur la patience' }],
    1.8,
    partialStyle,
    1080,
    1920
  );

  assert.equal(saveDepth, 0);
  assert.ok(fillCalls >= 1);
  assert.ok(drawnTexts.length >= 4);
  assert.ok(drawnTexts.join(' ').includes('Rappel'));
  assert.ok(drawnTexts.join(' ').includes('patience'));
});

test('Free subtitle fontSizePct, expanded font families, custom font sanitization, and Canvas scaling', () => {
  // 1. Legacy fontSize buckets derive accurate default percentages
  assert.equal(normalizeSubtitleStyle({ fontSize: 'sm' }).fontSizePct, 82);
  assert.equal(normalizeSubtitleStyle({ fontSize: 'md' }).fontSizePct, 100);
  assert.equal(normalizeSubtitleStyle({ fontSize: 'lg' }).fontSizePct, 122);

  // 2. Arbitrary fontSizePct is clamped to [50, 260] and syncs bucket
  const huge = normalizeSubtitleStyle({ fontSizePct: 400 });
  assert.equal(huge.fontSizePct, 260);
  assert.equal(huge.fontSize, 'lg');

  const tiny = normalizeSubtitleStyle({ fontSizePct: 12 });
  assert.equal(tiny.fontSizePct, 50);
  assert.equal(tiny.fontSize, 'sm');

  const exact = normalizeSubtitleStyle({ fontSizePct: 137 });
  assert.equal(exact.fontSizePct, 137);
  assert.equal(exact.fontSize, 'lg');

  // 3. Custom font name sanitization & CSS font resolution
  const custom = normalizeSubtitleStyle({
    fontFamily: 'custom',
    customFontName: '  Roboto";<script>  ',
    fontWeight: 800,
  });
  assert.equal(custom.fontFamily, 'custom');
  assert.equal(custom.customFontName, 'Robotoscript');
  assert.equal(custom.fontWeight, 800);

  // 4. Canvas renderer applies exact scaled fontPx, weight, and custom/expanded font family
  const recordedFonts: string[] = [];
  const makeMockCtx = () =>
    ({
      globalAlpha: 1,
      globalCompositeOperation: 'source-over',
      filter: 'none',
      shadowColor: 'transparent',
      shadowBlur: 0,
      shadowOffsetX: 0,
      shadowOffsetY: 0,
      textBaseline: 'alphabetic',
      textAlign: 'start',
      fillStyle: '#000',
      strokeStyle: '#000',
      lineWidth: 1,
      lineJoin: 'miter',
      miterLimit: 10,
      set font(val: string) {
        recordedFonts.push(val);
      },
      get font() {
        return recordedFonts[recordedFonts.length - 1] || '';
      },
      save() {},
      restore() {},
      beginPath() {},
      rect() {},
      roundRect() {},
      fill() {},
      stroke() {},
      clip() {},
      translate() {},
      scale() {},
      setLineDash() {},
      createLinearGradient() {
        return { addColorStop() {} };
      },
      measureText(txt: string) {
        return { width: txt.length * 10 };
      },
      strokeText() {},
      fillText() {},
    }) as unknown as CanvasRenderingContext2D;

  const cue = [{ id: 'c1', startSec: 0, endSec: 3, text: 'Test taille libre' }];
  renderSubtitleOverlayOnCanvas(
    makeMockCtx(),
    cue,
    1.0,
    normalizeSubtitleStyle({ enabled: true, fontFamily: 'montserrat', fontSizePct: 70, fontWeight: 600 }),
    1080,
    1920
  );
  renderSubtitleOverlayOnCanvas(
    makeMockCtx(),
    cue,
    1.0,
    normalizeSubtitleStyle({
      enabled: true,
      fontFamily: 'custom',
      customFontName: 'Lora',
      fontSizePct: 210,
      fontWeight: 800,
    }),
    1080,
    1920
  );

  assert.equal(recordedFonts.length, 2);
  assert.ok(recordedFonts[0].startsWith('600 '));
  assert.ok(recordedFonts[0].includes('Montserrat'));
  assert.ok(recordedFonts[1].startsWith('800 '));
  assert.ok(recordedFonts[1].includes("'Lora'"));

  const smallPx = Number(recordedFonts[0].match(/\b(\d+)px\b/)?.[1] || 0);
  const largePx = Number(recordedFonts[1].match(/\b(\d+)px\b/)?.[1] || 0);
  assert.ok(largePx >= smallPx * 2.5, `Expected ${largePx}px to scale proportionally vs ${smallPx}px`);
});

test('Pre-alignment script cleanup strips underscores, markdown, and artifacts while forbidding 1-word segments', () => {
  const dirtyScript = `
    # Chapitre_1
    _Bonjour_ à **tous** --- voici __le_rappel__ du jour ! _
    • Oui. Aujourd'hui nous méditons sur la patience et la gratitude envers notre Créateur.
    [Musique]
    ` + '`Écoutez` ! Chaque épreuve cache une sagesse profonde pour le cœur sincère. Fin.';

  const cleaned = sanitizeSubtitleScriptText(dirtyScript);
  assert.ok(!cleaned.includes('_'), `Underscores should be removed, got: ${cleaned}`);
  assert.ok(!cleaned.includes('*'), `Asterisks should be removed, got: ${cleaned}`);
  assert.ok(!cleaned.includes('`'), `Backticks should be removed, got: ${cleaned}`);
  assert.ok(!cleaned.includes('#'), `Heading hashes should be removed, got: ${cleaned}`);
  assert.ok(!cleaned.includes('•'), `Bullet symbols should be removed, got: ${cleaned}`);
  assert.ok(!/\[Musique\]/i.test(cleaned));
  assert.ok(cleaned.includes('Chapitre 1'));
  assert.ok(cleaned.includes('le rappel'));

  const chunks = splitScriptIntoReadableChunks(dirtyScript, 72);
  assert.ok(chunks.length >= 2);
  for (const ch of chunks) {
    assert.ok(!ch.includes('_'));
    const wc = ch.trim().split(/\s+/).filter(Boolean).length;
    assert.ok(wc >= 2, `Expected >= 2 words in chunk "${ch}", got ${wc}`);
  }

  // Forced alignment & Whisper grouping also sanitize dirty tokens and eliminate 1-word cues
  const aligned = alignScriptToRecognizedWords(
    dirtyScript,
    [
      { text: '_Bonjour_', startSec: 0.2, endSec: 0.7 },
      { text: '___', startSec: 0.7, endSec: 0.8 },
      { text: 'à', startSec: 0.8, endSec: 0.95 },
      { text: 'tous', startSec: 0.95, endSec: 1.4 },
      { text: 'patience', startSec: 3.1, endSec: 3.8 },
      { text: 'sagesse', startSec: 6.2, endSec: 6.9 },
    ],
    { totalDurationSec: 9.0 }
  );
  assert.ok(aligned.length >= 2);
  for (const cue of aligned) {
    assert.ok(!cue.text.includes('_'));
    const wc = cue.text.trim().split(/\s+/).filter(Boolean).length;
    assert.ok(wc >= 2, `Expected >= 2 words in aligned cue "${cue.text}"`);
  }

  const whisperNoisy = groupWhisperWordChunksIntoSubtitleCues([
    { text: '_Oui.', timestamp: [0.2, 0.5] },
    { text: '___', timestamp: [0.5, 0.6] },
    { text: 'Gardez', timestamp: [1.3, 1.7] },
    { text: 'espoir', timestamp: [1.7, 2.1] },
    { text: 'dans', timestamp: [2.1, 2.35] },
    { text: 'votre', timestamp: [2.35, 2.65] },
    { text: 'cœur', timestamp: [2.65, 3.0] },
    { text: 'chaque', timestamp: [3.0, 3.35] },
    { text: 'jour.', timestamp: [3.35, 3.8] },
  ]);
  assert.ok(whisperNoisy.length >= 1);
  for (const cue of whisperNoisy) {
    assert.ok(!cue.text.includes('_'));
    const wc = cue.text.trim().split(/\s+/).filter(Boolean).length;
    assert.ok(wc >= 2, `Expected >= 2 words in Whisper cue "${cue.text}"`);
  }
});

test('Responsive aspect-ratio wrapping: Landscape uses 1 line unless overflow, Portrait and Square wrap cleanly', () => {
  const sampleText = 'Gardez toujours espoir car la lumière finit par éclairer chaque chemin';
  const style = normalizeSubtitleStyle({
    enabled: true,
    templateId: 'classic_cinema',
    fontSizePct: 100,
  });

  const renderAndCollectLineYs = (width: number, height: number): number[] => {
    const ys = new Set<number>();
    const mockCtx = {
      globalAlpha: 1,
      globalCompositeOperation: 'source-over',
      filter: 'none',
      shadowColor: 'transparent',
      shadowBlur: 0,
      shadowOffsetX: 0,
      shadowOffsetY: 0,
      font: '',
      textBaseline: 'alphabetic',
      textAlign: 'start',
      fillStyle: '#000',
      strokeStyle: '#000',
      lineWidth: 1,
      lineJoin: 'miter',
      miterLimit: 10,
      save() {},
      restore() {},
      beginPath() {},
      rect() {},
      roundRect() {},
      fill() {},
      stroke() {},
      clip() {},
      translate() {},
      scale() {},
      setLineDash() {},
      createLinearGradient() {
        return { addColorStop() {} };
      },
      measureText(txt: string) {
        // Approximate 20px per character at ~40px font size
        return { width: txt.length * 20 };
      },
      strokeText() {},
      fillText(_txt: string, _x: number, y: number) {
        ys.add(Math.round(y));
      },
    } as unknown as CanvasRenderingContext2D;

    renderSubtitleOverlayOnCanvas(
      mockCtx,
      [{ id: 'resp_1', startSec: 0, endSec: 4, text: sampleText }],
      1.5,
      style,
      width,
      height
    );
    return Array.from(ys);
  };

  // 16:9 Landscape (1920x1080): 70 chars * 20px = 1400px < ~1710px available -> 1 single line!
  const landscapeLines = renderAndCollectLineYs(1920, 1080);
  assert.equal(
    landscapeLines.length,
    1,
    `Expected landscape 1920x1080 to keep cue on 1 line, got lines at y=${JSON.stringify(landscapeLines)}`
  );

  // 9:16 Portrait (1080x1920): 1400px > ~920px available -> wraps cleanly onto 2 lines!
  const portraitLines = renderAndCollectLineYs(1080, 1920);
  assert.ok(
    portraitLines.length >= 2,
    `Expected portrait 1080x1920 to wrap onto >= 2 lines, got ${portraitLines.length}`
  );

  // 1:1 Square (1080x1080): 1400px > ~920px available -> wraps cleanly onto 2 lines!
  const squareLines = renderAndCollectLineYs(1080, 1080);
  assert.ok(
    squareLines.length >= 2,
    `Expected square 1080x1080 to wrap onto >= 2 lines, got ${squareLines.length}`
  );

  // When landscape text genuinely exceeds 92% width, wrapWordStatesToMeasuredLines wraps without 1-word orphan lines
  const words = getSubtitleCueWordStates(
    {
      id: 'resp_2',
      startSec: 0,
      endSec: 5,
      text: 'Cette très longue phrase inspirante dépasse largement la largeur disponible et doit revenir proprement à la ligne',
    },
    1.5
  );
  const wrappedOverflow = wrapWordStatesToMeasuredLines(
    words,
    (t) => t.length * 20,
    20,
    1680,
    false
  );
  assert.ok(wrappedOverflow.length >= 2);
  for (const line of wrappedOverflow) {
    assert.ok(line.words.length >= 2, `Expected >= 2 words per wrapped line`);
  }
});
