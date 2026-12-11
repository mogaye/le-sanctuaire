import { ContinuousTimeline } from './mobileVideoStudioUtils';

export type SubtitleLanguage = 'fr-FR' | 'en-US' | 'en-GB';
export type SubtitleFontSize = 'sm' | 'md' | 'lg';
export type SubtitleContrastStyle = 'high' | 'soft' | 'outline';
export type SubtitlePosition = 'bottom' | 'top';

export interface SubtitleCue {
  id: string;
  startSec: number;
  endSec: number;
  text: string;
}

export interface SubtitleStyleConfig {
  enabled: boolean;
  language: SubtitleLanguage;
  fontSize: SubtitleFontSize;
  contrast: SubtitleContrastStyle;
  position: SubtitlePosition;
  burnIntoExport: boolean;
}

export interface VadAnalysisOptions {
  /** Normalized RMS threshold (0.01 = very sensitive, 0.25 = loud speech only) */
  threshold: number;
  /** Minimum contiguous speech duration in seconds */
  minSpeechSec: number;
  /** Minimum silence duration in seconds before closing a speech segment */
  minSilenceSec: number;
  /** Maximum silent gap between two speech segments to merge together */
  mergeGapSec: number;
}

export interface SpeechSegmentRange {
  startSec: number;
  endSec: number;
}

export const DEFAULT_SUBTITLE_STYLE: SubtitleStyleConfig = {
  enabled: true,
  language: 'fr-FR',
  fontSize: 'md',
  contrast: 'high',
  position: 'bottom',
  burnIntoExport: true,
};

export const DEFAULT_VAD_OPTIONS: VadAnalysisOptions = {
  threshold: 0.045,
  minSpeechSec: 0.28,
  minSilenceSec: 0.28,
  mergeGapSec: 0.22,
};

export const SUBTITLE_LANGUAGE_OPTIONS: Array<{
  code: SubtitleLanguage;
  shortLabel: string;
  label: string;
  trackLang: string;
}> = [
  { code: 'fr-FR', shortLabel: 'FR', label: 'Français (FR)', trackLang: 'fr' },
  { code: 'en-US', shortLabel: 'EN (US)', label: 'Anglais (US)', trackLang: 'en' },
  { code: 'en-GB', shortLabel: 'EN (UK)', label: 'Anglais (UK)', trackLang: 'en' },
];

