import {
  type PodcastVoicePreset,
} from '../data/podcastVoicePresets';
import {
  type ExtendedVoiceDspProfile,
  buildDistinctDspProfile,
} from './podcastVoiceSignature';
import {
  type AmbientSoundPresetId,
  generateAmbientLoopSamples,
} from './studioAmbientAudio';
import {
  type StudioSfxId,
  generateSfxSamples,
} from './studioSoundEffects';
import { ALL_114_SURAHS } from '../data/quranSurahs';

export interface PodcastProcessingParams {
  intensityPct: number; // 0..100 (default 65)
  pitchOffsetSemitones: number; // -6..+6 independent override
  chestDbOffset: number; // -6..+6 independent resonance
  mouthDbOffset: number; // -6..+6 independent resonance
  presenceDbOffset: number; // -6..+6 independent resonance
  tempoRate: number; // 0.80..1.25 independent of pitch
  usePresetTempo: boolean;
  smartPausesEnabled: boolean;
  pauseStrengthPct: number; // 0..100
  reverbPct: number; // 0..100 (multiplies/overrides reverb)
  echoPct: number; // 0..100
  noiseReductionPct: number; // 0..100
  normalizeLoudness: boolean;
  voiceVolumePct: number; // 0..150
}

export type PodcastBgSourceType = 'none' | 'ambient' | 'quran' | 'custom';

export interface PodcastBgMixSettings {
  sourceType: PodcastBgSourceType;
  ambientId: AmbientSoundPresetId;
  quranSurah: number;
  quranStartAyah: number;
  quranReciterId: string;
  customBgName?: string;
  volumePct: number; // 0..100
  autoDuckingEnabled: boolean;
  duckingDepthDb: number; // 4..16 dB
  fadeInSec: number;
  fadeOutSec: number;
  loopBg: boolean;
}

export interface PodcastPauseReport {
  pausesDetected: number;
  pausesExtended: number;
  addedSeconds: number;
}

export interface PodcastRenderResult {
  channels: Float32Array[];
  sampleRate: number;
  durationSec: number;
  pauseReport: PodcastPauseReport;
  peakDb: number;
  rmsDb: number;
}

export interface PodcastSfxCue {
  id: string;
  sfxId: StudioSfxId;
  label: string;
  atSec: number;
  volumePct: number; // 0..100
  pan?: number; // -1..1
}

export interface PodcastStackedLayer {
  id: string;
  ambientId: AmbientSoundPresetId;
  label: string;
  volumePct: number; // 0..100
  enabled: boolean;
}

export type PodcastExportFormat =
  | 'wav32f_48k'
  | 'wav24_48k'
  | 'wav16_44k'
  | 'flac_lossless'
  | 'opus_320k';

export interface PodcastPresetDefaultParams {
  intensityPct: number;
  pitchOffsetSemitones: number;
  chestDbOffset: number;
  mouthDbOffset: number;
  presenceDbOffset: number;
  tempoRate: number;
  usePresetTempo: boolean;
  smartPausesEnabled: boolean;
  pauseStrengthPct: number;
  reverbPct: number;
  echoPct: number;
  noiseReductionPct: number;
  normalizeLoudness: boolean;
  voiceVolumePct: number;
}

export function getDefaultParamsForPreset(preset: PodcastVoicePreset): PodcastPresetDefaultParams {
  const sig = buildDistinctDspProfile(preset);
  const isDryStudio = sig.reverbMix <= 0.04 && sig.echoMix <= 0.01;
  return {
    intensityPct: 95,
    pitchOffsetSemitones: 0,
    chestDbOffset: 0,
    mouthDbOffset: 0,
    presenceDbOffset: 0,
    tempoRate: preset.recommendedTempo || 1.0,
    usePresetTempo: true,
    smartPausesEnabled: true,
    pauseStrengthPct: 60,
    reverbPct: isDryStudio ? 0 : Math.min(100, Math.round(sig.reverbMix * 165)),
    echoPct: isDryStudio ? 0 : Math.min(100, Math.round(sig.echoMix * 185)),
    noiseReductionPct: Math.round((sig.noiseReduction || 0.3) * 100),
    normalizeLoudness: true,
    voiceVolumePct: 100,
  };
}

// =============================================================================
// BIQUAD EQ FILTERS (RBJ Audio EQ Cookbook)
// =============================================================================

interface BiquadCoeffs {
  b0: number;
  b1: number;
  b2: number;
  a1: number;
  a2: number;
}

function makeHighPass(sr: number, freq: number, q = 0.7071): BiquadCoeffs {
  const f = Math.max(15, Math.min(sr * 0.45, freq));
  const w0 = (2 * Math.PI * f) / sr;
  const alpha = Math.sin(w0) / (2 * q);
  const cosw = Math.cos(w0);
  const a0 = 1 + alpha;
  return {
    b0: ((1 + cosw) / 2) / a0,
    b1: -(1 + cosw) / a0,
    b2: ((1 + cosw) / 2) / a0,
    a1: (-2 * cosw) / a0,
    a2: (1 - alpha) / a0,
  };
}

function makeLowPass(sr: number, freq: number, q = 0.7071): BiquadCoeffs {
  const f = Math.max(40, Math.min(sr * 0.48, freq));
  const w0 = (2 * Math.PI * f) / sr;
  const alpha = Math.sin(w0) / (2 * q);
  const cosw = Math.cos(w0);
  const a0 = 1 + alpha;
  return {
    b0: ((1 - cosw) / 2) / a0,
    b1: (1 - cosw) / a0,
    b2: ((1 - cosw) / 2) / a0,
    a1: (-2 * cosw) / a0,
    a2: (1 - alpha) / a0,
  };
}

function makeLowShelf(sr: number, freq: number, gainDb: number): BiquadCoeffs {
  const f = Math.max(25, Math.min(sr * 0.4, freq));
  const A = Math.pow(10, gainDb / 40);
  const w0 = (2 * Math.PI * f) / sr;
  const cosw = Math.cos(w0);
  const alpha = (Math.sin(w0) / 2) * Math.sqrt(2);
  const sqrtA = Math.sqrt(A);
  const a0 = A + 1 + (A - 1) * cosw + 2 * sqrtA * alpha;
  return {
    b0: (A * (A + 1 - (A - 1) * cosw + 2 * sqrtA * alpha)) / a0,
    b1: (2 * A * (A - 1 - (A + 1) * cosw)) / a0,
    b2: (A * (A + 1 - (A - 1) * cosw - 2 * sqrtA * alpha)) / a0,
    a1: (-2 * (A - 1 + (A + 1) * cosw)) / a0,
    a2: (A + 1 + (A - 1) * cosw - 2 * sqrtA * alpha) / a0,
  };
}

function makeHighShelf(sr: number, freq: number, gainDb: number): BiquadCoeffs {
  const f = Math.max(100, Math.min(sr * 0.45, freq));
  const A = Math.pow(10, gainDb / 40);
  const w0 = (2 * Math.PI * f) / sr;
  const cosw = Math.cos(w0);
  const alpha = (Math.sin(w0) / 2) * Math.sqrt(2);
  const sqrtA = Math.sqrt(A);
  const a0 = A + 1 - (A - 1) * cosw + 2 * sqrtA * alpha;
  return {
    b0: (A * (A + 1 + (A - 1) * cosw + 2 * sqrtA * alpha)) / a0,
    b1: (-2 * A * (A - 1 + (A + 1) * cosw)) / a0,
    b2: (A * (A + 1 + (A - 1) * cosw - 2 * sqrtA * alpha)) / a0,
    a1: (2 * (A - 1 - (A + 1) * cosw)) / a0,
    a2: (A + 1 - (A - 1) * cosw - 2 * sqrtA * alpha) / a0,
  };
}

function makePeaking(sr: number, freq: number, gainDb: number, q = 1.0): BiquadCoeffs {
  const f = Math.max(30, Math.min(sr * 0.45, freq));
  const A = Math.pow(10, gainDb / 40);
  const w0 = (2 * Math.PI * f) / sr;
  const alpha = Math.sin(w0) / (2 * Math.max(0.25, q));
  const cosw = Math.cos(w0);
  const a0 = 1 + alpha / A;
  return {
    b0: (1 + alpha * A) / a0,
    b1: (-2 * cosw) / a0,
    b2: (1 - alpha * A) / a0,
    a1: (-2 * cosw) / a0,
    a2: (1 - alpha / A) / a0,
  };
}

function applyBiquadInPlace(ch: Float32Array, c: BiquadCoeffs): void {
  let x1 = 0, x2 = 0, y1 = 0, y2 = 0;
  for (let i = 0; i < ch.length; i++) {
    const x0 = ch[i];
    const y0 = c.b0 * x0 + c.b1 * x1 + c.b2 * x2 - c.a1 * y1 - c.a2 * y2;
    x2 = x1;
    x1 = x0;
    y2 = y1;
    y1 = Number.isFinite(y0) ? y0 : 0;
    ch[i] = y1;
  }
}

// =============================================================================
// WSOLA TIME-STRETCH (preserves pitch!) & DURATION-PRESERVING PITCH SHIFT
// =============================================================================

function resampleLinear(input: Float32Array, targetLen: number): Float32Array {
  if (input.length === 0 || targetLen <= 0) return new Float32Array(Math.max(0, targetLen));
  if (input.length === targetLen) return new Float32Array(input);
  const out = new Float32Array(targetLen);
  const ratio = (input.length - 1) / Math.max(1, targetLen - 1);
  for (let i = 0; i < targetLen; i++) {
    const pos = i * ratio;
    const idx = Math.floor(pos);
    const frac = pos - idx;
    const a = input[idx];
    const b = idx + 1 < input.length ? input[idx + 1] : a;
    out[i] = a + (b - a) * frac;
  }
  return out;
}

const yieldToBrowser = (): Promise<void> =>
  new Promise<void>((resolve) => {
    if (typeof window !== 'undefined' && typeof window.requestAnimationFrame === 'function') {
      // setTimeout(0) works even in background tabs without stalling
      window.setTimeout(resolve, 0);
    } else {
      setTimeout(resolve, 0);
    }
  });

function areChannelsIdentical(a: Float32Array, b: Float32Array): boolean {
  if (a.length !== b.length) return false;
  const n = a.length;
  if (n === 0) return true;
  const step = Math.max(1, Math.floor(n / 256));
  for (let i = 0; i < n; i += step) {
    if (Math.abs(a[i] - b[i]) > 1e-6) return false;
  }
  return true;
}

/**
 * High-speed, chunked asynchronous WSOLA time-stretcher.
 * - Precomputes reference energy once per frame (saves ~95% of energy math).
 * - Uses coarse-to-fine strided cross-correlation (~8-10x faster, identical vocal quality).
 * - Unrolls mono vs stereo paths and yields to the UI every ~22 ms so progress never freezes.
 */
