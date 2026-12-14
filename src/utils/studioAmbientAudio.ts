import {
  StudioSfxId,
  createSfxAudioBuffer,
  generateSfxWaveformPeaks,
  getSfxPresetById,
} from './studioSoundEffects';
import {
  VoiceEffectPresetId,
  VoiceEffectSegment,
  applyVoiceEffectTimelineToChannels,
  applyVoiceEffectToChannels,
  isVoiceEffectNeutral,
  normalizeVoiceEffectPresetId,
  normalizeVoiceEffectSegments,
  serializeVoiceEffectSegments,
} from './studioVoiceEffects';

export type AmbientSoundPresetId =
  | 'rain_soft'
  | 'night_wind'
  | 'stream_water'
  | 'desert_dusk'
  | 'calm_room';

export interface AmbientSoundPreset {
  id: AmbientSoundPresetId;
  label: string;
  description: string;
}

export const AMBIENT_SOUND_PRESETS: AmbientSoundPreset[] = [
  {
    id: 'rain_soft',
    label: 'Pluie douce',
    description: 'Pluie apaisante régulière en arrière-plan',
  },
  {
    id: 'night_wind',
    label: 'Brise nocturne',
    description: 'Souffle léger du soir très discret',
  },
  {
    id: 'stream_water',
    label: 'Ruisseau paisible',
    description: 'Écoulement d’eau calme et naturel',
  },
  {
    id: 'desert_dusk',
    label: 'Vent du désert',
    description: 'Ambiance profonde et sereine',
  },
  {
    id: 'calm_room',
    label: 'Souffle serein',
    description: 'Chaleur acoustique très douce',
  },
];

export type StudioAudioClipKind = 'ambient' | 'sfx' | 'custom';

export interface StudioAudioClip {
  id: string;
  label: string;
  kind: StudioAudioClipKind;
  presetId?: AmbientSoundPresetId;
  sfxId?: StudioSfxId;
  startSec: number;
  durationSec: number;
  sourceDurationSec: number;
  trimStartSec: number;
  volumePct: number;
  muted: boolean;
  loop: boolean;
  channels?: Float32Array[];
  sampleRate?: number;
  peaks?: number[];
  voiceEffectId?: VoiceEffectPresetId;
  voicePitchSemitones?: number | null;
  voiceEffectSegments?: VoiceEffectSegment[];
}

export interface StudioExtraAudioTrack {
  id: string;
  label: string;
  presetId: AmbientSoundPresetId | 'custom';
  volumePct: number;
  muted: boolean;
  clips: StudioAudioClip[];
  customAudioName?: string;
  customChannels?: Float32Array[];
  customSampleRate?: number;
  customPeaks?: number[];
}

export interface SerializedExtraAudioClip {
  id: string;
  label: string;
  kind: StudioAudioClipKind;
  presetId?: AmbientSoundPresetId;
  sfxId?: StudioSfxId;
  startSec: number;
  durationSec: number;
  sourceDurationSec: number;
  trimStartSec: number;
  volumePct: number;
  muted: boolean;
  loop: boolean;
  channels?: Float32Array[];
  sampleRate?: number;
  voiceEffectId?: VoiceEffectPresetId;
  voicePitchSemitones?: number | null;
  voiceEffectSegments?: VoiceEffectSegment[];
}

export interface SerializedExtraAudioTrack {
  id: string;
  label: string;
  presetId: AmbientSoundPresetId | 'custom';
  volumePct: number;
  muted: boolean;
  clips?: SerializedExtraAudioClip[];
  channels?: Float32Array[];
  sampleRate?: number;
}

export function clampTrackVolumePct(val: number, fallback = 22): number {
  if (!Number.isFinite(val)) return fallback;
  return Math.max(0, Math.min(100, Math.round(val)));
}

export function getAmbientPresetLabel(id: AmbientSoundPresetId | 'custom'): string {
  if (id === 'custom') return 'Audio importé';
  return AMBIENT_SOUND_PRESETS.find((p) => p.id === id)?.label || 'Ambiance';
}

export function createAudioClipId(prefix = 'clip'): string {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}

export function normalizeClipTiming<
  T extends { startSec: number; durationSec: number; trimStartSec?: number; sourceDurationSec?: number }