export function createSubtitleCueId(): string {
  return `sub_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function clampNonNegativeSec(sec: number): number {
  if (!Number.isFinite(sec)) return 0;
  return Number(Math.max(0, sec).toFixed(3));
}

export function sortAndNormalizeSubtitleCues(cues: SubtitleCue[]): SubtitleCue[] {
  return [...cues]
    .map((cue) => {
      const startSec = clampNonNegativeSec(cue.startSec);
      const rawEnd = clampNonNegativeSec(cue.endSec);
      const endSec = rawEnd > startSec + 0.08 ? rawEnd : Number((startSec + 0.1).toFixed(3));
      return {
        id: cue.id || createSubtitleCueId(),
        startSec,
        endSec,
        text: typeof cue.text === 'string' ? cue.text : '',
      };
    })
    .sort((a, b) => a.startSec - b.startSec || a.endSec - b.endSec);
}

export function findActiveSubtitleCues(
  cues: SubtitleCue[],
  currentTimeSec: number
): SubtitleCue[] {
  if (!Array.isArray(cues) || cues.length === 0 || !Number.isFinite(currentTimeSec)) {
    return [];
  }
  const t = Math.max(0, currentTimeSec);
  return cues.filter(
    (cue) => cue.text.trim().length > 0 && t >= cue.startSec && t <= cue.endSec
  );
}

export function applySubtitleTimeOffset(
  cues: SubtitleCue[],
  deltaSec: number
): SubtitleCue[] {
  if (!Number.isFinite(deltaSec) || Math.abs(deltaSec) < 0.0005) {
    return cues;
  }
  return sortAndNormalizeSubtitleCues(
    cues.map((cue) => {
      const duration = Math.max(0.1, cue.endSec - cue.startSec);
      const nextStart = Math.max(0, cue.startSec + deltaSec);
      const nextEnd = Math.max(nextStart + 0.1, cue.endSec + deltaSec);
      return {
        ...cue,
        startSec: Number(nextStart.toFixed(3)),
        endSec: Number(
          (nextStart === 0 && cue.startSec + deltaSec < 0
            ? Math.max(0.1, cue.endSec + deltaSec)
            : Math.max(nextStart + 0.1, Math.min(nextStart + duration + 0.001, nextEnd))
          ).toFixed(3)
        ),
      };
    })
  );
}

export function splitSubtitleCueAtMidpoint(
  cues: SubtitleCue[],
  cueId: string
): SubtitleCue[] {
  const out: SubtitleCue[] = [];
  for (const cue of cues) {
    if (cue.id !== cueId) {
      out.push(cue);
      continue;
    }
    const dur = cue.endSec - cue.startSec;
    if (dur < 0.25) {
      out.push(cue);
      continue;
    }
    const mid = Number((cue.startSec + dur / 2).toFixed(3));
    const words = cue.text.trim().split(/\s+/).filter(Boolean);
    let firstText = cue.text.trim();
    let secondText = '';
    if (words.length >= 2) {
      const splitIdx = Math.ceil(words.length / 2);
      firstText = words.slice(0, splitIdx).join(' ');
      secondText = words.slice(splitIdx).join(' ');
    }
    out.push({
      id: cue.id,
      startSec: cue.startSec,
      endSec: mid,
      text: firstText,
    });
    out.push({
      id: createSubtitleCueId(),
      startSec: mid,
      endSec: cue.endSec,
      text: secondText,
    });
  }
  return sortAndNormalizeSubtitleCues(out);
}

// =========================================================================
// TIMESTAMP FORMATTING & PARSING (.SRT / .VTT)
// =========================================================================

function splitSecToHmsMs(sec: number): {
  hh: string;
  mm: string;
  ss: string;
  ms: string;
} {
  const safe = Math.max(0, Number.isFinite(sec) ? sec : 0);
  const totalMs = Math.round(safe * 1000);
  const ms = totalMs % 1000;
  const totalSec = Math.floor(totalMs / 1000);
  const ss = totalSec % 60;
  const totalMin = Math.floor(totalSec / 60);
  const mm = totalMin % 60;
  const hh = Math.floor(totalMin / 60);
  return {
    hh: String(hh).padStart(2, '0'),
    mm: String(mm).padStart(2, '0'),
    ss: String(ss).padStart(2, '0'),
    ms: String(ms).padStart(3, '0'),
  };
}

export function formatSubtitleTimestampSrt(sec: number): string {
  const { hh, mm, ss, ms } = splitSecToHmsMs(sec);
  return `${hh}:${mm}:${ss},${ms}`;
}

export function formatSubtitleTimestampVtt(sec: number): string {
  const { hh, mm, ss, ms } = splitSecToHmsMs(sec);
  return `${hh}:${mm}:${ss}.${ms}`;
}

export function formatSubtitleCompactTime(sec: number): string {
  const safe = Math.max(0, Number.isFinite(sec) ? sec : 0);
  const tenths = Math.floor((Math.round(safe * 10) % 10));
  const totalWhole = Math.floor(Math.round(safe * 10) / 10);
  const ss = totalWhole % 60;
  const totalMin = Math.floor(totalWhole / 60);
  const mm = totalMin % 60;
  const hh = Math.floor(totalMin / 60);
  const base =
    hh > 0
      ? `${hh}:${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`
      : `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;
  return `${base}.${tenths}`;
}

export function parseSubtitleTimestamp(raw: string): number | null {
  if (!raw || typeof raw !== 'string') return null;
  const clean = raw.trim().replace(',', '.');
  if (!clean) return null;

  // Support plain seconds like "12.5" or "12"
  if (/^\d+(\.\d+)?$/.test(clean)) {
    const val = Number(clean);
    return Number.isFinite(val) ? val : null;
  }

  const parts = clean.split(':');
  if (parts.length < 2 || parts.length > 3) return null;

  const secPart = Number(parts[parts.length - 1]);
  const minPart = Number(parts[parts.length - 2]);
  const hrPart = parts.length === 3 ? Number(parts[0]) : 0;

  if (
    !Number.isFinite(secPart) ||
    !Number.isFinite(minPart) ||
    !Number.isFinite(hrPart) ||
    secPart < 0 ||
    minPart < 0 ||
    hrPart < 0
  ) {
    return null;
  }

  return Number((hrPart * 3600 + minPart * 60 + secPart).toFixed(3));
}

export function serializeSubtitlesToSrt(cues: SubtitleCue[]): string {
  const normalized = sortAndNormalizeSubtitleCues(cues);
  return normalized
    .map((cue, idx) => {
      const text = cue.text.trim() || '...';
      return `${idx + 1}\n${formatSubtitleTimestampSrt(cue.startSec)} --> ${formatSubtitleTimestampSrt(cue.endSec)}\n${text}`;
    })
    .join('\n\n')
    .concat(normalized.length > 0 ? '\n' : '');
}

export function serializeSubtitlesToVtt(cues: SubtitleCue[]): string {
  const normalized = sortAndNormalizeSubtitleCues(cues);
  const body = normalized
    .map((cue, idx) => {
      const text = cue.text.trim() || '...';
      return `${idx + 1}\n${formatSubtitleTimestampVtt(cue.startSec)} --> ${formatSubtitleTimestampVtt(cue.endSec)}\n${text}`;
    })
    .join('\n\n');
  return body ? `WEBVTT\n\n${body}\n` : 'WEBVTT\n\n';
}

function stripBasicCueMarkup(raw: string): string {
  return raw
    .replace(/<\/?(?:b|i|u|c|v|lang|ruby|rt)(?:\.[^>\s]*)?[^>]*>/gi, '')
    .trim();
}

export function parseSubtitleFileContent(content: string): {
  format: 'srt' | 'vtt' | 'unknown';
  cues: SubtitleCue[];
} {
  if (!content || typeof content !== 'string') {
    return { format: 'unknown', cues: [] };
  }

  const normalizedText = content.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const isVtt = /^\s*WEBVTT(?:\s|$)/i.test(normalizedText);
  const blocks = normalizedText.split(/\n{2,}/);
  const parsed: SubtitleCue[] = [];

  for (const rawBlock of blocks) {
    const lines = rawBlock
      .split('\n')
      .map((l) => l.trimEnd())
      .filter((l, idx, arr) => !(idx === 0 && !l.trim()) || arr.length > 1);

    if (lines.length === 0) continue;

    const firstTrimmed = lines[0].trim();
    if (
      /^WEBVTT/i.test(firstTrimmed) ||
      /^NOTE(?:\s|$)/i.test(firstTrimmed) ||
      /^STYLE(?:\s|$)/i.test(firstTrimmed) ||
      /^REGION(?:\s|$)/i.test(firstTrimmed)
    ) {
      continue;
    }

    const timingLineIdx = lines.findIndex((l) => l.includes('-->'));
    if (timingLineIdx === -1) continue;

    const timingLine = lines[timingLineIdx];
    const arrowParts = timingLine.split('-->');
    if (arrowParts.length < 2) continue;

    const startRaw = arrowParts[0].trim().split(/\s+/)[0] || '';
    const endRaw = arrowParts[1].trim().split(/\s+/)[0] || '';
    const startSec = parseSubtitleTimestamp(startRaw);
    const endSec = parseSubtitleTimestamp(endRaw);
    if (startSec === null || endSec === null) continue;

    const textLines = lines
      .slice(timingLineIdx + 1)
      .map((line) => stripBasicCueMarkup(line))
      .filter((line) => line.length > 0);
    const text = textLines.join('\n').trim();
    if (!text) continue;

    parsed.push({
      id: createSubtitleCueId(),
      startSec,
      endSec: Math.max(startSec + 0.1, endSec),
      text,
    });
  }

  const detectedFormat: 'srt' | 'vtt' | 'unknown' = isVtt
    ? 'vtt'
    : parsed.length > 0
    ? 'srt'
    : 'unknown';

  return {
    format: detectedFormat,
    cues: sortAndNormalizeSubtitleCues(parsed),
  };
}

// =========================================================================
// WEB AUDIO API VOICE ACTIVITY DETECTION (VAD) — ZERO AI, PURE SIGNAL MATH
// =========================================================================

export function detectSpeechSegmentsFromPcm(
  samples: Float32Array,
  sampleRate: number,
  options?: Partial<VadAnalysisOptions>,
  timeOffsetSec: number = 0,
  maxDurationSec?: number
): SpeechSegmentRange[] {
  if (!samples || samples.length === 0 || !Number.isFinite(sampleRate) || sampleRate <= 0) {
    return [];
  }

  const opts: VadAnalysisOptions = {
    threshold: Math.max(0.005, Math.min(0.45, options?.threshold ?? DEFAULT_VAD_OPTIONS.threshold)),
    minSpeechSec: Math.max(0.1, Math.min(3, options?.minSpeechSec ?? DEFAULT_VAD_OPTIONS.minSpeechSec)),
    minSilenceSec: Math.max(0.08, Math.min(3, options?.minSilenceSec ?? DEFAULT_VAD_OPTIONS.minSilenceSec)),
    mergeGapSec: Math.max(0, Math.min(2, options?.mergeGapSec ?? DEFAULT_VAD_OPTIONS.mergeGapSec)),
  };

  const frameSec = 0.02; // 20ms analysis window
  const frameLen = Math.max(64, Math.round(sampleRate * frameSec));
  const totalSamples =
    typeof maxDurationSec === 'number' && maxDurationSec > 0
      ? Math.min(samples.length, Math.floor(maxDurationSec * sampleRate))
      : samples.length;

  const frameCount = Math.floor(totalSamples / frameLen);
  if (frameCount === 0) return [];

  const rmsValues = new Float32Array(frameCount);
  const sortedRms: number[] = [];

  for (let f = 0; f < frameCount; f++) {
    const start = f * frameLen;
    const end = Math.min(totalSamples, start + frameLen);
    let sumSq = 0;
    for (let i = start; i < end; i++) {
      const s = samples[i];
      sumSq += s * s;
    }
    const rms = Math.sqrt(sumSq / Math.max(1, end - start));
    rmsValues[f] = rms;
    sortedRms.push(rms);
  }

  sortedRms.sort((a, b) => a - b);
  const noiseFloor = sortedRms[Math.floor(sortedRms.length * 0.15)] || 0;
  // Adaptive noise-floor guard: never let tiny background hiss trigger speech,
  // while respecting user threshold on clean digital audio.
  const onsetThreshold = Math.max(opts.threshold, noiseFloor * 1.65 + opts.threshold * 0.35);
  const releaseThreshold = onsetThreshold * 0.68;

  const minSilenceFrames = Math.max(1, Math.round(opts.minSilenceSec / frameSec));
  const rawSegments: SpeechSegmentRange[] = [];

  let inSpeech = false;
  let speechStartFrame = 0;
  let lastActiveFrame = 0;
  let silentFrames = 0;

  for (let f = 0; f < frameCount; f++) {
    const rms = rmsValues[f];
    if (!inSpeech) {
      if (rms >= onsetThreshold) {
        inSpeech = true;
        speechStartFrame = f;
        lastActiveFrame = f;
        silentFrames = 0;
      }
    } else {
      if (rms >= releaseThreshold) {
        lastActiveFrame = f;
        silentFrames = 0;
      } else {
        silentFrames++;
        if (silentFrames >= minSilenceFrames) {
          const startSec = speechStartFrame * frameSec;
          const endSec = (lastActiveFrame + 1) * frameSec;
          if (endSec - startSec >= opts.minSpeechSec) {
            rawSegments.push({
              startSec: Number((timeOffsetSec + startSec).toFixed(3)),
              endSec: Number((timeOffsetSec + endSec).toFixed(3)),
            });
          }
          inSpeech = false;
          silentFrames = 0;
        }
      }
    }
  }

  if (inSpeech) {
    const startSec = speechStartFrame * frameSec;
    const endSec = (lastActiveFrame + 1) * frameSec;
    if (endSec - startSec >= opts.minSpeechSec) {
      rawSegments.push({
        startSec: Number((timeOffsetSec + startSec).toFixed(3)),
        endSec: Number((timeOffsetSec + endSec).toFixed(3)),
      });
    }
  }

  if (rawSegments.length <= 1 || opts.mergeGapSec <= 0) {
    return rawSegments;
  }

  const merged: SpeechSegmentRange[] = [rawSegments[0]];
  for (let i = 1; i < rawSegments.length; i++) {
    const prev = merged[merged.length - 1];
    const curr = rawSegments[i];
    if (curr.startSec - prev.endSec <= opts.mergeGapSec) {
      prev.endSec = Math.max(prev.endSec, curr.endSec);
    } else {
      merged.push({ ...curr });
    }
  }
  return merged;
}

export function detectSpeechSegmentsFromAudioBuffer(
  buffer: AudioBuffer,
  options?: Partial<VadAnalysisOptions>,
  trimStartSec: number = 0,
  timelineOffsetSec: number = 0,
  maxPlaybackDurationSec?: number,
  paceMultiplier: number = 1
): SpeechSegmentRange[] {
  if (!buffer || buffer.length === 0 || buffer.sampleRate <= 0) {
    return [];
  }

  const numChannels = Math.max(1, buffer.numberOfChannels);
  const sr = buffer.sampleRate;
  const startSample = Math.max(0, Math.floor(Math.max(0, trimStartSec) * sr));
  const len = Math.max(0, buffer.length - startSample);
  if (len === 0) return [];

  const mono = new Float32Array(len);
  for (let c = 0; c < numChannels; c++) {
    const ch = buffer.getChannelData(c);
    for (let i = 0; i < len; i++) {
      mono[i] += ch[startSample + i] / numChannels;
    }
  }

  const rawDurationLimit =
    typeof maxPlaybackDurationSec === 'number' && maxPlaybackDurationSec > 0
      ? maxPlaybackDurationSec * Math.max(0.25, paceMultiplier || 1)
      : undefined;

  const rawSegments = detectSpeechSegmentsFromPcm(
    mono,
    sr,
    options,
    0,
    rawDurationLimit
  );

  const safePace = Math.max(0.25, paceMultiplier || 1);
  return rawSegments.map((seg) => ({
    startSec: Number((timelineOffsetSec + seg.startSec / safePace).toFixed(3)),
    endSec: Number((timelineOffsetSec + seg.endSec / safePace).toFixed(3)),
  }));
}

export function detectSpeechSegmentsFromDecodedSequence(
  items: Array<{
    buffer: AudioBuffer | null;
    trimStartSec?: number;
    effectiveDurationSec?: number;
  }>,
  timeline: ContinuousTimeline,
  paceMultiplier: number = 1,
  options?: Partial<VadAnalysisOptions>
): SpeechSegmentRange[] {
  const allSegments: SpeechSegmentRange[] = [];

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    if (!item?.buffer) continue;
    const segMeta = timeline.segments[i];
    const timelineOffset = segMeta ? segMeta.startSec : 0;
    const playbackCap = segMeta ? segMeta.durationSec : undefined;

    const detected = detectSpeechSegmentsFromAudioBuffer(
      item.buffer,
      options,
      item.trimStartSec || 0,
      timelineOffset,
      playbackCap,
      paceMultiplier
    );
    allSegments.push(...detected);
  }

  const mergeGap = Math.max(0, options?.mergeGapSec ?? DEFAULT_VAD_OPTIONS.mergeGapSec);
  if (allSegments.length <= 1) return allSegments;

  allSegments.sort((a, b) => a.startSec - b.startSec);
  const merged: SpeechSegmentRange[] = [allSegments[0]];
  for (let i = 1; i < allSegments.length; i++) {
    const prev = merged[merged.length - 1];
    const curr = allSegments[i];
    if (curr.startSec - prev.endSec <= mergeGap) {
      prev.endSec = Math.max(prev.endSec, curr.endSec);
    } else {
      merged.push({ ...curr });
    }
  }
  return merged;
}