async function wsolaTimeStretchAsync(
  source: Float32Array[],
  sampleRate: number,
  speedFactor: number,
  onProgress?: (fraction: number) => void
): Promise<Float32Array[]> {
  const n = source[0]?.length || 0;
  if (n < 1024 || Math.abs(speedFactor - 1.0) < 0.01) {
    onProgress?.(1);
    return source.map((ch) => new Float32Array(ch));
  }

  const safeSpeed = Math.max(0.45, Math.min(2.2, speedFactor));
  const outLen = Math.max(512, Math.round(n / safeSpeed));
  const winSize = Math.max(512, Math.min(2048, Math.round(sampleRate * 0.032)));
  const hopOut = Math.floor(winSize / 2);
  const searchRadius = Math.floor(hopOut * 0.4);
  const coarseStep = Math.max(1, Math.floor(searchRadius / 6));
  const corrLen = Math.min(hopOut, 192);
  const corrStride = corrLen >= 128 ? 4 : 2;

  const hann = new Float32Array(winSize);
  const twoPiOver = (2 * Math.PI) / (winSize - 1);
  for (let i = 0; i < winSize; i++) {
    hann[i] = 0.5 * (1 - Math.cos(twoPiOver * i));
  }

  const isStereo = source.length >= 2 && !areChannelsIdentical(source[0], source[1]);
  const ch0 = source[0];
  const ch1 = isStereo ? source[1] : null;
  const out0 = new Float32Array(outLen);
  const out1 = isStereo ? new Float32Array(outLen) : null;
  const norm = new Float32Array(outLen);

  let prevInPos = 0;
  const frameCount = Math.ceil(Math.max(1, outLen - winSize) / hopOut) + 1;
  const maxStart = Math.max(0, n - winSize);

  const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
  let lastYield = now();
  let lastPct = -1;

  const scoreCandidate = (refStart: number, refEnergy: number, cand: number): number => {
    let dot = 0;
    let eB = 0;
    for (let k = 0; k < corrLen; k += corrStride) {
      const a = ch0[refStart + k];
      const b = ch0[cand + k];
      dot += a * b;
      eB += b * b;
    }
    const denom = Math.sqrt(refEnergy * eB) + 1e-6;
    return dot / denom;
  };

  for (let f = 0; f < frameCount; f++) {
    const outPos = f * hopOut;
    if (outPos >= outLen) break;
    const nominalIn = Math.min(maxStart, Math.round(outPos * safeSpeed));
    let bestIn = nominalIn;

    if (f > 0 && n > corrLen + 8) {
      const refStart = Math.min(maxStart, prevInPos + hopOut);
      if (refStart + corrLen < n) {
        let eA = 0;
        for (let k = 0; k < corrLen; k += corrStride) {
          const a = ch0[refStart + k];
          eA += a * a;
        }
        if (eA > 1e-7) {
          let bestCorr = -Infinity;
          let bestOff = 0;
          // Coarse search
          for (let off = -searchRadius; off <= searchRadius; off += coarseStep) {
            const cand = nominalIn + off;
            if (cand < 0 || cand + corrLen >= n) continue;
            const s = scoreCandidate(refStart, eA, cand);
            if (s > bestCorr) {
              bestCorr = s;
              bestOff = off;
              bestIn = cand;
            }
          }
          // Fine refinement around best coarse offset
          const fineStep = Math.max(1, Math.floor(coarseStep / 3));
          for (let d = -fineStep * 2; d <= fineStep * 2; d += fineStep) {
            if (d === 0) continue;
            const cand = nominalIn + bestOff + d;
            if (cand < 0 || cand + corrLen >= n) continue;
            const s = scoreCandidate(refStart, eA, cand);
            if (s > bestCorr) {
              bestCorr = s;
              bestIn = cand;
            }
          }
        }
      }
    }

    const avail = Math.min(winSize, outLen - outPos, n - bestIn);
    if (isStereo && ch1 && out1) {
      for (let i = 0; i < avail; i++) {
        const w = hann[i];
        out0[outPos + i] += ch0[bestIn + i] * w;
        out1[outPos + i] += ch1[bestIn + i] * w;
        norm[outPos + i] += w;
      }
    } else {
      for (let i = 0; i < avail; i++) {
        const w = hann[i];
        out0[outPos + i] += ch0[bestIn + i] * w;
        norm[outPos + i] += w;
      }
    }
    prevInPos = bestIn;

    // Yield periodically to keep browser UI responsive and progress bar moving smoothly
    if ((f & 63) === 63) {
      const t = now();
      if (t - lastYield >= 22) {
        const frac = Math.min(0.95, f / frameCount);
        const pct = Math.round(frac * 100);
        if (pct !== lastPct) {
          lastPct = pct;
          onProgress?.(frac);
        }
        await yieldToBrowser();
        lastYield = now();
      }
    }
  }

  if (isStereo && out1) {
    for (let i = 0; i < outLen; i++) {
      const d = norm[i];
      if (d > 1e-4) {
        const inv = 1 / d;
        out0[i] *= inv;
        out1[i] *= inv;
      }
    }
    onProgress?.(1);
    return [out0, out1];
  }

  for (let i = 0; i < outLen; i++) {
    const d = norm[i];
    if (d > 1e-4) out0[i] /= d;
  }
  onProgress?.(1);
  return [out0];
}

/**
 * Combined pitch-shift + tempo-adjust in ONE single fast WSOLA + resample pass!
 * Changes pitch independently of speech speed, and speech speed independently of pitch.
 */
async function pitchAndTempoTransformAsync(
  source: Float32Array[],
  sampleRate: number,
  semitones: number,
  tempoRate: number,
  onProgress?: (fraction: number) => void
): Promise<Float32Array[]> {
  const n = source[0]?.length || 0;
  const doPitch = Math.abs(semitones) >= 0.08;
  const doTempo = Math.abs(tempoRate - 1.0) >= 0.015;
  if (n < 512 || (!doPitch && !doTempo)) {
    onProgress?.(1);
    return source.map((ch) => new Float32Array(ch));
  }

  const pitchRatio = doPitch ? Math.pow(2, Math.max(-12, Math.min(12, semitones)) / 12) : 1.0;
  const safeTempo = doTempo ? Math.max(0.75, Math.min(1.4, tempoRate)) : 1.0;
  const targetLen = doTempo ? Math.max(512, Math.round(n / safeTempo)) : n;
  const speedForWsola = safeTempo / pitchRatio;

  const stretched = await wsolaTimeStretchAsync(source, sampleRate, speedForWsola, (f) => {
    onProgress?.(f * 0.9);
  });

  if (Math.abs(stretched[0].length - targetLen) <= 1) {
    onProgress?.(1);
    return stretched;
  }

  await yieldToBrowser();
  const resampled = stretched.map((ch) => resampleLinear(ch, targetLen));
  onProgress?.(1);
  return resampled;
}

// =============================================================================
// FORMANT REALISM COMPENSATION
// =============================================================================

function applyFormantCompensation(
  channels: Float32Array[],
  sampleRate: number,
  semitones: number,
  realism = 0.6
): void {
  if (Math.abs(semitones) < 0.6 || realism <= 0.25) return;
  // Gentle compensation only — preserves the preset's intended dark/bright character!
  const r = Math.max(0, Math.min(0.65, (realism - 0.2) * 0.72));
  const shift = Math.max(-8, Math.min(8, semitones));
  const fLow = shift < 0 ? 1350 : 1050;
  const lowMidGain = shift < 0 ? Math.min(1.6, Math.abs(shift) * 0.22) * r : -Math.min(1.4, shift * 0.2) * r;
  const highBoost = shift < 0 ? Math.min(1.4, Math.abs(shift) * 0.2) * r : -Math.min(1.2, shift * 0.18) * r;
  const mudCutHz = 270;
  const mudCutDb = shift < 0 ? -Math.min(1.6, Math.abs(shift) * 0.24) * r : 0;

  for (const ch of channels) {
    if (Math.abs(mudCutDb) > 0.1) {
      applyBiquadInPlace(ch, makePeaking(sampleRate, mudCutHz, mudCutDb, 1.3));
    }
    if (Math.abs(lowMidGain) > 0.1) {
      applyBiquadInPlace(ch, makePeaking(sampleRate, fLow, lowMidGain, 0.9));
    }
    if (Math.abs(highBoost) > 0.1) {
      applyBiquadInPlace(ch, makePeaking(sampleRate, 3200, highBoost, 1.0));
    }
  }
}

// =============================================================================
// SMART PAUSE ENHANCER (NEVER CUTS A WORD, SYLLABLE OR LIAISON!)
// =============================================================================

export function applyIntelligentPauses(
  source: Float32Array[],
  sampleRate: number,
  pauseMinSec: number,
  pauseMaxSec: number,
  strengthPct: number
): { channels: Float32Array[]; report: PodcastPauseReport } {
  const n = source[0]?.length || 0;
  if (n < sampleRate * 0.6 || strengthPct <= 2) {
    return {
      channels: source.map((ch) => new Float32Array(ch)),
      report: { pausesDetected: 0, pausesExtended: 0, addedSeconds: 0 },
    };
  }

  const chCount = source.length;
  const frameSize = Math.max(128, Math.round(sampleRate * 0.02)); // 20 ms
  const numFrames = Math.floor(n / frameSize);
  if (numFrames < 10) {
    return {
      channels: source.map((ch) => new Float32Array(ch)),
      report: { pausesDetected: 0, pausesExtended: 0, addedSeconds: 0 },
    };
  }

  // Compute RMS energy envelope per frame
  const rmsFrames = new Float32Array(numFrames);
  const sortedRms: number[] = [];
  for (let f = 0; f < numFrames; f++) {
    const start = f * frameSize;
    let sum = 0;
    for (let i = 0; i < frameSize; i++) {
      const s = source[0][start + i];
      sum += s * s;
    }
    const r = Math.sqrt(sum / frameSize);
    rmsFrames[f] = r;
    sortedRms.push(r);
  }
  sortedRms.sort((a, b) => a - b);
  const noiseFloor = sortedRms[Math.floor(sortedRms.length * 0.12)] || 0.002;
  const speechRef = sortedRms[Math.floor(sortedRms.length * 0.78)] || 0.08;
  // Adaptive silence threshold strictly inside quiet phrase gaps
  const threshold = Math.min(speechRef * 0.16, Math.max(noiseFloor * 2.4, 0.006));

  // Ignore pauses shorter than 220 ms so we never interfere with consonants or liaisons
  const minQuietFrames = Math.ceil(0.22 / 0.02);
  const minBoundarySamples = Math.round(sampleRate * 0.35);

  interface GapRegion {
    startSample: number;
    endSample: number;
    insertSamples: number;
  }

  const strength = Math.max(0, Math.min(1, strengthPct / 100));
  const safeMin = Math.max(0.25, pauseMinSec);
  const safeMax = Math.max(safeMin, pauseMaxSec);
  const targetGapBase = safeMin + (safeMax - safeMin) * (0.25 + 0.5 * strength);

  const gaps: GapRegion[] = [];
  let f = 0;
  while (f < numFrames) {
    if (rmsFrames[f] < threshold) {
      const gStart = f;
      while (f < numFrames && rmsFrames[f] < threshold) f++;
      const gLen = f - gStart;
      const startSample = gStart * frameSize;
      const endSample = Math.min(n, f * frameSize);
      // Skip leading / trailing edges of recording
      if (
        gLen >= minQuietFrames &&
        startSample > minBoundarySamples &&
        n - endSample > minBoundarySamples
      ) {
        const curDur = (endSample - startSample) / sampleRate;
        // Scale target pause lightly by whether it's a clause (~0.25-0.45s) or full sentence (>0.45s)
        const targetDur = curDur >= 0.42 ? targetGapBase : Math.min(targetGapBase * 0.7, curDur + 0.25);
        const extraSec = Math.max(0, Math.min(1.1, (targetDur - curDur) * strength));
        gaps.push({
          startSample,
          endSample,
          insertSamples: extraSec >= 0.06 ? Math.round(extraSec * sampleRate) : 0,
        });
      }
    } else {
      f++;
    }
  }

  const pausesDetected = gaps.length;
  const extendedGaps = gaps.filter((g) => g.insertSamples > 0);
  const totalInsert = extendedGaps.reduce((acc, g) => acc + g.insertSamples, 0);

  if (totalInsert === 0) {
    return {
      channels: source.map((ch) => new Float32Array(ch)),
      report: { pausesDetected, pausesExtended: 0, addedSeconds: 0 },
    };
  }

  const fadeLen = Math.min(Math.round(sampleRate * 0.025), 1200);
  const outChannels = source.map(() => new Float32Array(n + totalInsert));

  let readPos = 0;
  let writePos = 0;
  for (const gap of extendedGaps) {
    const mid = Math.floor((gap.startSample + gap.endSample) / 2);
    const copyLen = mid - readPos;
    for (let c = 0; c < chCount; c++) {
      outChannels[c].set(source[c].subarray(readPos, mid), writePos);
      // Taper tiny fade out before silence insertion and fade in after
      const fOut = Math.min(fadeLen, copyLen);
      for (let i = 0; i < fOut; i++) {
        const alpha = Math.cos((i / fOut) * (Math.PI / 2));
        outChannels[c][writePos + copyLen - fOut + i] *= alpha;
      }
    }
    writePos += copyLen;
    // Insert pure quiet room pause (zero artificial breaths!)
    writePos += gap.insertSamples;
    readPos = mid;
  }

  // Copy tail after last gap
  const tailLen = n - readPos;
  if (tailLen > 0) {
    for (let c = 0; c < chCount; c++) {
      outChannels[c].set(source[c].subarray(readPos, n), writePos);
    }
  }

  // Apply a clean raised-cosine fade-in after every inserted silence boundary
  let cursorRead = 0;
  let cursorWrite = 0;
  for (const gap of extendedGaps) {
    const mid = Math.floor((gap.startSample + gap.endSample) / 2);
    const copyLen = mid - cursorRead;
    cursorWrite += copyLen + gap.insertSamples;
    const fIn = Math.min(fadeLen, outChannels[0].length - cursorWrite);
    for (let c = 0; c < chCount; c++) {
      for (let i = 0; i < fIn; i++) {
        const alpha = Math.sin((i / fIn) * (Math.PI / 2));
        outChannels[c][cursorWrite + i] *= alpha;
      }
    }
    cursorRead = mid;
  }

  return {
    channels: outChannels,
    report: {
      pausesDetected,
      pausesExtended: extendedGaps.length,
      addedSeconds: Number((totalInsert / sampleRate).toFixed(2)),
    },
  };
}

