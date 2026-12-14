export type VoiceEffectPresetId =
  | 'original'
  | 'deep_bass'
  | 'ultra_deep'
  | 'warm_radio'
  | 'mosque_echo'
  | 'studio_clear'
  | 'bright_high'
  | 'anonymous';

export interface VoiceEffectPreset {
  id: VoiceEffectPresetId;
  label: string;
  shortLabel: string;
  description: string;
  defaultPitchSemitones: number;
  lowCutHz: number;
  lowShelfHz: number;
  lowShelfGainDb: number;
  midHz: number;
  midGainDb: number;
  midQ: number;
  highShelfHz: number;
  highShelfGainDb: number;
  highCutHz?: number;
  reverbMix: number;
  reverbDecaySec: number;
  compDrive: number;
}

export const VOICE_EFFECT_PRESETS: VoiceEffectPreset[] = [
  {
    id: 'original',
    label: 'Voix originale',
    shortLabel: 'Originale',
    description: 'Son naturel importé sans modification',
    defaultPitchSemitones: 0,
    lowCutHz: 0,
    lowShelfHz: 120,
    lowShelfGainDb: 0,
    midHz: 2400,
    midGainDb: 0,
    midQ: 1.0,
    highShelfHz: 6500,
    highShelfGainDb: 0,
    reverbMix: 0,
    reverbDecaySec: 0,
    compDrive: 0,
  },
  {
    id: 'deep_bass',
    label: 'Voix grave',
    shortLabel: 'Grave',
    description: 'Timbre grave posé et profond sans ralentir la parole',
    defaultPitchSemitones: -3.5,
    lowCutHz: 45,
    lowShelfHz: 145,
    lowShelfGainDb: 5.5,
    midHz: 2200,
    midGainDb: 1.8,
    midQ: 0.9,
    highShelfHz: 5800,
    highShelfGainDb: -1.5,
    reverbMix: 0,
    reverbDecaySec: 0,
    compDrive: 0.28,
  },
  {
    id: 'ultra_deep',
    label: 'Grave Cinéma',
    shortLabel: 'Cinéma',
    description: 'Voix très grave de narrateur puissant et solennel',
    defaultPitchSemitones: -6.0,
    lowCutHz: 40,
    lowShelfHz: 120,
    lowShelfGainDb: 7.2,
    midHz: 1850,
    midGainDb: 1.5,
    midQ: 0.85,
    highShelfHz: 4800,
    highShelfGainDb: -3.0,
    reverbMix: 0.08,
    reverbDecaySec: 0.45,
    compDrive: 0.36,
  },
  {
    id: 'warm_radio',
    label: 'Podcast / Radio',
    shortLabel: 'Radio',
    description: 'Voix chaude, graves ronds et présence studio broadcast',
    defaultPitchSemitones: -1.5,
    lowCutHz: 65,
    lowShelfHz: 155,
    lowShelfGainDb: 4.5,
    midHz: 2900,
    midGainDb: 2.8,
    midQ: 1.0,
    highShelfHz: 7500,
    highShelfGainDb: 1.8,
    reverbMix: 0,
    reverbDecaySec: 0,
    compDrive: 0.42,
  },
  {
    id: 'mosque_echo',
    label: 'Mosquée / Écho sacré',
    shortLabel: 'Mosquée',
    description: 'Profondeur douce avec réverbération acoustique ample',
    defaultPitchSemitones: -1.2,
    lowCutHz: 60,
    lowShelfHz: 150,
    lowShelfGainDb: 3.2,
    midHz: 2400,
    midGainDb: 1.5,
    midQ: 0.9,
    highShelfHz: 6000,
    highShelfGainDb: -1.2,
    reverbMix: 0.28,
    reverbDecaySec: 1.05,
    compDrive: 0.24,
  },
  {
    id: 'studio_clear',
    label: 'Voix claire Studio',
    shortLabel: 'Claire',
    description: 'Nettoie les bruits sourds et renforce l’intelligibilité',
    defaultPitchSemitones: 0,
    lowCutHz: 95,
    lowShelfHz: 180,
    lowShelfGainDb: -2.0,
    midHz: 3200,
    midGainDb: 4.2,
    midQ: 1.1,
    highShelfHz: 8200,
    highShelfGainDb: 3.0,
    reverbMix: 0,
    reverbDecaySec: 0,
    compDrive: 0.35,
  },
  {
    id: 'bright_high',
    label: 'Voix aiguë / Douce',
    shortLabel: 'Aiguë',
    description: 'Timbre plus haut, léger et cristallin',
    defaultPitchSemitones: 3.5,
    lowCutHz: 105,
    lowShelfHz: 160,
    lowShelfGainDb: -2.5,
    midHz: 3100,
    midGainDb: 2.5,
    midQ: 1.0,
    highShelfHz: 7200,
    highShelfGainDb: 2.2,
    reverbMix: 0,
    reverbDecaySec: 0,
    compDrive: 0.22,
  },
  {
    id: 'anonymous',
    label: 'Grave anonyme',
    shortLabel: 'Anonyme',
    description: 'Voix grave masquée et feutrée pour témoignage discret',
    defaultPitchSemitones: -5.0,
    lowCutHz: 75,
    lowShelfHz: 135,
    lowShelfGainDb: 5.0,
    midHz: 1400,
    midGainDb: -2.0,
    midQ: 0.8,
    highShelfHz: 3600,
    highShelfGainDb: -6.0,
    highCutHz: 3400,
    reverbMix: 0.1,
    reverbDecaySec: 0.35,
    compDrive: 0.4,
  },
];