export async function decodeAudioBufferFromMediaUrl(
  url: string,
  audioCtx?: AudioContext | null
): Promise<AudioBuffer | null> {
  if (!url || typeof window === 'undefined') return null;
  const AudioContextCtor =
    window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextCtor && !audioCtx) return null;

  let localCtx: AudioContext | null = null;
  const ctx =
    audioCtx && audioCtx.state !== 'closed'
      ? audioCtx
      : ((localCtx = new AudioContextCtor()), localCtx);

  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const arr = await res.arrayBuffer();
    if (!arr || arr.byteLength === 0) return null;
    return await ctx.decodeAudioData(arr.slice(0));
  } catch {
    return null;
  } finally {
    if (localCtx) {
      localCtx.close().catch(() => {});
    }
  }
}

// =========================================================================
// SCRIPT-TO-VAD TEXT SPLITTING & AUTOMATIC TIMELINE ALIGNMENT
// =========================================================================

function wrapWordsToMaxChars(text: string, maxChars: number): string[] {
  const words = text.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const chunks: string[] = [];
  let current = '';

  for (const w of words) {
    const candidate = current ? `${current} ${w}` : w;
    if (candidate.length <= maxChars) {
      current = candidate;
    } else {
      if (current) chunks.push(current);
      current = w;
    }
  }
  if (current) chunks.push(current);
  return chunks;
}