// =============================================================================
// TRANSPARENT NOISE REDUCTION, DE-ESSER, WARMTH, REVERB, ECHO, MASTERING
// =============================================================================

function tanhFast(x: number): number {
  if (x > 3) return 1;
  if (x < -3) return -1;
  const x2 = x * x;
  return (x * (27 + x2)) / (27 + 9 * x2);
}

function shouldDownmixToMonoVoice(channels: Float32Array[]): boolean {
  if (channels.length <= 1) return true;
  const a = channels[0];
  const b = channels[1];
  const n = Math.min(a.length, b.length);
  if (n === 0) return true;
  const step = Math.max(1, Math.floor(n / 1500));
  let dot = 0;
  let eA = 0;
  let eB = 0;
  for (let i = 0; i < n; i += step) {
    const x = a[i];
    const y = b[i];
    dot += x * y;
    eA += x * x;
    eB += y * y;
  }
  const denom = Math.sqrt(eA * eB);
  if (denom < 1e-8) return true;
  return dot / denom > 0.72;
}

async function applyGentleNoiseGateAsync(
  channels: Float32Array[],
  sampleRate: number,
  amountPct: number
): Promise<void> {
  if (amountPct <= 2) return;
  const amount = Math.max(0, Math.min(1, amountPct / 100));
  const n = channels[0]?.length || 0;
  if (n < 512) return;

  const step = Math.max(1, Math.floor(n / 4000));
  const mags: number[] = [];
  for (let i = 0; i < n; i += step) {
    mags.push(Math.abs(channels[0][i]));
  }
  mags.sort((a, b) => a - b);
  const floor = mags[Math.floor(mags.length * 0.22)] || 0.002;
  const thresh = Math.max(0.003, Math.min(0.04, floor * (2.1 + amount * 2.2)));
  const maxAtten = 1 - amount * 0.68;

  const att = Math.exp(-1 / (sampleRate * 0.006));
  const rel = Math.exp(-1 / (sampleRate * 0.14));
  const oneMinusAtt = 1 - att;
  const oneMinusRel = 1 - rel;
  let env = 0;
  let gain = 1;
  const isMono = channels.length === 1;
  const ch0 = channels[0];
  const ch1 = isMono ? null : channels[1];
  const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
  let lastYield = now();

  for (let i = 0; i < n; i++) {
    const v0 = ch0[i];
    let peak = v0 >= 0 ? v0 : -v0;
    if (ch1) {
      const v1 = ch1[i];
      const a1 = v1 >= 0 ? v1 : -v1;
      if (a1 > peak) peak = a1;
    }
    if (peak > env) env = env * att + peak * oneMinusAtt;
    else env = env * rel + peak * oneMinusRel;
    const target = env >= thresh ? 1 : Math.max(maxAtten, env / thresh);
    gain = gain * 0.992 + target * 0.008;
    ch0[i] = v0 * gain;
    if (ch1) ch1[i] *= gain;

    if ((i & 131071) === 131071 && now() - lastYield >= 22) {
      await yieldToBrowser();
      lastYield = now();
    }
  }
}

async function applyDeEsserAsync(channels: Float32Array[], sampleRate: number): Promise<void> {
  const n = channels[0]?.length || 0;
  if (n < 256) return;
  const att = Math.exp(-1 / (sampleRate * 0.003));
  const rel = Math.exp(-1 / (sampleRate * 0.045));
  const oneMinusAtt = 1 - att;
  const oneMinusRel = 1 - rel;
  const hp = makeHighPass(sampleRate, Math.min(5200, sampleRate * 0.36), 0.9);
  const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
  let lastYield = now();

  for (const ch of channels) {
    let env = 0;
    let bpX1 = 0, bpX2 = 0, bpY1 = 0, bpY2 = 0;
    for (let i = 0; i < n; i++) {
      const x = ch[i];
      const h = hp.b0 * x + hp.b1 * bpX1 + hp.b2 * bpX2 - hp.a1 * bpY1 - hp.a2 * bpY2;
      bpX2 = bpX1; bpX1 = x; bpY2 = bpY1; bpY1 = Number.isFinite(h) ? h : 0;
      const a = bpY1 >= 0 ? bpY1 : -bpY1;
      if (a > env) env = env * att + a * oneMinusAtt;
      else env = env * rel + a * oneMinusRel;
      if (env > 0.14) {
        const duck = Math.min(0.45, (env - 0.14) * 1.4);
        ch[i] = x - bpY1 * duck;
      }
      if ((i & 131071) === 131071 && now() - lastYield >= 22) {
        await yieldToBrowser();
        lastYield = now();
      }
    }
  }
}

async function applyAnalogWarmthAsync(channels: Float32Array[], warmth: number): Promise<void> {
  if (warmth <= 0.01) return;
  const w = Math.max(0, Math.min(0.62, warmth));
  const oneMinusW = 1 - w;
  const drive = 1 + w * 2.8;
  const invNorm = 1 / tanhFast(drive);
  const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
  let lastYield = now();

  for (const ch of channels) {
    let dcX = 0, dcY = 0;
    for (let i = 0; i < ch.length; i++) {
      const x = ch[i];
      const asym = x + 0.12 * w * x * x;
      const sat = tanhFast(asym * drive) * invNorm;
      const blended = x * oneMinusW + sat * w;
      const clean = 0.996 * (dcY + blended - dcX);
      dcX = blended;
      dcY = clean;
      ch[i] = clean;
      if ((i & 131071) === 131071 && now() - lastYield >= 22) {
        await yieldToBrowser();
        lastYield = now();
      }
    }
  }
}

/**
 * Multi-band vocal tract formant coloration (independent of pitch!).
 * Negative values widen the throat (deep chest, larger head); positive values
 * tighten the tract (bright, youthful, forward, smaller head).
 */
function applyFormantShiftBank(
  channels: Float32Array[],
  sampleRate: number,
  formantShiftSemitones: number
): void {
  if (Math.abs(formantShiftSemitones) < 0.2) return;
  const fs = Math.max(-4.5, Math.min(3.8, formantShiftSemitones));
  const ratio = Math.pow(2, fs / 12);

  // Move classic F1 (~520 Hz), F2 (~1550 Hz), F3 (~2650 Hz) resonances noticeably
  const f1Old = 520;
  const f1New = Math.max(240, Math.min(950, f1Old * ratio));
  const f2Old = 1550;
  const f2New = Math.max(850, Math.min(2800, f2Old * ratio));
  const f3New = Math.max(1850, Math.min(4800, 2650 * ratio));
  const gain = Math.min(5.2, Math.abs(fs) * 1.45);

  for (const ch of channels) {
    // Carve slightly from old formant and reinforce shifted formant
    applyBiquadInPlace(ch, makePeaking(sampleRate, f1Old, -gain * 0.48, 1.5));
    applyBiquadInPlace(ch, makePeaking(sampleRate, f1New, gain * 0.85, 1.35));
    applyBiquadInPlace(ch, makePeaking(sampleRate, f2Old, -gain * 0.45, 1.8));
    applyBiquadInPlace(ch, makePeaking(sampleRate, f2New, gain * 0.85, 1.6));
    applyBiquadInPlace(ch, makePeaking(sampleRate, f3New, (fs > 0 ? 1 : -0.6) * gain * 0.65, 1.7));
  }
}

/**
 * Tube / tape / radio / megaphone / gritty voice harmonic distortion.
 */
async function applySaturationGritAsync(channels: Float32Array[], driveAmount: number): Promise<void> {
  if (driveAmount <= 0.02) return;
  const d = Math.max(0, Math.min(0.65, driveAmount));
  const gain = 1 + d * 4.8;
  const inv = 1 / tanhFast(gain);
  const wet = Math.min(0.68, d * 1.15);
  const dry = 1 - wet * 0.55;
  const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
  let lastYield = now();

  for (const ch of channels) {
    for (let i = 0; i < ch.length; i++) {
      const x = ch[i];
      const sat = tanhFast((x + d * 0.14 * x * x) * gain) * inv;
      ch[i] = x * dry + sat * wet;
      if ((i & 131071) === 131071 && now() - lastYield >= 22) {
        await yieldToBrowser();
        lastYield = now();
      }
    }
  }
}

/**
 * Envelope-tracked filtered breathiness / air texture for whisper, ASMR,
 * intimate, midnight, and spectral voices.
 */
async function applyWhisperAirLayerAsync(
  channels: Float32Array[],
  sampleRate: number,
  mix: number
): Promise<void> {
  if (mix <= 0.015) return;
  const wet = Math.max(0, Math.min(0.42, mix));
  const hp = makeHighPass(sampleRate, Math.min(2200, sampleRate * 0.25), 0.7);
  const lp = makeLowPass(sampleRate, Math.min(6800, sampleRate * 0.42), 0.7);
  const att = Math.exp(-1 / (sampleRate * 0.008));
  const rel = Math.exp(-1 / (sampleRate * 0.06));
  const oneMinusAtt = 1 - att;
  const oneMinusRel = 1 - rel;
  let seed = 918273;

  for (const ch of channels) {
    let env = 0;
    let hx1 = 0, hx2 = 0, hy1 = 0, hy2 = 0;
    let lx1 = 0, lx2 = 0, ly1 = 0, ly2 = 0;
    for (let i = 0; i < ch.length; i++) {
      const x = ch[i];
      const a = Math.abs(x);
      if (a > env) env = env * att + a * oneMinusAtt;
      else env = env * rel + a * oneMinusRel;

      seed = (seed * 1664525 + 1013904223) >>> 0;
      const white = seed / 0x7fffffff - 1;
      const h = hp.b0 * white + hp.b1 * hx1 + hp.b2 * hx2 - hp.a1 * hy1 - hp.a2 * hy2;
      hx2 = hx1; hx1 = white; hy2 = hy1; hy1 = h;
      const l = lp.b0 * h + lp.b1 * lx1 + lp.b2 * lx2 - lp.a1 * ly1 - lp.a2 * ly2;
      lx2 = lx1; lx1 = h; ly2 = ly1; ly1 = l;

      const gated = Math.min(0.28, env * 1.1);
      ch[i] = x * (1 - wet * 0.35) + l * gated * wet * 1.8;
    }
  }
  await yieldToBrowser();
}