>(clip: T, maxTimelineSec?: number): T {
  const minDur = 0.15;
  const rawStart = Number.isFinite(clip.startSec) ? Math.max(0, clip.startSec) : 0;
  const rawDur = Number.isFinite(clip.durationSec) ? Math.max(minDur, clip.durationSec) : minDur;
  const rawTrim = Number.isFinite(clip.trimStartSec) ? Math.max(0, clip.trimStartSec || 0) : 0;

  if (typeof maxTimelineSec === 'number' && Number.isFinite(maxTimelineSec) && maxTimelineSec > minDur) {
    const clampedStart = Math.min(Math.max(0, maxTimelineSec - minDur), rawStart);
    const maxAvail = Math.max(minDur, maxTimelineSec - clampedStart);
    const clampedDur = Math.min(maxAvail, rawDur);
    return {
      ...clip,
      startSec: Number(clampedStart.toFixed(3)),
      durationSec: Number(clampedDur.toFixed(3)),
      trimStartSec: Number(rawTrim.toFixed(3)),
    };
  }

  return {
    ...clip,
    startSec: Number(rawStart.toFixed(3)),
    durationSec: Number(rawDur.toFixed(3)),
    trimStartSec: Number(rawTrim.toFixed(3)),
  };
}

export function createClipFromAmbientPreset(
  presetId: AmbientSoundPresetId,
  startSec = 0,
  durationSec = 12,
  volumePct = 75
): StudioAudioClip {
  return normalizeClipTiming({
    id: createAudioClipId('amb'),
    label: getAmbientPresetLabel(presetId),
    kind: 'ambient',
    presetId,
    startSec,
    durationSec: Math.max(0.5, durationSec),
    sourceDurationSec: 6,
    trimStartSec: 0,
    volumePct: clampTrackVolumePct(volumePct, 75),
    muted: false,
    loop: true,
    peaks: generateAmbientTrackWaveformPeaks(presetId, 48),
  });
}

export function createClipFromSfx(
  sfxId: StudioSfxId,
  startSec = 0,
  volumePct = 85,
  maxTimelineSec?: number
): StudioAudioClip {
  const preset = getSfxPresetById(sfxId);
  const srcDur = preset?.durationSec || 0.8;
  return normalizeClipTiming(
    {
      id: createAudioClipId('sfx'),
      label: preset?.label || 'Effet sonore',
      kind: 'sfx',
      sfxId,
      startSec,
      durationSec: srcDur,
      sourceDurationSec: srcDur,
      trimStartSec: 0,
      volumePct: clampTrackVolumePct(volumePct, 85),
      muted: false,
      loop: false,
      peaks: generateSfxWaveformPeaks(sfxId, 32),
    },
    maxTimelineSec
  );
}

export function createClipFromCustomAudio(
  name: string,
  channels: Float32Array[],
  sampleRate: number,
  peaks: number[],
  startSec = 0,
  maxTimelineSec?: number,
  volumePct = 90
): StudioAudioClip {
  const safeRate = Math.max(8000, sampleRate || 44100);
  const srcDur = Number(Math.max(0.2, (channels[0]?.length || safeRate) / safeRate).toFixed(3));
  const defaultDur =
    typeof maxTimelineSec === 'number' && maxTimelineSec > 0.2
      ? Math.min(srcDur, Math.max(0.2, maxTimelineSec - Math.max(0, startSec)))
      : srcDur;
  return normalizeClipTiming(
    {
      id: createAudioClipId('custom'),
      label: name.trim() || 'Audio importé',
      kind: 'custom',
      startSec,
      durationSec: defaultDur,
      sourceDurationSec: srcDur,
      trimStartSec: 0,
      volumePct: clampTrackVolumePct(volumePct, 90),
      muted: false,
      loop: false,
      channels,
      sampleRate: safeRate,
      peaks,
    },
    maxTimelineSec
  );
}

export function serializeExtraAudioTrack(
  track: StudioExtraAudioTrack
): SerializedExtraAudioTrack {
  return {
    id: track.id,
    label: track.label,
    presetId: track.presetId,
    volumePct: track.volumePct,
    muted: track.muted,
    clips: (track.clips || []).map((c) => ({
      id: c.id,
      label: c.label,
      kind: c.kind,
      presetId: c.presetId,
      sfxId: c.sfxId,
      startSec: c.startSec,
      durationSec: c.durationSec,
      sourceDurationSec: c.sourceDurationSec,
      trimStartSec: c.trimStartSec,
      volumePct: c.volumePct,
      muted: c.muted,
      loop: c.loop,
      channels: c.channels,
      sampleRate: c.sampleRate,
      voiceEffectId: c.voiceEffectId,
      voicePitchSemitones: c.voicePitchSemitones,
      voiceEffectSegments:
        Array.isArray(c.voiceEffectSegments) && c.voiceEffectSegments.length > 0
          ? normalizeVoiceEffectSegments(c.voiceEffectSegments)
          : undefined,
    })),
    channels: track.customChannels,
    sampleRate: track.customSampleRate,
  };
}