export function normalizeVoiceEffectPresetId(id?: string | null): VoiceEffectPresetId {
  if (id && VOICE_EFFECT_PRESETS.some((p) => p.id === id)) {
    return id as VoiceEffectPresetId;
  }
  return 'original';
}

export function getVoiceEffectPreset(id?: string | null): VoiceEffectPreset {
  const norm = normalizeVoiceEffectPresetId(id);
  return VOICE_EFFECT_PRESETS.find((p) => p.id === norm) || VOICE_EFFECT_PRESETS[0];
}

export function clampVoicePitchSemitones(val: number): number {
  if (!Number.isFinite(val)) return 0;
  return Math.max(-10, Math.min(10, Number(val.toFixed(1))));
}

export function resolveEffectiveVoicePitchSemitones(
  presetId?: string | null,
  customPitchSemitones?: number | null
): number {
  if (typeof customPitchSemitones === 'number' && Number.isFinite(customPitchSemitones)) {
    return clampVoicePitchSemitones(customPitchSemitones);
  }
  return getVoiceEffectPreset(presetId).defaultPitchSemitones;
}

export function isVoiceEffectNeutral(
  presetId?: string | null,
  customPitchSemitones?: number | null
): boolean {
  const norm = normalizeVoiceEffectPresetId(presetId);
  const effPitch = resolveEffectiveVoicePitchSemitones(norm, customPitchSemitones);
  return norm === 'original' && Math.abs(effPitch) < 0.05;
}

interface BiquadCoeffs {
  b0: number;
  b1: number;
  b2: number;
  a1: number;
  a2: number;
}

function makeHighPassCoeffs(sampleRate: number, freqHz: number, q = 0.7071): BiquadCoeffs {
  const w0 = (2 * Math.PI * Math.min(freqHz, sampleRate * 0.45)) / sampleRate;
  const cosW0 = Math.cos(w0);
  const alpha = Math.sin(w0) / (2 * q);
  const a0 = 1 + alpha;
  return {
    b0: (1 + cosW0) / 2 / a0,
    b1: -(1 + cosW0) / a0,
    b2: (1 + cosW0) / 2 / a0,
    a1: (-2 * cosW0) / a0,
    a2: (1 - alpha) / a0,
  };
}