/**
 * Modulated dual-voice chorus & doubler (gives choir, ghostly, angelic,
 * giant, and wide cinematic voices unmistakable stereo dimension!).
 */
async function applyVoiceChorusDoublerAsync(
  channels: Float32Array[],
  sampleRate: number,
  mix: number
): Promise<Float32Array[]> {
  if (mix <= 0.015) return channels;
  const wet = Math.max(0, Math.min(0.58, mix));
  const dry = 1 - wet * 0.25;
  const out = channels.length >= 2 ? channels : [channels[0], new Float32Array(channels[0])];
  const maxDelay = Math.max(128, Math.round(sampleRate * 0.045));

  for (let c = 0; c < out.length; c++) {
    const ch = out[c];
    const ring = new Float32Array(maxDelay);
    let idx = 0;
    const baseMs = c === 0 ? 17.5 : 23.8;
    const depthMs = 5.4;
    const lfoHz = c === 0 ? 0.62 : 0.78;
    const lfoStep = (2 * Math.PI * lfoHz) / sampleRate;
    let phase = c * 1.7;

    for (let i = 0; i < ch.length; i++) {
      const x = ch[i];
      ring[idx] = x;
      const delayMs = baseMs + Math.sin(phase) * depthMs;
      const dSamp = Math.max(2, Math.min(maxDelay - 2, (delayMs / 1000) * sampleRate));
      let read = idx - dSamp;
      if (read < 0) read += maxDelay;
      const ri = Math.floor(read);
      const frac = read - ri;
      const rn = (ri + 1) % maxDelay;
      const delayed = ring[ri] + (ring[rn] - ring[ri]) * frac;
      ch[i] = x * dry + delayed * wet * 0.85;
      idx = (idx + 1) % maxDelay;
      phase += lfoStep;
    }
  }
  await yieldToBrowser();
  return out;
}

/**
 * Ring modulator for robotic, cyborg, android, alien, and metallic voices.
 */
function applyRingModulator(
  channels: Float32Array[],
  sampleRate: number,
  hz: number,
  mix: number
): void {
  if (hz <= 5 || mix <= 0.02) return;
  const wet = Math.max(0, Math.min(0.68, mix));
  const dry = 1 - wet * 0.45;
  const step = (2 * Math.PI * hz) / sampleRate;
  for (const ch of channels) {
    let phase = 0;
    for (let i = 0; i < ch.length; i++) {
      const x = ch[i];
      const mod = Math.sin(phase);
      ch[i] = x * dry + x * mod * wet * 1.15;
      phase += step;
    }
  }
}

/**
 * Smooth amplitude tremolo / vocal vibrato for elderly, trembling, ghostly,
 * emotional, or vintage radio voices.
 */
function applyTremolo(
  channels: Float32Array[],
  sampleRate: number,
  hz: number,
  depth: number
): void {
  if (hz <= 0.5 || depth <= 0.02) return;
  const d = Math.max(0, Math.min(0.38, depth));
  const step = (2 * Math.PI * hz) / sampleRate;
  for (const ch of channels) {
    let phase = 0;
    for (let i = 0; i < ch.length; i++) {
      ch[i] *= 1 - d * (0.5 + 0.5 * Math.sin(phase));
      phase += step;
    }
  }
}

/**
 * Gentle Haas stereo width enhancement for spacious voices without phase mud.
 */
function applyStereoWidthHaas(
  channels: Float32Array[],
  sampleRate: number,
  width: number
): Float32Array[] {
  if (width <= 0.05) return channels;
  const w = Math.max(0, Math.min(0.85, width));
  const delaySamples = Math.max(12, Math.round(sampleRate * (0.004 + w * 0.011)));
  const srcL = channels[0];
  const srcR = channels[1] || channels[0];
  const outL = new Float32Array(srcL.length);
  const outR = new Float32Array(srcR.length);
  const sideMix = w * 0.38;

  for (let i = 0; i < srcL.length; i++) {
    const dR = i >= delaySamples ? srcR[i - delaySamples] : 0;
    const mid = 0.5 * (srcL[i] + srcR[i]);
    const diff = (dR - srcL[i]) * sideMix;
    outL[i] = mid - diff;
    outR[i] = mid + diff;
  }
  return [outL, outR];
}

async function applySubHarmonicBassAsync(
  channels: Float32Array[],
  sampleRate: number,
  mix: number,
  onProgress?: (fraction: number) => void
): Promise<void> {
  if (mix <= 0.01 || (channels[0]?.length || 0) < 1024) {
    onProgress?.(1);
    return;
  }
  const wet = Math.max(0, Math.min(0.32, mix));
  const subArr = await pitchAndTempoTransformAsync(
    [channels[0]],
    sampleRate,
    -12,
    1.0,
    onProgress
  );
  const sub = subArr[0];
  applyBiquadInPlace(sub, makeHighPass(sampleRate, 46, 0.7071));
  applyBiquadInPlace(sub, makeLowPass(sampleRate, 185, 0.7071));
  const dry = 1 - wet * 0.14;
  for (let c = 0; c < channels.length; c++) {
    const ch = channels[c];
    const len = Math.min(ch.length, sub.length);
    for (let i = 0; i < len; i++) {
      ch[i] = ch[i] * dry + sub[i] * wet;
    }
  }
}

function applyEcho(
  channels: Float32Array[],
  sampleRate: number,
  mix: number,
  delayMs: number,
  feedback: number
): void {
  if (mix <= 0.01) return;
  const wet = Math.max(0, Math.min(0.45, mix));
  const delaySamples = Math.max(64, Math.round((Math.max(40, delayMs) / 1000) * sampleRate));
  const fb = Math.max(0, Math.min(0.58, feedback));

  for (let c = 0; c < channels.length; c++) {
    const ch = channels[c];
    const ring = new Float32Array(delaySamples + (c % 2) * 180);
    let idx = 0;
    let lp = 0;
    for (let i = 0; i < ch.length; i++) {
      const d = ring[idx];
      lp = lp * 0.45 + d * 0.55;
      ring[idx] = ch[i] + lp * fb;
      idx = idx + 1 === ring.length ? 0 : idx + 1;
      ch[i] = ch[i] + lp * wet;
    }
  }
}

/**
 * Hardware-accelerated studio reverb using native C++ OfflineAudioContext + ConvolverNode.
 * Runs ~30-50x faster than JS comb/allpass loops on desktop & mobile!
 * Gracefully falls back to chunked JS reverb if OfflineAudioContext is unavailable.
 */
async function applyStudioReverbAsync(
  channels: Float32Array[],
  sampleRate: number,
  mix: number,
  decaySec: number,
  onProgress?: (fraction: number) => void
): Promise<Float32Array[]> {
  if (mix <= 0.008 || decaySec <= 0.05) {
    onProgress?.(1);
    return channels;
  }
  const wet = Math.max(0, Math.min(0.48, mix));
  const dry = 1 - wet * 0.25;
  const decay = Math.max(0.25, Math.min(2.2, decaySec));
  const n = channels[0]?.length || 0;
  if (n < 64) {
    onProgress?.(1);
    return channels;
  }

  // Native Web Audio FFT convolution path (ultra-fast in Chrome/Safari/Firefox!)
  const OfflineCtxCtor =
    typeof window !== 'undefined'
      ? window.OfflineAudioContext ||
        (window as unknown as { webkitOfflineAudioContext?: typeof OfflineAudioContext })
          .webkitOfflineAudioContext
      : undefined;

  if (OfflineCtxCtor) {
    try {
      const chCount = Math.min(2, Math.max(1, channels.length));
      const ctx = new OfflineCtxCtor(chCount, n, sampleRate);

      const srcBuf = ctx.createBuffer(chCount, n, sampleRate);
      for (let c = 0; c < chCount; c++) {
        srcBuf.getChannelData(c).set(channels[c]);
      }

      // Build warm, smooth stereo impulse response with 18 ms pre-delay
      const irLen = Math.max(256, Math.round(sampleRate * decay));
      const preDelay = Math.min(Math.round(sampleRate * 0.018), Math.floor(irLen * 0.2));
      const irBuf = ctx.createBuffer(chCount, irLen, sampleRate);
      for (let c = 0; c < chCount; c++) {
        const ir = irBuf.getChannelData(c);
        let lp = 0;
        let seed = 1337 + c * 9176;
        for (let i = preDelay; i < irLen; i++) {
          seed = (seed * 1664525 + 1013904223) >>> 0;
          const white = (seed / 0x7fffffff) - 1;
          const env = Math.pow(1 - (i - preDelay) / Math.max(1, irLen - preDelay), 2.6);
          lp = lp * 0.58 + white * 0.42;
          ir[i] = lp * env * 0.72;
        }
      }

      const src = ctx.createBufferSource();
      src.buffer = srcBuf;

      const dryGain = ctx.createGain();
      dryGain.gain.value = dry;
      src.connect(dryGain);
      dryGain.connect(ctx.destination);

      const convolver = ctx.createConvolver();
      convolver.buffer = irBuf;
      const wetGain = ctx.createGain();
      wetGain.gain.value = wet * 0.85;
      src.connect(convolver);
      convolver.connect(wetGain);
      wetGain.connect(ctx.destination);

      src.start(0);
      const rendered = await ctx.startRendering();
      const out: Float32Array[] = [];
      for (let c = 0; c < chCount; c++) {
        out.push(new Float32Array(rendered.getChannelData(c)));
      }
      onProgress?.(1);
      return out;
    } catch {
      // Fall through to JS fallback
    }
  }

  // Fallback JS reverb (chunked with smooth progress reporting)
  const combMs = [29.7, 37.1, 41.1, 43.7];
  const allpassMs = [5.0, 1.7];
  const preDelaySamples = Math.max(16, Math.round(sampleRate * 0.018));
  const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
  let lastYield = now();
  const totalSamples = channels.length * n;

  for (let c = 0; c < channels.length; c++) {
    const ch = channels[c];
    const preRing = new Float32Array(preDelaySamples);
    let preIdx = 0;
    const combs = combMs.map((ms, k) => {
      const len = Math.max(16, Math.round((ms / 1000) * sampleRate) + c * 17 + k * 7);
      const fb = Math.min(0.88, Math.pow(10, (-3 * (len / sampleRate)) / decay));
      return { buf: new Float32Array(len), idx: 0, damp: 0, fb };
    });
    const aps = allpassMs.map((ms, k) => {
      const len = Math.max(8, Math.round((ms / 1000) * sampleRate) + c * 5 + k * 3);
      return { buf: new Float32Array(len), idx: 0 };
    });
    let lp = 0;

    for (let i = 0; i < ch.length; i++) {
      const x = ch[i];
      const preOut = preRing[preIdx];
      preRing[preIdx] = x;
      preIdx = preIdx + 1 === preRing.length ? 0 : preIdx + 1;

      let sum = 0;
      for (const cb of combs) {
        const y = cb.buf[cb.idx];
        cb.damp = cb.damp * 0.38 + y * 0.62;
        cb.buf[cb.idx] = preOut * 0.32 + cb.damp * cb.fb;
        cb.idx = cb.idx + 1 === cb.buf.length ? 0 : cb.idx + 1;
        sum += cb.damp;
      }

      let diff = sum;
      for (const ap of aps) {
        const bufOut = ap.buf[ap.idx];
        const apIn = diff + 0.5 * bufOut;
        ap.buf[ap.idx] = apIn;
        ap.idx = ap.idx + 1 === ap.buf.length ? 0 : ap.idx + 1;
        diff = bufOut - 0.5 * apIn;
      }

      lp = lp * 0.45 + diff * 0.55;
      ch[i] = x * dry + lp * 0.35 * wet;

      if ((i & 32767) === 32767 && now() - lastYield >= 22) {
        onProgress?.(Math.min(0.96, (c * n + i) / totalSamples));
        await yieldToBrowser();
        lastYield = now();
      }
    }
  }
  onProgress?.(1);
  return channels;
}