export function computeExtraAudioSignature(tracks: StudioExtraAudioTrack[]): string {
  if (!Array.isArray(tracks) || tracks.length === 0) return 'noextra';
  return tracks
    .map((t) => {
      const clips = Array.isArray(t.clips) ? t.clips : [];
      const clipSig = clips
        .map(
          (c) =>
            `${c.id}:${c.kind}:${c.presetId || c.sfxId || c.label}:${c.startSec.toFixed(2)}-${c.durationSec.toFixed(2)}@${c.trimStartSec.toFixed(2)}:v${c.volumePct}:m${c.muted ? 1 : 0}:l${c.loop ? 1 : 0}:fx${c.voiceEffectId || 'original'}:${c.voicePitchSemitones ?? ''}:seg[${serializeVoiceEffectSegments(c.voiceEffectSegments)}]`
        )
        .join(',');
      return `${t.id}:${t.presetId}:v${t.volumePct}:m${t.muted ? 1 : 0}[${clipSig}]`;
    })
    .join('|');
}

function createSeededRng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state * 1664525 + 1013904223) >>> 0;
    return state / 4294967296;
  };
}

/**
 * Generates deterministic, loopable stereo ambient samples for peaceful natural soundscapes.
 * Seamless equal-power crossfade at the boundary ensures zero clicks when looping.
 */
export function generateAmbientLoopSamples(
  presetId: AmbientSoundPresetId,
  sampleRate = 44100,
  durationSec = 6
): { ch0: Float32Array; ch1: Float32Array } {
  const safeRate = Math.max(8000, Math.min(96000, Math.round(sampleRate)));
  const totalFrames = Math.max(safeRate, Math.round(safeRate * Math.max(2, durationSec)));
  const crossfadeFrames = Math.min(Math.floor(totalFrames * 0.15), Math.round(safeRate * 0.45));
  const rawLen = totalFrames + crossfadeFrames;

  const rawL = new Float32Array(rawLen);
  const rawR = new Float32Array(rawLen);

  const seedMap: Record<AmbientSoundPresetId, number> = {
    rain_soft: 104729,
    night_wind: 224737,
    stream_water: 350377,
    desert_dusk: 479909,
    calm_room: 611953,
  };
  const rand = createSeededRng(seedMap[presetId] || 104729);

  let lpL = 0;
  let lpR = 0;
  let bpL = 0;
  let bpR = 0;
  let brownL = 0;
  let brownR = 0;

  for (let i = 0; i < rawLen; i++) {
    const t = i / safeRate;
    const wL = rand() * 2 - 1;
    const wR = rand() * 2 - 1;

    if (presetId === 'rain_soft') {
      lpL = lpL * 0.86 + wL * 0.14;
      lpR = lpR * 0.86 + wR * 0.14;
      bpL = bpL * 0.94 + (wL - lpL) * 0.06;
      bpR = bpR * 0.94 + (wR - lpR) * 0.06;
      const shimmer = 0.85 + 0.15 * Math.sin(2 * Math.PI * (t / durationSec) * 2);
      rawL[i] = (lpL * 0.65 + bpL * 0.45) * 0.42 * shimmer;
      rawR[i] = (lpR * 0.65 + bpR * 0.45) * 0.42 * shimmer;
    } else if (presetId === 'night_wind') {
      brownL = Math.max(-1, Math.min(1, brownL * 0.985 + wL * 0.045));
      brownR = Math.max(-1, Math.min(1, brownR * 0.985 + wR * 0.045));
      const gustL = 0.55 + 0.45 * Math.sin(2 * Math.PI * (t / durationSec) + 0.3);
      const gustR = 0.55 + 0.45 * Math.sin(2 * Math.PI * (t / durationSec) + 1.1);
      rawL[i] = brownL * 0.48 * gustL;
      rawR[i] = brownR * 0.48 * gustR;
    } else if (presetId === 'stream_water') {
      lpL = lpL * 0.78 + wL * 0.22;
      lpR = lpR * 0.78 + wR * 0.22;
      bpL = bpL * 0.92 + lpL * 0.08;
      bpR = bpR * 0.92 + lpR * 0.08;
      const flowL = 0.75 + 0.25 * Math.sin(2 * Math.PI * (t / durationSec) * 3);
      const flowR = 0.75 + 0.25 * Math.sin(2 * Math.PI * (t / durationSec) * 3 + 0.9);
      rawL[i] = (lpL * 0.38 + bpL * 0.55) * 0.44 * flowL;
      rawR[i] = (lpR * 0.38 + bpR * 0.55) * 0.44 * flowR;
    } else if (presetId === 'desert_dusk') {
      brownL = Math.max(-1, Math.min(1, brownL * 0.992 + wL * 0.032));
      brownR = Math.max(-1, Math.min(1, brownR * 0.992 + wR * 0.032));
      const swell = 0.6 + 0.4 * Math.sin(2 * Math.PI * (t / durationSec) * 1.0);
      rawL[i] = brownL * 0.55 * swell;
      rawR[i] = brownR * 0.55 * swell;
    } else {
      brownL = Math.max(-1, Math.min(1, brownL * 0.994 + wL * 0.02));
      brownR = Math.max(-1, Math.min(1, brownR * 0.994 + wR * 0.02));
      rawL[i] = brownL * 0.36;
      rawR[i] = brownR * 0.36;
    }
  }

  const ch0 = new Float32Array(totalFrames);
  const ch1 = new Float32Array(totalFrames);

  for (let i = 0; i < totalFrames; i++) {
    if (i < crossfadeFrames) {
      const alpha = i / Math.max(1, crossfadeFrames);
      const fadeIn = Math.sin(alpha * (Math.PI / 2));
      const fadeOut = Math.cos(alpha * (Math.PI / 2));
      const tailIdx = totalFrames + i;
      ch0[i] = rawL[i] * fadeIn + rawL[tailIdx] * fadeOut;
      ch1[i] = rawR[i] * fadeIn + rawR[tailIdx] * fadeOut;
    } else {
      ch0[i] = rawL[i];
      ch1[i] = rawR[i];
    }
  }

  return { ch0, ch1 };
}