export function splitScriptIntoReadableChunks(
  scriptText: string,
  maxCharsPerCue: number = 66
): string[] {
  const clean = (scriptText || '').replace(/\r\n?/g, '\n').trim();
  if (!clean) return [];

  const maxChars = Math.max(24, Math.min(120, maxCharsPerCue));
  const rawLines = clean
    .split(/\n+/)
    .map((l) => l.trim())
    .filter(Boolean);

  const chunks: string[] = [];

  for (const line of rawLines) {
    const sentences = line
      .split(/(?<=[.!?…؛؟])\s+/)
      .map((s) => s.trim())
      .filter(Boolean);

    for (const sentence of sentences) {
      if (sentence.length <= maxChars) {
        chunks.push(sentence);
        continue;
      }

      const clauses = sentence
        .split(/(?<=[,;:])\s+/)
        .map((c) => c.trim())
        .filter(Boolean);

      let buffer = '';
      for (const clause of clauses) {
        if (clause.length > maxChars) {
          if (buffer) {
            chunks.push(buffer);
            buffer = '';
          }
          chunks.push(...wrapWordsToMaxChars(clause, maxChars));
        } else {
          const joined = buffer ? `${buffer} ${clause}` : clause;
          if (joined.length <= maxChars) {
            buffer = joined;
          } else {
            if (buffer) chunks.push(buffer);
            buffer = clause;
          }
        }
      }
      if (buffer) chunks.push(buffer);
    }
  }

  return chunks;
}