async function applyTransparentCompressorAndLimiterAsync(
  channels: Float32Array[],
  sampleRate: number,
  drive: number,
  normalize: boolean
): Promise<{ peakDb: number; rmsDb: number }> {
  const n = channels[0]?.length || 0;
  if (n === 0) return { peakDb: -96, rmsDb: -96 };

  const safeDrive = Math.max(0, Math.min(0.65, drive));
  const threshold = 0.36;
  const att = Math.exp(-1 / (sampleRate * 0.008));
  const rel = Math.exp(-1 / (sampleRate * 0.1));
  const oneMinusAtt = 1 - att;
  const oneMinusRel = 1 - rel;
  let env = 0;
  const makeup = 1 + safeDrive * 0.38;
  const chCount = channels.length;
  const now = () => (typeof performance !== 'undefined' ? performance.now() : Date.now());
  let lastYield = now();

  // Single combined compression + RMS/peak scan pass (saves an entire pass over memory!)
  let sumSq = 0;
  let maxPeak = 0;
  for (let i = 0; i < n; i++) {
    let peak = 0;
    for (let c = 0; c < chCount; c++) {
      const v = channels[c][i];
      const a = v >= 0 ? v : -v;
      if (a > peak) peak = a;
    }
    if (peak > env) env = env * att + peak * oneMinusAtt;
    else env = env * rel + peak * oneMinusRel;
    let g = makeup;
    if (safeDrive > 0.02 && env > threshold) {
      g *= Math.pow(env / threshold, -0.52 * safeDrive);
    }
    for (let c = 0; c < chCount; c++) {
      const s = channels[c][i] * g;
      channels[c][i] = s;
      sumSq += s * s;
      const a = s >= 0 ? s : -s;
      if (a > maxPeak) maxPeak = a;
    }
    if ((i & 131071) === 131071 && now() - lastYield >= 22) {
      await yieldToBrowser();
      lastYield = now();
    }
  }

  const curRms = Math.sqrt(sumSq / (n * chCount)) || 1e-6;
  let normGain = 1;
  if (normalize && curRms > 0.003) {
    const targetRms = 0.158; // ~ -16 dBFS podcast broadcast sweet spot
    normGain = Math.max(0.45, Math.min(3.0, targetRms / curRms));
    const ceil = 0.89; // -1.0 dBTP true peak ceiling
    if (maxPeak * normGain > ceil) {
      normGain = ceil / Math.max(maxPeak, 1e-6);
    }
  }

  let finalSumSq = 0;
  let finalPeak = 0;
  for (let c = 0; c < chCount; c++) {
    const ch = channels[c];
    for (let i = 0; i < n; i++) {
      let s = ch[i] * normGain;
      if (s > 0.86) {
        s = 0.86 + tanhFast((s - 0.86) * 3.5) * 0.08;
      } else if (s < -0.86) {
        s = -0.86 - tanhFast((-s - 0.86) * 3.5) * 0.08;
      }
      if (s > 0.95) s = 0.95;
      else if (s < -0.95) s = -0.95;
      ch[i] = s;
      finalSumSq += s * s;
      const a = s >= 0 ? s : -s;
      if (a > finalPeak) finalPeak = a;
    }
    if (now() - lastYield >= 22) {
      await yieldToBrowser();
      lastYield = now();
    }
  }

  const finalRms = Math.sqrt(finalSumSq / (n * chCount)) || 1e-6;
  return {
    peakDb: Number((20 * Math.log10(Math.max(1e-5, finalPeak))).toFixed(1)),
    rmsDb: Number((20 * Math.log10(Math.max(1e-5, finalRms))).toFixed(1)),
  };
}

// =============================================================================
// FULL VOICE PIPELINE (NON-DESTRUCTIVE, ULTRA-FAST & MOBILE-SAFE!)
// =============================================================================

export async function processPodcastVoice(
  sourceChannels: Float32Array[],
  sampleRate: number,
  preset: PodcastVoicePreset,
  params: PodcastProcessingParams,
  onProgress?: (pct: number, stepLabel: string) => void
): Promise<PodcastRenderResult> {
  const inputRate = Math.max(16000, Math.round(sampleRate || 48000));
  const inputLen = sourceChannels[0]?.length || 0;
  const inputDurSec = inputLen / inputRate;

  onProgress?.(4, 'Préparation optimisée de la voix…');
  await yieldToBrowser();

  const intensity = Math.max(0, Math.min(1, params.intensityPct / 100));
  const dsp: ExtendedVoiceDspProfile = buildDistinctDspProfile(preset);

  // 1. Smart mono voice downmix (2x faster & half the RAM for speech/podcasts!)
  const isMonoVoice = shouldDownmixToMonoVoice(sourceChannels);
  let work: Float32Array[];
  if (isMonoVoice) {
    if (sourceChannels.length >= 2) {
      const a = sourceChannels[0];
      const b = sourceChannels[1];
      const mono = new Float32Array(inputLen);
      for (let i = 0; i < inputLen; i++) mono[i] = 0.5 * (a[i] + b[i]);
      work = [mono];
    } else {
      work = [new Float32Array(sourceChannels[0])];
    }
  } else {
    work = sourceChannels.slice(0, 2).map((ch) => new Float32Array(ch));
  }

  // 2. Adaptive broadcast sample rate for long recordings (massive speed & RAM win on mobile!)
  let safeRate = inputRate;
  if (inputDurSec > 120 && inputRate > 24000) {
    safeRate = 24000; // 12 kHz bandwidth — crisp broadcast voice, 4x less RAM/CPU vs stereo 48kHz
  } else if (inputDurSec > 25 && inputRate > 32000) {
    safeRate = 32000; // 16 kHz bandwidth — full podcast air, 2.5x faster
  }
  if (safeRate !== inputRate && inputLen > 0) {
    const targetLen = Math.max(256, Math.round((inputLen / inputRate) * safeRate));
    work = work.map((ch) => resampleLinear(ch, targetLen));
  }

  // 3. Optional gentle noise reduction (keeps useful breaths intact!)
  onProgress?.(14, 'Réduction de bruit transparente…');
  await yieldToBrowser();
  if (params.noiseReductionPct > 2) {
    await applyGentleNoiseGateAsync(work, safeRate, params.noiseReductionPct);
  }

  // 4. Smart pause enhancement at phrase boundaries only
  let pauseReport: PodcastPauseReport = {
    pausesDetected: 0,
    pausesExtended: 0,
    addedSeconds: 0,
  };
  if (params.smartPausesEnabled && params.pauseStrengthPct > 2) {
    onProgress?.(24, 'Détection des phrases & pauses naturelles…');
    await yieldToBrowser();
    const res = applyIntelligentPauses(
      work,
      safeRate,
      preset.pauseMinSec,
      preset.pauseMaxSec,
      params.pauseStrengthPct * Math.max(0.35, intensity)
    );
    work = res.channels;
    pauseReport = res.report;
  }

  // 5. Combined Pitch + Tempo in ONE single fast chunked async WSOLA pass
  const effectivePitch = dsp.pitchSemitones * intensity + params.pitchOffsetSemitones;
  const targetTempo = params.usePresetTempo ? preset.recommendedTempo : params.tempoRate;

  if (Math.abs(effectivePitch) >= 0.08 || Math.abs(targetTempo - 1.0) >= 0.015) {
    onProgress?.(32, 'Sculpture du timbre & rythme…');
    await yieldToBrowser();
    work = await pitchAndTempoTransformAsync(
      work,
      safeRate,
      effectivePitch,
      targetTempo,
      (frac) => {
        onProgress?.(Math.round(32 + frac * 28), 'Sculpture du timbre & rythme…');
      }
    );
    if (Math.abs(effectivePitch) >= 0.08) {
      applyFormantCompensation(
        work,
        safeRate,
        effectivePitch,
        dsp.formantRealism ?? 0.6
      );
    }
  }

  // 5b. Independent Vocal Tract Formant Shift (unique head/throat resonance!)
  const effFormant = (dsp.formantShiftSemitones || 0) * intensity;
  if (Math.abs(effFormant) >= 0.2) {
    applyFormantShiftBank(work, safeRate, effFormant);
  }

  // 6. Signature Multi-Band EQ (Poitrine · Bouche · Mid-Scoop · Présence · High-Shelf · Air)
  onProgress?.(64, 'Égalisation Poitrine · Bouche · Présence…');
  await yieldToBrowser();
  const chestDb = dsp.chestGainDb * intensity + params.chestDbOffset;
  const mouthDb = dsp.mouthGainDb * intensity + params.mouthDbOffset;
  const midScoopDb = (dsp.midScoopDb || 0) * intensity;
  const presenceDb = dsp.presenceGainDb * intensity + params.presenceDbOffset;
  const highShelfDb = dsp.highShelfGainDb * intensity;
  const airDb = (dsp.airGainDb || 0) * intensity;

  for (const ch of work) {
    if (dsp.lowCutHz > 18) {
      applyBiquadInPlace(ch, makeHighPass(safeRate, dsp.lowCutHz));
      if (dsp.lowCutHz >= 180) {
        // Tighter slope for telephone / radio / megaphone character
        applyBiquadInPlace(ch, makeHighPass(safeRate, dsp.lowCutHz * 0.92, 0.85));
      }
    }
    if (Math.abs(chestDb) > 0.08) {
      applyBiquadInPlace(ch, makeLowShelf(safeRate, dsp.chestHz || 140, chestDb));
    }
    if (Math.abs(mouthDb) > 0.08) {
      applyBiquadInPlace(ch, makePeaking(safeRate, dsp.mouthHz || 360, mouthDb, 1.05));
    }
    if (Math.abs(midScoopDb) > 0.12) {
      applyBiquadInPlace(ch, makePeaking(safeRate, dsp.midScoopHz || 760, midScoopDb, 1.25));
    }
    if (Math.abs(presenceDb) > 0.08) {
      applyBiquadInPlace(ch, makePeaking(safeRate, dsp.presenceHz || 2700, presenceDb, 1.1));
    }
    if (Math.abs(highShelfDb) > 0.08) {
      applyBiquadInPlace(ch, makeHighShelf(safeRate, dsp.highShelfHz || 7200, highShelfDb));
    }
    if (Math.abs(airDb) > 0.15 && safeRate > 20000) {
      applyBiquadInPlace(ch, makeHighShelf(safeRate, Math.min(10500, safeRate * 0.4), airDb));
    }
    if (dsp.highCutHz && dsp.highCutHz < safeRate * 0.44) {
      applyBiquadInPlace(ch, makeLowPass(safeRate, dsp.highCutHz, 0.85));
      if (dsp.highCutHz <= 5000) {
        applyBiquadInPlace(ch, makeLowPass(safeRate, dsp.highCutHz * 1.06, 0.78));
      }
    }
  }

  // 7. Sub-harmonic bass body, analog warmth, saturation grit, whisper air & de-esser
  if (dsp.subOctaveMix > 0.01 && intensity > 0.15) {
    onProgress?.(70, 'Enrichissement des graves thoraciques…');
    await yieldToBrowser();
    await applySubHarmonicBassAsync(
      work,
      safeRate,
      dsp.subOctaveMix * intensity,
      (frac) => {
        onProgress?.(Math.round(70 + frac * 6), 'Enrichissement des graves thoraciques…');
      }
    );
  }

  onProgress?.(76, 'Texture vocale & caractère harmonique…');
  await yieldToBrowser();
  await applyAnalogWarmthAsync(work, (dsp.warmth || 0) * intensity);

  if ((dsp.saturationDrive || 0) > 0.02) {
    await applySaturationGritAsync(work, (dsp.saturationDrive || 0) * intensity);
  }

  if ((dsp.whisperMix || 0) > 0.02) {
    await applyWhisperAirLayerAsync(work, safeRate, (dsp.whisperMix || 0) * intensity);
  }

  if ((dsp.metallicHz || 0) > 10 && (dsp.metallicMix || 0) > 0.02) {
    applyRingModulator(work, safeRate, dsp.metallicHz || 60, (dsp.metallicMix || 0) * intensity);
  }

  if ((dsp.tremoloHz || 0) > 0.5 && (dsp.tremoloDepth || 0) > 0.02) {
    applyTremolo(work, safeRate, dsp.tremoloHz || 4.8, (dsp.tremoloDepth || 0) * intensity);
  }

  // Apply de-esser gently except on bright whisper/ASMR or lo-fi telephone characters
  if ((dsp.whisperMix || 0) < 0.18 && (!dsp.highCutHz || dsp.highCutHz > 5200)) {
    await applyDeEsserAsync(work, safeRate);
  }

  // Real Chorus / Doubler & Stereo Width (previously completely ignored!)
  if ((dsp.chorusMix || 0) > 0.02 && intensity > 0.12) {
    work = await applyVoiceChorusDoublerAsync(work, safeRate, (dsp.chorusMix || 0) * intensity);
  }
  if ((dsp.stereoWidth || 0) > 0.06 && intensity > 0.12) {
    work = applyStereoWidthHaas(work, safeRate, (dsp.stereoWidth || 0) * intensity);
  }

  // Expand mono voice to clean stereo only if spatial reverb/echo is enabled
  const echoMix = (params.echoPct / 100) * 0.42;
  const reverbMix = (params.reverbPct / 100) * 0.44;
  if (work.length === 1 && (echoMix > 0.008 || reverbMix > 0.008)) {
    work = [work[0], new Float32Array(work[0])];
  }

  // 8. Echo & Native Hardware-Accelerated Acoustic Reverb
  onProgress?.(82, 'Espace acoustique & finition studio…');
  await yieldToBrowser();
  if (echoMix > 0.008) {
    applyEcho(
      work,
      safeRate,
      echoMix,
      dsp.echoDelayMs || 240,
      dsp.echoFeedback || 0.28
    );
  }
  if (reverbMix > 0.008) {
    work = await applyStudioReverbAsync(
      work,
      safeRate,
      reverbMix,
      Math.max(0.35, dsp.reverbDecaySec || 0.65),
      (frac) => {
        onProgress?.(Math.round(82 + frac * 10), 'Espace acoustique & finition studio…');
      }
    );
  }

  // 9. Transparent compression, optional loudness normalization & soft peak limiter
  onProgress?.(93, 'Mastering homogène -16 LUFS…');
  await yieldToBrowser();
  const { peakDb, rmsDb } = await applyTransparentCompressorAndLimiterAsync(
    work,
    safeRate,
    (dsp.compDrive || 0.32) * Math.max(0.45, intensity),
    params.normalizeLoudness
  );

  // Apply final voice volume gain gently
  const volGain = Math.max(0, Math.min(1.6, params.voiceVolumePct / 100));
  if (Math.abs(volGain - 1.0) > 0.01) {
    for (const ch of work) {
      for (let i = 0; i < ch.length; i++) {
        const s = ch[i] * volGain;
        ch[i] = s > 0.96 ? 0.96 : s < -0.96 ? -0.96 : s;
      }
    }
  }

  // Ensure stereo output array (reuses buffer when dry mono -> zero extra RAM on mono!)
  if (work.length === 1) {
    work = [work[0], work[0]];
  }

  onProgress?.(100, 'Voix transformée prête !');
  return {
    channels: work,
    sampleRate: safeRate,
    durationSec: (work[0]?.length || 0) / safeRate,
    pauseReport,
    peakDb,
    rmsDb,
  };
}

