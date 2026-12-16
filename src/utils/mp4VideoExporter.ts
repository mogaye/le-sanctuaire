import { Muxer, ArrayBufferTarget } from 'mp4-muxer';
import {
  ContinuousTimeline,
  StudioAyahItem,
  computeRecordingClockState,
  computeVideoSeekTime,
  getResolutionFallbackTiers,
  resolveAdaptiveExportFps,
  selectPreferredVideoMimeType,
} from './mobileVideoStudioUtils';
import {
  DecodedVerseBuffer,
  attachAudioStreamKeepalive,
  scheduleContinuousAudioSequence,
} from './continuousAudioEngine';
import {
  PrecomputedCanvasLayout,
  VideoCanvasRenderOptions,
  precomputeVideoCanvasLayout,
  renderVideoCanvasFrame,
} from './canvasVideoRenderer';
import {
  SerializedExtraAudioTrack,
  scheduleExtraAudioTracks,
} from './studioAmbientAudio';

export interface Mp4ExportParams {
  canvas: HTMLCanvasElement;
  canvasCtx: CanvasRenderingContext2D;
  layout: PrecomputedCanvasLayout;
  ayahs?: StudioAyahItem[];
  timeline: ContinuousTimeline;
  renderOpts: VideoCanvasRenderOptions;
  audioCtx: AudioContext;
  decodedBuffers: DecodedVerseBuffer[];
  extraAudioTracks?: SerializedExtraAudioTrack[];
  paceMultiplier: number;
  monitorAudioDuringExport: boolean;
  abortSignal: AbortSignal;
  onProgress: (pct: number, elapsedSec: number, statusText: string) => void;
  onKeepaliveReady?: (keepalive: ReturnType<typeof attachAudioStreamKeepalive>) => void;
  onMediaRecorderReady?: (recorder: MediaRecorder) => void;
  onRecordingChunkAvailable?: () => void;
  renderFrameFn?: (
    ctx: CanvasRenderingContext2D,
    tSec: number,
    effectiveRenderOpts: VideoCanvasRenderOptions
  ) => void;
}

export interface Mp4ExportResult {
  blob: Blob;
  extension: 'mp4' | 'webm';
  mimeType: string;
  width: number;
  height: number;
}

function yieldViaMessageChannel(): Promise<void> {
  if (typeof MessageChannel !== 'undefined') {
    return new Promise((resolve) => {
      const ch = new MessageChannel();
      ch.port1.onmessage = () => {
        ch.port1.onmessage = null;
        resolve();
      };
      ch.port2.postMessage(null);
    });
  }
  return new Promise((resolve) => setTimeout(resolve, 0));
}

function createBackgroundHeartbeatWorker(intervalMs: number, onTick: () => void): () => void {
  if (typeof Worker === 'undefined' || typeof Blob === 'undefined') {
    const id = setInterval(onTick, intervalMs);
    return () => clearInterval(id);
  }
  try {
    const code = `const id = setInterval(() => postMessage(1), ${Math.max(16, Math.round(intervalMs))});`;
    const blob = new Blob([code], { type: 'application/javascript' });
    const workerUrl = URL.createObjectURL(blob);
    const worker = new Worker(workerUrl);
    worker.onmessage = () => onTick();
    return () => {
      try {
        worker.terminate();
      } catch {}
      try {
        URL.revokeObjectURL(workerUrl);
      } catch {}
    };
  } catch {
    const id = setInterval(onTick, intervalMs);
    return () => clearInterval(id);
  }
}

interface ResolvedVideoCandidate {
  config: VideoEncoderConfig;
  muxCodec: 'avc' | 'vp9';
  requiresServerH264Transcode: boolean;
  encodeWidth: number;
  encodeHeight: number;
}

async function resolveSupportedVideoCandidates(
  requestedWidth: number,
  requestedHeight: number,
  fps: number,
  targetDurationSec: number,
  includeVp9Fallback: boolean
): Promise<ResolvedVideoCandidate[]> {
  if (typeof VideoEncoder === 'undefined' || typeof VideoFrame === 'undefined') {
    return [];
  }

  const resolutionTiers = getResolutionFallbackTiers(
    requestedWidth,
    requestedHeight,
    targetDurationSec
  );

  const baseAvcCodecs = [
    'avc1.4d402a', // Main Profile L4.2
    'avc1.64002a', // High Profile L4.2
    'avc1.42e02a', // Constrained Baseline L4.2
    'avc1.4d401f', // Main Profile L3.1 (universal mobile hardware)
    'avc1.42e01f', // Constrained Baseline L3.1 (universal Android/iOS)
    'avc1.42001f', // Baseline L3.1
    'avc1.42002a',
  ];

  const uhdAvcCodecs = [
    'avc1.640033', // High Profile L5.1 (4K UHD)
    'avc1.4d4033', // Main Profile L5.1 (4K UHD)
    'avc1.640034', // High Profile L5.2 (4K UHD high frame)
    'avc1.4d4034', // Main Profile L5.2
    'avc1.42e033', // Constrained Baseline L5.1
  ];

  const hwModes: HardwareAcceleration[] = ['prefer-hardware', 'no-preference', 'prefer-software'];
  const candidates: ResolvedVideoCandidate[] = [];
  const seenKeys = new Set<string>();

  for (const tier of resolutionTiers) {
    const isAbove2K = tier.w > 2048 || tier.h > 2048;
    const avcCodecs = isAbove2K ? [...uhdAvcCodecs, ...baseAvcCodecs] : baseAvcCodecs;
    const tierHwModes = isAbove2K
      ? hwModes.filter((mode) => mode !== 'prefer-software')
      : hwModes;
    let foundTierH264 = false;
    for (const hardwareAcceleration of tierHwModes) {
      for (const codec of avcCodecs) {
        const baseCandidate: VideoEncoderConfig = {
          codec,
          width: tier.w,
          height: tier.h,
          bitrate: tier.bitrate,
          framerate: fps,
          hardwareAcceleration,
          avc: { format: 'avc' },
        };
        const variants: VideoEncoderConfig[] = [
          { ...baseCandidate, latencyMode: 'realtime' },
          baseCandidate,
        ];
        let matched = false;
        for (const candidate of variants) {
          try {
            const support = await VideoEncoder.isConfigSupported(candidate);
            if (support.supported) {
              const key = `avc:${tier.w}x${tier.h}:${hardwareAcceleration}:${codec}`;
              if (!seenKeys.has(key)) {
                seenKeys.add(key);
                const resolvedConfig: VideoEncoderConfig = {
                  ...(support.config || candidate),
                  avc: (support.config as VideoEncoderConfig | undefined)?.avc || { format: 'avc' },
                };
                candidates.push({
                  config: resolvedConfig,
                  muxCodec: 'avc',
                  requiresServerH264Transcode: false,
                  encodeWidth: tier.w,
                  encodeHeight: tier.h,
                });
                foundTierH264 = true;
                matched = true;
                break;
              }
            }
          } catch {
            // try next profile/latencyMode
          }
        }
        if (matched) break;
      }
      if (foundTierH264 && hardwareAcceleration !== 'prefer-software') {
        // Keep one fallback mode for the same tier in case GPU driver fails mid-encode
        continue;
      }
    }
  }

  if (includeVp9Fallback) {
    for (const tier of resolutionTiers) {
      const isAbove2K = tier.w > 2048 || tier.h > 2048;
      const vp9Codecs = isAbove2K
        ? ['vp09.00.51.08', 'vp09.00.50.08', 'vp09.00.41.08', 'vp09.00.40.08']
        : ['vp09.00.40.08', 'vp09.00.31.08', 'vp09.00.20.08', 'vp09.00.10.08'];
      for (const codec of vp9Codecs) {
        try {
          const candidate: VideoEncoderConfig = {
            codec,
            width: tier.w,
            height: tier.h,
            bitrate: tier.bitrate,
            framerate: fps,
            hardwareAcceleration: 'no-preference',
            latencyMode: 'realtime',
          };
          let support = await VideoEncoder.isConfigSupported(candidate).catch(() => ({
            supported: false,
            config: undefined,
          }));
          if (!support.supported) {
            const fallbackCandidate: VideoEncoderConfig = {
              codec,
              width: tier.w,
              height: tier.h,
              bitrate: tier.bitrate,
              framerate: fps,
              hardwareAcceleration: 'no-preference',
            };
            support = await VideoEncoder.isConfigSupported(fallbackCandidate);
          }
          if (support.supported) {
            candidates.push({
              config: support.config || candidate,
              muxCodec: 'vp9',
              requiresServerH264Transcode: true,
              encodeWidth: tier.w,
              encodeHeight: tier.h,
            });
            break;
          }
        } catch {
          // try next profile
        }
      }
    }
  }

  return candidates;
}