function splitLongSpeechSegment(
  seg: SpeechSegmentRange,
  targetChunkSec: number = 4.2
): SpeechSegmentRange[] {
  const dur = seg.endSec - seg.startSec;
  if (dur <= targetChunkSec * 1.45) {
    return [seg];
  }
  const count = Math.max(2, Math.round(dur / targetChunkSec));
  const step = dur / count;
  const parts: SpeechSegmentRange[] = [];
  for (let i = 0; i < count; i++) {
    const s = Number((seg.startSec + i * step).toFixed(3));
    const e = Number(
      (i === count - 1 ? seg.endSec : seg.startSec + (i + 1) * step).toFixed(3)
    );
    parts.push({ startSec: s, endSec: Math.max(s + 0.15, e) });
  }
  return parts;
}

export function alignScriptToSpeechSegments(
  scriptText: string,
  speechSegments: SpeechSegmentRange[],
  totalDurationSec: number,
  maxCharsPerCue: number = 66
): SubtitleCue[] {
  const safeTotal = Math.max(1, Number.isFinite(totalDurationSec) ? totalDurationSec : 12);
  const chunks = splitScriptIntoReadableChunks(scriptText, maxCharsPerCue);

  // Case 1: No script provided -> generate empty timestamped slots ready to fill
  if (chunks.length === 0) {
    const baseRanges =
      speechSegments.length > 0
        ? speechSegments.flatMap((s) => splitLongSpeechSegment(s, 4.5))
        : splitLongSpeechSegment({ startSec: 0, endSec: safeTotal }, 4);

    return sortAndNormalizeSubtitleCues(
      baseRanges.map((seg, idx) => ({
        id: createSubtitleCueId(),
        startSec: seg.startSec,
        endSec: seg.endSec,
        text: `Segment ${idx + 1}`,
      }))
    );
  }

  // Case 2: Script provided, no speech regions detected -> weight evenly across timeline
  if (speechSegments.length === 0) {
    const weights = chunks.map((c) => Math.max(1, c.length));
    const sumWeights = weights.reduce((a, b) => a + b, 0);
    let cursor = 0;
    const cues: SubtitleCue[] = chunks.map((text, idx) => {
      const sliceDur = (weights[idx] / sumWeights) * safeTotal;
      const startSec = Number(cursor.toFixed(3));
      const endSec = Number(
        (idx === chunks.length - 1 ? safeTotal : cursor + sliceDur).toFixed(3)
      );
      cursor += sliceDur;
      return {
        id: createSubtitleCueId(),
        startSec,
        endSec: Math.max(startSec + 0.25, endSec),
        text,
      };
    });
    return sortAndNormalizeSubtitleCues(cues);
  }

  // Case 3: Align script chunks across detected VAD speech segments
  // First: if there are fewer chunks than speech segments, merge closest speech pairs
  // or take the most significant speech segments so every chunk maps cleanly.
  const targetSegments = [...speechSegments];
  if (chunks.length < targetSegments.length) {
    while (targetSegments.length > chunks.length && targetSegments.length > 1) {
      // Find smallest gap between consecutive segments to merge
      let bestIdx = 0;
      let bestGap = Infinity;
      for (let i = 0; i < targetSegments.length - 1; i++) {
        const gap = targetSegments[i + 1].startSec - targetSegments[i].endSec;
        if (gap < bestGap) {
          bestGap = gap;
          bestIdx = i;
        }
      }
      targetSegments.splice(bestIdx, 2, {
        startSec: targetSegments[bestIdx].startSec,
        endSec: targetSegments[bestIdx + 1].endSec,
      });
    }
  }

  // Now chunks.length >= targetSegments.length.
  // Distribute chunks proportionally to each speech segment's duration, guaranteeing >= 1 chunk per segment.
  const segDurations = targetSegments.map((s) => Math.max(0.2, s.endSec - s.startSec));
  const totalSpeechDur = segDurations.reduce((a, b) => a + b, 0);
  const counts = new Array(targetSegments.length).fill(1);
  let remaining = chunks.length - targetSegments.length;

  if (remaining > 0) {
    const exactExtras = segDurations.map((d) => (d / totalSpeechDur) * remaining);
    const floorExtras = exactExtras.map((v) => Math.floor(v));
    for (let i = 0; i < targetSegments.length; i++) {
      counts[i] += floorExtras[i];
      remaining -= floorExtras[i];
    }
    const remainders = exactExtras
      .map((v, i) => ({ i, rem: v - floorExtras[i] }))
      .sort((a, b) => b.rem - a.rem);
    for (let k = 0; k < remaining; k++) {
      counts[remainders[k % remainders.length].i] += 1;
    }
  }

  const aligned: SubtitleCue[] = [];
  let chunkCursor = 0;

  for (let sIdx = 0; sIdx < targetSegments.length; sIdx++) {
    const seg = targetSegments[sIdx];
    const count = counts[sIdx];
    const segChunks = chunks.slice(chunkCursor, chunkCursor + count);
    chunkCursor += count;

    const segWeights = segChunks.map((c) => Math.max(1, c.length));
    const totalW = segWeights.reduce((a, b) => a + b, 0);
    const segDur = Math.max(0.25, seg.endSec - seg.startSec);
    let innerCursor = seg.startSec;

    for (let j = 0; j < segChunks.length; j++) {
      const partDur = (segWeights[j] / totalW) * segDur;
      const startSec = Number(innerCursor.toFixed(3));
      const endSec = Number(
        (j === segChunks.length - 1 ? seg.endSec : innerCursor + partDur).toFixed(3)
      );
      innerCursor += partDur;
      aligned.push({
        id: createSubtitleCueId(),
        startSec,
        endSec: Math.max(startSec + 0.18, endSec),
        text: segChunks[j],
      });
    }
  }

  return sortAndNormalizeSubtitleCues(aligned);
}