// =============================================================================
// BACKGROUND AUDIO LOADER & MIXER (NEVER AFFECTS VOICE FX!)
// =============================================================================

export async function loadQuranBackgroundChannels(
  surahNum: number,
  startAyah: number,
  reciterId: string,
  targetDurationSec: number,
  sampleRate: number,
  onProgress?: (label: string) => void
): Promise<Float32Array[]> {
  let currentSurah = Math.max(1, Math.min(114, Math.floor(surahNum)));
  let surahInfo = ALL_114_SURAHS.find((s) => s.number === currentSurah) || ALL_114_SURAHS[0];
  let maxAyahs = surahInfo?.numberOfAyahs || 7;
  let ayah = Math.max(1, Math.min(maxAyahs, Math.floor(startAyah)));

  const voiceSamples = Math.max(sampleRate, Math.round(targetDurationSec * sampleRate));
  const gapSamples = Math.round(sampleRate * 0.35);
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new AudioCtx();

  const segments: Array<{ startSample: number; srcL: Float32Array; srcR: Float32Array }> = [];
  let writeIdx = 0;
  let lastVerseEnd = 0;
  let fetches = 0;
  const maxFetches = 240; // covers long podcasts sequentially

  try {
    while (writeIdx < voiceSamples && fetches < maxFetches) {
      onProgress?.(`Chargement Coran · ${surahInfo.name} (${ayah}/${maxAyahs})…`);
      const url = `/api/quran-audio?surah=${currentSurah}&ayah=${ayah}&reciter=${encodeURIComponent(reciterId)}`;
      const resp = await fetch(url);
      if (!resp.ok) break;
      const arr = await resp.arrayBuffer();
      const decoded = await ctx.decodeAudioData(arr.slice(0));
      fetches++;

      const verseSamples = Math.max(1, Math.round(decoded.duration * sampleRate));
      const srcL = resampleLinear(decoded.getChannelData(0), verseSamples);
      const srcR =
        decoded.numberOfChannels > 1
          ? resampleLinear(decoded.getChannelData(1), verseSamples)
          : new Float32Array(srcL);

      const fade = Math.min(Math.round(sampleRate * 0.04), Math.floor(verseSamples / 4));
      for (let i = 0; i < fade; i++) {
        const g = i / fade;
        srcL[i] *= g;
        srcR[i] *= g;
        const endIdx = verseSamples - 1 - i;
        srcL[endIdx] *= g;
        srcR[endIdx] *= g;
      }

      segments.push({ startSample: writeIdx, srcL, srcR });
      lastVerseEnd = writeIdx + verseSamples;

      // If this verse already reaches or passes the end of the main audio,
      // let this verse finish completely and stop (do not truncate mid-verse, do not start another).
      if (lastVerseEnd >= voiceSamples) {
        break;
      }

      // Small serene breath before the next verse
      writeIdx = lastVerseEnd + gapSamples;
      ayah++;
      if (ayah > maxAyahs) {
        currentSurah = currentSurah >= 114 ? 1 : currentSurah + 1;
        surahInfo = ALL_114_SURAHS.find((s) => s.number === currentSurah) || ALL_114_SURAHS[0];
        maxAyahs = surahInfo?.numberOfAyahs || 7;
        ayah = 1;
      }
    }
  } finally {
    try {
      await ctx.close();
    } catch {
      // ignore
    }
  }

  const totalSamples = Math.max(1, lastVerseEnd);
  const outL = new Float32Array(totalSamples);
  const outR = new Float32Array(totalSamples);
  for (const seg of segments) {
    outL.set(seg.srcL, seg.startSample);
    outR.set(seg.srcR, seg.startSample);
  }

  return [outL, outR];
}

export function mixVoiceWithBackground(
  voiceChannels: Float32Array[],
  sampleRate: number,
  bgChannels: Float32Array[] | null,
  bgSettings: PodcastBgMixSettings
): Float32Array[] {
  const voiceLen = voiceChannels[0]?.length || 0;
  const voiceCh0 = voiceChannels[0] || new Float32Array(0);
  const voiceCh1 = voiceChannels[1] || voiceCh0;

  if (!bgChannels || bgChannels.length === 0 || (bgChannels[0]?.length || 0) === 0 || bgSettings.volumePct <= 0) {
    return [new Float32Array(voiceCh0), new Float32Array(voiceCh1)];
  }

  const bgL = bgChannels[0];
  const bgR = bgChannels[1] || bgChannels[0];
  const bgLen = bgL.length;
  const isQuranBg = bgSettings.sourceType === 'quran';

  // Quran background: finish the last started verse completely even if it extends past main audio.
  // Custom / Ambient background: always stop automatically when the main audio finishes.
  const n = isQuranBg ? Math.max(voiceLen, bgLen) : voiceLen;
  const outL = new Float32Array(n);
  const outR = new Float32Array(n);
  outL.set(voiceCh0);
  outR.set(voiceCh1);

  const baseBgGain = Math.max(0, Math.min(1.0, bgSettings.volumePct / 100));
  const fadeInSamples = Math.round(Math.max(0, bgSettings.fadeInSec) * sampleRate);
  const rawFadeOutSamples = Math.round(Math.max(0, bgSettings.fadeOutSec) * sampleRate);
  // When Quran extends past the main voice, keep the final words clearly audible with a gentle tail fade
  const fadeOutSamples =
    isQuranBg && n > voiceLen
      ? Math.min(rawFadeOutSamples, Math.round(sampleRate * 0.35))
      : rawFadeOutSamples;

  // Smooth auto-ducking envelope driven by the voice track
  const duckRatio = Math.pow(10, -Math.max(0, Math.min(20, bgSettings.duckingDepthDb)) / 20);
  const att = Math.exp(-1 / (sampleRate * 0.04));
  const rel = Math.exp(-1 / (sampleRate * 0.42));
  let vEnv = 0;
  let duckGain = 1;

  for (let i = 0; i < n; i++) {
    let bgSampleL = 0;
    let bgSampleR = 0;
    if (isQuranBg) {
      if (i < bgLen) {
        bgSampleL = bgL[i];
        bgSampleR = bgR[i];
      }
    } else if (bgSettings.loopBg || i < bgLen) {
      const idx = i % bgLen;
      bgSampleL = bgL[idx];
      bgSampleR = bgR[idx];
    }

    let envGain = baseBgGain;
    if (fadeInSamples > 0 && i < fadeInSamples) {
      envGain *= i / fadeInSamples;
    }
    if (fadeOutSamples > 0 && i > n - fadeOutSamples) {
      envGain *= Math.max(0, (n - i) / fadeOutSamples);
    }

    if (bgSettings.autoDuckingEnabled) {
      const vAbs = i < voiceLen ? Math.max(Math.abs(voiceCh0[i]), Math.abs(voiceCh1[i])) : 0;
      const coef = vAbs > vEnv ? att : rel;
      vEnv = vEnv * coef + vAbs * (1 - coef);
      const targetDuck = vEnv > 0.032 ? duckRatio : 1;
      duckGain = duckGain * 0.996 + targetDuck * 0.004;
      envGain *= duckGain;
    }

    let l = outL[i] + bgSampleL * envGain;
    let r = outR[i] + bgSampleR * envGain;

    // Final safety soft limiter so master NEVER clips
    if (Math.abs(l) > 0.92) l = Math.sign(l) * (0.92 + Math.tanh((Math.abs(l) - 0.92) * 3) * 0.06);
    if (Math.abs(r) > 0.92) r = Math.sign(r) * (0.92 + Math.tanh((Math.abs(r) - 0.92) * 3) * 0.06);
    outL[i] = Math.max(-0.98, Math.min(0.98, l));
    outR[i] = Math.max(-0.98, Math.min(0.98, r));
  }

  return [outL, outR];
}