function encodeAudioBufferToWavBytes(audioBuffer: AudioBuffer): Uint8Array {
  const numChannels = Math.min(2, audioBuffer.numberOfChannels || 1);
  const sampleRate = audioBuffer.sampleRate || 48000;
  const numFrames = audioBuffer.length;
  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const dataSize = numFrames * blockAlign;
  const buffer = new ArrayBuffer(44 + dataSize);
  const view = new DataView(buffer);

  const writeAscii = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeAscii(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeAscii(8, 'WAVE');
  writeAscii(12, 'fmt ');
  view.setUint32(16, 16, true); // PCM
  view.setUint16(20, 1, true); // Linear PCM
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true);
  writeAscii(36, 'data');
  view.setUint32(40, dataSize, true);

  const ch0 = audioBuffer.getChannelData(0);
  const ch1 = numChannels > 1 ? audioBuffer.getChannelData(1) : ch0;

  let offset = 44;
  for (let i = 0; i < numFrames; i++) {
    const s0 = Math.max(-1, Math.min(1, ch0[i] || 0));
    view.setInt16(offset, s0 < 0 ? s0 * 0x8000 : s0 * 0x7fff, true);
    offset += 2;
    if (numChannels > 1) {
      const s1 = Math.max(-1, Math.min(1, ch1[i] || 0));
      view.setInt16(offset, s1 < 0 ? s1 * 0x8000 : s1 * 0x7fff, true);
      offset += 2;
    }
  }

  return new Uint8Array(buffer);
}

async function renderTimelineOfflineAudio(
  decodedBuffers: DecodedVerseBuffer[],
  timeline: ContinuousTimeline,
  paceMultiplier: number,
  sampleRate = 48000,
  numChannels = 2,
  extraAudioTracks?: SerializedExtraAudioTrack[]
): Promise<AudioBuffer> {
  const totalSec = Math.max(1.5, timeline.totalDurationSec);
  const frameCount = Math.ceil(totalSec * sampleRate);
  const offlineCtx = new OfflineAudioContext(numChannels, frameCount, sampleRate);

  const segStarts = timeline.segments.map((s) => s.startSec);
  const segDurs = timeline.segments.map((s) => s.durationSec);

  scheduleContinuousAudioSequence(
    offlineCtx,
    decodedBuffers,
    segStarts,
    segDurs,
    0,
    [offlineCtx.destination],
    paceMultiplier
  );

  if (extraAudioTracks && extraAudioTracks.length > 0) {
    scheduleExtraAudioTracks(
      offlineCtx,
      extraAudioTracks,
      offlineCtx.destination,
      totalSec,
      0
    );
  }

  const renderTimeoutMs = Math.max(25_000, Math.min(180_000, Math.round(totalSec * 1500)));
  return withTimeout(
    offlineCtx.startRendering(),
    renderTimeoutMs,
    'offlineAudio.startRendering'
  );
}



async function resolveSupportedAacConfig(
  preferredSampleRate: number,
  numberOfChannels: number
): Promise<AudioEncoderConfig | null> {
  if (typeof AudioEncoder === 'undefined' || typeof AudioData === 'undefined') {
    return null;
  }
  const sampleRates =
    preferredSampleRate === 44100 ? [44100, 48000] : [preferredSampleRate, 44100];
  for (const sampleRate of sampleRates) {
    for (const bitrate of [128_000, 192_000]) {
      try {
        const candidate: AudioEncoderConfig = {
          codec: 'mp4a.40.2',
          sampleRate,
          numberOfChannels,
          bitrate,
        };
        const support = await AudioEncoder.isConfigSupported(candidate);
        if (support.supported) {
          return support.config || candidate;
        }
      } catch {
        // unsupported
      }
    }
  }
  return null;
}

async function resolveSupportedOpusConfig(
  numberOfChannels: number
): Promise<AudioEncoderConfig | null> {
  if (typeof AudioEncoder === 'undefined' || typeof AudioData === 'undefined') {
    return null;
  }
  for (const bitrate of [128_000, 96_000]) {
    try {
      const candidate: AudioEncoderConfig = {
        codec: 'opus',
        sampleRate: 48000,
        numberOfChannels,
        bitrate,
      };
      const support = await AudioEncoder.isConfigSupported(candidate);
      if (support.supported) {
        return support.config || candidate;
      }
    } catch {
      // unsupported
    }
  }
  return null;
}

async function canServerMuxMp4(abortSignal: AbortSignal): Promise<boolean> {
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    const onOuterAbort = () => controller.abort();
    abortSignal.addEventListener('abort', onOuterAbort, { once: true });
    try {
      const res = await fetch('/api/video/health', {
        method: 'GET',
        signal: controller.signal,
      });
      if (!res.ok) return false;
      const json = await res.json().catch(() => null);
      return Boolean(json?.ffmpeg);
    } finally {
      clearTimeout(timer);
      abortSignal.removeEventListener('abort', onOuterAbort);
    }
  } catch {
    return false;
  }
}

async function muxVideoBlobWithOfflineAudio(
  videoBytes: Uint8Array,
  decodedBuffers: DecodedVerseBuffer[],
  timeline: ContinuousTimeline,
  paceMultiplier: number,
  abortSignal: AbortSignal,
  extraAudioTracks?: SerializedExtraAudioTrack[]
): Promise<Uint8Array | null> {
  const durSec = timeline.totalDurationSec;
  const offlineRate = durSec >= 300 ? 24000 : durSec > 180 ? 44100 : 48000;
  const offlineChannels = durSec > 180 ? 1 : 2;
  const renderedAudio = await renderTimelineOfflineAudio(
    decodedBuffers,
    timeline,
    paceMultiplier,
    offlineRate,
    offlineChannels,
    extraAudioTracks
  );
  if (abortSignal.aborted) return null;

  const wavBytes = encodeAudioBufferToWavBytes(renderedAudio);
  const headerBuf = new Uint8Array(4);
  new DataView(headerBuf.buffer).setUint32(0, videoBytes.byteLength, false);
  const packetBlob = new Blob(
    [
      headerBuf as unknown as BlobPart,
      videoBytes as unknown as BlobPart,
      wavBytes as unknown as BlobPart,
    ],
    { type: 'application/octet-stream' }
  );

  const fetchTimeoutMs = Math.max(45_000, Math.min(600_000, Math.round(durSec * 3000)));
  const resp = await fetchWithTimeoutAndRetry(
    '/api/video/mux-mp4',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/octet-stream' },
      body: packetBlob,
    },
    abortSignal,
    fetchTimeoutMs
  );

  if (!resp.ok) {
    throw new Error(`Muxage MP4 échoué (${resp.status})`);
  }

  const outBuf = await resp.arrayBuffer();
  if (outBuf.byteLength < 1024) {
    throw new Error('Fichier MP4 généré invalide.');
  }
  return new Uint8Array(outBuf);
}