// =========================================================================
// CANVAS SUBTITLE OVERLAY RENDERER (SYNCED TO MP4 EXPORT / CANVAS)
// =========================================================================

function wrapCanvasLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const paragraphs = text.split('\n');
  const out: string[] = [];
  for (const para of paragraphs) {
    const words = para.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) continue;
    let line = '';
    for (const w of words) {
      const candidate = line ? `${line} ${w}` : w;
      if (ctx.measureText(candidate).width <= maxWidth || !line) {
        line = candidate;
      } else {
        out.push(line);
        line = w;
      }
    }
    if (line) out.push(line);
  }
  return out;
}

export function renderSubtitleOverlayOnCanvas(
  ctx: CanvasRenderingContext2D,
  cues: SubtitleCue[],
  currentTimeSec: number,
  style: SubtitleStyleConfig,
  width: number,
  height: number
): void {
  if (!style.enabled || !style.burnIntoExport || cues.length === 0) return;
  const active = findActiveSubtitleCues(cues, currentTimeSec);
  if (active.length === 0) return;

  const text = active.map((c) => c.text.trim()).join('\n').trim();
  if (!text) return;

  const resScale = Math.max(0.5, Math.min(width, height) / 720);
  const isPortrait = height > width;
  const sizeMult = style.fontSize === 'sm' ? 0.84 : style.fontSize === 'lg' ? 1.24 : 1.02;
  const fontPx = Math.round((isPortrait ? 25 : 27) * resScale * sizeMult);
  const lineH = Math.round(fontPx * 1.32);
  const maxBoxW = Math.round(width * (isPortrait ? 0.86 : 0.78));

  ctx.save();
  ctx.font = `700 ${fontPx}px 'Plus Jakarta Sans', system-ui, sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const lines = wrapCanvasLines(ctx, text, maxBoxW - Math.round(28 * resScale));
  if (lines.length === 0) {
    ctx.restore();
    return;
  }

  let widestLine = 0;
  for (const l of lines) {
    widestLine = Math.max(widestLine, ctx.measureText(l).width);
  }

  const padX = Math.round(18 * resScale);
  const padY = Math.round(10 * resScale);
  const boxW = Math.min(maxBoxW, Math.round(widestLine + padX * 2));
  const boxH = lines.length * lineH + padY * 2;
  const boxX = Math.round((width - boxW) / 2);

  const bottomMargin = Math.round((isPortrait ? 132 : 98) * resScale);
  const topMargin = Math.round((isPortrait ? 78 : 54) * resScale);
  const boxY =
    style.position === 'top'
      ? topMargin
      : Math.max(topMargin, height - bottomMargin - boxH);

  if (style.contrast !== 'outline') {
    const radius = Math.round(12 * resScale);
    ctx.beginPath();
    if (typeof ctx.roundRect === 'function') {
      ctx.roundRect(boxX, boxY, boxW, boxH, radius);
    } else {
      ctx.rect(boxX, boxY, boxW, boxH);
    }
    ctx.fillStyle =
      style.contrast === 'high'
        ? 'rgba(10, 14, 12, 0.86)'
        : 'rgba(17, 24, 39, 0.56)';
    ctx.fill();
    if (style.contrast === 'soft') {
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.lineWidth = Math.max(1, Math.round(1.2 * resScale));
      ctx.stroke();
    }
  }

  const centerX = width / 2;
  for (let i = 0; i < lines.length; i++) {
    const ly = boxY + padY + i * lineH + lineH / 2;
    if (style.contrast === 'outline') {
      ctx.lineJoin = 'round';
      ctx.miterLimit = 2;
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.94)';
      ctx.lineWidth = Math.max(3, Math.round(5.5 * resScale));
      ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
      ctx.shadowBlur = Math.round(8 * resScale);
      ctx.strokeText(lines[i], centerX, ly, maxBoxW);
    } else {
      ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
      ctx.shadowBlur = Math.round(4 * resScale);
    }
    ctx.fillStyle = '#FFFFFF';
    ctx.fillText(lines[i], centerX, ly, maxBoxW);
  }

  ctx.restore();
}

// =========================================================================
// WEB SPEECH API SUPPORT DETECTION
// =========================================================================

export interface BrowserSpeechRecognitionAlternative {
  transcript: string;
  confidence: number;
}

export interface BrowserSpeechRecognitionResult {
  isFinal: boolean;
  length: number;
  [index: number]: BrowserSpeechRecognitionAlternative;
}

export interface BrowserSpeechRecognitionEvent extends Event {
  resultIndex: number;
  results: {
    length: number;
    [index: number]: BrowserSpeechRecognitionResult;
  };
}

export interface BrowserSpeechRecognitionErrorEvent extends Event {
  error: string;
  message?: string;
}

export interface BrowserSpeechRecognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives?: number;
  onstart: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((event: BrowserSpeechRecognitionErrorEvent) => void) | null;
  onresult: ((event: BrowserSpeechRecognitionEvent) => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

export type BrowserSpeechRecognitionConstructor = new () => BrowserSpeechRecognition;

export function getSpeechRecognitionConstructor(): BrowserSpeechRecognitionConstructor | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    SpeechRecognition?: BrowserSpeechRecognitionConstructor;
    webkitSpeechRecognition?: BrowserSpeechRecognitionConstructor;
  };
  return win.SpeechRecognition || win.webkitSpeechRecognition || null;
}