export function generateAmbientTrackWaveformPeaks(
  presetId: AmbientSoundPresetId | 'custom',
  barCount = 72
): number[] {
  const n = Math.max(12, barCount);
  return Array.from({ length: n }, (_, i) => {
    const phase = i / n;
    if (presetId === 'rain_soft') {
      return Math.min(0.95, 0.38 + 0.32 * Math.abs(Math.sin(i * 0.85)) + 0.14 * Math.cos(i * 0.33));
    }
    if (presetId === 'night_wind') {
      return Math.min(0.9, 0.25 + 0.45 * Math.abs(Math.sin(phase * Math.PI * 3.5)));
    }
    if (presetId === 'stream_water') {
      return Math.min(0.92, 0.34 + 0.38 * Math.abs(Math.sin(i * 0.52 + 0.4)));
    }
    if (presetId === 'desert_dusk') {
      return Math.min(0.88, 0.22 + 0.48 * Math.abs(Math.sin(phase * Math.PI * 2.2 + 0.5)));
    }
    return Math.min(0.75, 0.22 + 0.24 * Math.abs(Math.sin(i * 0.45)));
  });
}

export function createAudioBufferFromSamples(
  ctx: BaseAudioContext,
  channels: Float32Array[],
  sampleRate: number
): AudioBuffer {
  const safeRate = Math.max(8000, Math.min(96000, Math.round(sampleRate || ctx.sampleRate)));
  const len = Math.max(1, channels[0]?.length || 1);
  const numCh = Math.max(1, Math.min(2, channels.length));
  const buf = ctx.createBuffer(numCh, len, safeRate);
  for (let c = 0; c < numCh; c++) {
    const src = channels[c] || channels[0];
    buf.getChannelData(c).set(src.subarray(0, len));
  }
  return buf;
}

export function createAmbientAudioBuffer(
  ctx: BaseAudioContext,
  presetId: AmbientSoundPresetId,
  durationSec = 6
): AudioBuffer {
  const { ch0, ch1 } = generateAmbientLoopSamples(presetId, ctx.sampleRate, durationSec);
  return createAudioBufferFromSamples(ctx, [ch0, ch1], ctx.sampleRate);
}

export interface ClipScheduleWindow {
  delayFromNowSec: number;
  bufferOffsetSec: number;
  playDurationSec: number;
  loop: boolean;
}

/**
 * Pure schedule calculator for a positioned timeline audio clip given total timeline length and current playhead offset.
 */