function makeLowPassCoeffs(sampleRate: number, freqHz: number, q = 0.7071): BiquadCoeffs {
  const w0 = (2 * Math.PI * Math.min(freqHz, sampleRate * 0.45)) / sampleRate;
  const cosW0 = Math.cos(w0);
  const alpha = Math.sin(w0) / (2 * q);
  const a0 = 1 + alpha;
  return {
    b0: (1 - cosW0) / 2 / a0,
    b1: (1 - cosW0) / a0,
    b2: (1 - cosW0) / 2 / a0,
    a1: (-2 * cosW0) / a0,
    a2: (1 - alpha) / a0,
  };
}

function makeLowShelfCoeffs(sampleRate: number, freqHz: number, gainDb: number): BiquadCoeffs {
  const A = Math.pow(10, gainDb / 40);
  const w0 = (2 * Math.PI * Math.min(freqHz, sampleRate * 0.45)) / sampleRate;
  const cosW0 = Math.cos(w0);
  const sinW0 = Math.sin(w0);
  const alpha = (sinW0 / 2) * Math.sqrt(2);
  const twoSqrtAAlpha = 2 * Math.sqrt(A) * alpha;
  const a0 = A + 1 + (A - 1) * cosW0 + twoSqrtAAlpha;
  return {
    b0: (A * (A + 1 - (A - 1) * cosW0 + twoSqrtAAlpha)) / a0,
    b1: (2 * A * (A - 1 - (A + 1) * cosW0)) / a0,
    b2: (A * (A + 1 - (A - 1) * cosW0 - twoSqrtAAlpha)) / a0,
    a1: (-2 * (A - 1 + (A + 1) * cosW0)) / a0,
    a2: (A + 1 + (A - 1) * cosW0 - twoSqrtAAlpha) / a0,
  };
}

function makeHighShelfCoeffs(sampleRate: number, freqHz: number, gainDb: number): BiquadCoeffs {
  const A = Math.pow(10, gainDb / 40);
  const w0 = (2 * Math.PI * Math.min(freqHz, sampleRate * 0.45)) / sampleRate;
  const cosW0 = Math.cos(w0);
  const sinW0 = Math.sin(w0);
  const alpha = (sinW0 / 2) * Math.sqrt(2);
  const twoSqrtAAlpha = 2 * Math.sqrt(A) * alpha;
  const a0 = A + 1 - (A - 1) * cosW0 + twoSqrtAAlpha;
  return {
    b0: (A * (A + 1 + (A - 1) * cosW0 + twoSqrtAAlpha)) / a0,
    b1: (-2 * A * (A - 1 + (A + 1) * cosW0)) / a0,
    b2: (A * (A + 1 + (A - 1) * cosW0 - twoSqrtAAlpha)) / a0,
    a1: (2 * (A - 1 - (A + 1) * cosW0)) / a0,
    a2: (A + 1 - (A - 1) * cosW0 - twoSqrtAAlpha) / a0,
  };
}

function makePeakingCoeffs(
  sampleRate: number,
  freqHz: number,
  gainDb: number,
  q = 1.0
): BiquadCoeffs {
  const A = Math.pow(10, gainDb / 40);
  const w0 = (2 * Math.PI * Math.min(freqHz, sampleRate * 0.45)) / sampleRate;
  const cosW0 = Math.cos(w0);
  const alpha = Math.sin(w0) / (2 * Math.max(0.2, q));
  const a0 = 1 + alpha / A;
  return {
    b0: (1 + alpha * A) / a0,
    b1: (-2 * cosW0) / a0,
    b2: (1 - alpha * A) / a0,
    a1: (-2 * cosW0) / a0,
    a2: (1 - alpha / A) / a0,
  };
}