async function seekVideoToTime(
  videoEl: HTMLVideoElement,
  targetTime: number,
  skipThresholdSec: number = 0.032,
  maxWaitMs: number = 75
): Promise<void> {
  const duration = Number.isFinite(videoEl.duration) && videoEl.duration > 0 ? videoEl.duration : 0;
  if (duration <= 0) return;
  const wrapped = computeVideoSeekTime(targetTime, duration);
  if (
    Math.abs(videoEl.currentTime - wrapped) < skipThresholdSec &&
    videoEl.readyState >= 2 &&
    !videoEl.seeking
  ) {
    return;
  }

  await new Promise<void>((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      videoEl.removeEventListener('seeked', onSeeked);
      resolve();
    };
    const onSeeked = () => {
      finish();
    };
    const timer = setTimeout(finish, maxWaitMs);
    videoEl.addEventListener('seeked', onSeeked, { once: true });
    try {
      videoEl.currentTime = wrapped;
    } catch {
      finish();
    }
  });
}

interface LoopingBgVideoCache {
  durationSec: number;
  frames: Blob[];
}

async function prepareLoopingBgVideoCache(
  videoEl: HTMLVideoElement,
  exportFps: number,
  totalSec: number,
  targetW: number,
  targetH: number,
  abortSignal: AbortSignal,
  onProgress: (pct: number, elapsedSec: number, statusText: string) => void
): Promise<LoopingBgVideoCache | null> {
  if (typeof document === 'undefined' || typeof createImageBitmap !== 'function') {
    return null;
  }
  const dur = Number.isFinite(videoEl.duration) ? videoEl.duration : 0;
  const srcW = videoEl.videoWidth || 0;
  const srcH = videoEl.videoHeight || 0;
  // Pre-capture short looping background videos so a 15-min export never executes 14,000+ seeks
  if (dur <= 0.25 || dur > 22 || totalSec < dur * 1.5 || srcW <= 0 || srcH <= 0) {
    return null;
  }

  const bgSampleFps = Math.min(exportFps, dur <= 8 ? 12 : dur <= 14 ? 10 : 8);
  const frameCount = Math.min(140, Math.max(8, Math.round(dur * bgSampleFps)));
  const maxLongEdge = Math.min(1280, Math.max(targetW, targetH));
  const scale = Math.min(1, maxLongEdge / Math.max(srcW, srcH));
  const capW = Math.max(64, Math.round((srcW * scale) / 2) * 2);
  const capH = Math.max(64, Math.round((srcH * scale) / 2) * 2);

  const capCanvas = document.createElement('canvas');
  capCanvas.width = capW;
  capCanvas.height = capH;
  const capCtx = capCanvas.getContext('2d');
  if (!capCtx) return null;

  try {
    videoEl.pause();
  } catch {}

  const frames: Blob[] = [];
  for (let i = 0; i < frameCount; i++) {
    if (abortSignal.aborted) return null;
    const t = Math.min(dur - 0.04, (i / frameCount) * dur);
    await seekVideoToTime(videoEl, t, 0.015, 160);
    if (abortSignal.aborted) return null;
    try {
      capCtx.drawImage(videoEl, 0, 0, capW, capH);
      const blob = await new Promise<Blob | null>((resolve) => {
        try {
          capCanvas.toBlob((b) => resolve(b), 'image/jpeg', 0.9);
        } catch {
          resolve(null);
        }
      });
      if (!blob || blob.size < 64) {
        return null;
      }
      frames.push(blob);
    } catch {
      // Cross-origin tainted video cannot be read into Blob; fall back to direct seek path
      return null;
    }
    if (i % 12 === 0 || i === frameCount - 1) {
      const prepPct = 21 + Math.round(((i + 1) / frameCount) * 3);
      onProgress(
        Math.min(24, prepPct),
        0,
        `Préparation de l’arrière-plan vidéo (${Math.round(((i + 1) / frameCount) * 100)}%)...`
      );
      await yieldViaMessageChannel();
    }
  }

  return frames.length === frameCount ? { durationSec: dur, frames } : null;
}

async function waitForEncoderSlot(
  encoder: VideoEncoder,
  maxQueueSize: number,
  getLastOutputAt: () => number,
  abortSignal: AbortSignal,
  getEncoderError: () => Error | null
): Promise<void> {
  const waitStartedAt = Date.now();
  while (
    encoder.state !== 'closed' &&
    encoder.encodeQueueSize >= maxQueueSize &&
    !abortSignal.aborted &&
    !getEncoderError()
  ) {
    const idleMs = Date.now() - Math.max(waitStartedAt, getLastOutputAt());
    if (idleMs > 15_000) {
      throw new Error('Encodeur vidéo bloqué sans progression pendant 15s');
    }
    await new Promise<void>((resolve) => {
      let done = false;
      const finish = () => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        if (encoder.ondequeue === onDequeue) {
          encoder.ondequeue = null;
        }
        resolve();
      };
      const onDequeue = () => finish();
      encoder.ondequeue = onDequeue;
      const timer = setTimeout(finish, 250);
    });
  }
}

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`Timeout: ${label}`)), ms);
    promise.then(
      (val) => {
        clearTimeout(timer);
        resolve(val);
      },
      (err) => {
        clearTimeout(timer);
        reject(err);
      }
    );
  });
}

async function flushWithIdleWatchdog(
  flushPromise: Promise<void>,
  getLastActivityAt: () => number,
  abortSignal: AbortSignal,
  idleTimeoutMs: number,
  maxTotalMs: number,
  label: string
): Promise<void> {
  const startMs = Date.now();
  await new Promise<void>((resolve, reject) => {
    let settled = false;
    const finishOk = () => {
      if (settled) return;
      settled = true;
      clearInterval(poll);
      abortSignal.removeEventListener('abort', onAbort);
      resolve();
    };
    const finishErr = (err: unknown) => {
      if (settled) return;
      settled = true;
      clearInterval(poll);
      abortSignal.removeEventListener('abort', onAbort);
      reject(err instanceof Error ? err : new Error(String(err)));
    };
    const onAbort = () => finishErr(new Error('Export annulé.'));
    abortSignal.addEventListener('abort', onAbort, { once: true });

    const poll = setInterval(() => {
      if (abortSignal.aborted) {
        finishErr(new Error('Export annulé.'));
        return;
      }
      const now = Date.now();
      const lastAct = Math.max(startMs, getLastActivityAt());
      if (now - lastAct > idleTimeoutMs) {
        finishErr(new Error(`Timeout inactif: ${label}`));
        return;
      }
      if (now - startMs > maxTotalMs) {
        finishErr(new Error(`Timeout total: ${label}`));
      }
    }, 500);

    flushPromise.then(finishOk, finishErr);
  });
}

