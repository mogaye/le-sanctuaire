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

export interface StudioExtraAudioTrack {
  id: string;
  label: string;
  presetId: AmbientSoundPresetId | 'custom';
  volumePct: number;
  muted: boolean;
  customAudioName?: string;
  customChannels?: Float32Array[];
  customSampleRate?: number;
  customPeaks?: number[];
}

export interface SerializedExtraAudioTrack {
  id: string;
  label: string;
  presetId: AmbientSoundPresetId | 'custom';
  volumePct: number;
  muted: boolean;
  channels?: Float32Array[];
  sampleRate?: number;
}

export function clampTrackVolumePct(val: number): number {
  if (!Number.isFinite(val)) return 22;
  return Math.max(0, Math.min(100, Math.round(val)));
}

export function getAmbientPresetLabel(id: AmbientSoundPresetId | 'custom'): string {
  if (id === 'custom') return 'Audio importé';
  return AMBIENT_SOUND_PRESETS.find((p) => p.id === id)?.label || 'Ambiance';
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
      // Soft pink-ish filtered rain + subtle high droplet texture
      lpL = lpL * 0.86 + wL * 0.14;
      lpR = lpR * 0.86 + wR * 0.14;
      bpL = bpL * 0.94 + (wL - lpL) * 0.06;
      bpR = bpR * 0.94 + (wR - lpR) * 0.06;
      const shimmer = 0.85 + 0.15 * Math.sin(2 * Math.PI * (t / durationSec) * 2);
      rawL[i] = (lpL * 0.65 + bpL * 0.45) * 0.42 * shimmer;
      rawR[i] = (lpR * 0.65 + bpR * 0.45) * 0.42 * shimmer;
    } else if (presetId === 'night_wind') {
      // Gentle slow wind swell
      brownL = Math.max(-1, Math.min(1, brownL * 0.985 + wL * 0.045));
      brownR = Math.max(-1, Math.min(1, brownR * 0.985 + wR * 0.045));
      const gustL = 0.55 + 0.45 * Math.sin(2 * Math.PI * (t / durationSec) + 0.3);
      const gustR = 0.55 + 0.45 * Math.sin(2 * Math.PI * (t / durationSec) + 1.1);
      rawL[i] = brownL * 0.48 * gustL;
      rawR[i] = brownR * 0.48 * gustR;
    } else if (presetId === 'stream_water') {
      // Flowing gentle brook: soft mid-band water flow + slow wave modulation
      lpL = lpL * 0.78 + wL * 0.22;
      lpR = lpR * 0.78 + wR * 0.22;
      bpL = bpL * 0.92 + lpL * 0.08;
      bpR = bpR * 0.92 + lpR * 0.08;
      const flowL = 0.75 + 0.25 * Math.sin(2 * Math.PI * (t / durationSec) * 3);
      const flowR = 0.75 + 0.25 * Math.sin(2 * Math.PI * (t / durationSec) * 3 + 0.9);
      rawL[i] = (lpL * 0.38 + bpL * 0.55) * 0.44 * flowL;
      rawR[i] = (lpR * 0.38 + bpR * 0.55) * 0.44 * flowR;
    } else if (presetId === 'desert_dusk') {
      // Deep atmospheric breeze
      brownL = Math.max(-1, Math.min(1, brownL * 0.992 + wL * 0.032));
      brownR = Math.max(-1, Math.min(1, brownR * 0.992 + wR * 0.032));
      const swell = 0.6 + 0.4 * Math.sin(2 * Math.PI * (t / durationSec) * 1.0);
      rawL[i] = brownL * 0.55 * swell;
      rawR[i] = brownR * 0.55 * swell;
    } else {
      // calm_room: subtle warm acoustic air bed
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

export interface ExtraAudioPlaybackController {
  stop: () => void;
  updateTrackGain: (trackId: string, volumePct: number, muted: boolean) => void;
}

/**
 * Schedules extra background sound tracks onto either live AudioContext or OfflineAudioContext.
 */
export function scheduleExtraAudioTracks(
  ctx: BaseAudioContext,
  tracks: Array<{
    id: string;
    presetId: AmbientSoundPresetId | 'custom';
    volumePct: number;
    muted: boolean;
    channels?: Float32Array[];
    sampleRate?: number;
  }>,
  destination: AudioNode,
  totalDurationSec: number,
  offsetSec = 0
): ExtraAudioPlaybackController {
  const nodesToStop: AudioBufferSourceNode[] = [];
  const gainMap = new Map<string, GainNode>();
  const remainingSec = Math.max(0.05, totalDurationSec - Math.max(0, offsetSec));
  const startAt = ctx.currentTime;

  for (const track of tracks) {
    let buffer: AudioBuffer | null = null;
    if (track.presetId === 'custom' && track.channels && track.channels.length > 0) {
      buffer = createAudioBufferFromSamples(
        ctx,
        track.channels,
        track.sampleRate || ctx.sampleRate
      );
    } else if (track.presetId !== 'custom') {
      buffer = createAmbientAudioBuffer(ctx, track.presetId, 6);
    }
    if (!buffer || buffer.duration <= 0.05) continue;

    const gain = ctx.createGain();
    const targetLevel = track.muted ? 0 : clampTrackVolumePct(track.volumePct) / 100;
    const fadeSec = Math.min(0.35, remainingSec * 0.25);

    try {
      gain.gain.setValueAtTime(0, startAt);
      gain.gain.linearRampToValueAtTime(targetLevel, startAt + fadeSec);
      if (remainingSec > fadeSec * 2) {
        gain.gain.setValueAtTime(targetLevel, startAt + remainingSec - fadeSec);
        gain.gain.linearRampToValueAtTime(0, startAt + remainingSec);
      }
    } catch {
      gain.gain.value = targetLevel;
    }

    gain.connect(destination);
    gainMap.set(track.id, gain);

    const src = ctx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    const loopOffset = offsetSec > 0 ? offsetSec % buffer.duration : 0;
    src.connect(gain);
    try {
      src.start(startAt, loopOffset);
      src.stop(startAt + remainingSec + 0.05);
    } catch {
      try {
        src.start(startAt);
      } catch {}
    }
    nodesToStop.push(src);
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
      for (const gain of gainMap.values()) {
        try {
          gain.disconnect();
        } catch {}
      }
      gainMap.clear();
    },
    updateTrackGain: (trackId: string, volumePct: number, muted: boolean) => {
      const gain = gainMap.get(trackId);
      if (!gain) return;
      const lvl = muted ? 0 : clampTrackVolumePct(volumePct) / 100;
      try {
        gain.gain.setTargetAtTime(lvl, ctx.currentTime, 0.04);
      } catch {
        gain.gain.value = lvl;
      }
    },
  };
}