export function buildAmbientBackgroundChannels(
  presetId: AmbientSoundPresetId,
  sampleRate: number
): Float32Array[] {
  const { ch0, ch1 } = generateAmbientLoopSamples(presetId, sampleRate, 8);
  return [ch0, ch1];
}

/**
 * Mixes multiple simultaneous atmospheric texture / environment layers
 * under the vocal bed with gentle auto-ducking and smooth fade-in/out.
 */
export function mixStackedAmbientLayers(
  baseChannels: Float32Array[],
  voiceRefChannels: Float32Array[],
  sampleRate: number,
  layers: PodcastStackedLayer[],
  autoDuckingEnabled = true,
  duckingDepthDb = 7
): Float32Array[] {
  const active = layers.filter((l) => l.enabled && l.volumePct > 0);
  if (active.length === 0) return baseChannels;

  const numFrames = baseChannels[0]?.length || 0;
  if (numFrames === 0) return baseChannels;

  const outL = new Float32Array(baseChannels[0]);
  const outR = new Float32Array(baseChannels[1] || baseChannels[0]);

  // Compute simple voice envelope for ducking extra layers
  const voiceMono = voiceRefChannels[0];
  const envStep = Math.max(64, Math.round(sampleRate * 0.025));
  const duckLin = autoDuckingEnabled ? Math.pow(10, -duckingDepthDb / 20) : 1;
  const fadeSamples = Math.min(Math.round(sampleRate * 1.2), Math.floor(numFrames * 0.25));

  for (const layer of active) {
    const loop = generateAmbientLoopSamples(layer.ambientId, sampleRate, 8);
    const loopLen = loop.ch0.length;
    if (loopLen === 0) continue;
    const gain = Math.max(0, Math.min(1, layer.volumePct / 100)) * 0.65;
    let duckCur = 1;

    for (let i = 0; i < numFrames; i++) {
      if (autoDuckingEnabled && i % envStep === 0 && voiceMono) {
        const idx = Math.min(voiceMono.length - 1, i);
        let peak = 0;
        const end = Math.min(voiceMono.length, idx + envStep);
        for (let k = idx; k < end; k += 8) {
          const a = Math.abs(voiceMono[k]);
          if (a > peak) peak = a;
        }
        const target = peak > 0.055 ? duckLin : 1;
        duckCur += (target - duckCur) * 0.35;
      }

      let fade = 1;
      if (fadeSamples > 0) {
        if (i < fadeSamples) fade = i / fadeSamples;
        else if (numFrames - 1 - i < fadeSamples) fade = (numFrames - 1 - i) / fadeSamples;
      }

      const li = i % loopLen;
      const g = gain * duckCur * fade;
      outL[i] += loop.ch0[li] * g;
      outR[i] += loop.ch1[li] * g;
    }
  }

  for (let i = 0; i < numFrames; i++) {
    let l = outL[i];
    let r = outR[i];
    if (Math.abs(l) > 0.92) l = Math.sign(l) * (0.92 + Math.tanh((Math.abs(l) - 0.92) * 3) * 0.06);
    if (Math.abs(r) > 0.92) r = Math.sign(r) * (0.92 + Math.tanh((Math.abs(r) - 0.92) * 3) * 0.06);
    outL[i] = Math.max(-0.98, Math.min(0.98, l));
    outR[i] = Math.max(-0.98, Math.min(0.98, r));
  }

  return [outL, outR];
}

/**
 * Places triggered SFX cues onto the final stereo mix timeline using the
 * existing 180 synthesized SFX generator (`studioSoundEffects.ts`).
 */
export function mixSfxCuesIntoChannels(
  channels: Float32Array[],
  sampleRate: number,
  cues: PodcastSfxCue[]
): Float32Array[] {
  if (!cues || cues.length === 0) return channels;
  const numFrames = channels[0]?.length || 0;
  if (numFrames === 0) return channels;

  const outL = new Float32Array(channels[0]);
  const outR = new Float32Array(channels[1] || channels[0]);
  const cache = new Map<string, { ch0: Float32Array; ch1: Float32Array }>();

  for (const cue of cues) {
    if (cue.volumePct <= 0) continue;
    let sfx = cache.get(cue.sfxId);
    if (!sfx) {
      const gen = generateSfxSamples(cue.sfxId, sampleRate);
      sfx = { ch0: gen.ch0, ch1: gen.ch1 };
      cache.set(cue.sfxId, sfx);
    }

    const startIdx = Math.max(0, Math.round(cue.atSec * sampleRate));
    if (startIdx >= numFrames) continue;

    const vol = Math.max(0, Math.min(1.5, cue.volumePct / 100)) * 0.85;
    const pan = Math.max(-1, Math.min(1, cue.pan ?? 0));
    const gainL = vol * Math.cos(((pan + 1) * Math.PI) / 4);
    const gainR = vol * Math.sin(((pan + 1) * Math.PI) / 4);

    const endIdx = Math.min(numFrames, startIdx + sfx.ch0.length);
    for (let i = startIdx; i < endIdx; i++) {
      const si = i - startIdx;
      outL[i] += sfx.ch0[si] * gainL;
      outR[i] += sfx.ch1[si] * gainR;
    }
  }

  for (let i = 0; i < numFrames; i++) {
    let l = outL[i];
    let r = outR[i];
    if (Math.abs(l) > 0.94) l = Math.sign(l) * (0.94 + Math.tanh((Math.abs(l) - 0.94) * 3) * 0.045);
    if (Math.abs(r) > 0.94) r = Math.sign(r) * (0.94 + Math.tanh((Math.abs(r) - 0.94) * 3) * 0.045);
    outL[i] = Math.max(-0.985, Math.min(0.985, l));
    outR[i] = Math.max(-0.985, Math.min(0.985, r));
  }

  return [outL, outR];
}

// =============================================================================
// WAVEFORM PEAKS, AUDIO DECODING & HIGH-QUALITY ENCODERS
// (WAV 32-bit float, WAV 24-bit, WAV 16-bit, FLAC lossless, Audio HD 320 kbps)
// =============================================================================

export function computeWaveformPeaks(channel: Float32Array, barCount = 96): number[] {
  if (!channel || channel.length === 0) return Array(barCount).fill(0.08);
  const blockSize = Math.max(1, Math.floor(channel.length / barCount));
  const peaks: number[] = [];
  let maxVal = 0.001;
  for (let i = 0; i < barCount; i++) {
    const start = i * blockSize;
    let p = 0;
    const end = Math.min(channel.length, start + blockSize);
    for (let j = start; j < end; j += Math.max(1, Math.floor(blockSize / 24))) {
      const a = Math.abs(channel[j]);
      if (a > p) p = a;
    }
    peaks.push(p);
    if (p > maxVal) maxVal = p;
  }
  return peaks.map((v) => Math.max(0.06, Math.min(1, v / maxVal)));
}

export async function decodeAudioFileToChannels(
  file: File
): Promise<{ channels: Float32Array[]; sampleRate: number; durationSec: number }> {
  const arr = await file.arrayBuffer();
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new AudioCtx();
  try {
    const decoded = await ctx.decodeAudioData(arr.slice(0));
    const chCount = Math.min(2, Math.max(1, decoded.numberOfChannels));
    const channels: Float32Array[] = [];
    for (let c = 0; c < chCount; c++) {
      channels.push(new Float32Array(decoded.getChannelData(c)));
    }
    return {
      channels,
      sampleRate: decoded.sampleRate,
      durationSec: decoded.duration,
    };
  } finally {
    try {
      await ctx.close();
    } catch {
      // ignore
    }
  }
}

export function encodeChannelsToWavBlob(
  channels: Float32Array[],
  sourceSampleRate: number,
  targetSampleRate: number,
  bitDepth: 16 | 24
): Blob {
  const chCount = Math.min(2, Math.max(1, channels.length));
  const resampled =
    Math.abs(sourceSampleRate - targetSampleRate) > 100
      ? channels.slice(0, chCount).map((ch) =>
          resampleLinear(ch, Math.max(1, Math.round((ch.length / sourceSampleRate) * targetSampleRate)))
        )
      : channels.slice(0, chCount);

  const numFrames = resampled[0]?.length || 0;
  const bytesPerSample = bitDepth / 8;
  const blockAlign = chCount * bytesPerSample;
  const dataSize = numFrames * blockAlign;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeStr = (offset: number, s: string) => {
    for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i));
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, chCount, true);
  view.setUint32(24, targetSampleRate, true);
  view.setUint32(28, targetSampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, bitDepth, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  if (bitDepth === 16) {
    for (let i = 0; i < numFrames; i++) {
      for (let c = 0; c < chCount; c++) {
        const s = Math.max(-1, Math.min(1, resampled[c][i]));
        view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
        offset += 2;
      }
    }
  } else {
    for (let i = 0; i < numFrames; i++) {
      for (let c = 0; c < chCount; c++) {
        const s = Math.max(-1, Math.min(1, resampled[c][i]));
        const intVal = Math.round(s < 0 ? s * 0x800000 : s * 0x7fffff);
        view.setUint8(offset, intVal & 0xff);
        view.setUint8(offset + 1, (intVal >> 8) & 0xff);
        view.setUint8(offset + 2, (intVal >> 16) & 0xff);
        offset += 3;
      }
    }
  }

  return new Blob([buffer], { type: 'audio/wav' });
}