function applyBiquadInPlace(samples: Float32Array, c: BiquadCoeffs): void {
  let x1 = 0;
  let x2 = 0;
  let y1 = 0;
  let y2 = 0;
  for (let i = 0; i < samples.length; i++) {
    const x0 = samples[i];
    const y0 = c.b0 * x0 + c.b1 * x1 + c.b2 * x2 - c.a1 * y1 - c.a2 * y2;
    x2 = x1;
    x1 = x0;
    y2 = y1;
    y1 = y0;
    samples[i] = Number.isFinite(y0) ? y0 : 0;
  }
}

/**
 * Duration-preserving WSOLA time-scale + cubic Hermite resampling pitch shifter.
 * Keeps output channel lengths strictly equal to input channel lengths so video,
 * timeline markers, and subtitles stay 100% synchronized.
 */
function pitchShiftChannelsPreserveDuration(
  channels: Float32Array[],
  sampleRate: number,
  semitones: number
): Float32Array[] {
  const n = channels[0]?.length || 0;
  if (n === 0 || Math.abs(semitones) < 0.05) {
    return channels.map((ch) => new Float32Array(ch));
  }

  const alpha = Math.pow(2, semitones / 12);
  // Step 1: Time-scale N -> M = round(N * alpha) at original pitch via phase-coherent WSOLA
  const stretchedLen = Math.max(16, Math.round(n * alpha));

  if (n < 512) {
    // Micro-clip fallback: simple direct resampling preserves length approximately cleanly
    return channels.map((ch) => {
      const out = new Float32Array(n);
      for (let i = 0; i < n; i++) {
        out[i] = ch[i];
      }
      return out;
    });
  }

  const mono = new Float32Array(n);
  for (let c = 0; c < channels.length; c++) {
    const ch = channels[c];
    for (let i = 0; i < n; i++) {
      mono[i] += ch[i] / channels.length;
    }
  }

  const winSize = Math.max(256, Math.min(2048, Math.round(sampleRate * 0.036)));
  const synthHop = Math.max(64, Math.floor(winSize / 4));
  const searchRadius = Math.max(32, Math.floor(winSize * 0.22));
  const hann = new Float32Array(winSize);
  for (let i = 0; i < winSize; i++) {
    hann[i] = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (winSize - 1)));
  }

  const stretched: Float32Array[] = channels.map(() => new Float32Array(stretchedLen));
  const normBuf = new Float32Array(stretchedLen);

  // Place first frame directly
  for (let i = 0; i < winSize && i < stretchedLen && i < n; i++) {
    const w = hann[i];
    normBuf[i] += w * w;
    for (let c = 0; c < channels.length; c++) {
      stretched[c][i] += channels[c][i] * w;
    }
  }

  let prevAnalysisStart = 0;
  const analysisStride = 4;

  for (let outPos = synthHop; outPos < stretchedLen; outPos += synthHop) {
    const nominalInPos = Math.round((outPos / stretchedLen) * n);
    // Natural continuity position from previous analysis window
    const naturalPos = prevAnalysisStart + synthHop;

    const minCand = Math.max(0, nominalInPos - searchRadius);
    const maxCand = Math.min(Math.max(0, n - winSize), nominalInPos + searchRadius);

    let bestPos = Math.max(0, Math.min(Math.max(0, n - winSize), nominalInPos));

    if (maxCand > minCand && naturalPos + winSize <= n) {
      let bestCorr = -Infinity;
      const overlapLen = Math.min(winSize - synthHop, n - naturalPos);
      if (overlapLen > 16) {
        for (let cand = minCand; cand <= maxCand; cand += 2) {
          let dot = 0;
          let energyA = 0;
          let energyB = 0;
          for (let k = 0; k < overlapLen; k += analysisStride) {
            const a = mono[naturalPos + k];
            const b = mono[cand + k];
            dot += a * b;
            energyA += a * a;
            energyB += b * b;
          }
          const denom = Math.sqrt(energyA * energyB) + 1e-8;
          const score = dot / denom;
          if (score > bestCorr) {
            bestCorr = score;
            bestPos = cand;
          }
        }
      }
    }

    prevAnalysisStart = bestPos;
    const copyLen = Math.min(winSize, stretchedLen - outPos, n - bestPos);
    for (let i = 0; i < copyLen; i++) {
      const w = hann[i];
      normBuf[outPos + i] += w * w;
      for (let c = 0; c < channels.length; c++) {
        stretched[c][outPos + i] += channels[c][bestPos + i] * w;
      }
    }
  }

  for (let i = 0; i < stretchedLen; i++) {
    const d = normBuf[i];
    if (d > 1e-6) {
      for (let c = 0; c < stretched.length; c++) {
        stretched[c][i] /= d;
      }
    }
  }

  // Step 2: Cubic Hermite resample stretchedLen -> exact original length N
  return stretched.map((src) => {
    const out = new Float32Array(n);
    const ratio = (stretchedLen - 1) / Math.max(1, n - 1);
    for (let i = 0; i < n; i++) {
      const pos = i * ratio;
      const idx = Math.floor(pos);
      const frac = pos - idx;
      const ym1 = src[Math.max(0, idx - 1)];
      const y0 = src[Math.min(stretchedLen - 1, idx)];
      const y1 = src[Math.min(stretchedLen - 1, idx + 1)];
      const y2 = src[Math.min(stretchedLen - 1, idx + 2)];

      const c0 = y0;
      const c1 = 0.5 * (y1 - ym1);
      const c2 = ym1 - 2.5 * y0 + 2 * y1 - 0.5 * y2;
      const c3 = 0.5 * (y2 - ym1) + 1.5 * (y0 - y1);
      out[i] = ((c3 * frac + c2) * frac + c1) * frac + c0;
    }
    return out;
  });
}