async function fetchWithTimeoutAndRetry(
  url: string,
  init: RequestInit,
  outerSignal: AbortSignal,
  timeoutMs: number
): Promise<Response> {
  const maxAttempts = 2;
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    if (outerSignal.aborted) {
      throw new Error('Export annulé.');
    }
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), timeoutMs);
    const onOuterAbort = () => ctrl.abort();
    outerSignal.addEventListener('abort', onOuterAbort, { once: true });
    try {
      const resp = await fetch(url, { ...init, signal: ctrl.signal });
      if (resp.status === 503 && attempt === 0 && !outerSignal.aborted) {
        const retryAfterRaw = Number(resp.headers.get('Retry-After'));
        const delayMs =
          Number.isFinite(retryAfterRaw) && retryAfterRaw > 0
            ? Math.min(6000, retryAfterRaw * 1000)
            : 2500;
        await new Promise((r) => setTimeout(r, delayMs));
        continue;
      }
      return resp;
    } catch (err) {
      if (outerSignal.aborted) {
        throw new Error('Export annulé.');
      }
      if (attempt === maxAttempts - 1) {
        throw err instanceof Error && err.name === 'AbortError'
          ? new Error('Délai serveur dépassé lors de la finalisation MP4.')
          : err;
      }
    } finally {
      clearTimeout(timer);
      outerSignal.removeEventListener('abort', onOuterAbort);
    }
  }
  throw new Error('Requête serveur MP4 échouée.');
}

/**
 * Tier 1: Deterministic offline WebCodecs H.264 9:16 MP4 encoding.
 * Supports:
 *   A) Client H.264 + client AAC -> pure client-side .mp4
 *   B) Client H.264 + server FFmpeg WAV->AAC -> universal H.264+AAC .mp4
 *   C) Client H.264 + client Opus (in MP4 via mp4-muxer) -> pure client-side .mp4 (Android Chrome / Vercel)
 */
