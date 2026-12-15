import {
  applyVoiceEffectTimelineToChannels,
  isVoiceEffectNeutral,
  normalizeVoiceEffectSegments,
  type VoiceEffectSegment,
} from '../utils/studioVoiceEffects';

export interface VoiceEffectsWorkerRequest {
  jobId: string;
  channels: Float32Array[];
  sampleRate: number;
  defaultPresetId?: string | null;
  defaultPitchSemitones?: number | null;
  segments?: VoiceEffectSegment[] | null;
}

export type VoiceEffectsWorkerResponse =
  | {
      jobId: string;
      type: 'progress';
      progress: number;
    }
  | {
      jobId: string;
      type?: 'result';
      ok: boolean;
      channels?: Float32Array[];
      sampleRate?: number;
      error?: string;
    };

const postMsg = self as unknown as {
  postMessage: (msg: unknown, transfer?: Transferable[]) => void;
};

self.addEventListener('message', (event: MessageEvent<VoiceEffectsWorkerRequest>) => {
  const {
    jobId,
    channels,
    sampleRate,
    defaultPresetId,
    defaultPitchSemitones,
    segments,
  } = event.data;

  try {
    const n = channels[0]?.length || 0;
    const safeRate = Math.max(8000, Math.round(sampleRate || 44100));
    const totalSec = n / safeRate;
    const activeSegments = normalizeVoiceEffectSegments(segments, totalSec);

    // Chunked progress streaming for long audio (> 20s) without timed segments
    if (
      n > safeRate * 20 &&
      activeSegments.length === 0 &&
      !isVoiceEffectNeutral(defaultPresetId, defaultPitchSemitones)
    ) {
      const chunkSamples = safeRate * 15;
      const pad = Math.round(safeRate * 0.25);
      const fade = Math.min(Math.round(safeRate * 0.04), Math.floor(pad / 2));
      const outChannels = channels.map(() => new Float32Array(n));

      postMsg.postMessage({ jobId, type: 'progress', progress: 4 });

      for (let start = 0; start < n; start += chunkSamples) {
        const end = Math.min(n, start + chunkSamples);
        const padStart = Math.max(0, start - pad);
        const padEnd = Math.min(n, end + pad);
        const sub = channels.map((ch) => ch.subarray(padStart, padEnd));
        const processedSub = applyVoiceEffectTimelineToChannels(
          sub,
          safeRate,
          defaultPresetId,
          defaultPitchSemitones,
          null
        );
        const offset = start - padStart;
        const writeEnd = Math.min(n, end + (end < n ? fade : 0));
        const writeCount = writeEnd - start;

        for (let c = 0; c < outChannels.length; c++) {
          const dst = outChannels[c];
          const src = processedSub.channels[c] || processedSub.channels[0];
          if (!src) continue;
          for (let k = 0; k < writeCount; k++) {
            const srcIdx = Math.min(src.length - 1, offset + k);
            if (start > 0 && k < fade && fade > 1) {
              const w = 0.5 - 0.5 * Math.cos((Math.PI * k) / fade);
              dst[start + k] = dst[start + k] * (1 - w) + src[srcIdx] * w;
            } else {
              dst[start + k] = src[srcIdx];
            }
          }
        }

        const pct = Math.min(98, Math.max(5, Math.round((end / n) * 100)));
        postMsg.postMessage({ jobId, type: 'progress', progress: pct });
      }

      const transferList: Transferable[] = [];
      for (const ch of outChannels) {
        if (ch.buffer) transferList.push(ch.buffer);
      }
      postMsg.postMessage(
        {
          jobId,
          type: 'result',
          ok: true,
          channels: outChannels,
          sampleRate: safeRate,
        } satisfies VoiceEffectsWorkerResponse,
        transferList
      );
      return;
    }

    const processed = applyVoiceEffectTimelineToChannels(
      channels,
      safeRate,
      defaultPresetId,
      defaultPitchSemitones,
      activeSegments
    );

    const transferList: Transferable[] = [];
    for (const ch of processed.channels) {
      if (ch.buffer) transferList.push(ch.buffer);
    }

    const res: VoiceEffectsWorkerResponse = {
      jobId,
      type: 'result',
      ok: true,
      channels: processed.channels,
      sampleRate: processed.sampleRate,
    };
    postMsg.postMessage(res, transferList);
  } catch (err: unknown) {
    const res: VoiceEffectsWorkerResponse = {
      jobId,
      type: 'result',
      ok: false,
      error: err instanceof Error ? err.message : 'Erreur traitement vocal.',
    };
    postMsg.postMessage(res);
  }
});