export function computeClipSchedulePlan(
  clip: {
    startSec: number;
    durationSec: number;
    trimStartSec?: number;
    loop: boolean;
  },
  bufferDurationSec: number,
  totalDurationSec: number,
  offsetSec = 0
): ClipScheduleWindow | null {
  if (!Number.isFinite(bufferDurationSec) || bufferDurationSec <= 0.02) return null;
  const safeOffset = Math.max(0, Number.isFinite(offsetSec) ? offsetSec : 0);
  const safeTotal = Math.max(0.05, Number.isFinite(totalDurationSec) ? totalDurationSec : 0.05);
  if (safeOffset >= safeTotal) return null;

  const clipStart = Math.max(0, Number.isFinite(clip.startSec) ? clip.startSec : 0);
  const clipDuration = Math.max(0.05, Number.isFinite(clip.durationSec) ? clip.durationSec : 0.05);
  const clipEnd = Math.min(safeTotal, clipStart + clipDuration);
  if (clipEnd <= safeOffset + 0.005) return null;

  const effectiveTimelineStart = Math.max(clipStart, safeOffset);
  const delayFromNowSec = Math.max(0, effectiveTimelineStart - safeOffset);
  const remainingClipWindow = clipEnd - effectiveTimelineStart;
  if (remainingClipWindow <= 0.01) return null;

  const elapsedIntoClip = Math.max(0, effectiveTimelineStart - clipStart);
  const rawBufferOffset = Math.max(0, clip.trimStartSec || 0) + elapsedIntoClip;

  const round6 = (n: number) => Number(n.toFixed(6));

  if (clip.loop) {
    return {
      delayFromNowSec: round6(delayFromNowSec),
      bufferOffsetSec: round6(rawBufferOffset % bufferDurationSec),
      playDurationSec: round6(remainingClipWindow),
      loop: true,
    };
  }

  if (rawBufferOffset >= bufferDurationSec - 0.01) return null;
  const playDurationSec = Math.min(remainingClipWindow, bufferDurationSec - rawBufferOffset);
  if (playDurationSec <= 0.01) return null;

  return {
    delayFromNowSec: round6(delayFromNowSec),
    bufferOffsetSec: round6(rawBufferOffset),
    playDurationSec: round6(playDurationSec),
    loop: false,
  };
}

function resolveSerializedTrackClips(
  track: SerializedExtraAudioTrack,
  totalDurationSec: number
): SerializedExtraAudioClip[] {
  if (Array.isArray(track.clips)) {
    return track.clips;
  }
  // Backwards compatibility for legacy single-bed track shape
  return [
    {
      id: `${track.id}_bed`,
      label: track.label,
      kind: track.presetId === 'custom' ? 'custom' : 'ambient',
      presetId: track.presetId === 'custom' ? undefined : track.presetId,
      startSec: 0,
      durationSec: Math.max(1, totalDurationSec),
      sourceDurationSec: 6,
      trimStartSec: 0,
      volumePct: 100,
      muted: false,
      loop: true,
      channels: track.channels,
      sampleRate: track.sampleRate,
    },
  ];
}

export interface ExtraAudioPlaybackController {
  stop: () => void;
  updateTrackGain: (trackId: string, volumePct: number, muted: boolean) => void;
  updateClipGain: (clipId: string, volumePct: number, muted: boolean) => void;
}

function buildClipRelativeVoiceSegments(
  clip: SerializedExtraAudioClip,
  includeTrimOffset: boolean
): VoiceEffectSegment[] {
  if (!Array.isArray(clip.voiceEffectSegments) || clip.voiceEffectSegments.length === 0) {
    return [];
  }
  const clipStart = Math.max(0, clip.startSec || 0);
  const clipEnd = clipStart + Math.max(0.05, clip.durationSec || 0.05);
  const trimOffset = includeTrimOffset ? Math.max(0, clip.trimStartSec || 0) : 0;
  const out: VoiceEffectSegment[] = [];
  for (const seg of clip.voiceEffectSegments) {
    if (!seg) continue;
    const overlapStart = Math.max(clipStart, seg.startSec);
    const overlapEnd = Math.min(clipEnd, seg.endSec);
    if (overlapEnd - overlapStart <= 0.04) continue;
    out.push({
      ...seg,
      startSec: Number(((overlapStart - clipStart) + trimOffset).toFixed(3)),
      endSec: Number(((overlapEnd - clipStart) + trimOffset).toFixed(3)),
    });
  }
  return out;
}