async function tryWebCodecsMp4Export(params: Mp4ExportParams): Promise<Mp4ExportResult | null> {
  if (typeof VideoEncoder === 'undefined' || typeof VideoFrame === 'undefined') {
    return null;
  }
  const totalSec = Math.max(1.5, params.timeline.totalDurationSec);
  const fps = resolveAdaptiveExportFps({
    totalDurationSec: totalSec,
    width: params.renderOpts.width,
    height: params.renderOpts.height,
    hasBgVideo: Boolean(params.renderOpts.bgVideo),
  });

  const preferMonoAac = totalSec >= 300;
  const aacConfig =
    (preferMonoAac ? await resolveSupportedAacConfig(48000, 1) : null) ||
    (await resolveSupportedAacConfig(48000, 2));

  const serverMuxAvailable = await canServerMuxMp4(params.abortSignal);
  if (params.abortSignal.aborted) return null;

  const opusConfig =
    !aacConfig && !serverMuxAvailable
      ? await resolveSupportedOpusConfig(preferMonoAac ? 1 : 2)
      : null;
  const clientAudioConfig = aacConfig || opusConfig;
  const clientAudioMuxCodec: 'aac' | 'opus' | null = aacConfig
    ? 'aac'
    : opusConfig
    ? 'opus'
    : null;

  const candidates = await resolveSupportedVideoCandidates(
    params.renderOpts.width,
    params.renderOpts.height,
    fps,
    totalSec,
    serverMuxAvailable
  );
  if (candidates.length === 0) return null;

  const usableCandidates = candidates.filter(
    (c) => (!c.requiresServerH264Transcode && Boolean(clientAudioConfig)) || serverMuxAvailable
  );
  if (usableCandidates.length === 0) {
    return null;
  }

  const audioSampleRate =
    clientAudioConfig && !usableCandidates[0].requiresServerH264Transcode
      ? clientAudioConfig.sampleRate || 48000
      : totalSec >= 300
      ? 24000
      : totalSec > 180
      ? 44100
      : 48000;
  const audioChannels =
    clientAudioConfig && !usableCandidates[0].requiresServerH264Transcode
      ? clientAudioConfig.numberOfChannels || 2
      : totalSec > 180
      ? 1
      : 2;

  const renderedAudio = await renderTimelineOfflineAudio(
    params.decodedBuffers,
    params.timeline,
    params.paceMultiplier,
    audioSampleRate,
    audioChannels,
    params.extraAudioTracks
  );
  if (params.abortSignal.aborted) return null;
  params.onProgress(22, 0, 'Encodage des images MP4...');

  const bgVideoCache = params.renderOpts.bgVideo
    ? await prepareLoopingBgVideoCache(
        params.renderOpts.bgVideo,
        fps,
        totalSec,
        usableCandidates[0].encodeWidth,
        usableCandidates[0].encodeHeight,
        params.abortSignal,
        params.onProgress
      )
    : null;
  if (params.abortSignal.aborted) return null;

  const totalFrames = Math.max(1, Math.ceil(totalSec * fps));
  const frameDurationUs = Math.round(1_000_000 / fps);

  const layoutCache = new Map<string, PrecomputedCanvasLayout>();
  const requestedLayoutKey = `${params.renderOpts.width}x${params.renderOpts.height}`;
  layoutCache.set(requestedLayoutKey, params.layout);

  let lastCandidateErr: unknown = null;
  // Cap sequential WebCodecs fallbacks to at most 3 distinct candidates so a buggy GPU/codec driver
  // drops cleanly to Tier 2 MediaRecorder instead of retrying 8+ profiles for minutes.
  const candidatesToTry = usableCandidates.slice(0, 3);

  try {
    for (const candidate of candidatesToTry) {
      if (params.abortSignal.aborted) return null;
      const {
        config: videoConfig,
        muxCodec,
        requiresServerH264Transcode,
        encodeWidth,
        encodeHeight,
      } = candidate;

      // Always keep canvas synced cleanly with the active candidate dimensions
      if (params.canvas.width !== encodeWidth || params.canvas.height !== encodeHeight) {
        params.canvas.width = encodeWidth;
        params.canvas.height = encodeHeight;
      }

      let effectiveRenderOpts = params.renderOpts;
      let effectiveLayout = params.layout;
      if (encodeWidth !== params.renderOpts.width || encodeHeight !== params.renderOpts.height) {
        effectiveRenderOpts = {
          ...params.renderOpts,
          width: encodeWidth,
          height: encodeHeight,
        };
        const tierKey = `${encodeWidth}x${encodeHeight}`;
        const cachedLayout = layoutCache.get(tierKey);
        if (cachedLayout) {
          effectiveLayout = cachedLayout;
        } else if (params.ayahs && params.ayahs.length > 0) {
          effectiveLayout = precomputeVideoCanvasLayout(
            params.canvasCtx,
            params.ayahs,
            effectiveRenderOpts
          );
          layoutCache.set(tierKey, effectiveLayout);
        }
      }

      const useClientAudio =
        Boolean(clientAudioConfig && clientAudioMuxCodec) && !requiresServerH264Transcode;
      const target = new ArrayBufferTarget();
      const muxer = new Muxer({
        target,
        video: {
          codec: muxCodec,
          width: encodeWidth,
          height: encodeHeight,
        },
        audio:
          useClientAudio && clientAudioMuxCodec
            ? {
                codec: clientAudioMuxCodec,
                numberOfChannels: renderedAudio.numberOfChannels,
                sampleRate: renderedAudio.sampleRate,
              }
            : undefined,
        fastStart: 'in-memory',
      });

      let encoderError: Error | null = null;
      let videoChunkCount = 0;
      let lastChunkAdvanceAt = Date.now();
      let lastAudioOutputAt = Date.now();
      const videoEncoder = new VideoEncoder({
        output: (chunk, meta) => {
          videoChunkCount++;
          lastChunkAdvanceAt = Date.now();
          muxer.addVideoChunk(chunk, meta);
        },
        error: (err) => {
          encoderError = err instanceof Error ? err : new Error(String(err));
        },
      });

      let audioEncoder: AudioEncoder | null = null;

      if (effectiveRenderOpts.bgVideo) {
        try {
          effectiveRenderOpts.bgVideo.pause();
        } catch {}
      }

      let activeBgBitmap: { idx: number; bitmap: ImageBitmap } | null = null;
      try {
        videoEncoder.configure(videoConfig);

        if (useClientAudio && clientAudioConfig) {
          audioEncoder = new AudioEncoder({
            output: (chunk, meta) => {
              lastAudioOutputAt = Date.now();
              muxer.addAudioChunk(chunk, meta);
            },
            error: (err) => {
              encoderError = err instanceof Error ? err : new Error(String(err));
            },
          });
          audioEncoder.configure(clientAudioConfig);

          const sampleRate = renderedAudio.sampleRate;
          const numChannels = renderedAudio.numberOfChannels;
          const chunkFrames = 4096;
          const ch0 = renderedAudio.getChannelData(0);
          const ch1 = numChannels > 1 ? renderedAudio.getChannelData(1) : ch0;

          let chunkIdx = 0;
          lastAudioOutputAt = Date.now();
          for (let startFrame = 0; startFrame < renderedAudio.length; startFrame += chunkFrames) {
            if (params.abortSignal.aborted || encoderError || audioEncoder.state === 'closed') break;
            const count = Math.min(chunkFrames, renderedAudio.length - startFrame);
            const planar = new Float32Array(count * numChannels);
            planar.set(ch0.subarray(startFrame, startFrame + count), 0);
            if (numChannels > 1) {
              planar.set(ch1.subarray(startFrame, startFrame + count), count);
            }

            const audioData = new AudioData({
              format: 'f32-planar',
              sampleRate,
              numberOfFrames: count,
              numberOfChannels: numChannels,
              timestamp: Math.round((startFrame / sampleRate) * 1_000_000),
              data: planar,
            });
            audioEncoder.encode(audioData);
            audioData.close();
            chunkIdx++;
            if (audioEncoder.encodeQueueSize >= 24 || chunkIdx % 48 === 0) {
              await yieldViaMessageChannel();
              if (audioEncoder.encodeQueueSize >= 48 && Date.now() - lastAudioOutputAt > 12_000) {
                throw new Error('AudioEncoder bloqué sans progression');
              }
            }
          }
          if (encoderError) throw encoderError;
          lastAudioOutputAt = Date.now();
          await flushWithIdleWatchdog(
            audioEncoder.flush(),
            () => lastAudioOutputAt,
            params.abortSignal,
            12_000,
            Math.max(30_000, Math.round(totalSec * 250)),
            'audioEncoder.flush'
          );
        }

        const isUhdEncode = encodeWidth >= 2160 || encodeHeight >= 2160;
        const maxVideoQueue = isUhdEncode ? 5 : 14;
        const encodeLoopStartedAt = Date.now();
        let firstEncodeAt = 0;
        let lastYieldAt = Date.now();
        let lastProgressEmitAt = 0;
        lastChunkAdvanceAt = Date.now();

        const bgSeekThreshold = totalSec >= 180 ? 0.06 : 0.032;
        const bgSeekMaxWait = totalSec >= 180 ? 45 : 75;

        for (let f = 0; f < totalFrames; f++) {
          if (params.abortSignal.aborted || encoderError || videoEncoder.state === 'closed') break;
          const tSec = f / fps;
          let frameRenderOpts = effectiveRenderOpts;

          if (bgVideoCache) {
            const wrapped = computeVideoSeekTime(tSec, bgVideoCache.durationSec);
            const idx = Math.min(
              bgVideoCache.frames.length - 1,
              Math.max(0, Math.floor((wrapped / bgVideoCache.durationSec) * bgVideoCache.frames.length))
            );
            if (!activeBgBitmap || activeBgBitmap.idx !== idx) {
              if (activeBgBitmap) {
                try {
                  activeBgBitmap.bitmap.close();
                } catch {}
                activeBgBitmap = null;
              }
              const decodedBmp = await createImageBitmap(bgVideoCache.frames[idx]);
              activeBgBitmap = { idx, bitmap: decodedBmp };
            }
            frameRenderOpts = {
              ...effectiveRenderOpts,
              bgVideo: null,
              bgVideoFrameOverride: {
                source: activeBgBitmap.bitmap,
                width: activeBgBitmap.bitmap.width,
                height: activeBgBitmap.bitmap.height,
              },
            };
          } else if (effectiveRenderOpts.bgVideo) {
            const bgTargetTime = totalSec >= 180 ? Math.round(tSec * 12) / 12 : tSec;
            await seekVideoToTime(
              effectiveRenderOpts.bgVideo,
              bgTargetTime,
              bgSeekThreshold,
              bgSeekMaxWait
            );
          }

          if (params.renderFrameFn) {
            params.renderFrameFn(params.canvasCtx, tSec, frameRenderOpts);
          } else {
            renderVideoCanvasFrame(
              params.canvasCtx,
              effectiveLayout,
              params.timeline,
              tSec,
              frameRenderOpts
            );
          }

          if (videoEncoder.encodeQueueSize >= maxVideoQueue) {
            await waitForEncoderSlot(
              videoEncoder,
              maxVideoQueue,
              () => lastChunkAdvanceAt,
              params.abortSignal,
              () => encoderError
            );
          }

          if (params.abortSignal.aborted || encoderError || (videoEncoder.state as string) === 'closed') break;

          const frame = new VideoFrame(params.canvas, {
            timestamp: f * frameDurationUs,
            duration: frameDurationUs,
          });

          const keyFrame = f % (fps * 2) === 0;
          if (firstEncodeAt === 0) {
            firstEncodeAt = Date.now();
            lastChunkAdvanceAt = Date.now();
          }
          videoEncoder.encode(frame, { keyFrame });
          frame.close();

          if (videoChunkCount === 0 && Date.now() - firstEncodeAt > 12_000) {
            throw new Error('VideoEncoder produced no initial output within 12s');
          }

          const nowMs = Date.now();
          if (f === 0 || f === totalFrames - 1 || nowMs - lastProgressEmitAt >= 250) {
            lastProgressEmitAt = nowMs;
            const framePct = Math.round(((f + 1) / totalFrames) * 100);
            const pct = 25 + Math.round(((f + 1) / totalFrames) * 65);
            const elapsedWallSec = (nowMs - encodeLoopStartedAt) / 1000;
            let etaSuffix = '';
            if (elapsedWallSec >= 4 && f > 12 && f < totalFrames - 1) {
              const remainSec = Math.max(
                1,
                Math.round((elapsedWallSec / (f + 1)) * (totalFrames - (f + 1)))
              );
              etaSuffix =
                remainSec >= 60
                  ? ` (~${Math.ceil(remainSec / 60)} min)`
                  : ` (~${remainSec} s)`;
            }
            params.onProgress(
              Math.min(90, pct),
              tSec,
              `Génération MP4 (${encodeWidth}×${encodeHeight}) ${framePct}%${etaSuffix}...`
            );
          }
          if (nowMs - lastYieldAt >= 48) {
            lastYieldAt = Date.now();
            await yieldViaMessageChannel();
          }
        }

        if (params.abortSignal.aborted) {
          return null;
        }
        if (encoderError) {
          throw encoderError;
        }

        params.onProgress(91, totalSec, 'Finalisation des images MP4...');
        lastChunkAdvanceAt = Date.now();
        await flushWithIdleWatchdog(
          videoEncoder.flush(),
          () => lastChunkAdvanceAt,
          params.abortSignal,
          15_000,
          Math.max(45_000, Math.round(totalSec * 500)),
          'videoEncoder.flush'
        );
        if (videoChunkCount === 0) {
          throw new Error('VideoEncoder produced 0 video chunks');
        }
        muxer.finalize();

        const mp4Bytes = new Uint8Array(target.buffer);

        if (useClientAudio) {
          params.onProgress(95, totalSec, 'Finalisation de la vidéo MP4...');
          return {
            blob: new Blob([mp4Bytes], { type: 'video/mp4' }),
            extension: 'mp4',
            mimeType: 'video/mp4',
            width: encodeWidth,
            height: encodeHeight,
          };
        }

        params.onProgress(92, totalSec, 'Assemblage audio AAC haute fidélité dans le fichier MP4...');
        const wavBytes = encodeAudioBufferToWavBytes(renderedAudio);
        const headerBuf = new Uint8Array(4);
        new DataView(headerBuf.buffer).setUint32(0, mp4Bytes.byteLength, false);
        const packetBlob = new Blob(
          [
            headerBuf as unknown as BlobPart,
            mp4Bytes as unknown as BlobPart,
            wavBytes as unknown as BlobPart,
          ],
          { type: 'application/octet-stream' }
        );

        const muxTimeoutMs = Math.max(45_000, Math.min(600_000, Math.round(totalSec * 3000)));
        const resp = await fetchWithTimeoutAndRetry(
          '/api/video/mux-mp4',
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/octet-stream',
              ...(requiresServerH264Transcode ? { 'x-video-transcode': 'h264' } : {}),
            },
            body: packetBlob,
          },
          params.abortSignal,
          muxTimeoutMs
        );

        if (!resp.ok) {
          throw new Error(`Muxage MP4 échoué (${resp.status})`);
        }

        const outBuf = await resp.arrayBuffer();
        if (outBuf.byteLength < 1024) {
          throw new Error('Fichier MP4 généré invalide.');
        }

        params.onProgress(96, totalSec, `Vidéo MP4 (${encodeWidth}×${encodeHeight}) prête !`);
        return {
          blob: new Blob([outBuf], { type: 'video/mp4' }),
          extension: 'mp4',
          mimeType: 'video/mp4',
          width: encodeWidth,
          height: encodeHeight,
        };
      } catch (err) {
        if (params.abortSignal.aborted) return null;
        lastCandidateErr = err;
        console.warn(
          `WebCodecs candidate ${muxCodec} ${encodeWidth}x${encodeHeight} failed, trying next candidate:`,
          err
        );
      } finally {
        if (activeBgBitmap) {
          try {
            activeBgBitmap.bitmap.close();
          } catch {}
          activeBgBitmap = null;
        }
        videoEncoder.ondequeue = null;
        try {
          if (videoEncoder.state !== 'closed') {
            videoEncoder.close();
          }
        } catch {}
        if (audioEncoder) {
          try {
            if (audioEncoder.state !== 'closed') {
              audioEncoder.close();
            }
          } catch {}
        }
      }
    }
  } finally {
    // Restore original requested canvas dimensions if all WebCodecs candidates fail before Tier 2 fallback
    if (
      params.canvas.width !== params.renderOpts.width ||
      params.canvas.height !== params.renderOpts.height
    ) {
      params.canvas.width = params.renderOpts.width;
      params.canvas.height = params.renderOpts.height;
    }
  }

  if (lastCandidateErr) {
    throw lastCandidateErr;
  }
  return null;
}