function applyReverbInPlace(
  channels: Float32Array[],
  sampleRate: number,
  mix: number,
  decaySec: number
): void {
  if (mix <= 0.005 || decaySec <= 0.05) return;
  const n = channels[0]?.length || 0;
  if (n === 0) return;

  const tapMs = [31, 53, 79, 113, 157, 211, 277, 353];
  const tapDelays = tapMs.map((ms) => Math.max(1, Math.round((ms / 1000) * sampleRate)));
  const tapGains = tapMs.map((ms, idx) => {
    const t = ms / 1000;
    const sign = idx % 2 === 0 ? 1 : -1;
    return sign * Math.pow(0.12, t / Math.max(0.15, decaySec)) * 0.34;
  });

  const wetRatio = Math.max(0, Math.min(0.6, mix));
  const dryRatio = 1 - wetRatio * 0.45;

  for (let c = 0; c < channels.length; c++) {
    const ch = channels[c];
    const wet = new Float32Array(n);
    const channelShift = c % 2 === 1 ? Math.round(sampleRate * 0.004) : 0;

    for (let t = 0; t < tapDelays.length; t++) {
      const d = tapDelays[t] + channelShift;
      const g = tapGains[t];
      for (let i = d; i < n; i++) {
        wet[i] += ch[i - d] * g;
      }
    }

    // Gentle high-frequency damping on the reverb tail
    let lp = 0;
    for (let i = 0; i < n; i++) {
      lp = lp * 0.65 + wet[i] * 0.35;
      ch[i] = ch[i] * dryRatio + lp * wetRatio;
    }
  }
}

