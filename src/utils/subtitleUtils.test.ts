import test from 'node:test';
import assert from 'node:assert/strict';
import {
  alignScriptToSpeechSegments,
  applySubtitleDesignTemplate,
  applySubtitleTimeOffset,
  buildSpeechRecognitionWindows,
  DEFAULT_SUBTITLE_STYLE,
  detectSpeechSegmentsFromPcm,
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
  resampleChannelArraysToMono16k,
  serializeSubtitlesToSrt,
  serializeSubtitlesToVtt,
  splitScriptIntoReadableChunks,
  splitSubtitleCueAtMidpoint,
  SUBTITLE_DESIGN_TEMPLATES,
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
  assert.equal(normalized.verticalOffsetPct, 34);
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