/**
 * Tier 2: MediaRecorder capture (preferring native MP4 on iOS/Safari, or transcoding to MP4 via server FFmpeg).
 * Never silently returns a .webm file when the user expects an .mp4 file.
 */
async function exportViaMediaRecorderToMp4(params: Mp4ExportParams): Promise<Mp4ExportResult> {
  const { canvas, canvasCtx, layout, timeline, audioCtx, decodedBuffers } = params;

  if (typeof (canvas as any).captureStream !== 'function' || typeof MediaRecorder === 'undefined') {
    throw new Error(
      'Votre navigateur ne supporte pas l’enregistrement vidéo MP4. Essayez Chrome Android ou Safari iOS à jour.'
    );
  }

  if (audioCtx.state !== 'running') {
    await withTimeout(audioCtx.resume(), 1500, 'audioCtx.resume').catch(() => {});
  }

  // Real-time MediaRecorder at 4K frequently stalls or drops frames; cap Tier 2 fallback safely to 1080p
  let renderOpts = params.renderOpts;
  let effectiveLayout = layout;
  const maxFallbackPixels = 1920 * 1080;
  if (renderOpts.width * renderOpts.height > maxFallbackPixels) {
    const scale = renderOpts.width > renderOpts.height
      ? 1920 / renderOpts.width
      : renderOpts.width === renderOpts.height
      ? 1080 / renderOpts.width
      : 1080 / renderOpts.width;
    const cappedW = Math.max(480, Math.round((renderOpts.width * scale) / 2) * 2);
    const cappedH = Math.max(480, Math.round((renderOpts.height * scale) / 2) * 2);
    canvas.width = cappedW;
    canvas.height = cappedH;
    renderOpts = { ...renderOpts, width: cappedW, height: cappedH };
    if (params.ayahs && params.ayahs.length > 0) {
      effectiveLayout = precomputeVideoCanvasLayout(canvasCtx, params.ayahs, renderOpts);
    }
  } else if (canvas.width !== renderOpts.width || canvas.height !== renderOpts.height) {
    canvas.width = renderOpts.width;
    canvas.height = renderOpts.height;
  }

  if (params.renderFrameFn) {
    params.renderFrameFn(canvasCtx, 0, renderOpts);
  } else {
    renderVideoCanvasFrame(canvasCtx, effectiveLayout, timeline, 0, renderOpts);
  }

  const totalSec = Math.max(2, timeline.totalDurationSec);
  const isLongVideo = totalSec > 180;
  const captureFps = totalSec >= 540 ? 16 : isLongVideo ? 20 : 30;
  const videoStream: MediaStream = (canvas as any).captureStream(captureFps);
  const videoTrack = videoStream.getVideoTracks()[0] as
    | (MediaStreamTrack & { requestFrame?: () => void })
    | undefined;
  try {
    videoTrack?.requestFrame?.();
  } catch {}
  const destNode = audioCtx.createMediaStreamDestination();
  const keepalive = attachAudioStreamKeepalive(
    audioCtx,
    destNode,
    false
  );
  params.onKeepaliveReady?.(keepalive);

  const combinedStream = new MediaStream();
  for (const vt of videoStream.getVideoTracks()) {
    combinedStream.addTrack(vt);
  }
  for (const at of destNode.stream.getAudioTracks()) {
    combinedStream.addTrack(at);
  }

  const { mimeType: chosenMime } = selectPreferredVideoMimeType((m) =>
    MediaRecorder.isTypeSupported(m)
  );

  const pixelCount = renderOpts.width * renderOpts.height;
  const isUhd = pixelCount >= 3_800_000;
  const isSd = pixelCount <= 500_000;
  const baseBps = isUhd
    ? isLongVideo
      ? 9_000_000
      : 16_000_000
    : isSd
    ? isLongVideo
      ? 1_800_000
      : 2_600_000
    : chosenMime.includes('mp4')
    ? isLongVideo
      ? 4_200_000
      : 8_000_000
    : chosenMime.includes('vp9')
    ? isLongVideo
      ? 2_800_000
      : 4_000_000
    : isLongVideo
    ? 3_600_000
    : 6_000_000;
  const targetVideoBps = baseBps;

  const recorder = chosenMime
    ? new MediaRecorder(combinedStream, {
        mimeType: chosenMime,
        videoBitsPerSecond: targetVideoBps,
        audioBitsPerSecond: 128_000,
      })
    : new MediaRecorder(combinedStream, {
        videoBitsPerSecond: isLongVideo ? 2_800_000 : 4_000_000,
        audioBitsPerSecond: 128_000,
      });
  params.onMediaRecorderReady?.(recorder);

  const chunks: BlobPart[] = [];
  let notifiedFirstChunk = false;
  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) {
      chunks.push(ev.data);
      if (!notifiedFirstChunk) {
        notifiedFirstChunk = true;
        params.onRecordingChunkAvailable?.();
      }
    }
  };

  let rafId: number | null = null;
  let pumpIntervalId: ReturnType<typeof setInterval> | null = null;
  let stopWorkerHeartbeat: (() => void) | null = null;
  let hardDeadlineTimerId: ReturnType<typeof setTimeout> | null = null;
  let stopFlushTimerId: ReturnType<typeof setTimeout> | null = null;
  let playbackHandle: ReturnType<typeof scheduleContinuousAudioSequence> | null = null;
  let extraAudioHandle: ReturnType<typeof scheduleExtraAudioTracks> | null = null;
  let recorderStopped = false;

  const cleanupStreamsAndTimers = () => {
    recorderStopped = true;
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (pumpIntervalId !== null) {
      clearInterval(pumpIntervalId);
      pumpIntervalId = null;
    }
    if (hardDeadlineTimerId !== null) {
      clearTimeout(hardDeadlineTimerId);
      hardDeadlineTimerId = null;
    }
    if (stopWorkerHeartbeat) {
      stopWorkerHeartbeat();
      stopWorkerHeartbeat = null;
    }
  };

  const releaseAllMedia = () => {
    cleanupStreamsAndTimers();
    if (stopFlushTimerId !== null) {
      clearTimeout(stopFlushTimerId);
      stopFlushTimerId = null;
    }
    playbackHandle?.stop();
    extraAudioHandle?.stop();
    keepalive.dispose();
    for (const track of videoStream.getTracks()) {
      try {
        track.stop();
      } catch {}
    }
    for (const track of combinedStream.getTracks()) {
      try {
        track.stop();
      } catch {}
    }
  };

  let stopSettled = false;
  const stopPromise = new Promise<{ rawBlob: Blob; rawMime: string }>((resolve, reject) => {
    const finalizeRecordedChunks = () => {
      if (stopSettled) return;
      stopSettled = true;
      releaseAllMedia();
      const rawMime = recorder.mimeType || chosenMime || 'video/webm';
      const rawBlob = new Blob(chunks, { type: rawMime });
      if (rawBlob.size > 0) {
        resolve({ rawBlob, rawMime });
      } else {
        reject(new Error('La vidéo enregistrée est vide.'));
      }
    };

    recorder.onstop = () => {
      finalizeRecordedChunks();
    };
    recorder.onerror = () => {
      if (stopSettled) return;
      stopSettled = true;
      releaseAllMedia();
      reject(new Error('Erreur MediaRecorder lors de la création vidéo.'));
    };

    // Guard called whenever stopping recorder so a stuck MediaRecorder.onstop never hangs forever
    (recorder as any).__forceFinalizeTimeout = () => {
      if (stopFlushTimerId !== null) return;
      stopFlushTimerId = setTimeout(() => {
        finalizeRecordedChunks();
      }, 6000);
    };
  });

  const stopRecorderSafely = () => {
    cleanupStreamsAndTimers();
    try {
      if (recorder.state === 'recording') {
        try {
          recorder.requestData();
        } catch {}
        recorder.stop();
      }
    } catch {}
    try {
      (recorder as any).__forceFinalizeTimeout?.();
    } catch {}
  };

  if (renderOpts.bgVideo) {
    await seekVideoToTime(renderOpts.bgVideo, 0);
    renderOpts.bgVideo.play().catch(() => {});
  }

  recorder.start(250);
  if (params.renderFrameFn) {
    params.renderFrameFn(canvasCtx, 0.01, renderOpts);
  } else {
    renderVideoCanvasFrame(canvasCtx, effectiveLayout, timeline, 0.01, renderOpts);
  }
  try {
    videoTrack?.requestFrame?.();
  } catch {}

  const segStarts = timeline.segments.map((s) => s.startSec);
  const segDurs = timeline.segments.map((s) => s.durationSec);
  playbackHandle = scheduleContinuousAudioSequence(
    audioCtx,
    decodedBuffers,
    segStarts,
    segDurs,
    0,
    [keepalive.feedNode],
    params.paceMultiplier
  );

  if (params.extraAudioTracks && params.extraAudioTracks.length > 0) {
    extraAudioHandle = scheduleExtraAudioTracks(
      audioCtx,
      params.extraAudioTracks,
      keepalive.feedNode,
      totalSec,
      0
    );
  }

  const startAudioClock = audioCtx.currentTime;
  const startWallMs = Date.now();
  let clockState = {
    lastAudioElapsedSec: 0,
    lastWallElapsedSec: 0,
    lastEffectiveElapsedSec: 0,
    lastAudioAdvanceWallSec: 0,
  };
  let lastResumeTryMs = 0;

  const onAbort = () => {
    cleanupStreamsAndTimers();
    playbackHandle?.stop();
    extraAudioHandle?.stop();
    if (recorder.state !== 'inactive') {
      try {
        recorder.stop();
      } catch {}
    }
  };
  params.abortSignal.addEventListener('abort', onAbort, { once: true });

  hardDeadlineTimerId = setTimeout(() => {
    if (!recorderStopped && !params.abortSignal.aborted) {
      stopRecorderSafely();
    }
  }, Math.round((totalSec + 8) * 1000));

  let lastFrameWallMs = 0;
  let isDrawingStep = false;
  const drawRecordingStep = () => {
    if (
      recorderStopped ||
      isDrawingStep ||
      params.abortSignal.aborted ||
      recorder.state === 'inactive'
    ) {
      return;
    }
    isDrawingStep = true;
    try {
      const audioElapsed = Math.max(0, audioCtx.currentTime - startAudioClock);
      const wallElapsed = Math.max(0, (Date.now() - startWallMs) / 1000);
      const nextClock = computeRecordingClockState({
        audioElapsedSec: audioElapsed,
        wallElapsedSec: wallElapsed,
        lastAudioElapsedSec: clockState.lastAudioElapsedSec,
        lastWallElapsedSec: clockState.lastWallElapsedSec,
        lastEffectiveElapsedSec: clockState.lastEffectiveElapsedSec,
        lastAudioAdvanceWallSec: clockState.lastAudioAdvanceWallSec,
        audioContextRunning: audioCtx.state === 'running',
      });
      clockState = {
        lastAudioElapsedSec: nextClock.lastAudioElapsedSec,
        lastWallElapsedSec: nextClock.lastWallElapsedSec,
        lastEffectiveElapsedSec: nextClock.lastEffectiveElapsedSec,
        lastAudioAdvanceWallSec: nextClock.lastAudioAdvanceWallSec,
      };
      if (nextClock.audioClockStalled && Date.now() - lastResumeTryMs > 1500) {
        lastResumeTryMs = Date.now();
        audioCtx.resume().catch(() => {});
      }

      const elapsed = Math.min(totalSec, nextClock.effectiveElapsedSec);
      if (renderOpts.bgVideo) {
        const bgDur = renderOpts.bgVideo.duration;
        if (renderOpts.bgVideo.paused && elapsed < totalSec) {
          renderOpts.bgVideo.play().catch(() => {});
        }
        if (Number.isFinite(bgDur) && bgDur > 0.2) {
          const expectedBgTime = computeVideoSeekTime(elapsed, bgDur);
          if (
            !renderOpts.bgVideo.seeking &&
            Math.abs(renderOpts.bgVideo.currentTime - expectedBgTime) > 0.65
          ) {
            try {
              renderOpts.bgVideo.currentTime = expectedBgTime;
            } catch {}
          }
        }
      }
      if (params.renderFrameFn) {
        params.renderFrameFn(canvasCtx, elapsed, renderOpts);
      } else {
        renderVideoCanvasFrame(canvasCtx, effectiveLayout, timeline, elapsed, renderOpts);
      }
      try {
        videoTrack?.requestFrame?.();
      } catch {}
      const pct = Math.min(88, 25 + Math.round((elapsed / totalSec) * 63));
      params.onProgress(
        pct,
        elapsed,
        `Génération MP4 (${renderOpts.width}×${renderOpts.height}) ${Math.round((elapsed / totalSec) * 100)}%...`
      );
      if (nextClock.effectiveElapsedSec >= totalSec || wallElapsed >= totalSec + 5) {
        stopRecorderSafely();
      }
    } finally {
      isDrawingStep = false;
    }
  };

  const renderLoop = () => {
    if (recorderStopped || params.abortSignal.aborted || recorder.state === 'inactive') return;
    lastFrameWallMs = Date.now();
    drawRecordingStep();
    if (!recorderStopped && recorder.state === 'recording' && !params.abortSignal.aborted) {
      rafId = requestAnimationFrame(renderLoop);
    }
  };
  rafId = requestAnimationFrame(renderLoop);
  // Background-safe 30fps worker ticker + fallback timer keep frames flowing when mobile rAF pauses in recent tasks
  stopWorkerHeartbeat = createBackgroundHeartbeatWorker(33, () => {
    if (recorderStopped || params.abortSignal.aborted || recorder.state === 'inactive') return;
    if (Date.now() - lastFrameWallMs >= 30) {
      lastFrameWallMs = Date.now();
      drawRecordingStep();
    }
  });
  pumpIntervalId = setInterval(() => {
    if (recorderStopped || params.abortSignal.aborted || recorder.state === 'inactive') return;
    if (Date.now() - lastFrameWallMs > 120) {
      lastFrameWallMs = Date.now();
      drawRecordingStep();
    }
  }, 120);

  const { rawBlob, rawMime } = await stopPromise;
  params.abortSignal.removeEventListener('abort', onAbort);

  if (params.abortSignal.aborted) {
    throw new Error('Export annulé.');
  }

  // Safari / iOS native MP4 recording: mux lossless offline AAC audio onto video via FFmpeg when available
  // so WebKit MediaStreamAudioDestination quirks can never leave the MP4 silent.
  if (rawMime.includes('mp4')) {
    try {
      if (await canServerMuxMp4(params.abortSignal)) {
        params.onProgress(94, totalSec, 'Vérification et assemblage audio AAC dans le MP4...');
        const rawBytes = new Uint8Array(await rawBlob.arrayBuffer());
        const muxedBytes = await muxVideoBlobWithOfflineAudio(
          rawBytes,
          decodedBuffers,
          timeline,
          params.paceMultiplier,
          params.abortSignal,
          params.extraAudioTracks
        );
        if (muxedBytes && muxedBytes.byteLength >= 1024) {
          return {
            blob: new Blob([muxedBytes], { type: 'video/mp4' }),
            extension: 'mp4',
            mimeType: 'video/mp4',
            width: renderOpts.width,
            height: renderOpts.height,
          };
        }
      }
    } catch {
      // Fallback to native MediaRecorder MP4 blob if server mux fails
    }
    return {
      blob: rawBlob,
      extension: 'mp4',
      mimeType: 'video/mp4',
      width: renderOpts.width,
      height: renderOpts.height,
    };
  }

  // Convert WebM capture to H.264 + AAC MP4 via server FFmpeg
  params.onProgress(92, totalSec, 'Conversion en MP4 H.264 + AAC haute qualité...');
  const convTimeoutMs = Math.max(45_000, Math.min(600_000, Math.round(totalSec * 3500)));
  const convRes = await fetchWithTimeoutAndRetry(
    '/api/video/convert-mp4',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/octet-stream' },
      body: rawBlob,
    },
    params.abortSignal,
    convTimeoutMs
  );

  if (!convRes.ok) {
    throw new Error(
      `Conversion MP4 indisponible sur ce serveur (${convRes.status}). Utilisez Chrome Android récent ou Safari iOS pour un export MP4 direct.`
    );
  }

  const mp4Buf = await convRes.arrayBuffer();
  if (mp4Buf.byteLength < 1024) {
    throw new Error('Le fichier MP4 converti est vide.');
  }

  return {
    blob: new Blob([mp4Buf], { type: 'video/mp4' }),
    extension: 'mp4',
    mimeType: 'video/mp4',
    width: renderOpts.width,
    height: renderOpts.height,
  };
}

export async function exportQuranVideoToMp4(params: Mp4ExportParams): Promise<Mp4ExportResult> {
  try {
    const fastResult = await tryWebCodecsMp4Export(params);
    if (params.abortSignal.aborted) {
      throw new Error('Export annulé.');
    }
    if (fastResult) {
      return fastResult;
    }
  } catch (err) {
    if (params.abortSignal.aborted) throw err;
    console.warn('WebCodecs MP4 export unavailable or failed, falling back to MediaRecorder + FFmpeg MP4:', err);
  }

  if (params.abortSignal.aborted) {
    throw new Error('Export annulé.');
  }
  return exportViaMediaRecorderToMp4(params);
}