function tileChannelsToDuration(
  srcChannels: Float32Array[],
  sampleRate: number,
  targetDurationSec: number,
  trimStartSec = 0
): Float32Array[] {
  const safeRate = Math.max(8000, Math.round(sampleRate || 44100));
  const targetLen = Math.max(1, Math.round(Math.min(300, Math.max(0.15, targetDurationSec)) * safeRate));
  const srcLen = srcChannels[0]?.length || 1;
  const trimSamples = Math.max(0, Math.round(Math.max(0, trimStartSec) * safeRate)) % srcLen;
  return srcChannels.map((src) => {
    const out = new Float32Array(targetLen);
    for (let i = 0; i < targetLen; i++) {
      out[i] = src[(trimSamples + i) % srcLen];
    }
    return out;
  });
}

function createModulatedLoopingAmbientBuffer(
  ctx: BaseAudioContext,
  presetId: AmbientSoundPresetId,
  fxId: VoiceEffectPresetId,
  pitchSemitones?: number | null
): AudioBuffer {
  const rate = ctx.sampleRate || 44100;
  const loopSec = 6;
  const padSec = 1;
  const { ch0, ch1 } = generateAmbientLoopSamples(presetId, rate, loopSec);
  const loopLen = ch0.length;
  const padLen = Math.min(loopLen, Math.round(rate * padSec));
  const totalLen = loopLen + padLen * 2;
  const padL = new Float32Array(totalLen);
  const padR = new Float32Array(totalLen);
  padL.set(ch0.subarray(loopLen - padLen), 0);
  padR.set(ch1.subarray(loopLen - padLen), 0);
  padL.set(ch0, padLen);
  padR.set(ch1, padLen);
  padL.set(ch0.subarray(0, padLen), padLen + loopLen);
  padR.set(ch1.subarray(0, padLen), padLen + loopLen);

  const processed = applyVoiceEffectToChannels([padL, padR], rate, fxId, pitchSemitones);
  const outL = processed.channels[0].slice(padLen, padLen + loopLen);
  const outR = (processed.channels[1] || processed.channels[0]).slice(padLen, padLen + loopLen);

  // Smooth boundary crossfade so loop=true never clicks
  const xfade = Math.min(Math.floor(loopLen * 0.1), Math.round(rate * 0.06));
  const tailL = processed.channels[0].subarray(padLen + loopLen, padLen + loopLen + xfade);
  const tailR = (processed.channels[1] || processed.channels[0]).subarray(
    padLen + loopLen,
    padLen + loopLen + xfade
  );
  for (let i = 0; i < Math.min(xfade, tailL.length); i++) {
    const a = i / Math.max(1, xfade);
    const fadeIn = Math.sin(a * (Math.PI / 2));
    const fadeOut = Math.cos(a * (Math.PI / 2));
    outL[i] = outL[i] * fadeIn + tailL[i] * fadeOut;
    outR[i] = outR[i] * fadeIn + tailR[i] * fadeOut;
  }

  return createAudioBufferFromSamples(ctx, [outL, outR], rate);
}

/**
 * Schedules unlimited extra audio tracks and positioned multi-clips onto either live AudioContext or OfflineAudioContext.
 */