function applyCompressorLimiterInPlace(
  channels: Float32Array[],
  sampleRate: number,
  drive: number
): void {
  const n = channels[0]?.length || 0;
  if (n === 0) return;

  const makeup = 1 + drive * 0.45;
  const threshold = 0.42;
  const attack = Math.exp(-1 / (sampleRate * 0.008));
  const release = Math.exp(-1 / (sampleRate * 0.085));
  let env = 0;

  for (let i = 0; i < n; i++) {
    let peak = 0;
    for (let c = 0; c < channels.length; c++) {
      const v = Math.abs(channels[c][i]);
      if (v > peak) peak = v;
    }

    const coef = peak > env ? attack : release;
    env = env * coef + peak * (1 - coef);

    let gain = makeup;
    if (drive > 0 && env > threshold) {
      const over = env / threshold;
      const compressed = Math.pow(over, -0.58 * drive);
      gain *= compressed;
    }

    for (let c = 0; c < channels.length; c++) {
      let s = channels[c][i] * gain;
      // Smooth soft-knee saturation guard strictly below +/-0.97
      if (Math.abs(s) > 0.85) {
        const excess = Math.abs(s) - 0.85;
        s = Math.sign(s) * (0.85 + Math.tanh(excess * 3.2) * 0.11);
      }
      channels[c][i] = Math.max(-0.97, Math.min(0.97, s));
    }
  }
}

/**
 * Pure PCM voice modulation & tone shaping pipeline.
 * Produces duration-matched stereo/mono Float32Array channels cleanly bounded in [-0.97, 0.97].
 */
export function applyVoiceEffectToChannels(
  sourceChannels: Float32Array[],
  sampleRate: number,
  presetId?: string | null,
  customPitchSemitones?: number | null
): { channels: Float32Array[]; sampleRate: number } {
  const safeRate = Math.max(8000, Math.round(sampleRate || 44100));
  if (!sourceChannels || sourceChannels.length === 0) {
    return { channels: [], sampleRate: safeRate };
  }

  const preset = getVoiceEffectPreset(presetId);
  const effSemitones = resolveEffectiveVoicePitchSemitones(preset.id, customPitchSemitones);

  if (preset.id === 'original' && Math.abs(effSemitones) < 0.05) {
    return {
      channels: sourceChannels.map((ch) => new Float32Array(ch)),
      sampleRate: safeRate,
    };
  }

  const workChannels =
    Math.abs(effSemitones) >= 0.05
      ? pitchShiftChannelsPreserveDuration(sourceChannels, safeRate, effSemitones)
      : sourceChannels.map((ch) => new Float32Array(ch));

  for (const ch of workChannels) {
    if (preset.lowCutHz > 10) {
      applyBiquadInPlace(ch, makeHighPassCoeffs(safeRate, preset.lowCutHz));
    }
    if (Math.abs(preset.lowShelfGainDb) > 0.05) {
      applyBiquadInPlace(
        ch,
        makeLowShelfCoeffs(safeRate, preset.lowShelfHz, preset.lowShelfGainDb)
      );
    }
    if (Math.abs(preset.midGainDb) > 0.05) {
      applyBiquadInPlace(
        ch,
        makePeakingCoeffs(safeRate, preset.midHz, preset.midGainDb, preset.midQ)
      );
    }
    if (Math.abs(preset.highShelfGainDb) > 0.05) {
      applyBiquadInPlace(
        ch,
        makeHighShelfCoeffs(safeRate, preset.highShelfHz, preset.highShelfGainDb)
      );
    }
    if (preset.highCutHz && preset.highCutHz < safeRate * 0.45) {
      applyBiquadInPlace(ch, makeLowPassCoeffs(safeRate, preset.highCutHz));
    }
  }

  if (preset.reverbMix > 0.005) {
    applyReverbInPlace(workChannels, safeRate, preset.reverbMix, preset.reverbDecaySec);
  }

  applyCompressorLimiterInPlace(workChannels, safeRate, preset.compDrive);

  return {
    channels: workChannels,
    sampleRate: safeRate,
  };
}