export function encodeChannelsToWav32FloatBlob(
  channels: Float32Array[],
  sourceSampleRate: number,
  targetSampleRate = 48000
): Blob {
  const chCount = Math.min(2, Math.max(1, channels.length));
  const resampled =
    Math.abs(sourceSampleRate - targetSampleRate) > 100
      ? channels.slice(0, chCount).map((ch) =>
          resampleLinear(ch, Math.max(1, Math.round((ch.length / sourceSampleRate) * targetSampleRate)))
        )
      : channels.slice(0, chCount);

  const numFrames = resampled[0]?.length || 0;
  const bytesPerSample = 4;
  const blockAlign = chCount * bytesPerSample;
  const dataSize = numFrames * blockAlign;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeStr = (offset: number, s: string) => {
    for (let i = 0; i < s.length; i++) view.setUint8(offset + i, s.charCodeAt(i));
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 3, true); // IEEE float
  view.setUint16(22, chCount, true);
  view.setUint32(24, targetSampleRate, true);
  view.setUint32(28, targetSampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 32, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  let offset = 44;
  for (let i = 0; i < numFrames; i++) {
    for (let c = 0; c < chCount; c++) {
      const s = Math.max(-1, Math.min(1, resampled[c][i]));
      view.setFloat32(offset, s, true);
      offset += 4;
    }
  }

  return new Blob([buffer], { type: 'audio/wav' });
}

// =============================================================================
// PURE-TYPESCRIPT RFC 9639 LOSSLESS FLAC ENCODER (VERBATIM 16-BIT PCM)
// Zero external dependencies; bit-accurate CRC-8 and CRC-16 frame integrity.
// =============================================================================

function flacCrc8(data: Uint8Array, start: number, end: number): number {
  let crc = 0;
  for (let i = start; i < end; i++) {
    crc ^= data[i];
    for (let b = 0; b < 8; b++) {
      crc = (crc & 0x80) !== 0 ? ((crc << 1) ^ 0x07) & 0xff : (crc << 1) & 0xff;
    }
  }
  return crc;
}

function flacCrc16(data: Uint8Array, start: number, end: number): number {
  let crc = 0;
  for (let i = start; i < end; i++) {
    crc ^= data[i] << 8;
    for (let b = 0; b < 8; b++) {
      crc = (crc & 0x8000) !== 0 ? ((crc << 1) ^ 0x8005) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc;
}

function encodeFlacUtf8Number(value: number): number[] {
  if (value <= 0x7f) return [value];
  if (value <= 0x7ff) return [0xc0 | (value >> 6), 0x80 | (value & 0x3f)];
  if (value <= 0xffff) {
    return [0xe0 | (value >> 12), 0x80 | ((value >> 6) & 0x3f), 0x80 | (value & 0x3f)];
  }
  if (value <= 0x1fffff) {
    return [
      0xf0 | (value >> 18),
      0x80 | ((value >> 12) & 0x3f),
      0x80 | ((value >> 6) & 0x3f),
      0x80 | (value & 0x3f),
    ];
  }
  return [
    0xf8 | Math.floor(value / 0x1000000),
    0x80 | ((value >> 18) & 0x3f),
    0x80 | ((value >> 12) & 0x3f),
    0x80 | ((value >> 6) & 0x3f),
    0x80 | (value & 0x3f),
  ];
}

function getFlacSampleRateCode(sampleRate: number): { code: number; extraBytes: number[] } {
  switch (sampleRate) {
    case 88200: return { code: 1, extraBytes: [] };
    case 176400: return { code: 2, extraBytes: [] };
    case 192000: return { code: 3, extraBytes: [] };
    case 8000: return { code: 4, extraBytes: [] };
    case 16000: return { code: 5, extraBytes: [] };
    case 22050: return { code: 6, extraBytes: [] };
    case 24000: return { code: 7, extraBytes: [] };
    case 32000: return { code: 8, extraBytes: [] };
    case 44100: return { code: 9, extraBytes: [] };
    case 48000: return { code: 10, extraBytes: [] };
    case 96000: return { code: 11, extraBytes: [] };
    default: return { code: 13, extraBytes: [(sampleRate >> 8) & 0xff, sampleRate & 0xff] };
  }
}

export function encodeChannelsToFlacBlob(
  channels: Float32Array[],
  sourceSampleRate: number,
  targetSampleRate = 48000
): Blob {
  const chCount = Math.min(2, Math.max(1, channels.length));
  const safeRate = Math.max(8000, Math.min(96000, Math.round(targetSampleRate)));
  const resampled =
    Math.abs(sourceSampleRate - safeRate) > 100
      ? channels.slice(0, chCount).map((ch) =>
          resampleLinear(ch, Math.max(1, Math.round((ch.length / sourceSampleRate) * safeRate)))
        )
      : channels.slice(0, chCount);

  const totalSamples = resampled[0]?.length || 0;
  const blockSize = 4096;
  const minBlockSize = Math.min(blockSize, Math.max(16, totalSamples));

  const chunks: Uint8Array[] = [];

  // fLaC magic (4) + STREAMINFO header (4) + STREAMINFO payload (34)
  const header = new Uint8Array(42);
  header[0] = 0x66; // 'f'
  header[1] = 0x4c; // 'L'
  header[2] = 0x61; // 'a'
  header[3] = 0x43; // 'C'
  header[4] = 0x80; // is-last=1, block-type=0 (STREAMINFO)
  header[5] = 0x00;
  header[6] = 0x00;
  header[7] = 34;

  // minBlockSize, maxBlockSize
  header[8] = (minBlockSize >> 8) & 0xff;
  header[9] = minBlockSize & 0xff;
  header[10] = (blockSize >> 8) & 0xff;
  header[11] = blockSize & 0xff;
  // minFrameSize (0) & maxFrameSize (0) left zero

  // sampleRate (20 bits) | (channels-1) (3 bits) | (bps-1) (5 bits) | totalSamples (36 bits)
  const sr = safeRate;
  const chMinus1 = chCount - 1;
  const bpsMinus1 = 15; // 16-bit lossless
  header[18] = (sr >> 12) & 0xff;
  header[19] = (sr >> 4) & 0xff;
  header[20] = ((sr & 0x0f) << 4) | ((chMinus1 & 0x07) << 1) | ((bpsMinus1 >> 4) & 0x01);
  header[21] = ((bpsMinus1 & 0x0f) << 4) | ((Math.floor(totalSamples / 0x100000000)) & 0x0f);
  header[22] = (totalSamples >>> 24) & 0xff;
  header[23] = (totalSamples >>> 16) & 0xff;
  header[24] = (totalSamples >>> 8) & 0xff;
  header[25] = totalSamples & 0xff;
  // MD5 signature bytes 26..41 stay 0 (valid per RFC 9639)
  chunks.push(header);

  const srInfo = getFlacSampleRateCode(safeRate);
  const chanAssign = chCount === 1 ? 0 : 1; // 0 = mono, 1 = L/R independent
  const sampleSizeCode = 4; // 16-bit

  for (let sampleOffset = 0; sampleOffset < totalSamples; sampleOffset += blockSize) {
    const n = Math.min(blockSize, totalSamples - sampleOffset);
    const isFullBlock = n === blockSize;
    const bsCode = isFullBlock ? 12 : 7; // 12 -> 4096, 7 -> 16-bit (n-1)
    const numUtf8 = encodeFlacUtf8Number(sampleOffset);

    const headerBytes: number[] = [
      0xff,
      0xf9, // sync 0x3FFE + reserved 0 + variable blocking strategy 1
      ((bsCode & 0x0f) << 4) | (srInfo.code & 0x0f),
      ((chanAssign & 0x0f) << 4) | ((sampleSizeCode & 0x07) << 1) | 0,
      ...numUtf8,
    ];
    if (!isFullBlock) {
      const nm1 = n - 1;
      headerBytes.push((nm1 >> 8) & 0xff, nm1 & 0xff);
    }
    if (srInfo.extraBytes.length > 0) {
      headerBytes.push(...srInfo.extraBytes);
    }

    const headerLen = headerBytes.length;
    const subframesLen = chCount * (1 + n * 2);
    const frameBuf = new Uint8Array(headerLen + 1 + subframesLen + 2);
    for (let i = 0; i < headerLen; i++) frameBuf[i] = headerBytes[i];
    frameBuf[headerLen] = flacCrc8(frameBuf, 0, headerLen);

    let pos = headerLen + 1;
    for (let c = 0; c < chCount; c++) {
      frameBuf[pos++] = 0x02; // VERBATIM subframe (type 1 << 1), no wasted bits
      const srcCh = resampled[c];
      for (let i = 0; i < n; i++) {
        const s = Math.max(-1, Math.min(1, srcCh[sampleOffset + i]));
        const int16 = Math.round(s < 0 ? s * 0x8000 : s * 0x7fff);
        frameBuf[pos++] = (int16 >> 8) & 0xff;
        frameBuf[pos++] = int16 & 0xff;
      }
    }

    const crc16 = flacCrc16(frameBuf, 0, pos);
    frameBuf[pos++] = (crc16 >> 8) & 0xff;
    frameBuf[pos++] = crc16 & 0xff;
    chunks.push(frameBuf);
  }

  return new Blob(chunks, { type: 'audio/flac' });
}

export async function exportPodcastAudio(
  channels: Float32Array[],
  sampleRate: number,
  format: PodcastExportFormat
): Promise<{ blob: Blob; ext: string; mimeType: string }> {
  if (format === 'wav32f_48k') {
    const blob = encodeChannelsToWav32FloatBlob(channels, sampleRate, 48000);
    return { blob, ext: 'wav', mimeType: 'audio/wav' };
  }
  if (format === 'wav24_48k') {
    const blob = encodeChannelsToWavBlob(channels, sampleRate, 48000, 24);
    return { blob, ext: 'wav', mimeType: 'audio/wav' };
  }
  if (format === 'wav16_44k') {
    const blob = encodeChannelsToWavBlob(channels, sampleRate, 44100, 16);
    return { blob, ext: 'wav', mimeType: 'audio/wav' };
  }
  if (format === 'flac_lossless') {
    const blob = encodeChannelsToFlacBlob(channels, sampleRate, 48000);
    return { blob, ext: 'flac', mimeType: 'audio/flac' };
  }

  // Audio HD 320 kbps (Opus / WebM or M4A via MediaRecorder; clean WAV fallback if unsupported)
  if (typeof MediaRecorder === 'undefined') {
    const blob = encodeChannelsToWavBlob(channels, sampleRate, 44100, 16);
    return { blob, ext: 'wav', mimeType: 'audio/wav' };
  }

  const mimeCandidates = [
    'audio/webm;codecs=opus',
    'audio/mp4',
    'audio/ogg;codecs=opus',
    'audio/webm',
  ];
  const chosenMime = mimeCandidates.find((m) => MediaRecorder.isTypeSupported(m)) || '';
  if (!chosenMime) {
    const blob = encodeChannelsToWavBlob(channels, sampleRate, 44100, 16);
    return { blob, ext: 'wav', mimeType: 'audio/wav' };
  }

  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  const ctx = new AudioCtx();
  const chCount = Math.min(2, Math.max(1, channels.length));
  const buf = ctx.createBuffer(chCount, channels[0].length, sampleRate);
  for (let c = 0; c < chCount; c++) {
    buf.getChannelData(c).set(channels[c]);
  }
  const dest = ctx.createMediaStreamDestination();
  const src = ctx.createBufferSource();
  src.buffer = buf;
  src.connect(dest);

  const chunks: Blob[] = [];
  const recorder = new MediaRecorder(dest.stream, {
    mimeType: chosenMime,
    audioBitsPerSecond: 320000,
  });

  return new Promise((resolve) => {
    recorder.ondataavailable = (ev) => {
      if (ev.data && ev.data.size > 0) chunks.push(ev.data);
    };
    recorder.onstop = async () => {
      try {
        await ctx.close();
      } catch {
        // ignore
      }
      const ext = chosenMime.includes('mp4')
        ? 'm4a'
        : chosenMime.includes('ogg')
          ? 'ogg'
          : 'webm';
      resolve({
        blob: new Blob(chunks, { type: chosenMime }),
        ext,
        mimeType: chosenMime,
      });
    };
    recorder.start(200);
    src.start();
    src.onended = () => {
      setTimeout(() => {
        if (recorder.state !== 'inactive') recorder.stop();
      }, 150);
    };
  });
}

export function formatAudioTime(sec: number): string {
  if (!Number.isFinite(sec) || sec < 0) return '0:00';
  const total = Math.floor(sec);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export function estimateWavSizeMb(durationSec: number, format: PodcastExportFormat): string {
  if (!Number.isFinite(durationSec) || durationSec <= 0) return '0 Mo';
  let bytes = 0;
  if (format === 'wav32f_48k') bytes = durationSec * 48000 * 2 * 4;
  else if (format === 'wav24_48k') bytes = durationSec * 48000 * 2 * 3;
  else if (format === 'wav16_44k') bytes = durationSec * 44100 * 2 * 2;
  else if (format === 'flac_lossless') bytes = durationSec * 48000 * 2 * 2;
  else bytes = (durationSec * 320000) / 8;
  const mb = bytes / (1024 * 1024);
  return mb < 1 ? `${Math.max(0.1, mb).toFixed(1)} Mo` : `${mb.toFixed(1)} Mo`;
}