export function scheduleExtraAudioTracks(
  ctx: BaseAudioContext,
  tracks: SerializedExtraAudioTrack[],
  destination: AudioNode,
  totalDurationSec: number,
  offsetSec = 0
): ExtraAudioPlaybackController {
  const nodesToStop: AudioBufferSourceNode[] = [];
  const trackGainMap = new Map<string, GainNode>();
  const clipGainMap = new Map<string, GainNode>();
  const allGains: GainNode[] = [];
  const startAt = ctx.currentTime;

  const ambientBufferCache = new Map<string, AudioBuffer>();
  const sfxBufferCache = new Map<string, AudioBuffer>();

  for (const track of tracks) {
    const trackGain = ctx.createGain();
    const trackLevel = track.muted ? 0 : clampTrackVolumePct(track.volumePct, 100) / 100;
    try {
      trackGain.gain.setValueAtTime(trackLevel, startAt);
    } catch {
      trackGain.gain.value = trackLevel;
    }
    trackGain.connect(destination);
    trackGainMap.set(track.id, trackGain);
    allGains.push(trackGain);

    const clips = resolveSerializedTrackClips(track, totalDurationSec);
    for (const clip of clips) {
      let buffer: AudioBuffer | null = null;
      let scheduleClip: {
        startSec: number;
        durationSec: number;
        trimStartSec?: number;
        loop: boolean;
      } = clip;
      const fxId = normalizeVoiceEffectPresetId(clip.voiceEffectId);
      const isFxNeutral = isVoiceEffectNeutral(fxId, clip.voicePitchSemitones);
      const rawClipSegments = Array.isArray(clip.voiceEffectSegments)
        ? normalizeVoiceEffectSegments(clip.voiceEffectSegments)
        : [];

      if (clip.kind === 'sfx' && clip.sfxId) {
        const baseKey = `${clip.sfxId}:base`;
        let baseBuf = sfxBufferCache.get(baseKey);
        if (!baseBuf) {
          baseBuf = createSfxAudioBuffer(ctx, clip.sfxId);
          sfxBufferCache.set(baseKey, baseBuf);
        }
        const timelineSegs = buildClipRelativeVoiceSegments(clip, false);
        if (timelineSegs.length > 0 && clip.loop && clip.durationSec > baseBuf.duration + 0.05) {
          const srcCh: Float32Array[] = [];
          for (let c = 0; c < baseBuf.numberOfChannels; c++) {
            srcCh.push(new Float32Array(baseBuf.getChannelData(c)));
          }
          const tiled = tileChannelsToDuration(
            srcCh,
            baseBuf.sampleRate,
            clip.durationSec,
            clip.trimStartSec
          );
          const processed = applyVoiceEffectTimelineToChannels(
            tiled,
            baseBuf.sampleRate,
            fxId,
            clip.voicePitchSemitones,
            timelineSegs
          );
          buffer = createAudioBufferFromSamples(ctx, processed.channels, processed.sampleRate);
          scheduleClip = { ...clip, trimStartSec: 0, loop: false };
        } else if (timelineSegs.length > 0) {
          const localSegs = buildClipRelativeVoiceSegments(clip, true);
          const srcCh: Float32Array[] = [];
          for (let c = 0; c < baseBuf.numberOfChannels; c++) {
            srcCh.push(new Float32Array(baseBuf.getChannelData(c)));
          }
          const processed = applyVoiceEffectTimelineToChannels(
            srcCh,
            baseBuf.sampleRate,
            fxId,
            clip.voicePitchSemitones,
            localSegs
          );
          buffer = createAudioBufferFromSamples(ctx, processed.channels, processed.sampleRate);
        } else if (!isFxNeutral) {
          const fxKey = `${clip.sfxId}:${fxId}:${clip.voicePitchSemitones ?? ''}`;
          const cachedFx = sfxBufferCache.get(fxKey);
          if (cachedFx) {
            buffer = cachedFx;
          } else {
            const srcCh: Float32Array[] = [];
            for (let c = 0; c < baseBuf.numberOfChannels; c++) {
              srcCh.push(new Float32Array(baseBuf.getChannelData(c)));
            }
            const processed = applyVoiceEffectToChannels(
              srcCh,
              baseBuf.sampleRate,
              fxId,
              clip.voicePitchSemitones
            );
            buffer = createAudioBufferFromSamples(ctx, processed.channels, processed.sampleRate);
            sfxBufferCache.set(fxKey, buffer);
          }
        } else {
          buffer = baseBuf;
        }
      } else if (clip.kind === 'custom' && clip.channels && clip.channels.length > 0) {
        const rawRate = clip.sampleRate || ctx.sampleRate;
        const srcDurSec = (clip.channels[0]?.length || 0) / Math.max(8000, rawRate);
        const timelineSegs = buildClipRelativeVoiceSegments(clip, false);
        if (timelineSegs.length > 0 && clip.loop && clip.durationSec > srcDurSec + 0.05) {
          const tiled = tileChannelsToDuration(
            clip.channels,
            rawRate,
            clip.durationSec,
            clip.trimStartSec
          );
          const processed = applyVoiceEffectTimelineToChannels(
            tiled,
            rawRate,
            fxId,
            clip.voicePitchSemitones,
            timelineSegs
          );
          buffer = createAudioBufferFromSamples(ctx, processed.channels, processed.sampleRate);
          scheduleClip = { ...clip, trimStartSec: 0, loop: false };
        } else if (timelineSegs.length > 0) {
          const localSegs = buildClipRelativeVoiceSegments(clip, true);
          const processed = applyVoiceEffectTimelineToChannels(
            clip.channels,
            rawRate,
            fxId,
            clip.voicePitchSemitones,
            localSegs
          );
          buffer = createAudioBufferFromSamples(ctx, processed.channels, processed.sampleRate);
        } else {
          const processed = isFxNeutral
            ? { channels: clip.channels, sampleRate: rawRate }
            : applyVoiceEffectToChannels(
                clip.channels,
                rawRate,
                fxId,
                clip.voicePitchSemitones
              );
          buffer = createAudioBufferFromSamples(ctx, processed.channels, processed.sampleRate);
        }
      } else if (clip.presetId) {
        const timelineSegs = buildClipRelativeVoiceSegments(clip, false);
        if (rawClipSegments.length > 0 && timelineSegs.length > 0) {
          const { ch0, ch1 } = generateAmbientLoopSamples(clip.presetId, ctx.sampleRate, 6);
          const tiled = tileChannelsToDuration(
            [ch0, ch1],
            ctx.sampleRate,
            clip.durationSec,
            clip.trimStartSec
          );
          const processed = applyVoiceEffectTimelineToChannels(
            tiled,
            ctx.sampleRate,
            fxId,
            clip.voicePitchSemitones,
            timelineSegs
          );
          buffer = createAudioBufferFromSamples(ctx, processed.channels, processed.sampleRate);
          scheduleClip = { ...clip, trimStartSec: 0, loop: false };
        } else {
          const ambKey = `${clip.presetId}:${fxId}:${clip.voicePitchSemitones ?? ''}`;
          const cached = ambientBufferCache.get(ambKey);
          if (cached) {
            buffer = cached;
          } else {
            buffer = isFxNeutral
              ? createAmbientAudioBuffer(ctx, clip.presetId, 6)
              : createModulatedLoopingAmbientBuffer(
                  ctx,
                  clip.presetId,
                  fxId,
                  clip.voicePitchSemitones
                );
            ambientBufferCache.set(ambKey, buffer);
          }
        }
      }

      if (!buffer || buffer.duration <= 0.02) continue;

      const plan = computeClipSchedulePlan(scheduleClip, buffer.duration, totalDurationSec, offsetSec);
      if (!plan) continue;

      const clipGain = ctx.createGain();
      const clipLevel = clip.muted ? 0 : clampTrackVolumePct(clip.volumePct, 100) / 100;
      const playAt = startAt + plan.delayFromNowSec;
      const endAt = playAt + plan.playDurationSec;
      const fadeSec = Math.min(0.025, plan.playDurationSec * 0.18);

      try {
        if (fadeSec > 0.002 && clip.kind === 'ambient') {
          const ambFade = Math.min(0.25, plan.playDurationSec * 0.25);
          clipGain.gain.setValueAtTime(0, playAt);
          clipGain.gain.linearRampToValueAtTime(clipLevel, playAt + ambFade);
          clipGain.gain.setValueAtTime(clipLevel, Math.max(playAt + ambFade, endAt - ambFade));
          clipGain.gain.linearRampToValueAtTime(0, endAt);
        } else {
          clipGain.gain.setValueAtTime(clipLevel, playAt);
          if (plan.playDurationSec > 0.04) {
            clipGain.gain.setValueAtTime(clipLevel, endAt - fadeSec);
            clipGain.gain.linearRampToValueAtTime(0, endAt);
          }
        }
      } catch {
        clipGain.gain.value = clipLevel;
      }

      clipGain.connect(trackGain);
      clipGainMap.set(clip.id, clipGain);
      allGains.push(clipGain);

      const src = ctx.createBufferSource();
      src.buffer = buffer;
      src.loop = plan.loop;
      src.connect(clipGain);
      try {
        if (plan.loop) {
          src.start(playAt, plan.bufferOffsetSec);
          src.stop(endAt + 0.03);
        } else {
          src.start(playAt, plan.bufferOffsetSec, plan.playDurationSec);
        }
      } catch {
        try {
          src.start(playAt);
        } catch {}
      }
      nodesToStop.push(src);
    }
  }

  return {
    stop: () => {
      for (const node of nodesToStop) {
        try {
          node.stop();
        } catch {}
        try {
          node.disconnect();
        } catch {}
      }
      for (const gain of allGains) {
        try {
          gain.disconnect();
        } catch {}
      }
      trackGainMap.clear();
      clipGainMap.clear();
    },
    updateTrackGain: (trackId: string, volumePct: number, muted: boolean) => {
      const gain = trackGainMap.get(trackId);
      if (!gain) return;
      const lvl = muted ? 0 : clampTrackVolumePct(volumePct, 100) / 100;
      try {
        gain.gain.setTargetAtTime(lvl, ctx.currentTime, 0.03);
      } catch {
        gain.gain.value = lvl;
      }
    },
    updateClipGain: (clipId: string, volumePct: number, muted: boolean) => {
      const gain = clipGainMap.get(clipId);
      if (!gain) return;
      const lvl = muted ? 0 : clampTrackVolumePct(volumePct, 100) / 100;
      try {
        gain.gain.setTargetAtTime(lvl, ctx.currentTime, 0.03);
      } catch {
        gain.gain.value = lvl;
      }
    },
  };
}