export function applyVoiceEffectToAudioBuffer(
  ctx: BaseAudioContext,
  buffer: AudioBuffer,
  presetId?: string | null,
  customPitchSemitones?: number | null
): AudioBuffer {
  if (isVoiceEffectNeutral(presetId, customPitchSemitones)) {
    return buffer;
  }
  const sourceChannels: Float32Array[] = [];
  for (let c = 0; c < buffer.numberOfChannels; c++) {
    sourceChannels.push(new Float32Array(buffer.getChannelData(c)));
  }
  const processed = applyVoiceEffectToChannels(
    sourceChannels,
    buffer.sampleRate,
    presetId,
    customPitchSemitones
  );
  const out = ctx.createBuffer(
    processed.channels.length,
    processed.channels[0]?.length || buffer.length,
    processed.sampleRate
  );
  for (let c = 0; c < processed.channels.length; c++) {
    out.getChannelData(c).set(processed.channels[c]);
  }
  return out;
}

let activeVoiceFxPreviewSource: AudioBufferSourceNode | null = null;
let activeVoiceFxPreviewCtx: AudioContext | null = null;
let activeVoiceFxPreviewTimer: ReturnType<typeof setTimeout> | null = null;

export function stopPreviewVoiceEffectSnippet(): void {
  if (activeVoiceFxPreviewTimer) {
    clearTimeout(activeVoiceFxPreviewTimer);
    activeVoiceFxPreviewTimer = null;
  }
  if (activeVoiceFxPreviewSource) {
    try {
      activeVoiceFxPreviewSource.stop();
    } catch {}
    try {
      activeVoiceFxPreviewSource.disconnect();
    } catch {}
    activeVoiceFxPreviewSource = null;
  }
}

export async function previewVoiceEffectSnippet(
  sourceBuffer: AudioBuffer,
  presetId: VoiceEffectPresetId,
  customPitchSemitones?: number | null,
  startSec = 0,
  maxSnippetSec = 3.5,
  onEnded?: () => void
): Promise<void> {
  stopPreviewVoiceEffectSnippet();
  if (typeof window === 'undefined' || !sourceBuffer) return;

  const AudioContextCtor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextCtor) return;

  const ctx =
    activeVoiceFxPreviewCtx && activeVoiceFxPreviewCtx.state !== 'closed'
      ? activeVoiceFxPreviewCtx
      : (activeVoiceFxPreviewCtx = new AudioContextCtor());

  if (ctx.state === 'suspended') {
    await ctx.resume().catch(() => {});
  }

  const safeStartSample = Math.max(
    0,
    Math.min(
      Math.max(0, sourceBuffer.length - 1),
      Math.floor(Math.max(0, startSec) * sourceBuffer.sampleRate)
    )
  );
  const snippetSamples = Math.min(
    sourceBuffer.length - safeStartSample,
    Math.max(1024, Math.floor(maxSnippetSec * sourceBuffer.sampleRate))
  );
  const sliceChannels: Float32Array[] = [];
  for (let c = 0; c < sourceBuffer.numberOfChannels; c++) {
    sliceChannels.push(
      sourceBuffer.getChannelData(c).slice(safeStartSample, safeStartSample + snippetSamples)
    );
  }
  const processed = applyVoiceEffectToChannels(
    sliceChannels,
    sourceBuffer.sampleRate,
    presetId,
    customPitchSemitones
  );
  const buf = ctx.createBuffer(
    processed.channels.length,
    processed.channels[0]?.length || snippetSamples,
    processed.sampleRate
  );
  for (let c = 0; c < processed.channels.length; c++) {
    buf.getChannelData(c).set(processed.channels[c]);
  }

  const gain = ctx.createGain();
  gain.gain.value = 0.92;
  gain.connect(ctx.destination);

  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.connect(gain);
  activeVoiceFxPreviewSource = src;

  src.onended = () => {
    if (activeVoiceFxPreviewSource === src) {
      activeVoiceFxPreviewSource = null;
    }
    try {
      gain.disconnect();
    } catch {}
    onEnded?.();
  };
  src.start();

  activeVoiceFxPreviewTimer = setTimeout(() => {
    if (activeVoiceFxPreviewSource === src) {
      stopPreviewVoiceEffectSnippet();
      onEnded?.();
    }
  }, Math.ceil((buf.duration + 0.15) * 1000));
}
